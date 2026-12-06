'use strict';

var fs = require('fs');
var path = require('path');
var config = require(path.join(__dirname, '..', 'config.js'));
var store = require(path.join(__dirname, '..', 'store.js'));
var engine = require(path.join(__dirname, '..', 'engine.js'));
var daily = require(path.join(__dirname, '..', 'daily.js'));

function makeFixture(tCount, pCount, bCount) {
  var list = [];
  var idx = 1;
  var pad = function (n) { return String(n).padStart(3, '0'); };
  for (var i = 0; i < tCount; i++) {
    list.push({ id: 'q' + pad(idx++), axis: 'T', subject: 'T-' + i });
  }
  for (var j = 0; j < pCount; j++) {
    list.push({ id: 'q' + pad(idx++), axis: 'P', subject: 'P-' + j });
  }
  for (var k = 0; k < bCount; k++) {
    list.push({ id: 'q' + pad(idx++), axis: 'B', subject: 'B-' + k });
  }
  return list;
}

function runScenario(name, tCount, pCount, bCount, expectedCycleDays) {
  var fixture = makeFixture(tCount, pCount, bCount);
  var total = fixture.length;
  var cycleDays = daily.computeCycleDays(total);
  var errors = [];

  if (cycleDays !== expectedCycleDays) {
    errors.push('cycleDays=' + cycleDays + ', beklenen=' + expectedCycleDays);
  }

  // 2 tam döngü simüle et (döngü içi tekrarsızlık + döngü sınırı)
  var simDays = Math.max(cycleDays * 2, 4);
  var cycle0Ids = {};
  var cycle0Last3 = {};
  var cycle1First3 = {};

  for (var d = 0; d < simDays; d++) {
    var dayKey = daily.epochDayToDayKey(d);
    var res = daily.getDailySet(dayKey, fixture);
    var legs = ['yaygin', 'nadir', 'eski', 'yeni'];
    var daySeen = {};
    var dayCount = 0;

    for (var li = 0; li < legs.length; li++) {
      var leg = legs[li];
      var arr = res[leg] || [];
      if (arr.length !== 5) {
        errors.push('Gün ' + d + ' (' + leg + ') soru sayısı ' + arr.length + ' != 5');
      }
      for (var qi = 0; qi < arr.length; qi++) {
        var q = arr[qi];
        dayCount++;
        if (daySeen[q.id]) {
          errors.push('Gün ' + d + ' içinde aynı soru tekrar etti: ' + q.id);
        }
        daySeen[q.id] = true;

        // Uygunluk kontrolü
        var ax = daily.axisOf(q);
        if ((leg === 'eski' || leg === 'yeni') && ax === 'P') {
          errors.push('Gün ' + d + ' zaman bacağına P sorusu düştü: ' + q.id);
        }
        if ((leg === 'yaygin' || leg === 'nadir') && ax === 'T') {
          errors.push('Gün ' + d + ' pay bacağına T sorusu düştü: ' + q.id);
        }

        if (d < cycleDays) {
          if (cycle0Ids[q.id]) {
            errors.push('Döngü 0 içinde tekrar: ' + q.id + ' (gün ' + d + ')');
          }
          cycle0Ids[q.id] = true;
          if (d >= cycleDays - 3) cycle0Last3[q.id] = true;
        } else if (d >= cycleDays && d < cycleDays + 3) {
          cycle1First3[q.id] = true;
        }
      }
    }

    if (dayCount !== 20) {
      errors.push('Gün ' + d + ' toplam soru ' + dayCount + ' != 20');
    }
  }

  // Döngü sınırı kontrolü (W >= 6 için son 3 gün ile ilk 3 gün çakışmamalı)
  var boundaryOverlap = [];
  if (cycleDays >= 6) {
    Object.keys(cycle1First3).forEach(function (id) {
      if (cycle0Last3[id]) boundaryOverlap.push(id);
    });
    if (boundaryOverlap.length > 0) {
      errors.push('Döngü sınırı (son 3 gün ↔ ilk 3 gün) çakışması: ' + boundaryOverlap.join(','));
    }
  }

  var passed = errors.length === 0;
  console.log(
    (passed ? '[PASS] ' : '[FAIL] ') +
    name + ' | N=' + total +
    ' (T=' + tCount + ', P=' + pCount + ', B=' + bCount + ')' +
    ' | gün=' + cycleDays + ' (beklenen ' + expectedCycleDays + ')' +
    ' | döngü0 benzersiz=' + Object.keys(cycle0Ids).length +
    (cycleDays >= 6 ? ' | sınır çakışması=' + boundaryOverlap.length : ' | sınır: W<6 muaf')
  );
  if (!passed) {
    for (var ei = 0; ei < errors.length; ei++) {
      console.log('   HATA: ' + errors[ei]);
    }
  }
  return passed;
}

