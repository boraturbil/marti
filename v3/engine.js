(function (root) {
  'use strict';

  var CFG = (root.PUSULLA && root.PUSULLA.config) ||
    (typeof require === 'function' ? require('./config.js') : {});

  var TIERS = CFG.TIERS || [
    { id: 'tam',      label: 'TAM İSABET', points: 100, emoji: '🟨', cssVar: '--tier-tam' },
    { id: 'cokyakin', label: 'ÇOK YAKIN',   points: 70,  emoji: '🟪', cssVar: '--tier-cokyakin' },
    { id: 'yakin',    label: 'YAKIN',       points: 50,  emoji: '🟩', cssVar: '--tier-yakin' },
    { id: 'uzak',     label: 'UZAK',        points: 30,  emoji: '🟦', cssVar: '--tier-uzak' },
    { id: 'zayif',    label: 'ZAYIF',       points: 10,  emoji: '🟥', cssVar: '--tier-zayif' }
  ];

  var TIER_MAP = CFG.TIER_MAP || {};
  if (!TIER_MAP.tam) {
    for (var ti = 0; ti < TIERS.length; ti++) {
      TIER_MAP[TIERS[ti].id] = TIERS[ti];
    }
  }

  var PASS_TIER = CFG.PASS_TIER || { id: 'pas', label: 'PAS', points: 0, emoji: '⬜', cssVar: '--tier-pas' };
  var TIMEOUT_TIER = CFG.TIMEOUT_TIER || { id: 'sure', label: 'SÜRE DOLDU', points: 0, emoji: '⬜', cssVar: '--tier-sure' };

  var ERAS = CFG.ERAS || [
    { id: 'antik',        name: 'Antik Çağ',    min: -Infinity, max: 499 },
    { id: 'ortacag',      name: 'Orta Çağ',     min: 500,       max: 1449 },
    { id: 'erken_modern', name: 'Erken Modern', min: 1450,      max: 1799 },
    { id: 'sanayi',       name: 'Sanayi Çağı',  min: 1800,      max: 1899 },
    { id: 'yy20_basi',    name: '20. YY Başı',  min: 1900,      max: 1949 },
    { id: 'elektronik',   name: 'Elektronik',   min: 1950,      max: 1989 },
    { id: 'dijital',      name: 'Dijital Çağ',  min: 1990,      max: 2009 },
    { id: 'akilli',       name: 'Akıllı Çağ',   min: 2010,      max: Infinity },
    { id: 'simdi',        name: 'Şimdi',        min: null,      max: null }
  ];

  function normalizeRow(row, cols) {
    if (!row) return null;
    if (!Array.isArray(row)) {
      return {
        label: row.label,
        aliases: row.aliases || [],
        year: row.year !== undefined ? row.year : null,
        years: Array.isArray(row.years) ? row.years : null,
        date: row.date || null,
        src: row.src || null,
        sl: typeof row.sl === 'number' ? row.sl : 0,
        f: typeof row.f === 'number' ? row.f : 0,
        tag: row.tag || null,
        tags: row.tags || null,
        info: row.info || null
      };
    }
    var c = cols || ['label', 'aliases', 'year', 'src', 'sl', 'f'];
    var obj = {
      label: null,
      aliases: [],
      year: null,
      years: null,
      date: null,
      src: null,
      sl: 0,
      f: 0,
      tag: null,
      tags: null,
      info: null
    };
    for (var i = 0; i < c.length; i++) {
      if (i < row.length) {
        obj[c[i]] = row[i];
      }
    }
    if (!Array.isArray(obj.aliases)) obj.aliases = [];
    if (obj.date === undefined) obj.date = null;
    if (typeof obj.sl !== 'number') obj.sl = 0;
    if (typeof obj.f !== 'number') obj.f = 0;
    return obj;
  }

  function getPoolRows(pool) {
    if (!pool) return [];
    var raw = Array.isArray(pool) ? pool : (pool.rows || []);
    var cols = (!Array.isArray(pool) && pool.cols) ? pool.cols : null;
    var out = new Array(raw.length);
    for (var i = 0; i < raw.length; i++) {
      out[i] = normalizeRow(raw[i], cols);
    }
    return out;
  }

  function filterPool(pool, q) {
    var rows = getPoolRows(pool);
    if (!q || !q.filter) return rows;
    var f = q.filter;
    var out = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (!r) continue;
      var hasMin = f.minYear !== undefined && f.minYear !== null;
      var hasMax = f.maxYear !== undefined && f.maxYear !== null;
      if (hasMin || hasMax) {
        var ys = rowYears(r);
        var inRange = false;
        for (var yi = 0; yi < ys.length; yi++) {
          if ((!hasMin || ys[yi] >= f.minYear) && (!hasMax || ys[yi] <= f.maxYear)) {
            inRange = true;
            break;
          }
        }
        if (!inRange) continue;
      }
      if (f.tag !== undefined && f.tag !== null) {
        var hasTag = r.tag === f.tag || (Array.isArray(r.tags) && r.tags.indexOf(f.tag) !== -1);
        if (!hasTag) continue;
      }
      out.push(r);
    }
    return out;
  }

  function eraInfo(year) {
    if (year === null || year === undefined || typeof year !== 'number' || isNaN(year)) {
      for (var s = 0; s < ERAS.length; s++) {
        if (ERAS[s].id === 'simdi') return ERAS[s];
      }
      return { id: 'simdi', name: 'Şimdi', min: null, max: null };
    }
    for (var i = 0; i < ERAS.length; i++) {
      var e = ERAS[i];
      if (e.min === null || e.max === null) continue;
      if (year >= e.min && year <= e.max) return e;
    }
    return ERAS[ERAS.length - 1];
  }

  function eraOf(year) {
    return eraInfo(year).id;
  }

  // ---------------------------------------------------------------------------
  // Puanlama v2 (v3/rev/PUANLAMA_V2.md, kullanıcı onayı 2026-11-29).
  // Pay listesindeki her kayıt ölçülmüş gerçek veri kabul edilir (kullanıcı kararı: kaynak etiketi yok).
  // real === false olan liste (EST/C eski yer tutucular) hiç kullanılmaz.
  // ---------------------------------------------------------------------------
  var POP_MIN_KNOWN = CFG.POP_MIN_KNOWN || 8;
  var POP_MIN_COVERAGE = CFG.POP_MIN_COVERAGE !== undefined ? CFG.POP_MIN_COVERAGE : 0.6;
  var COMBO_MIN_ROWS = CFG.COMBO_MIN_ROWS || 8;
  var POP_GATE_TOP = CFG.POP_GATE_TOP || 30;
  var TIME_MIN_DISTINCT_YEARS = CFG.TIME_MIN_DISTINCT_YEARS || 4;
  var TIME_TAU_MIN = CFG.TIME_TAU_MIN || 10;
  var COMBO_WEIGHTS = CFG.COMBO_WEIGHTS || { klasik: [0.7, 0.3], gundem: [0.7, 0.3], antika: [0.5, 0.5], kesif: [0.5, 0.5] };
  var PIN_TIER = CFG.PIN_TIER || { yaygin: 'zayif', nadir: 'yakin', klasik: 'zayif', gundem: 'zayif', antika: 'uzak', kesif: 'uzak', eski: 'zayif', yeni: 'zayif' };
  var TAM_BY_MODE = CFG.TAM_BY_MODE || { yaygin: 1, nadir: 2, eski: 1, yeni: 1, klasik: 3, gundem: 3, antika: 3, kesif: 3 };
  function tamCount(modeId) { var c = TAM_BY_MODE[modeId]; return c > 0 ? c : 3; }

  // Çok yıllı cevaplar (ör. Olimpiyat: Paris 1900/1924/2024): isteğe bağlı havuz sütunu `years`.
  // ESKİ yönünde en küçük yıl, YENİ yönünde asOf'u aşmayan en büyük yıl kullanılır; yoksa `year`.
  function rowYears(row) {
    if (!row) return [];
    var out = [];
    if (Array.isArray(row.years)) {
      for (var i = 0; i < row.years.length; i++) {
        if (typeof row.years[i] === 'number' && !isNaN(row.years[i])) out.push(row.years[i]);
      }
    }
    if (!out.length && typeof row.year === 'number' && !isNaN(row.year)) out.push(row.year);
    return out;
  }
  function isMultiYear(row) {
    return Array.isArray(row.years) && rowYears(row).length > 1;
  }
  function hasYear(row) {
    return rowYears(row).length > 0;
  }
  function effYear(row, dir, asOfYear) {
    var ys = rowYears(row);
    if (!ys.length) return null;
    var lo = Math.min.apply(null, ys);
    if (dir !== 'yeni') return lo;
    var best = null;
    for (var i = 0; i < ys.length; i++) {
      if (ys[i] <= asOfYear && (best === null || ys[i] > best)) best = ys[i];
    }
    return best === null ? lo : best;
  }

  function shareListUsable(shareObj) {
    if (!shareObj || !Array.isArray(shareObj.list)) return false;
    if (shareObj.real === true) return true;
    // eski fikstürler: real alanı yok, estimated === true
    return shareObj.real === undefined && shareObj.estimated === true;
  }

  // Gizli satır (f & 16): geçerli cevap, ama hiçbir sıralamada, istatistikte, en iyi/örnekte görünmez.
  function isObscure(row) {
    return Boolean(row && (row.f & 16));
  }

  function axesOf(q, pool) {
    var rows = filterPool(pool, q).filter(function (r) { return !isObscure(r); });
    var closed = Boolean((q && q.closed !== undefined) ? q.closed : (pool && pool.closed));
    var yearKind = (q && q.yearKind !== undefined) ? q.yearKind : ((pool && pool.yearKind) || null);

    var withYear = 0;
    var distinct = Object.create(null);
    var nDistinct = 0;
    for (var i = 0; i < rows.length; i++) {
      var rys = rowYears(rows[i]);
      if (rys.length > 0) {
        withYear++;
        for (var yi = 0; yi < rys.length; yi++) {
          var dy = rys[yi];
          if (!distinct[dy]) { distinct[dy] = true; nDistinct++; }
        }
      }
    }
    var yearRatio = rows.length > 0 ? (withYear / rows.length) : 0;
    var hasTime = Boolean(yearKind) && rows.length > 0 && (closed ? (withYear === rows.length) : (yearRatio >= 0.90)) &&
      nDistinct >= TIME_MIN_DISTINCT_YEARS;

    // Pay ekseni: ölçülmüş paya eşlenen satır sayısı ve havuz kapsamı (PUANLAMA_V2 §6)
    var lookup = buildShareLookup(q);
    var knownCount = countCertain(rows, 'yaygin', lookup);
    var knownWithYear = countCertain(rows, 'klasik', lookup);
    // Kapsam yalnız en bilinen (sl) POP_GATE_TOP satır üzerinden (kullanıcı kararı 2026-11-29): havuz büyüyünce
    // ölçülmemiş nadir satırlar modu kapatmaz; onlar geçerli kalır ama belirsizdir (asla TAM olmaz).
    var topRows = rows.slice().sort(function (a, b) { return (b.sl || 0) - (a.sl || 0); }).slice(0, POP_GATE_TOP);
    var coverage = topRows.length > 0 ? countCertain(topRows, 'yaygin', lookup) / topRows.length : 0;
    var hasPop = knownCount >= POP_MIN_KNOWN && coverage >= POP_MIN_COVERAGE;
    var hasCombo = hasTime && hasPop && knownWithYear >= COMBO_MIN_ROWS;

    var modes = [];
    if (hasPop) {
      if (countCertain(rows, 'yaygin', lookup) >= tamCount('yaygin') + 4) modes.push('yaygin');
      if (countCertain(rows, 'nadir', lookup) >= tamCount('nadir') + 4) modes.push('nadir');
    }
    if (hasTime) modes.push('eski', 'yeni');
    if (hasCombo) {
      var combos = ['klasik', 'gundem', 'antika', 'kesif'];
      for (var ci = 0; ci < combos.length; ci++) {
        if (countCertain(rows, combos[ci], lookup) >= tamCount(combos[ci]) + 4) modes.push(combos[ci]);
      }
    }

    // (a) MODE_FIT kesişimi (kullanıcı kararı 2026-11-29): haritada yoksa yalnız yaygın/nadir
    if (CFG.MODE_FIT && typeof CFG.MODE_FIT === 'object') {
      var qid = q && q.id;
      var fit = (qid && Object.prototype.hasOwnProperty.call(CFG.MODE_FIT, qid))
        ? CFG.MODE_FIT[qid]
        : ['yaygin', 'nadir'];
      if (Array.isArray(fit)) {
        modes = modes.filter(function (m) { return fit.indexOf(m) >= 0; });
      }
    }

    // (b) havuz veya soru üzerindeki modesOff dizileri listedeki modları kapatır
    var off = Object.create(null);
    var hasOff = false;
    if (pool && Array.isArray(pool.modesOff)) {
      for (var pi = 0; pi < pool.modesOff.length; pi++) { off[pool.modesOff[pi]] = true; hasOff = true; }
    }
    if (q && Array.isArray(q.modesOff)) {
      for (var qi = 0; qi < q.modesOff.length; qi++) { off[q.modesOff[qi]] = true; hasOff = true; }
    }
    if (hasOff) {
      modes = modes.filter(function (m) { return !off[m]; });
    }

    // Filtrelenmiş modlara göre eksen bayraklarını yeniden hesapla
    hasTime = modes.indexOf('eski') >= 0 || modes.indexOf('yeni') >= 0;
    hasPop = modes.indexOf('yaygin') >= 0 || modes.indexOf('nadir') >= 0;
    hasCombo = modes.indexOf('klasik') >= 0 || modes.indexOf('gundem') >= 0 ||
      modes.indexOf('antika') >= 0 || modes.indexOf('kesif') >= 0;
    // axis 'B' = karma modlara uygun (günlük rota B'yi karma bacaklarına verir)
    var axis = hasCombo ? 'B' : (hasTime ? 'T' : (hasPop ? 'P' : null));

    return {
      time: hasTime,
      pop: hasPop,
      combo: hasCombo,
      axis: axis,
      modes: modes,
      yearRatio: yearRatio,
      distinctYears: nDistinct,
      knownCount: knownCount,
      knownWithYear: knownWithYear,
      coverage: coverage
    };
  }

  function tierById(id) {
    return TIER_MAP[id] || TIER_MAP.zayif;
  }

  function tierFromPoints(points) {
    if (points >= 100) return tierById('tam');
    if (points >= 70) return tierById('cokyakin');
    if (points >= 50) return tierById('yakin');
    if (points >= 30) return tierById('uzak');
    if (points >= 10) return tierById('zayif');
    return PASS_TIER;
  }

  function parseAsOfYear(q, pool) {
    var asOf = (q && q.asOf) || (pool && pool.asOf) || '2026-11';
    var m = String(asOf).match(/^(\d{4})/);
    return m ? parseInt(m[1], 10) : 2026;
  }

  // a, b: { y: etkin yıl, date }
  function compareTimeAsc(a, b) {
    if (a.y !== b.y) return a.y - b.y;
    if (a.date && b.date && a.date !== b.date) {
      return a.date < b.date ? -1 : 1;
    }
    return 0;
  }

  function buildShareLookup(q) {
    var map = Object.create(null);
    var shareObj = q && q.share;
    var list = shareListUsable(shareObj) ? shareObj.list : [];
    var entries = [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var lbl = Array.isArray(item) ? item[0] : (item && item.label);
      var sh = Array.isArray(item) ? item[1] : (item && item.share);
      // pay <= 0 ölçülmüş sinyal sayılmaz (log ölçeği)
      if (lbl != null && typeof sh === 'number' && isFinite(sh) && sh > 0) {
        entries.push({ label: String(lbl), key: trLower(String(lbl)), share: sh });
      }
    }
    for (var j = 0; j < entries.length; j++) {
      var rank = 1;
      for (var k = 0; k < entries.length; k++) {
        if (entries[k].share > entries[j].share) rank++;
      }
      entries[j].rankP = rank;
      if (!map[entries[j].key]) map[entries[j].key] = entries[j];
    }
    return { map: map, count: entries.length };
  }

  // Türkçe küçük harf (tr-TR) önbellekli: aynı etiket günlük rota kurulurken binlerce kez soruluyordu
  // (Oyna'dan sonra ~3 sn donma, 2026-12-05). Sonuç toLocaleLowerCase('tr-TR') ile birebir aynı.
  var lowerMemo = Object.create(null);
  function trLower(s) {
    var v = lowerMemo[s];
    // tr-TR yalnız I / İ / birleşik nokta (U+0307) için farklıdır; gerisinde düz toLowerCase aynı sonucu çok daha hızlı verir
    if (v === undefined) v = lowerMemo[s] = /[Iİ̇]/.test(s) ? s.toLocaleLowerCase('tr-TR') : s.toLowerCase();
    return v;
  }

  function getShareEntry(lookup, row) {
    if (!row || !row.label) return null;
    return lookup.map[trLower(String(row.label))] || null;
  }

  function timePoint(row, dir, asOfYear) {
    var y = effYear(row, dir, asOfYear);
    if (y === null) return null;
    return { y: y, date: isMultiYear(row) ? null : (row.date || null) };
  }

  function fracYear(row, dir, asOfYear) {
    var y = effYear(row, dir, asOfYear);
    if (y > asOfYear) return asOfYear;
    var m = (!isMultiYear(row) && row.date) ? String(row.date).match(/^-?\d{1,4}-(\d{2})/) : null;
    if (m) {
      var mo = parseInt(m[1], 10);
      if (mo >= 1 && mo <= 12) y += (mo - 0.5) / 12;
    }
    return y;
  }

  // dir: zaman yönü ('eski' | 'yeni'); çok yıllı satırların etkin yılı yöne göre seçilir
  function computeTimeStats(rows, q, pool, dir) {
    var closed = Boolean((q && q.closed !== undefined) ? q.closed : (pool && pool.closed));
    var asOfYear = parseAsOfYear(q, pool);
    var d = dir === 'yeni' ? 'yeni' : 'eski';
    var points = [];
    var ys = [];
    for (var i = 0; i < rows.length; i++) {
      if (hasYear(rows[i])) {
        points.push(timePoint(rows[i], d, asOfYear));
        ys.push(fracYear(rows[i], d, asOfYear));
      }
    }
    ys.sort(function (a, b) { return a - b; });
    var n = ys.length;
    function pct(f) { return ys[Math.max(0, Math.ceil(f * n) - 1)]; }
    var tau = n ? Math.max(TIME_TAU_MIN, pct(0.95) - pct(0.05)) : TIME_TAU_MIN;
    return {
      closed: closed,
      asOfYear: asOfYear,
      dir: d,
      points: points,
      ymin: n ? ys[0] : Infinity,
      ymax: n ? ys[n - 1] : -Infinity,
      tau: tau
    };
  }

  function rankTime(row, ts) {
    var me = timePoint(row, ts.dir, ts.asOfYear);
    if (!me) return null;
    var rank = 1;
    for (var i = 0; i < ts.points.length; i++) {
      var cmp = compareTimeAsc(ts.points[i], me);
      if (ts.dir === 'eski' && cmp < 0) rank++;
      if (ts.dir === 'yeni' && cmp > 0) rank++;
    }
    return rank;
  }

  // Eksen iyilikleri [0,1] (PUANLAMA_V2 §3)
  function popStats(rows, shareLookup) {
    var smax = -Infinity, smin = Infinity;
    for (var i = 0; i < rows.length; i++) {
      var e = getShareEntry(shareLookup, rows[i]);
      if (e) {
        if (e.share > smax) smax = e.share;
        if (e.share < smin) smin = e.share;
      }
    }
    return { smax: smax, smin: smin };
  }
  function goodPop(s, ps) {
    return 1 + Math.log(s / ps.smax) / Math.log(ps.smax / (ps.smin / 2));
  }
  function goodRare(s, ps) {
    return Math.log(2 * ps.smax / s) / Math.log(2 * ps.smax / ps.smin);
  }
  function goodTime(row, dir, ts) {
    var y = fracYear(row, dir, ts.asOfYear);
    var target = dir === 'eski' ? ts.ymin : ts.ymax;
    return Math.max(0, 1 - Math.abs(target - y) / ts.tau);
  }

  function modeShape(modeId) {
    switch (modeId) {
      case 'yaygin': return { pop: 'yaygin', time: null };
      case 'nadir':  return { pop: 'nadir', time: null };
      case 'eski':   return { pop: null, time: 'eski' };
      case 'yeni':   return { pop: null, time: 'yeni' };
      case 'klasik': return { pop: 'yaygin', time: 'eski' };
      case 'gundem': return { pop: 'yaygin', time: 'yeni' };
      case 'antika': return { pop: 'nadir', time: 'eski' };
      case 'kesif':  return { pop: 'nadir', time: 'yeni' };
      default:       return { pop: 'yaygin', time: null };
    }
  }

  function isRowCertain(row, shape, shareLookup) {
    if (shape.pop && !getShareEntry(shareLookup, row)) return false;
    if (shape.time && !hasYear(row)) return false;
    return true;
  }

  function countCertain(rows, modeId, shareLookup) {
    var shape = modeShape(modeId);
    var c = 0;
    for (var i = 0; i < rows.length; i++) {
      if (isRowCertain(rows[i], shape, shareLookup)) c++;
    }
    return c;
  }

  // Satır başına: kesin mi (mod için gereken değer ölçülmüş mü), skor S ve ikincil anahtar
  function evalRow(row, modeId, shape, shareLookup, ps, ts) {
    var e = getShareEntry(shareLookup, row);
    var yOk = hasYear(row);
    var out = {
      share: e ? e.share : null,
      rankP: e ? e.rankP : null,
      rankT: yOk ? rankTime(row, ts) : null,
      // puanlanan (gösterilecek) yıl: çok yıllı satırda moda göre seçilen yıl
      year: yOk ? effYear(row, shape.time || 'eski', ts.asOfYear) : null,
      entry: e,
      certain: true,
      S: 0,
      sec: 0
    };
    if (!isRowCertain(row, shape, shareLookup)) {
      out.certain = false;
      return out;
    }
    var gPop = shape.pop ? (shape.pop === 'yaygin' ? goodPop(e.share, ps) : goodRare(e.share, ps)) : 0;
    var gT = shape.time ? goodTime(row, shape.time, ts) : 0;
    var yv = yOk ? fracYear(row, ts.dir, ts.asOfYear) : null;
    if (shape.pop && shape.time) {
      var w = COMBO_WEIGHTS[modeId] || [0.5, 0.5];
      out.S = w[0] * gPop + w[1] * gT;
      // ikincil (yalnız TAM sınırındaki eşitlikte belirleyici): ortak karmalarda yüksek pay,
      // antika daha eski, keşif daha yeni yıl
      if (shape.pop === 'yaygin') out.sec = e.share;
      else out.sec = shape.time === 'eski' ? -yv : yv;
    } else if (shape.pop) {
      out.S = gPop;
      // yaygın: daha yeni yıl; nadir: daha düşük sl
      out.sec = shape.pop === 'yaygin' ? (yOk ? yv : -Infinity) : -(typeof row.sl === 'number' ? row.sl : 0);
    } else {
      // Yalnız zaman modunda skor 0'a kırpılmaz: tek bir uç yıl (ör. MÖ 776) diğer bütün cevapları 0'a yığıp
      // sırayı yıl yerine ünlülüğe (sl) bırakıyordu (2027-01-01: Kırkpınar 1346 < Wimbledon 1877).
      var tgt = shape.time === 'eski' ? ts.ymin : ts.ymax;
      out.S = 1 - Math.abs(tgt - yv) / ts.tau;
      out.sec = e ? e.share : -1; // yüksek ölçülmüş pay önce, sonra sl
    }
    out.gPop = gPop;
    out.gT = gT;
    return out;
  }

  // Kullanıcı kuralı: TAM sayısı TAM_BY_MODE; kalan kesin satırlar 4 EŞİT dilime bölünür
  // (ÇOK YAKIN / YAKIN / UZAK / ZAYIF). Kesin olmayan satırlar PIN_TIER'e sabitlenir, dilim tüketmez.
  // Eşit S = eşit sıra (yarışma sıralaması); TAM sınırını aşan eşitlik ikincil anahtarla kesilir.
  function applyRankTiers(results, modeId) {
    var n = results.length;
    if (!n) return;
    var cert = [];
    for (var i = 0; i < n; i++) if (results[i].certain) cert.push(i);
    cert.sort(function (a, b) {
      var ra = results[a], rb = results[b];
      if (Math.abs(ra.S - rb.S) > 1e-9) return rb.S - ra.S;
      if (ra.sec !== rb.sec) return (rb.sec > ra.sec) ? 1 : -1;
      var sa = ra.row.sl || 0, sb = rb.row.sl || 0;
      if (sa !== sb) return sb - sa;
      return a - b;
    });
    var T = tamCount(modeId);
    var pos = 0;
    var ranks = new Array(cert.length);
    var isTam = new Array(cert.length);
    for (var p = 0; p < cert.length; p++) {
      var cur = results[cert[p]];
      var prev = p > 0 ? results[cert[p - 1]] : null;
      var tieS = prev && Math.abs(prev.S - cur.S) <= 1e-9;
      // Aynı pay kaydına düşen satırlar (Chrome / Google Chrome) aynı cevaptır: tek yer kaplar
      if (tieS && cur.entry && cur.entry === prev.entry) {
        ranks[p] = ranks[p - 1];
        isTam[p] = isTam[p - 1];
        continue;
      }
      pos++;
      if (pos <= T) {
        ranks[p] = tieS ? ranks[p - 1] : pos;
        isTam[p] = true;
      } else if (pos === T + 1) {
        ranks[p] = T + 1;
        isTam[p] = false;
      } else {
        ranks[p] = (tieS && !isTam[p - 1]) ? ranks[p - 1] : pos;
        isTam[p] = false;
      }
    }
    // KESİN KURAL (kullanıcı 2026-11-29): her soruda her katmanda en az bir cevap olmalı.
    // Dilim sıra numarasıyla değil yer (slot) sırasıyla atanır; eşitlikler dilim atlatmaz.
    // Kesin satırlar 4 dilimi dolduramıyorsa kesin olmayanlar (pay/yıl bilinmeyen) S ve sl'ye
    // göre sıralanıp kuyruğa eklenir ve dilimlere katılır.
    var slotOf = new Array(cert.length);
    var sp = 0;
    for (var s1 = 0; s1 < cert.length; s1++) {
      var c1 = results[cert[s1]], p1 = s1 > 0 ? results[cert[s1 - 1]] : null;
      // eşit S (ve aynı pay kaydı) tek grup: aynı katmana düşer; gruplar yoğun numaralanır
      if (p1 && Math.abs(p1.S - c1.S) <= 1e-9 && isTam[s1] === isTam[s1 - 1]) slotOf[s1] = slotOf[s1 - 1];
      else slotOf[s1] = ++sp;
    }
    var unc = [];
    for (var u0 = 0; u0 < n; u0++) if (!results[u0].certain) unc.push(u0);
    // Eşit gruplar 4 dilime yetmiyorsa (ör. çok satır S=0'da yığılı) TAM dışı satırlar
    // ikincil anahtar sırasıyla (sec, sl) tek tek yerleştirilir: hiçbir katman boş kalmaz.
    if ((sp - T) < 4 && (cert.length - T) >= 4) {
      var tamSlots = 0;
      for (var s2 = 0; s2 < cert.length; s2++) if (isTam[s2]) tamSlots = Math.max(tamSlots, slotOf[s2]);
      var k2 = tamSlots;
      for (var s3 = 0; s3 < cert.length; s3++) if (!isTam[s3]) slotOf[s3] = ++k2;
      sp = k2;
    }
    var useUnc = (sp - T) < 4 && unc.length > 0;
    if (useUnc) {
      unc.sort(function (a, b) {
        var ra = results[a], rb = results[b];
        var Sa = typeof ra.S === 'number' ? ra.S : -1, Sb = typeof rb.S === 'number' ? rb.S : -1;
        if (Math.abs(Sa - Sb) > 1e-9) return Sb - Sa;
        return ((rb.row.sl || 0) - (ra.row.sl || 0)) || (a - b);
      });
    }
    var uncBase = Math.max(sp, T);
    var total = useUnc ? (uncBase + unc.length) : sp;
    var rest = Math.max(0, total - T);
    var bands = ['cokyakin', 'yakin', 'uzak', 'zayif'];
    var bandOf = function (slot) { return bands[Math.max(0, Math.min(3, Math.floor((slot - T - 1) * 4 / Math.max(1, rest))))]; };
    for (var q2 = 0; q2 < cert.length; q2++) {
      var res = results[cert[q2]];
      var tid = isTam[q2] ? 'tam' : bandOf(Math.max(T + 1, slotOf[q2]));
      res.tierId = tid;
      res.points = tierById(tid).points;
      res.rankAll = ranks[q2];
      res.pinned = false;
    }
    var pinTid = PIN_TIER[modeId] || 'zayif';
    if (pinTid === 'tam') pinTid = 'cokyakin';
    for (var u = 0; u < unc.length; u++) {
      var ru = results[unc[u]];
      var tu = pinTid;
      if (useUnc) {
        // Kesin olmayan satırlar ASLA TAM olamaz; dilimleri doldururken ÇOK YAKIN veya altından başlar.
        var slotU = uncBase + u + 1;
        tu = bandOf(slotU);
      }
      ru.tierId = tu;
      ru.points = tierById(tu).points;
      ru.rankAll = null;
      ru.pinned = !useUnc;
    }
  }

  function scoreAllRows(modeId, q, pool) {
    var rows = filterPool(pool, q);
    var shareLookup = buildShareLookup(q);
    var shape = modeShape(modeId);
    // Gizli satırlar (f & 16) sıralamaya, istatistiğe ve TAM/dilim seçimine hiç girmez
    var ranked = [];
    for (var ri = 0; ri < rows.length; ri++) if (!isObscure(rows[ri])) ranked.push(ri);
    var rankedRows = ranked.map(function (idx) { return rows[idx]; });
    var timeStats = computeTimeStats(rankedRows, q, pool, shape.time || 'eski');
    var ps = popStats(rankedRows, shareLookup);
    var isTime = !shape.pop;
    var isPop = !shape.time;

    var rres = new Array(rankedRows.length);
    for (var i = 0; i < rankedRows.length; i++) {
      var res = evalRow(rankedRows[i], modeId, shape, shareLookup, ps, timeStats);
      if (isTime && !hasYear(rankedRows[i])) {
        res.noYear = true;
        res.message = 'Geçerli ama yılsız kayıt';
      } else if (isTime) {
        res.noYear = false;
      }
      res.row = rankedRows[i];
      res.rowIndex = ranked[i];
      rres[i] = res;
    }
    applyRankTiers(rres, modeId);

    // Gizli satır: geçerli cevap, sabit ZAYIF katmanı, sıra ve pay/yıl bilgisi yok (dilim tüketmez)
    var results = new Array(rows.length);
    var rk = 0;
    for (var j = 0; j < rows.length; j++) {
      if (isObscure(rows[j])) {
        var eo = getShareEntry(shareLookup, rows[j]);
        results[j] = {
          share: eo ? eo.share : null,
          rankP: null,
          rankT: null,
          year: null,
          certain: false,
          S: 0,
          sec: 0,
          tierId: 'zayif',
          points: tierById('zayif').points,
          rankAll: null,
          pinned: true,
          obscure: true,
          noYear: false,
          message: null,
          row: rows[j],
          rowIndex: j
        };
      } else {
        results[j] = rres[rk++];
      }
    }
    for (var k = 0; k < results.length; k++) delete results[k].entry;
    return {
      rows: rows,
      results: results,
      shareLookup: shareLookup,
      timeStats: timeStats,
      kind: isTime ? 'time' : (isPop ? 'pop' : 'combo')
    };
  }

  function scoreAnswer(opts) {
    var modeId = opts.modeId;
    if (modeId === 'pas' || opts.pass) {
      return { points: 0, tierId: 'pas', tier: PASS_TIER, kind: 'pass' };
    }
    if (modeId === 'sure' || opts.timeout) {
      return { points: 0, tierId: 'sure', tier: TIMEOUT_TIER, kind: 'timeout' };
    }

    var q = opts.question || {};
    var pool = opts.pool;
    var all = scoreAllRows(modeId, q, pool);
    var rows = all.rows;

    var playerIdx = typeof opts.rowIndex === 'number' ? opts.rowIndex : -1;
    if (playerIdx < 0 && opts.row) {
      var targetLabel = opts.row.label || (Array.isArray(opts.row) ? opts.row[0] : null);
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].label === targetLabel) {
          playerIdx = i;
          break;
        }
      }
    }

    if (playerIdx < 0 || playerIdx >= rows.length) {
      return { points: 0, tierId: 'zayif', tier: tierById('zayif'), error: 'Satır havuzda bulunamadı' };
    }

    var playerRes = all.results[playerIdx];
    var bestList = all.results.filter(function (x) { return !x.obscure; }).sort(function (a, b) {
      if (b.points !== a.points) return b.points - a.points;
      var ra = typeof a.rankAll === 'number' ? a.rankAll : Infinity;
      var rb = typeof b.rankAll === 'number' ? b.rankAll : Infinity;
      if (ra !== rb) return ra - rb;
      return (b.row.sl || 0) - (a.row.sl || 0);
    });

    var bestTop = bestList.slice(0, 3).map(function (item) {
      return {
        label: item.row.label,
        year: item.year !== undefined && item.year !== null ? item.year : item.row.year,
        share: item.share !== undefined ? item.share : null,
        points: item.points,
        tierId: item.tierId
      };
    });

    var bestLabels = {};
    for (var b = 0; b < bestTop.length; b++) {
      bestLabels[bestTop[b].label] = true;
    }

    // Gizli satırlar örnek (dots) listesinde yer almaz; yalnız oyuncunun kendi cevabı kalır
    var dots = all.results.filter(function (item) {
      return !item.obscure || item.rowIndex === playerIdx;
    }).map(function (item) {
      var r = item.row;
      return {
        label: r.label,
        year: item.year !== undefined && item.year !== null ? item.year : r.year,
        years: r.years || null,
        // mod sıralamasındaki yer (yarışma sırası); veri eksik (sabit katman) satırda null
        rank: item.rankAll !== undefined ? item.rankAll : null,
        approx: Boolean(r.f & 1),
        share: item.share !== undefined ? item.share : null,
        info: r.info || null,
        src: r.src || null,
        isPlayer: item.rowIndex === playerIdx,
        isBest: Boolean(bestLabels[r.label]),
        // ekleme (geriye uyumlu): sonuç ekranında katman başına örnek cevap için
        tierId: item.tierId || null,
        points: typeof item.points === 'number' ? item.points : null,
        sl: r.sl || 0
      };
    });

    return {
      kind: all.kind,
      modeId: modeId,
      tierId: playerRes.tierId,
      tier: tierById(playerRes.tierId),
      points: playerRes.points,
      noYear: Boolean(playerRes.noYear),
      message: playerRes.message || null,
      pinned: Boolean(playerRes.pinned),
      player: {
        label: playerRes.row.label,
        year: playerRes.year !== undefined && playerRes.year !== null ? playerRes.year : playerRes.row.year,
        years: playerRes.row.years || null,
        share: playerRes.share !== undefined ? playerRes.share : null,
        rankT: playerRes.rankT !== undefined ? playerRes.rankT : null,
        rankP: playerRes.rankP !== undefined ? playerRes.rankP : null
      },
      best: bestTop,
      dots: dots,
      poolSize: rows.length
    };
  }

  var engine = {
    normalizeRow: normalizeRow,
    getPoolRows: getPoolRows,
    filterPool: filterPool,
    axesOf: axesOf,
    eraOf: eraOf,
    eraInfo: eraInfo,
    tierFromPoints: tierFromPoints,
    scoreAllRows: scoreAllRows,
    scoreAnswer: scoreAnswer
  };

  root.PUSULLA = root.PUSULLA || {};
  root.PUSULLA.engine = engine;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = engine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
