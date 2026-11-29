'use strict';

var assert = require('assert');
var engine = require('../engine.js');
var ilceFx = require('./fixtures/ilce_39.js');
var tarayiciFx = require('./fixtures/tarayici.js');
var openFx = require('./fixtures/open_5000.js');

var passed = 0;
var total = 0;

function test(name, fn) {
  total++;
  try {
    fn();
    passed++;
  } catch (err) {
    console.error('BAŞARISIZ:', name, '-', err.message);
  }
}

// 1. eraOf testleri
test('eraOf sınır yılları ve null', function () {
  assert.strictEqual(engine.eraOf(-2000), 'antik');
  assert.strictEqual(engine.eraOf(499), 'antik');
  assert.strictEqual(engine.eraOf(500), 'ortacag');
  assert.strictEqual(engine.eraOf(1449), 'ortacag');
  assert.strictEqual(engine.eraOf(1450), 'erken_modern');
  assert.strictEqual(engine.eraOf(1800), 'sanayi');
  assert.strictEqual(engine.eraOf(1900), 'yy20_basi');
  assert.strictEqual(engine.eraOf(1950), 'elektronik');
  assert.strictEqual(engine.eraOf(1990), 'dijital');
  assert.strictEqual(engine.eraOf(2010), 'akilli');
  assert.strictEqual(engine.eraOf(null), 'simdi');
  assert.strictEqual(engine.eraOf(undefined), 'simdi');
});

// --- Puanlama v2 (v3/rev/PUANLAMA_V2.md) yardımcıları ---
var CFG = require('../config.js');
var TAM_BY_MODE = CFG.TAM_BY_MODE;
var ALL_MODES = ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'];
var COLS = ['label', 'aliases', 'year', 'src', 'sl', 'f'];
function mkPool(rows, extra) {
  var p = { id: 'fx', closed: false, yearKind: 'yil', cols: COLS.slice(), rows: rows };
  return Object.assign(p, extra || {});
}
function mkQ(list, extra) {
  return Object.assign({ closed: false, yearKind: 'yil', share: { real: true, list: list } }, extra || {});
}
function byLabel(all) {
  var m = {};
  all.results.forEach(function (r) { m[r.row.label] = r; });
  return m;
}
var BAND_ORDER = ['tam', 'cokyakin', 'yakin', 'uzak', 'zayif'];

// 2. axesOf testleri (kapılar: pay >= 8 ölçülmüş satır ve >= %60 kapsam; karma >= 8 yıl+pay satırı)
test('axesOf kapalı küme, açık küme ve kapsam kapısı', function () {
  // Tüm 8 moda izinli bir id (tarayici_01) ile veri kapıları testi
  var qIlceAll = Object.assign({}, ilceFx.question, { id: 'tarayici_01' });
  var axIlce = engine.axesOf(qIlceAll, ilceFx.pool);
  assert.strictEqual(axIlce.time, true);
  assert.strictEqual(axIlce.pop, true);
  assert.strictEqual(axIlce.axis, 'B');
  assert.deepStrictEqual(axIlce.modes, ALL_MODES);

  var qTarAll = Object.assign({}, tarayiciFx.question, { id: 'tarayici_01' });
  var axTarayici = engine.axesOf(qTarAll, tarayiciFx.pool);
  assert.strictEqual(axTarayici.pop, true, '11/15 kapsam >= 0.6');
  assert.strictEqual(axTarayici.axis, 'B');

  // 5000 satırlık havuzda 40 pay: kapsam < 0.6 -> pay modları yok, yalnız zaman
  var qOpenAll = Object.assign({}, openFx.question, { id: 'tarayici_01' });
  var axOpen = engine.axesOf(qOpenAll, openFx.pool);
  assert.strictEqual(axOpen.time, true);
  assert.strictEqual(axOpen.pop, false);
  assert.strictEqual(axOpen.axis, 'T');
  assert.deepStrictEqual(axOpen.modes, ['eski', 'yeni']);

  var qNoTime = Object.assign({}, qTarAll, { yearKind: null });
  var axNoTime = engine.axesOf(qNoTime, tarayiciFx.pool);
  assert.strictEqual(axNoTime.time, false);
  assert.strictEqual(axNoTime.pop, true);
  assert.strictEqual(axNoTime.axis, 'P');

  // < 8 ölçülmüş satır -> pay yok; real === false liste kullanılmaz
  var rows = [];
  for (var i = 0; i < 10; i++) rows.push(['R' + i, [], 2000 + i, '', 0, 0]);
  var few = engine.axesOf(mkQ([['R0', 5], ['R1', 4], ['R2', 3], ['R3', 2], ['R4', 1], ['R5', 1], ['R6', 1]], { id: 'tarayici_01' }), mkPool(rows));
  assert.strictEqual(few.pop, false);
  var list8 = rows.slice(0, 8).map(function (r, k) { return [r[0], 10 - k]; });
  assert.strictEqual(engine.axesOf(mkQ(list8, { id: 'tarayici_01' }), mkPool(rows)).pop, true);
  assert.strictEqual(engine.axesOf(mkQ(list8, { id: 'tarayici_01', share: { real: false, list: list8 } }), mkPool(rows)).pop, false);
  // 99-101 toplam kontrolü kalktı: toplam 52 olan liste geçerli
  assert.strictEqual(engine.axesOf(mkQ(list8, { id: 'tarayici_01' }), mkPool(rows)).combo, true);
  // < 4 farklı yıl -> zaman yok
  var flat = rows.map(function (r, k) { return [r[0], [], 2000 + (k % 3), '', 0, 0]; });
  assert.strictEqual(engine.axesOf(mkQ(list8, { id: 'tarayici_01' }), mkPool(flat)).time, false);

  // MODE_FIT haritasında olmayan soru id -> yalnız ['yaygin', 'nadir']
  var axUnlisted = engine.axesOf(ilceFx.question, ilceFx.pool);
  assert.deepStrictEqual(axUnlisted.modes, ['yaygin', 'nadir']);
  assert.strictEqual(axUnlisted.time, false);
  assert.strictEqual(axUnlisted.combo, false);
  assert.strictEqual(axUnlisted.axis, 'P');
});