function runSanityChecks() {
  var ok = true;
  if (config.EPOCH !== '2026-12-01') {
    console.log('[FAIL] config.EPOCH != 2026-12-01 (' + config.EPOCH + ')');
    ok = false;
  }
  if (config.STORAGE_KEY !== 'pusulla.v3') {
    console.log('[FAIL] config.STORAGE_KEY != pusulla.v3');
    ok = false;
  }
  if (config.MODE_ORDER.length !== 9) {
    console.log('[FAIL] config.MODE_ORDER.length != 9');
    ok = false;
  }
  // store bellek içi yedek testi
  var s0 = store.reset();
  s0.stats.streak = 3;
  var wr = store.write(s0);
  var s1 = store.read();
  if (!wr.ok || s1.stats.streak !== 3) {
    console.log('[FAIL] store bellek içi yedek okuma/yazma başarısız');
    ok = false;
  }
  store.reset();
  if (ok) {
    console.log('[PASS] config + store temel kontrolleri (EPOCH=' + config.EPOCH + ', mod=' + config.MODE_ORDER.length + ')');
  }
  return ok;
}

function runRouteScenario(name, tCount, pCount, bCount, expectedW) {
  var fixture = makeFixture(tCount, pCount, bCount);
  var errors = [];
  var ROUTE = config.DAILY_ROUTE;
  var COMBO = config.COMBO_MODES;
  var W = daily.computeRouteCycleDays(tCount, pCount, bCount);
  if (W !== expectedW) errors.push('routeW=' + W + ', beklenen=' + expectedW);

  var seen = {};
  for (var d = 0; d < W * 2; d++) {
    var dayKey = daily.epochDayToDayKey(d);
    var res = daily.getDailyRoute(dayKey, fixture);
    var daySeen = {};
    var count = 0;
    for (var ri = 0; ri < ROUTE.length; ri++) {
      var m = ROUTE[ri];
      var arr = res.legs[m] || [];
      if (arr.length !== 3) errors.push('Gün ' + d + ' (' + m + ') soru sayısı ' + arr.length + ' != 3');
      for (var qi = 0; qi < arr.length; qi++) {
        var q = arr[qi];
        count++;
        if (daySeen[q.id]) errors.push('Gün ' + d + ' içinde tekrar: ' + q.id);
        daySeen[q.id] = true;
        var ax = daily.axisOf(q);
        if (COMBO.indexOf(m) >= 0 && ax !== 'B') errors.push('Gün ' + d + ' combo ' + m + ' B olmayan soru: ' + q.id);
        if ((m === 'eski' || m === 'yeni') && ax === 'P') errors.push('Gün ' + d + ' ' + m + ' bacağına P düştü: ' + q.id);
        if ((m === 'yaygin' || m === 'nadir') && ax === 'T') errors.push('Gün ' + d + ' ' + m + ' bacağına T düştü: ' + q.id);
        if (d < W) {
          if (seen[q.id]) errors.push('Döngü içi tekrar: ' + q.id + ' (gün ' + d + ')');
          seen[q.id] = true;
        }
      }
    }
    if (count !== 24) errors.push('Gün ' + d + ' toplam soru ' + count + ' != 24');
    var again = daily.getDailyRoute(dayKey, fixture);
    if (JSON.stringify(again.legs) !== JSON.stringify(res.legs)) errors.push('Gün ' + d + ' deterministik değil');
  }

  var passed = errors.length === 0;
  console.log((passed ? '[PASS] ' : '[FAIL] ') + 'OYNA ' + name + ' | T=' + tCount + ', P=' + pCount + ', B=' + bCount + ' | gün=' + W + ' (beklenen ' + expectedW + ')');
  if (!passed) {
    for (var ei = 0; ei < Math.min(errors.length, 10); ei++) console.log('   HATA: ' + errors[ei]);
  }
  return passed;
}

