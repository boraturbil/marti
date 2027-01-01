(function (root) {
  'use strict';

  var CFG = (root.PUSULLA && root.PUSULLA.config) || (typeof require === 'function' ? require('./config.js') : {});
  var EPOCH = CFG.EPOCH || '2026-12-01';
  var SEED_PREFIX = CFG.SEED_PREFIX || 'pusulla|';
  var QUESTIONS_PER_LEG = CFG.QUESTIONS_PER_ROUND || 5;
  var DAILY_LEGS = CFG.DAILY_LEGS || ['yaygin', 'nadir', 'eski', 'yeni'];
  var QUESTIONS_PER_DAY = DAILY_LEGS.length * QUESTIONS_PER_LEG; // 20
  var BOUNDARY_DAYS = 3;

  function fnv1a(str) {
    var h = 2166136261;
    var s = String(str);
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function parseDayKeyUtcMs(dayKey) {
    var parts = String(dayKey || EPOCH).split('-');
    var y = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    var d = parseInt(parts[2], 10);
    return Date.UTC(y, m - 1, d);
  }

  function dayKeyToEpochDay(dayKey) {
    var epochMs = parseDayKeyUtcMs(EPOCH);
    var dayMs = parseDayKeyUtcMs(dayKey);
    return Math.round((dayMs - epochMs) / 86400000);
  }

  function epochDayToDayKey(epochDay) {
    var ms = parseDayKeyUtcMs(EPOCH) + epochDay * 86400000;
    var dt = new Date(ms);
    var y = dt.getUTCFullYear();
    var m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    var d = String(dt.getUTCDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  /* Oyunun saati: herkes için Türkiye saati (UTC+3, yaz saati yok). Telefonun saat dilimi günü değiştirmez.
   * clockOffset: web sitesinde sunucunun saatinden ölçülen cihaz saati hatası (syncClock). */
  // İngilizce sürüm dünya içindir: orada gün, oyuncunun kendi gece yarısında başlar.
  var EN = Boolean(root.PUSULLA && root.PUSULLA.lang === 'en'), TR_MS = 3 * 3600000, DAY_MS = 86400000, clockOffset = 0;
  function tzMs(ms) { return EN ? -new Date(ms).getTimezoneOffset() * 60000 : TR_MS; }
  function nowMs() { return Date.now() + clockOffset; }
  // Türkiye saatini UTC alanlarında taşıyan tarih (getUTC... ile ya da timeZone: 'UTC' ile okunur)
  function trDate(dateObj) { var ms = dateObj ? dateObj.getTime() : nowMs(); return new Date(ms + tzMs(ms)); }
  function getTodayKey(dateObj) { return trDate(dateObj).toISOString().slice(0, 10); }
  // Türkiye'de gece yarısına kalan süre
  function msToNextDay(dateObj) { return DAY_MS - (trDate(dateObj).getTime() % DAY_MS); }
  /* Cihaz saati yanlış ayarlıysa düzelt: kendi sitemizin yanıtındaki Date başlığı. Telefon uygulaması ve
   * yerel sunucu (localhost) internetsizdir, orada cihaz saati kullanılır. done(gunDegisti) */
  function syncClock(done) {
    var L = root.location;
    if (!L || L.protocol !== 'https:' || L.hostname === 'localhost' || !root.fetch) return;
    var t0 = Date.now();
    root.fetch(L.pathname, { method: 'HEAD', cache: 'no-store', credentials: 'omit' }).then(function (r) {
      var t = Date.parse(r.headers.get('date') || ''), t1 = Date.now();
      if (!r.ok || isNaN(t) || t1 - t0 > 10000) return;
      var off = t + 500 + (Number(r.headers.get('age')) || 0) * 1000 - (t0 + t1) / 2; // başlık saniyeye yuvarlıdır
      if (Math.abs(off) < 5000) return;
      var before = getTodayKey();
      clockOffset = Math.round(off);
      if (done) done(getTodayKey() !== before);
    }).catch(function () { /* bağlantı yok: cihaz saati */ });
  }

  var _cachedEngine = null;
  function getEngine() {
    if (root.PUSULLA && root.PUSULLA.engine) return root.PUSULLA.engine;
    if (_cachedEngine) return _cachedEngine;
    if (typeof require === 'function') {
      try { _cachedEngine = require('./engine.js'); return _cachedEngine; } catch (e) { /* ignore */ }
    }
    return null;
  }

  function resolvePool(q) {
    if (!q || !q.pool) return null;
    if (typeof q.pool === 'string') {
      if (root.PUSULLA && root.PUSULLA.data && root.PUSULLA.data.pools && root.PUSULLA.data.pools[q.pool]) {
        return root.PUSULLA.data.pools[q.pool];
      }
      if (root.PUSULLA_POOLS && root.PUSULLA_POOLS[q.pool]) {
        return root.PUSULLA_POOLS[q.pool];
      }
      return null;
    }
    return q.pool;
  }

  function modesOf(q) {
    if (!q || typeof q !== 'object') return [];
    var eng = getEngine();
    var pool = resolvePool(q);
    if (pool && eng && typeof eng.axesOf === 'function') {
      var info = eng.axesOf(q, pool);
      return (info && Array.isArray(info.modes)) ? info.modes.slice() : [];
    }
    if (Array.isArray(q.modes)) return q.modes.slice();
    var ax = axisOf(q);
    if (ax === 'B') return ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'];
    if (ax === 'T') return ['eski', 'yeni'];
    if (ax === 'P') return ['yaygin', 'nadir'];
    return [];
  }

  function axisOf(q) {
    if (!q || typeof q !== 'object') return 'B';
    var eng = getEngine();
    var pool = resolvePool(q);
    if (pool && eng && typeof eng.axesOf === 'function') {
      var info = eng.axesOf(q, pool);
      return (info && info.axis) ? info.axis : 'N';
    }
    if (q.axis === 'T' || q.axis === 'P' || q.axis === 'B' || q.axis === 'N') return q.axis;
    if (q.axes === 'T' || q.axes === 'P' || q.axes === 'B') return q.axes;
    var hasT = Boolean(q.hasTime);
    var hasP = Boolean(q.hasPop);
    if (!hasT && !hasP && Array.isArray(q.pool)) {
      for (var i = 0; i < q.pool.length; i++) {
        var row = q.pool[i];
        if (row && row.year != null) hasT = true;
        if (row && row.share != null) hasP = true;
        if (hasT && hasP) break;
      }
    }
    if (hasT && hasP) return 'B';
    if (hasT) return 'T';
    if (hasP) return 'P';
    return 'B';
  }

  function sortQuestions(questions) {
    return (questions || []).slice().sort(function (a, b) {
      return String(a.id).localeCompare(String(b.id));
    });
  }

  function computeCycleDays(poolSize) {
    return Math.max(1, Math.floor(poolSize / QUESTIONS_PER_DAY));
  }

  // Bir liste içinden, döngü sınırındaki yasaklı ID'leri arka günlere (day >= safeStart),
  // güvenli ID'leri ise ön günlerden başlayarak yerleştir.
  function placeAcrossDays(items, dayBuckets, maxPerDay, safeStart, forbiddenSet, rng) {
    var W = dayBuckets.length;
    var safeItems = [];
    var laterItems = [];
    for (var i = 0; i < items.length; i++) {
      if (safeStart > 0 && forbiddenSet[items[i].id]) {
        laterItems.push(items[i]);
      } else {
        safeItems.push(items[i]);
      }
    }

    safeItems = shuffle(safeItems, rng);
    laterItems = shuffle(laterItems, rng);

    var cursor = safeStart;
    for (var li = 0; li < laterItems.length; li++) {
      var placed = false;
      for (var tries = 0; tries < W - safeStart; tries++) {
        var idx = safeStart + ((cursor - safeStart + tries) % (W - safeStart));
        if (dayBuckets[idx].length < maxPerDay) {
          dayBuckets[idx].push(laterItems[li]);
          cursor = idx + 1;
          placed = true;
          break;
        }
      }
      if (!placed) {
        safeItems.push(laterItems[li]);
      }
    }

    var sCursor = 0;
    for (var si = 0; si < safeItems.length; si++) {
      for (var t = 0; t < W; t++) {
        var dIdx = (sCursor + t) % W;
        if (dayBuckets[dIdx].length < maxPerDay) {
          dayBuckets[dIdx].push(safeItems[si]);
          sCursor = dIdx + 1;
          break;
        }
      }
    }
  }

  function buildCyclePlan(cycle, sortedQuestions, depth) {
    var N = sortedQuestions.length;
    var W = computeCycleDays(N);
    var rng = mulberry32(fnv1a(SEED_PREFIX + cycle));

    var tList = [];
    var pList = [];
    var bList = [];
    for (var i = 0; i < N; i++) {
      var q = sortedQuestions[i];
      var ax = axisOf(q);
      if (ax === 'N') continue; // hiçbir moda uygun değil
      if (ax === 'T') tList.push(q);
      else if (ax === 'P') pList.push(q);
      else bList.push(q);
    }

    tList = shuffle(tList, rng);
    pList = shuffle(pList, rng);
    bList = shuffle(bList, rng);

    var forbiddenSet = {};
    var safeStart = 0;
    if (W >= BOUNDARY_DAYS * 2 && cycle > 0 && depth < 1) {
      var prev = buildCyclePlan(cycle - 1, sortedQuestions, depth + 1);
      safeStart = BOUNDARY_DAYS;
      for (var pd = Math.max(0, prev.days.length - BOUNDARY_DAYS); pd < prev.days.length; pd++) {
        var pDay = prev.days[pd];
        for (var k = 0; k < pDay.time.length; k++) forbiddenSet[pDay.time[k].id] = true;
        for (var m = 0; m < pDay.pop.length; m++) forbiddenSet[pDay.pop[m].id] = true;
      }
    }

    var timeBuckets = [];
    var popBuckets = [];
    for (var d = 0; d < W; d++) {
      timeBuckets.push([]);
      popBuckets.push([]);
    }

    var halfSlots = QUESTIONS_PER_LEG * 2; // 10 zaman + 10 pay = 20/gün
    var maxTimeTotal = W * halfSlots;
    var maxPopTotal = W * halfSlots;

    var tUsed = tList.slice(0, maxTimeTotal);
    var pUsed = pList.slice(0, maxPopTotal);

    // B havuzundan kalan zaman ve pay yuvalarını doldur
    var timeNeed = maxTimeTotal - tUsed.length;
    var popNeed = maxPopTotal - pUsed.length;

    // B'leri önce döngü sınırı açısından ayır ve time/pop arasında kapasiteye göre dengele
    var tLaterCount = 0;
    for (var ti = 0; ti < tUsed.length; ti++) {
      if (safeStart > 0 && forbiddenSet[tUsed[ti].id]) tLaterCount++;
    }
    var pLaterCount = 0;
    for (var pi = 0; pi < pUsed.length; pi++) {
      if (safeStart > 0 && forbiddenSet[pUsed[pi].id]) pLaterCount++;
    }
    var safeTailCap = safeStart > 0 ? (W - safeStart) * halfSlots : maxTimeTotal;
    var maxBLaterForTime = Math.max(0, Math.min(timeNeed, safeTailCap - tLaterCount));
    var maxBLaterForPop = Math.max(0, Math.min(popNeed, safeTailCap - pLaterCount));

    var bForTime = [];
    var bForPop = [];
    var bSafe = [];
    var bLater = [];
    for (var bi = 0; bi < bList.length; bi++) {
      if (safeStart > 0 && forbiddenSet[bList[bi].id]) bLater.push(bList[bi]);
      else bSafe.push(bList[bi]);
    }

    var bLaterTimeUsed = 0;
    var bLaterPopUsed = 0;
    for (var li2 = 0; li2 < bLater.length; li2++) {
      if (bForTime.length < timeNeed && bLaterTimeUsed < maxBLaterForTime) {
        bForTime.push(bLater[li2]);
        bLaterTimeUsed++;
      } else if (bForPop.length < popNeed && bLaterPopUsed < maxBLaterForPop) {
        bForPop.push(bLater[li2]);
        bLaterPopUsed++;
      } else if (bForTime.length < timeNeed) {
        bForTime.push(bLater[li2]);
      } else if (bForPop.length < popNeed) {
        bForPop.push(bLater[li2]);
      }
    }
    for (var si2 = 0; si2 < bSafe.length; si2++) {
      if (bForTime.length < timeNeed) {
        bForTime.push(bSafe[si2]);
      } else if (bForPop.length < popNeed) {
        bForPop.push(bSafe[si2]);
      }
    }

    placeAcrossDays(tUsed.concat(bForTime), timeBuckets, halfSlots, safeStart, forbiddenSet, rng);
    placeAcrossDays(pUsed.concat(bForPop), popBuckets, halfSlots, safeStart, forbiddenSet, rng);

    var days = [];
    for (var di = 0; di < W; di++) {
      days.push({
        time: timeBuckets[di],
        pop: popBuckets[di]
      });
    }

    return { cycle: cycle, cycleDays: W, days: days };
  }

  function getDailySet(dayKey, questions) {
    var qs = sortQuestions(questions);
    var n = qs.length;
    var epochDay = dayKeyToEpochDay(dayKey);
    var dayNumber = Math.max(1, epochDay + 1);

    if (n === 0) {
      return {
        dayKey: dayKey,
        epochDay: epochDay,
        dayNumber: dayNumber,
        cycle: 0,
        cycleDays: 0,
        yaygin: [],
        nadir: [],
        eski: [],
        yeni: []
      };
    }

    // Küçük havuz fallback (<20 soru)
    if (n < QUESTIONS_PER_DAY) {
      var fallbackRng = mulberry32(fnv1a(SEED_PREFIX + dayKey));
      var shuf = shuffle(qs, fallbackRng);
      var pick5 = function (offset) {
        var out = [];
        for (var i = 0; i < QUESTIONS_PER_LEG; i++) {
          out.push(shuf[(offset + i) % shuf.length]);
        }
        return out;
      };
      return {
        dayKey: dayKey,
        epochDay: epochDay,
        dayNumber: dayNumber,
        cycle: 0,
        cycleDays: 1,
        yaygin: pick5(0),
        nadir: pick5(5),
        eski: pick5(10),
        yeni: pick5(15)
      };
    }

    var W = computeCycleDays(n);
    var cycle = Math.floor(epochDay / W);
    var part = ((epochDay % W) + W) % W;
    var plan = buildCyclePlan(cycle, qs, 0);
    var daySlice = plan.days[part];

    var timeMixed = shuffle(daySlice.time, mulberry32(fnv1a(dayKey + '|time')));
    var popMixed = shuffle(daySlice.pop, mulberry32(fnv1a(dayKey + '|pop')));

    return {
      dayKey: dayKey,
      epochDay: epochDay,
      dayNumber: dayNumber,
      cycle: cycle,
      cycleDays: W,
      yaygin: popMixed.slice(0, QUESTIONS_PER_LEG),
      nadir: popMixed.slice(QUESTIONS_PER_LEG, QUESTIONS_PER_LEG * 2),
      eski: timeMixed.slice(0, QUESTIONS_PER_LEG),
      yeni: timeMixed.slice(QUESTIONS_PER_LEG, QUESTIONS_PER_LEG * 2)
    };
  }

  // ---------------------------------------------------------------------------
  // OYNA: 8 mod x 3 soru = 24 soru/gün, sabit saat yönü rotası.
  // Uygunluk kaynağı yalnızca engine.axesOf(q, pool).modes listesidir.
  // Karma modlara uygun soru sayısı günlük karma ihtiyacından azsa, eksik yuvalar
  // döngü içinde soru tekrar etmeden zaman/pay bacaklarının uygun sorularıyla doldurulur.
  // ---------------------------------------------------------------------------
  var ROUTE = CFG.DAILY_ROUTE || ['yaygin', 'gundem', 'yeni', 'kesif', 'nadir', 'antika', 'eski', 'klasik'];
  var COMBO_LIST = ['gundem', 'kesif', 'antika', 'klasik'];
  var TIME_LIST = ['yeni', 'eski'];
  var POP_LIST = ['yaygin', 'nadir'];
  var FILL_LIST = ['yaygin', 'yeni', 'nadir', 'eski'];
  var PER_MODE = CFG.DAILY_PER_MODE || 3;
  var ROUTE_PER_DAY = ROUTE.length * PER_MODE; // 24
  var COMBO_NEED = 12; // 4 combo mod x 3
  var TIME_NEED = 6;   // eski + yeni
  var POP_NEED = 6;    // yaygin + nadir

  function routeFeasible(w, t, p, b) {
    if (b < COMBO_NEED * w) return false;
    var bLeft = b - COMBO_NEED * w;
    var timeNeed = TIME_NEED * w;
    var popNeed = POP_NEED * w;
    if (t + bLeft < timeNeed) return false;
    var bAfterTime = bLeft - Math.max(0, timeNeed - t);
    return p + bAfterTime >= popNeed;
  }

  function computeRouteCycleDays(t, p, b) {
    var total = t + p + b;
    var w = Math.floor(total / ROUTE_PER_DAY);
    if (b >= COMBO_NEED) {
      while (w > 1 && !routeFeasible(w, t, p, b)) w--;
    }
    return Math.max(1, w);
  }

  function buildRoutePlan(cycle, W, eligible) {
    var rng = mulberry32(fnv1a(SEED_PREFIX + 'r8|' + cycle));
    var shuf = shuffle(eligible, rng);
    // Önce en az moda uygun soruları seç (dar uygunluklu sorular aç kalmasın)
    var ordered = shuf.map(function (item, idx) {
      return { q: item.q, modes: item.modes, modeMap: item.modeMap, ord: idx };
    });
    ordered.sort(function (a, b) {
      if (a.modes.length !== b.modes.length) return a.modes.length - b.modes.length;
      return a.ord - b.ord;
    });

    var used = Object.create(null);
    var modeLists = {};
    for (var r = 0; r < ROUTE.length; r++) modeLists[ROUTE[r]] = [];
    var totalAssigned = 0;

    function hasCandidate(m) {
      for (var i = 0; i < ordered.length; i++) {
        if (!used[ordered[i].q.id] && ordered[i].modeMap[m]) return true;
      }
      return false;
    }

    function pickOne(m) {
      for (var i = 0; i < ordered.length; i++) {
        var it = ordered[i];
        if (!used[it.q.id] && it.modeMap[m]) {
          used[it.q.id] = true;
          modeLists[m].push(it.q);
          totalAssigned++;
          return true;
        }
      }
      return false;
    }

    function fillRoundRobin(modesArr, capPerMode) {
      var progress = true;
      while (progress) {
        progress = false;
        for (var mi = 0; mi < modesArr.length; mi++) {
          var m = modesArr[mi];
          if (modeLists[m].length < capPerMode && pickOne(m)) {
            progress = true;
          }
        }
      }
    }

    var baseCap = PER_MODE * W;
    // 1. Karma bacakları: yalnız karma uygun sorularla (tekrar yok)
    var comboOrder = shuffle(COMBO_LIST, rng);
    fillRoundRobin(comboOrder, baseCap);

    // 2. Temel zaman ve pay bacakları
    fillRoundRobin(TIME_LIST, baseCap);
    fillRoundRobin(POP_LIST, baseCap);

    // 3. Karma açığı (veya diğer açıklar): tekrar yerine kalan uygun sorularla zaman/pay bacaklarına doldur
    var targetTotal = Math.min(ROUTE_PER_DAY * W, ordered.length);
    while (totalAssigned < targetTotal) {
      var bestMode = null;
      var bestLen = Infinity;
      for (var fi = 0; fi < FILL_LIST.length; fi++) {
        var fm = FILL_LIST[fi];
        if (modeLists[fm].length < bestLen && hasCandidate(fm)) {
          bestLen = modeLists[fm].length;
          bestMode = fm;
        }
      }
      if (!bestMode) {
        for (var ci = 0; ci < comboOrder.length; ci++) {
          var cm = comboOrder[ci];
          if (modeLists[cm].length < bestLen && hasCandidate(cm)) {
            bestLen = modeLists[cm].length;
            bestMode = cm;
          }
        }
      }
      if (!bestMode || !pickOne(bestMode)) break;
    }

    // 4. Günlere dengeli dağıt (her gün eşit toplam soru ve mod başına dengeli dağılım)
    var days = [];
    for (var d = 0; d < W; d++) {
      var dl = {};
      for (var ri = 0; ri < ROUTE.length; ri++) dl[ROUTE[ri]] = [];
      days.push({ legs: dl, total: 0 });
    }
    for (var r2 = 0; r2 < ROUTE.length; r2++) {
      var modeId = ROUTE[r2];
      var mList = shuffle(modeLists[modeId], rng);
      for (var qi = 0; qi < mList.length; qi++) {
        var bestDay = 0;
        for (var di = 1; di < W; di++) {
          var curM = days[di].legs[modeId].length;
          var bestM = days[bestDay].legs[modeId].length;
          if (curM < bestM || (curM === bestM && days[di].total < days[bestDay].total)) {
            bestDay = di;
          }
        }
        days[bestDay].legs[modeId].push(mList[qi]);
        days[bestDay].total++;
      }
    }

    return days;
  }

  function getDailyRoute(dayKey, questions) {
    var qs = sortQuestions(questions);
    var n = qs.length;
    var epochDay = dayKeyToEpochDay(dayKey);
    var dayNumber = Math.max(1, epochDay + 1);
    var legs = {};
    for (var r = 0; r < ROUTE.length; r++) legs[ROUTE[r]] = [];
    var base = { dayKey: dayKey, epochDay: epochDay, dayNumber: dayNumber, cycle: 0, cycleDays: 0, order: ROUTE.slice(), legs: legs };
    if (n === 0) return base;

    var eligible = [];
    var cCount = 0, tOnly = 0, pOnly = 0, tpCount = 0;
    for (var i = 0; i < n; i++) {
      var mList = modesOf(qs[i]);
      if (!mList.length) continue;
      var mMap = Object.create(null);
      var hasC = false, hasT = false, hasP = false;
      for (var mi = 0; mi < mList.length; mi++) {
        var mid = mList[mi];
        mMap[mid] = true;
        if (mid === 'klasik' || mid === 'gundem' || mid === 'antika' || mid === 'kesif') hasC = true;
        else if (mid === 'eski' || mid === 'yeni') hasT = true;
        else if (mid === 'yaygin' || mid === 'nadir') hasP = true;
      }
      eligible.push({ q: qs[i], modes: mList, modeMap: mMap });
      if (hasC) cCount++;
      else if (hasT && hasP) tpCount++;
      else if (hasT) tOnly++;
      else if (hasP) pOnly++;
    }

    if (eligible.length === 0) return base;

    var W;
    if (cCount >= COMBO_NEED) {
      W = Math.floor(eligible.length / ROUTE_PER_DAY);
      while (W > 1) {
        var cLeft = cCount - COMBO_NEED * W;
        if (cLeft >= 0) {
          var tNeed = TIME_NEED * W;
          var pNeed = POP_NEED * W;
          var flex = tpCount + cLeft;
          if (tOnly + flex >= tNeed && pOnly + (flex - Math.max(0, tNeed - tOnly)) >= pNeed) break;
        }
        W--;
      }
      W = Math.max(1, W);
    } else {
      W = Math.max(1, Math.floor(eligible.length / ROUTE_PER_DAY));
    }

    var cycle = Math.floor(epochDay / W);
    var part = ((epochDay % W) + W) % W;
    var planDays = buildRoutePlan(cycle, W, eligible);
    var dayLegs = planDays[part].legs;

    for (var ri = 0; ri < ROUTE.length; ri++) {
      var rm = ROUTE[ri];
      legs[rm] = shuffle(dayLegs[rm], mulberry32(fnv1a(dayKey + '|' + rm)));
    }

    base.cycle = cycle;
    base.cycleDays = W;
    return base;
  }

  var daily = {
    fnv1a: fnv1a,
    mulberry32: mulberry32,
    shuffle: shuffle,
    axisOf: axisOf,
    modesOf: modesOf,
    computeCycleDays: computeCycleDays,
    dayKeyToEpochDay: dayKeyToEpochDay,
    epochDayToDayKey: epochDayToDayKey,
    getTodayKey: getTodayKey,
    nowMs: nowMs,
    trDate: trDate,
    msToNextDay: msToNextDay,
    syncClock: syncClock,
    getDailySet: getDailySet,
    getDailyRoute: getDailyRoute,
    computeRouteCycleDays: computeRouteCycleDays
  };

  root.PUSULLA = root.PUSULLA || {};
  root.PUSULLA.daily = daily;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = daily;
  }
})(typeof window !== 'undefined' ? window : globalThis);