// 3. Kapalı küme zaman puanlaması (eski/yeni + date eşitlik bozma)
test('Kapalı küme zaman: eski/yeni ve ters kutup', function () {
  var adalarRes = engine.scoreAnswer({ modeId: 'eski', question: ilceFx.question, pool: ilceFx.pool, rowIndex: 0 });
  assert.strictEqual(adalarRes.tierId, 'tam', 'Adalar (1923) en eski');
  var arnRes = engine.scoreAnswer({ modeId: 'eski', question: ilceFx.question, pool: ilceFx.pool, rowIndex: 1 });
  assert.ok(arnRes.points <= 30, 'Ters kutup <= 30 olmalı, gelen: ' + arnRes.points);

  // YENİ: 2008 ilçeleri eşit; TAM_BY_MODE.yeni = 1 -> biri TAM, diğerleri ÇOK YAKIN
  var allYeni = engine.scoreAllRows('yeni', ilceFx.question, ilceFx.pool);
  var tams = allYeni.results.filter(function (r) { return r.tierId === 'tam'; });
  assert.strictEqual(tams.length, 1);
  assert.strictEqual(tams[0].row.year, 2008);
  var arnYeni = engine.scoreAnswer({ modeId: 'yeni', question: ilceFx.question, pool: ilceFx.pool, rowIndex: 1 });
  assert.ok(arnYeni.points >= 70);
  var adalarYeni = engine.scoreAnswer({ modeId: 'yeni', question: ilceFx.question, pool: ilceFx.pool, rowIndex: 0 });
  assert.ok(adalarYeni.points <= 30);
});

test('Kapalı küme zaman: aynı yıl eşitlik ve date (YYYY-MM) ayrımı', function () {
  var tiePool = {
    closed: true,
    yearKind: 'kurulus',
    cols: ['label', 'aliases', 'year', 'date', 'sl', 'f'],
    rows: [
      ['A', [], 2000, '2000-02', 10, 0],
      ['B', [], 2000, '2000-10', 10, 0],
      ['C', [], 2005, null, 10, 0],
      ['D', [], 2005, null, 10, 0]
    ]
  };
  var q = { closed: true, yearKind: 'kurulus' };
  var rA = engine.scoreAnswer({ modeId: 'eski', question: q, pool: tiePool, rowIndex: 0 });
  var rB = engine.scoreAnswer({ modeId: 'eski', question: q, pool: tiePool, rowIndex: 1 });
  assert.strictEqual(rA.player.rankT, 1);
  assert.strictEqual(rB.player.rankT, 2);
  var rC = engine.scoreAnswer({ modeId: 'eski', question: q, pool: tiePool, rowIndex: 2 });
  var rD = engine.scoreAnswer({ modeId: 'eski', question: q, pool: tiePool, rowIndex: 3 });
  assert.strictEqual(rC.player.rankT, rD.player.rankT, 'Aynı yıl ve datesiz eşit sıra almalı');
  assert.strictEqual(rC.tierId, rD.tierId, 'Aynı yıl aynı katman');
});

// 4. Açık küme zaman puanlaması + yılsız satır
test('Açık küme zaman puanlaması ve yılsız satır 10 puan', function () {
  var www = engine.scoreAnswer({ modeId: 'eski', question: tarayiciFx.question, pool: tarayiciFx.pool, rowIndex: 0 });
  assert.strictEqual(www.points, 100);
  var braveYeni = engine.scoreAnswer({ modeId: 'yeni', question: tarayiciFx.question, pool: tarayiciFx.pool, rowIndex: 14 });
  assert.ok(braveYeni.points >= 70);
  var braveEski = engine.scoreAnswer({ modeId: 'eski', question: tarayiciFx.question, pool: tarayiciFx.pool, rowIndex: 14 });
  assert.ok(braveEski.points <= 30);

  var noYearIdx = -1;
  for (var i = 0; i < openFx.pool.rows.length; i++) {
    if (openFx.pool.rows[i][2] === null) { noYearIdx = i; break; }
  }
  assert.ok(noYearIdx >= 0);
  var nyRes = engine.scoreAnswer({ modeId: 'eski', question: openFx.question, pool: openFx.pool, rowIndex: noYearIdx });
  assert.strictEqual(nyRes.points, 10);
  assert.strictEqual(nyRes.noYear, true);
});