function runRouteSanity() {
  var ok = config.DAILY_ROUTE.length === 8 && config.DAILY_PER_MODE === 3 && config.DAY_MAX === 2400 &&
    config.MODE_DAILY_MAX === 300 && config.MENU_MODES.indexOf('karma') < 0 && config.KARMA_GROUP === undefined;
  console.log((ok ? '[PASS] ' : '[FAIL] ') + 'OYNA config (8 mod x 3, DAY_MAX 2400, KARMA yok)');
  return ok;
}

function runShortfallScenario(name, tCount, pCount, bCount) {
  var fixture = makeFixture(tCount, pCount, bCount);
  var errors = [];
  var ROUTE = config.DAILY_ROUTE;
  var COMBO = config.COMBO_MODES;
  var W = daily.computeRouteCycleDays(tCount, pCount, bCount);
  var seen = {};
  for (var d = 0; d < W; d++) {
    var dayKey = daily.epochDayToDayKey(d);
    var res = daily.getDailyRoute(dayKey, fixture);
    var daySeen = {};
    var count = 0;
    for (var ri = 0; ri < ROUTE.length; ri++) {
      var m = ROUTE[ri];
      var arr = res.legs[m] || [];
      for (var qi = 0; qi < arr.length; qi++) {
        var q = arr[qi];
        count++;
        if (daySeen[q.id]) errors.push('Gün ' + d + ' içinde tekrar: ' + q.id);
        daySeen[q.id] = true;
        if (seen[q.id]) errors.push('Döngü içi tekrar: ' + q.id + ' (gün ' + d + ')');
        seen[q.id] = true;
        var ax = daily.axisOf(q);
        if (COMBO.indexOf(m) >= 0 && ax !== 'B') errors.push('Gün ' + d + ' combo ' + m + ' B olmayan soru: ' + q.id);
        if ((m === 'eski' || m === 'yeni') && ax === 'P') errors.push('Gün ' + d + ' ' + m + ' bacağına P düştü: ' + q.id);
        if ((m === 'yaygin' || m === 'nadir') && ax === 'T') errors.push('Gün ' + d + ' ' + m + ' bacağına T düştü: ' + q.id);
      }
    }
    var expectedDay = Math.min(24, tCount + pCount + bCount);
    if (count !== expectedDay) errors.push('Gün ' + d + ' toplam soru ' + count + ' != ' + expectedDay);
  }
  var passed = errors.length === 0;
  console.log((passed ? '[PASS] ' : '[FAIL] ') + 'OYNA ' + name + ' | T=' + tCount + ', P=' + pCount + ', B=' + bCount + ' | gün=' + W + ' | döngü0 benzersiz=' + Object.keys(seen).length);
  if (!passed) {
    for (var ei = 0; ei < Math.min(errors.length, 10); ei++) console.log('   HATA: ' + errors[ei]);
  }
  return passed;
}