// 5. YAYGIN & NADİR: pay listesi dışı satır sabit katman (YAYGIN ZAYIF, NADİR YAKIN), sıralanmaz
test('YAYGIN ve NADİR: ölçülmemiş satır YAYGIN ZAYIF, NADİR YAKIN', function () {
  var chromeIdx = 11;
  var chYaygin = engine.scoreAnswer({ modeId: 'yaygin', question: tarayiciFx.question, pool: tarayiciFx.pool, rowIndex: chromeIdx });
  assert.strictEqual(chYaygin.points, 100);
  var chNadir = engine.scoreAnswer({ modeId: 'nadir', question: tarayiciFx.question, pool: tarayiciFx.pool, rowIndex: chromeIdx });
  assert.strictEqual(chNadir.points, 10);

  var wwwYaygin = engine.scoreAnswer({ modeId: 'yaygin', question: tarayiciFx.question, pool: tarayiciFx.pool, rowIndex: 0 });
  assert.strictEqual(wwwYaygin.tierId, 'zayif');
  var wwwNadir = engine.scoreAnswer({ modeId: 'nadir', question: tarayiciFx.question, pool: tarayiciFx.pool, rowIndex: 0 });
  assert.strictEqual(wwwNadir.tierId, 'yakin');
  var wwwDot = wwwNadir.dots[0];
  assert.strictEqual(wwwDot.rank, null, 'sabit katmanlı satırın sırası yok');

  var catNadir = engine.scoreAnswer({ modeId: 'nadir', question: ilceFx.question, pool: ilceFx.pool, rowIndex: 14 });
  assert.ok(catNadir.points >= 50);
});

// 6. Tüm modlar: TAM sayısı = TAM_BY_MODE, kalan 4 dilim, S sırayla azalan, eşitler bölünmez
test('Tüm modlar: TAM = TAM_BY_MODE, S sırayla monoton, eşit S aynı katman', function () {
  var fxs = [tarayiciFx, ilceFx];
  for (var f = 0; f < fxs.length; f++) {
    for (var m = 0; m < ALL_MODES.length; m++) {
      var modeId = ALL_MODES[m];
      var all = engine.scoreAllRows(modeId, fxs[f].question, fxs[f].pool);
      var cert = all.results.filter(function (r) { return !r.pinned; });
      var tam = all.results.filter(function (r) { return r.tierId === 'tam'; }).length;
      assert.strictEqual(tam, Math.min(TAM_BY_MODE[modeId], cert.length), 'TAM sayısı ' + modeId);
      assert.ok(all.results.every(function (r) { return [100, 70, 50, 30, 10].indexOf(r.points) >= 0; }));
      for (var i = 0; i < cert.length; i++) {
        for (var j = 0; j < cert.length; j++) {
          var a = cert[i], b = cert[j];
          if (a.S > b.S + 1e-9) {
            assert.ok(a.rankAll <= b.rankAll, modeId + ' S yüksek olan önde');
            assert.ok(BAND_ORDER.indexOf(a.tierId) <= BAND_ORDER.indexOf(b.tierId), modeId + ' katman monoton');
          }
          if (Math.abs(a.S - b.S) <= 1e-9 && a.tierId !== 'tam' && b.tierId !== 'tam') {
            assert.strictEqual(a.tierId, b.tierId, modeId + ' eşit S farklı katmana düştü: ' + a.row.label + '/' + b.row.label);
          }
        }
      }
    }
  }
});

// 6b. Karma: pay-dışı satır sabit ZAYIF (klasik/gundem) / UZAK (antika/kesif), TAM olmaz
test('Karma: ölçülmemiş satır sabitlenir, TAM olmaz', function () {
  var pins = { klasik: 'zayif', gundem: 'zayif', antika: 'uzak', kesif: 'uzak' };
  Object.keys(pins).forEach(function (modeId) {
    var all = engine.scoreAllRows(modeId, tarayiciFx.question, tarayiciFx.pool);
    var www = all.results[0];
    assert.strictEqual(www.row.label, 'WorldWideWeb');
    assert.strictEqual(www.pinned, true);
    assert.strictEqual(www.tierId, pins[modeId], modeId);
    assert.strictEqual(www.rankAll, null);
  });
});

// 6c. Sabit satırlar dilim tüketmez: aynı soruya ölçülmemiş satır eklemek kesin satırların katmanını değiştirmez
test('Sabit (veri yok) satırlar dilim tüketmez', function () {
  var rows = [], list = [];
  for (var i = 0; i < 12; i++) { rows.push(['K' + i, [], 1990 + 2 * i, '', 0, 0]); list.push(['K' + i, 60 / (i + 1)]); }
  var base = mkPool(rows);
  var more = mkPool(rows.concat([['U1', [], null, '', 50, 0], ['U2', [], null, '', 0, 0], ['U3', [], null, '', 0, 0]]));
  ALL_MODES.forEach(function (modeId) {
    var a = byLabel(engine.scoreAllRows(modeId, mkQ(list), base));
    var b = byLabel(engine.scoreAllRows(modeId, mkQ(list), more));
    for (var k = 0; k < 12; k++) {
      var lbl = 'K' + k;
      assert.strictEqual(b[lbl].tierId, a[lbl].tierId, modeId + ' ' + lbl);
    }
    ['U1', 'U2', 'U3'].forEach(function (u) { assert.notStrictEqual(b[u].tierId, 'tam'); assert.strictEqual(b[u].pinned, true); });
  });
});

// 7a. Yapay zeka GÜNDEM (ölçülmüş: ChatGPT 61.03, Gemini 12.73, Claude 2.49, Copilot 2.39, Perplexity 1.37)
test('GÜNDEM yapay zeka: ChatGPT > Gemini > Claude, ölçülmemiş satır TAM değil', function () {
  var rows = [
    ['ChatGPT', [], 2022, '', 90, 0], ['Gemini', [], 2023, '', 70, 0], ['Claude', [], 2023, '', 50, 0],
    ['Copilot', [], 2021, '', 50, 0], ['Perplexity', [], 2022, '', 40, 0], ['Siri', [], 2011, '', 60, 0],
    ['Alexa', [], 2014, '', 50, 0], ['Google Asistan', [], 2016, '', 50, 0], ['Midjourney', [], 2022, '', 50, 0],
    ['DeepSeek', [], 2023, '', 50, 0], ['Grok', [], 2023, '', 40, 0], ['Sora', [], 2024, '', 40, 0],
    ['DALL-E', [], 2021, '', 40, 0], ['Stable Diffusion', [], 2022, '', 30, 0], ['Llama', [], 2023, '', 30, 0],
    ['Mistral', [], 2023, '', 20, 0], ['Cursor', [], 2023, '', 20, 0], ['Character.AI', [], 2022, '', 20, 0]
  ];
  var q = mkQ([['ChatGPT', 61.03], ['Gemini', 12.73], ['Claude', 2.49], ['Copilot', 2.39], ['Perplexity', 1.37]]);
  var all = engine.scoreAllRows('gundem', q, mkPool(rows));
  var m = byLabel(all);
  assert.strictEqual(m.ChatGPT.rankAll, 1);
  assert.strictEqual(m.Gemini.rankAll, 2);
  assert.strictEqual(m.Claude.rankAll, 3);
  assert.strictEqual(m.ChatGPT.tierId, 'tam');
  assert.strictEqual(m.Claude.tierId, 'tam');
  assert.strictEqual(m.Copilot.tierId, 'cokyakin');
  // Kesin kural: her katman dolu olmalı; ölçülmemiş satırlar boş katmanları doldurabilir ama TAM olamaz
  ['DeepSeek', 'Midjourney', 'Sora', 'Grok'].forEach(function (l) { assert.notStrictEqual(m[l].tierId, 'tam', l); });
  var seen = {}; Object.keys(m).forEach(function (k) { seen[m[k].tierId] = 1; });
  ['tam', 'cokyakin', 'yakin', 'uzak', 'zayif'].forEach(function (t) { assert.ok(seen[t], 'katman boş: ' + t); });
  assert.strictEqual(all.timeStats.tau, 13);
  // eski motor: Gemini ChatGPT'den iyiydi; artık değil
  assert.ok(m.ChatGPT.S > m.Gemini.S + 0.1);
});

// 7b. Yoğun yıllar (tümü 2 yıl içinde): ortak karmalarda sıra = YAYGIN sırası
test('Yoğun yıllar: klasik/gundem sırası YAYGIN sırasıyla aynı', function () {
  var rows = [], list = [], shares = [50, 20, 8, 3, 1.2, 0.5, 0.2, 0.08];
  for (var i = 0; i < shares.length; i++) {
    rows.push(['D' + i, [], 2020 + ((i * 7) % 3), '', 0, 0]);
    list.push(['D' + i, shares[i]]);
  }
  var q = mkQ(list);
  var yay = byLabel(engine.scoreAllRows('yaygin', q, mkPool(rows)));
  ['klasik', 'gundem'].forEach(function (modeId) {
    var c = byLabel(engine.scoreAllRows(modeId, q, mkPool(rows)));
    for (var k = 0; k < shares.length; k++) assert.strictEqual(c['D' + k].rankAll, yay['D' + k].rankAll, modeId + ' D' + k);
  });
});