function runRealDataReport() {
  var V3 = path.join(__dirname, '..');
  globalThis.PUSULLA_QUESTIONS = [];
  globalThis.PUSULLA_POOLS = {};
  ['q_demo.js', 'q_demo2.js', 'q_new100.js'].forEach(function (f) {
    var fp = path.join(V3, 'data', f);
    if (fs.existsSync(fp)) {
      delete require.cache[require.resolve(fp)];
      require(fp);
    }
  });
  var poolDir = path.join(V3, 'data', 'pool');
  fs.readdirSync(poolDir).filter(function (f) { return /\.js$/.test(f); }).forEach(function (f) {
    var fp = path.join(poolDir, f);
    delete require.cache[require.resolve(fp)];
    require(fp);
  });

  var realQs = globalThis.PUSULLA_QUESTIONS.slice();
  var MODES = ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'];
  var eligibleCount = {};
  var modesByQid = {};
  MODES.forEach(function (m) { eligibleCount[m] = 0; });

  var anyEligible = 0;
  for (var i = 0; i < realQs.length; i++) {
    var q = realQs[i];
    var pool = typeof q.pool === 'string' ? globalThis.PUSULLA_POOLS[q.pool] : q.pool;
    var ax = engine.axesOf(q, pool);
    var ms = (ax && Array.isArray(ax.modes)) ? ax.modes : [];
    modesByQid[q.id] = ms;
    if (ms.length > 0) anyEligible++;
    for (var j = 0; j < ms.length; j++) {
      if (eligibleCount[ms[j]] !== undefined) eligibleCount[ms[j]]++;
    }
  }

  var sample = daily.getDailyRoute(daily.epochDayToDayKey(0), realQs);
  var W = Math.max(1, sample.cycleDays || 1);
  var legTotals = {};
  var modeSeen = {};
  var modeRepeats = {};
  MODES.forEach(function (m) { legTotals[m] = 0; modeSeen[m] = {}; modeRepeats[m] = 0; });

  var cycleSeen = {};
  var cycleRepeats = 0;
  var errors = [];
  for (var d = 0; d < W; d++) {
    var dayKey = daily.epochDayToDayKey(d);
    var res = daily.getDailyRoute(dayKey, realQs);
    for (var mi = 0; mi < MODES.length; mi++) {
      var m = MODES[mi];
      var arr = (res.legs && res.legs[m]) || [];
      legTotals[m] += arr.length;
      for (var qi = 0; qi < arr.length; qi++) {
        var qItem = arr[qi];
        var allowed = modesByQid[qItem.id] || [];
        if (allowed.indexOf(m) < 0) {
          errors.push('Gün ' + d + ' ' + m + ' moduna uygun olmayan soru: ' + qItem.id);
        }
        if (modeSeen[m][qItem.id]) modeRepeats[m]++;
        modeSeen[m][qItem.id] = true;
        if (cycleSeen[qItem.id]) cycleRepeats++;
        cycleSeen[qItem.id] = true;
      }
    }
  }

  console.log('');
  console.log('=== GERCEK VERI GUNLUK ROTA TABLOSU (N=' + realQs.length + ', uygun=' + anyEligible + ', dongu=' + W + ' gun) ===');
  console.log('mode       | eligible | legs/day | repeats/cycle');
  console.log('-----------+----------+----------+--------------');
  MODES.forEach(function (m) {
    var perDay = (legTotals[m] / W).toFixed(2);
    console.log(
      m.padEnd(10) + ' | ' +
      String(eligibleCount[m]).padStart(8) + ' | ' +
      String(perDay).padStart(8) + ' | ' +
      String(modeRepeats[m]).padStart(13)
    );
  });
  var totalPerDay = MODES.reduce(function (acc, m) { return acc + legTotals[m]; }, 0) / W;
  console.log('-----------+----------+----------+--------------');
  console.log('TOPLAM     | ' + String(anyEligible).padStart(8) + ' | ' + totalPerDay.toFixed(2).padStart(8) + ' | ' + String(cycleRepeats).padStart(13));
  console.log('');

  if (cycleRepeats > 0) errors.push('Döngü içi tekrar sayısı > 0: ' + cycleRepeats);
  var passed = errors.length === 0;
  console.log((passed ? '[PASS] ' : '[FAIL] ') + 'Gerçek veri engine.axesOf().modes + tekrarsız döngü');
  if (!passed) {
    for (var ei = 0; ei < Math.min(errors.length, 10); ei++) console.log('   HATA: ' + errors[ei]);
  }
  return passed;
}

var allPass = true;
allPass = runSanityChecks() && allPass;
allPass = runScenario('Senaryo 1 (Demo 42)',   12, 14,  16,  2) && allPass;
allPass = runScenario('Senaryo 2 (Orta 150)',  40, 50,  60,  7) && allPass;
allPass = runScenario('Senaryo 3 (Hedef 300)', 60, 80, 160, 15) && allPass;
allPass = runRouteSanity() && allPass;
allPass = runRouteScenario('Demo 42', 12, 14, 16, 1) && allPass;
allPass = runRouteScenario('Orta 150', 40, 50, 60, 5) && allPass;
allPass = runRouteScenario('Hedef 300', 60, 80, 160, 12) && allPass;
allPass = runRouteScenario('Gerçek veri 72', 9, 34, 29, 2) && allPass;
allPass = runShortfallScenario('Karma açığı (B=1)', 20, 25, 1) && allPass;
allPass = runRealDataReport() && allPass;

console.log('SONUC: ' + (allPass ? 'TUMU GECTI' : 'BASARISIZ'));
process.exit(allPass ? 0 : 1);