// 7c. Pareto: her iki eksende kesin üstün satır asla geride değil (rastgele havuzlar)
test('Pareto: iki eksende üstün satır karma modda geride kalmaz', function () {
  var seed = 12345;
  function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
  var dirs = { klasik: ['yaygin', 'eski'], gundem: ['yaygin', 'yeni'], antika: ['nadir', 'eski'], kesif: ['nadir', 'yeni'] };
  for (var t = 0; t < 40; t++) {
    var rows = [], list = [], n = 8 + Math.floor(rnd() * 20);
    for (var i = 0; i < n; i++) {
      rows.push(['P' + i, [], 1900 + Math.floor(rnd() * 120), '', 0, 0]);
      list.push(['P' + i, Math.round((0.1 + rnd() * 40) * 100) / 100]);
    }
    var q = mkQ(list), pool = mkPool(rows);
    Object.keys(dirs).forEach(function (modeId) {
      var res = engine.scoreAllRows(modeId, q, pool).results;
      for (var a = 0; a < n; a++) {
        for (var b = 0; b < n; b++) {
          var sa = list[a][1], sb = list[b][1], ya = rows[a][2], yb = rows[b][2];
          var popBetter = dirs[modeId][0] === 'yaygin' ? sa > sb : sa < sb;
          var timeBetter = dirs[modeId][1] === 'eski' ? ya < yb : ya > yb;
          if (popBetter && timeBetter) {
            assert.ok(res[a].rankAll <= res[b].rankAll, modeId + ' Pareto ihlali');
            assert.ok(BAND_ORDER.indexOf(res[a].tierId) <= BAND_ORDER.indexOf(res[b].tierId), modeId + ' katman Pareto ihlali');
          }
        }
      }
    });
  }
});

// 7d. τ tabanı: 2020–2023 yılları -> τ = 10
test('Zaman ölçeği τ en az 10 yıl', function () {
  var rows = [['A', [], 2020, '', 0, 0], ['B', [], 2021, '', 0, 0], ['C', [], 2022, '', 0, 0], ['D', [], 2023, '', 0, 0]];
  var all = engine.scoreAllRows('yeni', mkQ([]), mkPool(rows));
  assert.strictEqual(all.timeStats.tau, 10);
  var all2 = engine.scoreAllRows('gundem', mkQ([['A', 3], ['B', 2], ['C', 1], ['D', 1]]), mkPool(rows));
  assert.strictEqual(all2.timeStats.tau, 10);
});

// 7e. TAM sayısı mod başına (yaygın 1, nadir 2, eski/yeni 1, karma 3)
test('TAM sayısı mod başına TAM_BY_MODE', function () {
  assert.deepStrictEqual(TAM_BY_MODE, { yaygin: 1, nadir: 2, eski: 1, yeni: 1, klasik: 3, gundem: 3, antika: 3, kesif: 3 });
  var rows = [], list = [];
  for (var i = 0; i < 20; i++) { rows.push(['T' + i, [], 1950 + 3 * i, '', 0, 0]); list.push(['T' + i, 1 + ((i * 7) % 20)]); }
  ALL_MODES.forEach(function (modeId) {
    var all = engine.scoreAllRows(modeId, mkQ(list), mkPool(rows));
    var tam = all.results.filter(function (r) { return r.tierId === 'tam'; }).length;
    assert.strictEqual(tam, TAM_BY_MODE[modeId], modeId);
    // kalan 17-19 satır 4 dilime: her dilim dolu
    ['cokyakin', 'yakin', 'uzak', 'zayif'].forEach(function (b) {
      assert.ok(all.results.some(function (r) { return r.tierId === b; }), modeId + ' boş dilim ' + b);
    });
  });
});

// 7f. Çok yıllı cevaplar (years sütunu): ESKİ en küçük yıl, YENİ asOf'u aşmayan en büyük yıl
test('Çok yıllı cevap: Olimpiyat Paris YENİ 2024 TAM, ESKİ Atina 1896 TAM', function () {
  var pool = {
    id: 'fx_oli', closed: false, yearKind: 'ev-sahipligi',
    cols: ['label', 'aliases', 'year', 'src', 'sl', 'f', 'years'],
    rows: [
      ['Atina', [], 1896, '', 50, 0, [1896, 2004]],
      ['Paris', [], 1900, '', 60, 0, [1900, 1924, 2024]],
      ['Londra', [], 1908, '', 60, 0, [1908, 1948, 2012]],
      ['Tokyo', [], 1964, '', 50, 0, [1964, 2020]],
      ['Los Angeles', [], 1932, '', 40, 0, [1932, 1984, 2028]],
      ['Rio de Janeiro', [], 2016, '', 30, 0],
      ['Pekin', [], 2008, '', 30, 0],
      ['Roma', [], 1960, '', 30, 0]
    ]
  };
  var q = { closed: false, yearKind: 'ev-sahipligi', asOf: '2026-11' };
  var yeni = engine.scoreAllRows('yeni', q, pool);
  var tamY = yeni.results.filter(function (r) { return r.tierId === 'tam'; });
  assert.strictEqual(tamY.length, 1);
  assert.strictEqual(tamY[0].row.label, 'Paris');
  assert.strictEqual(tamY[0].year, 2024);
  assert.strictEqual(byLabel(yeni)['Los Angeles'].year, 1984, '2028 asOf sonrası, sayılmaz');
  var eski = engine.scoreAllRows('eski', q, pool);
  var tamE = eski.results.filter(function (r) { return r.tierId === 'tam'; });
  assert.strictEqual(tamE[0].row.label, 'Atina');
  assert.strictEqual(byLabel(eski).Paris.year, 1900);
  var ans = engine.scoreAnswer({ modeId: 'yeni', question: q, pool: pool, rowIndex: 1 });
  assert.strictEqual(ans.player.year, 2024);
  assert.strictEqual(ans.dots[1].year, 2024);
  assert.strictEqual(ans.dots[1].rank, 1);
  assert.strictEqual(engine.scoreAnswer({ modeId: 'eski', question: q, pool: pool, rowIndex: 1 }).dots[1].year, 1900);
  // gerçek havuz (veri ajanı years sütunu ekledi)
  require('../data/pool/olimpiyat_sehri.js');
  require('../data/q_demo.js');
  var rq = globalThis.PUSULLA_QUESTIONS.filter(function (x) { return x.id === 'olimpiyat_sehri_01'; })[0];
  var rp = globalThis.PUSULLA_POOLS[rq.pool];
  var ry = engine.scoreAllRows('yeni', rq, rp).results.filter(function (r) { return r.tierId === 'tam'; })[0];
  assert.strictEqual(ry.row.label, 'Paris');
  assert.strictEqual(ry.year, 2024);
  var re = engine.scoreAllRows('eski', rq, rp).results.filter(function (r) { return r.tierId === 'tam'; })[0];
  assert.strictEqual(re.row.label, 'Atina');
});

// 7. PAS ve SÜRE DOLDU
test('PAS ve SÜRE DOLDU 0 puan', function () {
  var pas = engine.scoreAnswer({ modeId: 'pas', pass: true });
  assert.strictEqual(pas.points, 0);
  assert.strictEqual(pas.tierId, 'pas');

  var sure = engine.scoreAnswer({ modeId: 'sure', timeout: true });
  assert.strictEqual(sure.points, 0);
  assert.strictEqual(sure.tierId, 'sure');
});

// 9. Kenar durumlar: tek satırlık / eşit paylı pay listesi NaN üretmemeli (smax == smin -> g = 1)
test('Karma popülerlik: tek pay ve eşit paylar NaN üretmez', function () {
  var q1 = { closed: false, share: { real: true, list: [['A', 5]] } };
  var pool1 = { id: 'p', rows: [['A', [], 1990, '', 0, 0], ['B', [], 1980, '', 0, 0]], cols: ['label', 'aliases', 'year', 'src', 'sl', 'f'] };
  var a = engine.scoreAllRows('klasik', q1, pool1);
  a.results.forEach(function (r) { assert.ok(isFinite(r.S), 'S sonlu olmalı'); });
  assert.strictEqual(a.results[0].tierId, 'tam');
  var q2 = { closed: false, share: { real: true, list: [['A', 5], ['B', 5]] } };
  var b = engine.scoreAllRows('antika', q2, pool1);
  b.results.forEach(function (r) { assert.ok(isFinite(r.S), 'S sonlu olmalı'); });
});

// 10. MODE_FIT kesişimi: gerçek sorular (olimpiyat_sehri_01, avrupa_kulubu_01, dk_sampiyon_01)
test('MODE_FIT kesişimi: olimpiyat, avrupa_kulubu, dk_sampiyon', function () {
  require('../data/q_demo.js');
  require('../data/q_demo2.js');
  require('../data/pool/olimpiyat_sehri.js');
  require('../data/pool/avrupa_kulubu.js');
  require('../data/pool/dk_sampiyon.js');
  function findQ(id) {
    return globalThis.PUSULLA_QUESTIONS.filter(function (x) { return x.id === id; })[0];
  }
  var qOli = findQ('olimpiyat_sehri_01');
  var axOli = engine.axesOf(qOli, globalThis.PUSULLA_POOLS[qOli.pool]);
  assert.strictEqual(axOli.modes.indexOf('kesif'), -1, 'olimpiyat kesif olmamalı');
  assert.strictEqual(axOli.modes.indexOf('antika'), -1, 'olimpiyat antika olmamalı');
  assert.strictEqual(axOli.combo, false);
  assert.ok(axOli.modes.indexOf('eski') >= 0 && axOli.modes.indexOf('yeni') >= 0);

  var qAvr = findQ('avrupa_kulubu_01');
  var axAvr = engine.axesOf(qAvr, globalThis.PUSULLA_POOLS[qAvr.pool]);
  assert.strictEqual(axAvr.time, false, 'avrupa_kulubu zaman modları kapalı');
  assert.strictEqual(axAvr.combo, false);
  assert.strictEqual(axAvr.modes.indexOf('eski'), -1);
  assert.strictEqual(axAvr.modes.indexOf('yeni'), -1);

  var qDk = findQ('dk_sampiyon_01');
  var axDk = engine.axesOf(qDk, globalThis.PUSULLA_POOLS[qDk.pool]);
  assert.strictEqual(axDk.time, true);
  assert.ok(axDk.modes.indexOf('eski') >= 0, 'dk_sampiyon eski açık');
  assert.ok(axDk.modes.indexOf('yeni') >= 0, 'dk_sampiyon yeni açık');
  assert.strictEqual(axDk.combo, false);
});

// 11. modesOff: havuz ve soru üzerinde mod kapatma + eksen yeniden hesaplama
test('modesOff: havuz ve soru dizileri modları kapatır ve ekseni günceller', function () {
  var rows = [], list = [];
  for (var i = 0; i < 10; i++) { rows.push(['M' + i, [], 2000 + i, '', 0, 0]); list.push(['M' + i, 20 - i]); }
  var poolOff = mkPool(rows, { modesOff: ['eski', 'klasik', 'antika'] });
  var qBase = mkQ(list, { id: 'tarayici_01' });
  var ax1 = engine.axesOf(qBase, poolOff);
  assert.deepStrictEqual(ax1.modes, ['yaygin', 'nadir', 'yeni', 'gundem', 'kesif']);
  assert.strictEqual(ax1.time, true);
  assert.strictEqual(ax1.pop, true);
  assert.strictEqual(ax1.combo, true);
  assert.strictEqual(ax1.axis, 'B');

  var qOff = mkQ(list, { id: 'tarayici_01', modesOff: ['yeni', 'gundem', 'kesif'] });
  var ax2 = engine.axesOf(qOff, poolOff);
  assert.deepStrictEqual(ax2.modes, ['yaygin', 'nadir']);
  assert.strictEqual(ax2.time, false);
  assert.strictEqual(ax2.combo, false);
  assert.strictEqual(ax2.pop, true);
  assert.strictEqual(ax2.axis, 'P');
});

// 12. filterPool min/maxYear ve axesOf distinctYears çok yıllı satırlarda tüm yılları kullanır
test('filterPool ve distinctYears: rowYears tüm değerleri sayar', function () {
  var pool = {
    id: 'fx_my', closed: false, yearKind: 'yil',
    cols: ['label', 'aliases', 'year', 'src', 'sl', 'f', 'years'],
    rows: [
      ['A', [], 1900, '', 0, 0, [1900, 1924, 2024]],
      ['B', [], 1930, '', 0, 0, [1930, 1950]]
    ]
  };
  var inLate = engine.filterPool(pool, { filter: { minYear: 2020, maxYear: 2025 } });
  assert.strictEqual(inLate.length, 1);
  assert.strictEqual(inLate[0].label, 'A');
  var inMid = engine.filterPool(pool, { filter: { minYear: 1960, maxYear: 2000 } });
  assert.strictEqual(inMid.length, 0, 'aralıkta hiçbir yılı olmayan satır geçmemeli');
  var ax = engine.axesOf({ id: 'tarayici_01', yearKind: 'yil' }, pool);
  assert.strictEqual(ax.distinctYears, 5, '2 satır ama toplam 5 farklı yıl');
  assert.strictEqual(ax.time, true);
});

// 13. Regex ay ayrıştırma (date YYYY-MM) ve normalizeRow date sütunu
test('date sütunu ve ay regexi (YYYY-MM) YENİ skorunda ayırt eder', function () {
  var nr = engine.normalizeRow(['X', [], 2026, '2026-09', 10, 0], ['label', 'aliases', 'year', 'date', 'sl', 'f']);
  assert.strictEqual(nr.date, '2026-09');
  var pool = {
    closed: false, yearKind: 'yayin',
    cols: ['label', 'aliases', 'year', 'date', 'sl', 'f'],
    rows: [
      ['Erken', [], 2026, '2026-02', 50, 0],
      ['Gec', [], 2026, '2026-11', 10, 0],
      ['Eski1', [], 2020, '2020-05', 10, 0],
      ['Eski2', [], 2015, null, 10, 0]
    ]
  };
  var all = engine.scoreAllRows('yeni', { yearKind: 'yayin', asOf: '2026-12' }, pool);
  var m = byLabel(all);
  assert.ok(m.Gec.S > m.Erken.S, '2026-11 skoru 2026-02 skorundan büyük olmalı');
  assert.strictEqual(m.Gec.rankAll, 1);
  assert.strictEqual(m.Gec.tierId, 'tam');
  assert.strictEqual(m.Erken.rankAll, 2);
});

// 14. bestList sıralaması: points desc, rankAll asc (null sona), sl desc
test('scoreAnswer bestList sırası: points desc, rankAll asc, sl desc', function () {
  var rows = [
    ['Nadir1', [], 2000, '', 5, 0],
    ['Nadir2', [], 2001, '', 95, 0],
    ['Orta', [], 2002, '', 50, 0],
    ['Yaygin', [], 2003, '', 90, 0]
  ];
  // NADİR modunda TAM=2: Nadir1 (pay 1 -> rankAll 1, düşük sl=5), Nadir2 (pay 2 -> rankAll 2, yüksek sl=95)
  var q = mkQ([['Nadir1', 1], ['Nadir2', 2], ['Orta', 10], ['Yaygin', 50]]);
  var ans = engine.scoreAnswer({ modeId: 'nadir', question: q, pool: mkPool(rows), rowIndex: 2 });
  assert.strictEqual(ans.best[0].label, 'Nadir1', 'rankAll=1 olan düşük sl satır ilk hedef olmalı');
  assert.strictEqual(ans.best[1].label, 'Nadir2');

  // Aynı puan + null rankAll (sabit) -> sayısal rankAll önce gelir
  var rows2 = [
    ['R1', [], 2000, '', 10, 0],
    ['R2', [], 2001, '', 10, 0],
    ['Pinned', [], 2002, '', 99, 0]
  ];
  var q2 = mkQ([['R1', 50], ['R2', 1]]);
  var ans2 = engine.scoreAnswer({ modeId: 'yaygin', question: q2, pool: mkPool(rows2), rowIndex: 0 });
  assert.strictEqual(ans2.best[0].label, 'R1');
  assert.strictEqual(ans2.best[1].label, 'R2', 'sayısal rankAll null (sabit) satırdan önce');
});

// 7. Gizli satır (f & 16): best/dots/TAM dışında; cevabı her modda sabit ZAYIF, pinned, mesajsız
test('Gizli satır: sıralamada yok, cevabı ZAYIF pinned', function () {
  var names = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6', 'R7', 'R8'];
  var rows7 = names.map(function (n, i) { return [n, [], 2000 + i, '', 10, 0]; });
  rows7.push(['Gizli', [], 1900, '', 10, 16]);
  var list7 = names.map(function (n, i) { return [n, 100 - i * 10]; }).concat([['Gizli', 5000]]);
  var q7 = mkQ(list7);
  var pool7 = mkPool(rows7);
  ALL_MODES.forEach(function (modeId) {
    var all7 = engine.scoreAllRows(modeId, q7, pool7);
    var g = all7.results[8];
    assert.strictEqual(g.row.label, 'Gizli');
    assert.strictEqual(g.tierId, 'zayif', modeId + ' gizli satır ZAYIF');
    assert.strictEqual(g.pinned, true, modeId + ' gizli satır pinned');
    assert.ok(!all7.results.some(function (r) { return r.obscure && r.tierId === 'tam'; }), modeId + ' gizli TAM olmaz');
    var ans = engine.scoreAnswer({ modeId: modeId, question: q7, pool: pool7, rowIndex: 8 });
    assert.strictEqual(ans.tierId, 'zayif', modeId + ' oyuncu gizli satırı: ZAYIF');
    assert.strictEqual(ans.points, 10);
    assert.strictEqual(ans.pinned, true);
    assert.strictEqual(ans.message, null);
    assert.ok(ans.best.every(function (b) { return b.label !== 'Gizli'; }), modeId + ' best gizli içermez');
    assert.ok(ans.dots.every(function (d) { return d.label !== 'Gizli' || d.isPlayer; }), modeId + ' dots gizli içermez');
  });
  var ans0 = engine.scoreAnswer({ modeId: 'yaygin', question: q7, pool: pool7, rowIndex: 0 });
  assert.strictEqual(ans0.dots.length, 8, 'dots yalnız sıralı satırlar');
  assert.strictEqual(ans0.best.length, 3);
  assert.strictEqual(ans0.tierId, 'tam', 'R1 yaygın TAM');
  var tam7 = engine.scoreAllRows('yaygin', q7, pool7).results.filter(function (r) { return r.tierId === 'tam'; });
  assert.strictEqual(tam7.length, 1);
  assert.strictEqual(tam7[0].row.label, 'R1');
});

// 8. Gating: gizli satırlar yıl/pay sayımlarını değiştirmez (kapalı havuzda yılsız gizli satır zamanı bozmaz)
test('Gating: gizli satır eksen sayımlarını değiştirmez', function () {
  var base8 = [];
  var list8 = [];
  for (var i = 0; i < 12; i++) {
    base8.push(['Y' + i, [], 2000 + i, '', 10, 0]);
    list8.push(['Y' + i, 100 - i * 5]);
  }
  list8.push(['Gizli', 900]);
  var q8 = mkQ(list8, { closed: true });
  var axPlain = engine.axesOf(q8, mkPool(base8, { closed: true }));
  var withObs = base8.concat([['Gizli', [], 0, '', 10, 16]]);
  var axObs = engine.axesOf(q8, mkPool(withObs, { closed: true }));
  assert.deepStrictEqual(axObs, axPlain, 'gizli satır eksenleri değiştirmez');
  // yearRatio MODE_FIT filtresinden önce hesaplanır: gizli yılsız satır sayılsaydı 12/13 olurdu
  assert.strictEqual(axObs.yearRatio, 1, 'kapalı havuz: yılsız gizli satır yıl oranını düşürmez');
  assert.strictEqual(axObs.distinctYears, 12);
});

console.log('score_test.js: ' + passed + '/' + total + ' test geçti.');
if (passed !== total) {
  process.exit(1);
}
