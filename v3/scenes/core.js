/* PUSULLA — sahne yöneticisi. PUSULLA.scene sözleşmesini uygular: setScene(eraId, {year, modeId}), setMode(modeId).
 * Tek düşük çözünürlüklü piksel canvas (tam sayı ölçek), iki katmanlı çapraz solma (≤ 600 ms), ~12 kare/sn.
 * Temalar PUSULLA.scene.register(id, {build, frame}) ile kaydolur (scenes/bosphorus.js, scenes/themes.js).
 * Sahne seçimi: menü ('simdi') → Boğaz; cevap yılı varsa yıl → PICK_BY_YEAR tablosu (46 sahne), yoksa dönem kimliğine göre. */
(function (global) {
  'use strict';
  var P = (global.PUSULLA = global.PUSULLA || {});
  var doc = global.document;
  var BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  /* ---------------- ortak çizim araçları ---------------- */
  function hex(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function mix(a, b, t) {
    var A = hex(a), B = hex(b);
    return '#' + ((1 << 24) | (Math.round(A[0] + (B[0] - A[0]) * t) << 16) | (Math.round(A[1] + (B[1] - A[1]) * t) << 8) | Math.round(A[2] + (B[2] - A[2]) * t)).toString(16).slice(1);
  }
  function ramp(keys, n) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var f = i / (n - 1) * (keys.length - 1), k = Math.min(keys.length - 2, Math.floor(f));
      out.push(mix(keys[k], keys[k + 1], f - k));
    }
    return out;
  }
  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function px(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function circle(c, cx, cy, r, col) {
    c.fillStyle = col;
    for (var y = -r; y <= r; y++) { var hw = Math.floor(Math.sqrt(r * r - y * y)); c.fillRect(Math.round(cx - hw), Math.round(cy + y), hw * 2 + 1, 1); }
  }
  function ring(c, cx, cy, r, w, col) {
    c.fillStyle = col;
    for (var y = -r; y <= r; y++) for (var x = -r; x <= r; x++) {
      var d = Math.sqrt(x * x + y * y);
      if (d <= r + 0.5 && d > r - w + 0.5) c.fillRect(Math.round(cx + x), Math.round(cy + y), 1, 1);
    }
  }
  function halfDisc(c, cx, base, r, col) {
    c.fillStyle = col;
    for (var y = -r; y <= 0; y++) { var hw = Math.floor(Math.sqrt(r * r - y * y)); c.fillRect(Math.round(cx - hw), Math.round(base + y), hw * 2 + 1, 1); }
  }
  function poly(c, pts, col) {
    var minY = Infinity, maxY = -Infinity, i;
    for (i = 0; i < pts.length; i++) { minY = Math.min(minY, pts[i][1]); maxY = Math.max(maxY, pts[i][1]); }
    c.fillStyle = col;
    for (var y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      var yc = y + 0.5, xs = [];
      for (i = 0; i < pts.length; i++) {
        var a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort(function (p, q) { return p - q; });
      for (i = 0; i + 1 < xs.length; i += 2) { var x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]); if (x1 > x0) c.fillRect(x0, y, x1 - x0, 1); }
    }
  }
  // dikey dither bantları (gökyüzü, toprak, su)
  function bands(c, keys, y0, y1, W, n) {
    var cols = ramp(keys, n || 10), cnt = cols.length, bh = (y1 - y0) / cnt;
    for (var y = y0; y < y1; y++) {
      var f = (y - y0) / bh, i = Math.min(cnt - 1, Math.floor(f)), fr = f - i;
      for (var x = 0; x < W; x++) {
        var nx = i < cnt - 1 && fr > 0.55 && (BAYER[y & 3][x & 3] / 16) < (fr - 0.55) / 0.45;
        c.fillStyle = nx ? cols[i + 1] : cols[i]; c.fillRect(x, y, 1, 1);
      }
    }
  }
  function profile(c, x0, x1, top, bottom, col, rim) {
    for (var x = Math.max(0, Math.floor(x0)); x < Math.ceil(x1); x++) {
      var y = Math.round(top(x));
      if (y < bottom) px(c, x, y, 1, bottom - y, col);
      if (rim) px(c, x, y, 1, 1, rim);
    }
  }
  function sun(c, sx, sy, R, cols, clipY) {
    for (var y = -R - 9; y <= R + 9; y++) for (var x = -R - 9; x <= R + 9; x++) {
      var d = Math.sqrt(x * x + y * y);
      if (d > R && d <= R + 8 && (clipY === undefined || sy + y < clipY) && BAYER[(sy + y) & 3][(sx + x) & 3] / 16 < (1 - (d - R) / 8) * 0.5) px(c, sx + x, sy + y, 1, 1, cols[0]);
    }
    circle(c, sx, sy, R, cols[0]); circle(c, sx, sy, R - 3, cols[1]); circle(c, sx, sy - 2, Math.max(1, R - 8), cols[2]);
  }
  function stars(c, R, n, W, yMax, col) {
    for (var i = 0; i < n; i++) px(c, Math.floor(R() * W), Math.floor(R() * yMax), 1, 1, col || '#fff4dc');
  }
  // bulutlar: build içinde oluştur, frame içinde çiz
  function makeClouds(R, n, W, H, y0, y1) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var parts = [], k = 3 + Math.floor(R() * 3), w = 0;
      for (var j = 0; j < k; j++) { var r = 4 + Math.floor(R() * 6); parts.push([w + r, -Math.floor(R() * 4), r]); w += r + Math.floor(R() * 4); }
      out.push({ x: R() * W, y: Math.round(H * (y0 + R() * (y1 - y0))), parts: parts, w: w + 8, v: 0.5 + R() * 0.9 });
    }
    return out;
  }
  function drawClouds(c, list, t, W, cols) {
    cols = cols || ['#b2709a', '#d98ca8', '#f5b8bd', '#ffe0d6'];
    list.forEach(function (cl) {
      var span = W + cl.w * 2, x = ((cl.x + t * cl.v) % span + span) % span - cl.w;
      cl.parts.forEach(function (p) { circle(c, x + p[0], cl.y + p[1] + 2, p[2], cols[0]); });
      cl.parts.forEach(function (p) { circle(c, x + p[0], cl.y + p[1], p[2], cols[1]); });
      cl.parts.forEach(function (p) { circle(c, x + p[0] - 1, cl.y + p[1] - 2, p[2] - 2, cols[2]); });
      cl.parts.forEach(function (p) { circle(c, x + p[0] - 2, cl.y + p[1] - 3, Math.max(1, p[2] - 5), cols[3]); });
    });
  }
  function birds(c, t, W, H, n, col, y0) {
    for (var i = 0; i < n; i++) {
      var x = Math.round(((i * 137 + t * (3 + i)) % (W + 20)) - 10), y = Math.round(H * (y0 || 0.2) + i * 9 + Math.sin(t * 0.8 + i) * 2), up = Math.sin(t * 5 + i) > 0;
      px(c, x, y, 1, 1, col); px(c, x - 1, y - (up ? 1 : 0), 1, 1, col); px(c, x + 1, y - (up ? 1 : 0), 1, 1, col);
      px(c, x - 2, y - (up ? 2 : 0), 1, 1, col); px(c, x + 2, y - (up ? 2 : 0), 1, 1, col);
    }
  }
  function smoke(c, x, y, t, col, size) {
    size = size || 1;
    for (var i = 0; i < 5; i++) {
      var ph = (t * 0.5 + i * 0.2) % 1;
      circle(c, x + Math.round(ph * 10 * size + Math.sin(t + i) * 2), y - Math.round(ph * 18 * size), Math.round((1 + ph * 3) * size), col || '#cbbcc8');
    }
  }
  // Türk bayrağı (ay-yıldız), dalgalı: phase 0/1
  function flag(c, x, y, w, ph) {
    var h = Math.round(w * 2 / 3);
    for (var i = 0; i < w; i++) px(c, x + i, y + (ph && (i >> 2) % 2 ? 1 : 0), 1, h, '#d8282f');
    var cx = x + Math.round(w * 0.34), cy = y + Math.round(h / 2), r = Math.max(3, Math.round(h * 0.34));
    circle(c, cx, cy, r, '#ffffff'); circle(c, cx + Math.max(1, Math.round(r * 0.45)), cy, r - 1, '#d8282f');
    var sx = cx + r + 2;
    px(c, sx, cy - 1, 1, 3, '#ffffff'); px(c, sx - 1, cy, 3, 1, '#ffffff');
  }

  var util = { px: px, circle: circle, ring: ring, halfDisc: halfDisc, poly: poly, bands: bands, profile: profile, sun: sun, stars: stars,
    makeClouds: makeClouds, drawClouds: drawClouds, birds: birds, smoke: smoke, flag: flag, mix: mix, ramp: ramp, rng: rng, BAYER: BAYER };

  /* ---------------- sahne seçimi ---------------- */
  var BY_ERA = { simdi: 'bogaz', antik: 'antik', ortacag: 'selcuklu', erken_modern: 'kesif', sanayi: 'sanayi', yy20_basi: 'cumhuriyet', elektronik: 'uzay', dijital: 'dijital', akilli: 'metropol' };
  var PICK_BY_YEAR = [
    [-3500,'gobeklitepe'],[-2600,'ur_ziggurat'],[-1600,'misir'],[-1200,'hattusa'],[-800,'truva'],[-500,'babil'],
    [-330,'atina'],[-220,'antik'],[-27,'cin_seddi'],[200,'roma'],[500,'maya'],[750,'ayasofya'],[900,'bagdat'],
    [1066,'viking'],[1200,'hacli'],[1243,'selcuklu'],[1299,'mogol'],[1406,'bursa'],[1440,'yasak_sehir'],[1482,'fetih'],
    [1520,'ronesans'],[1600,'suleymaniye'],[1630,'kesif'],[1680,'tac_mahal'],[1750,'lale_devri'],[1789,'abd_bagimsizlik'],
    [1815,'fransiz_devrimi'],[1839,'sanayi'],[1876,'tanzimat'],[1889,'londra'],[1914,'eyfel'],[1919,'canakkale'],
    [1939,'cumhuriyet'],[1946,'ikinci_dunya'],[1957,'bm_newyork'],[1969,'uzay'],[1976,'ay_inisi'],[1985,'tokyo_80'],
    [1992,'berlin_duvari'],[2001,'dijital'],[2007,'silikon'],[2010,'kus_yuvasi'],[2015,'dubai'],[2020,'yeni_istanbul'],
    [2024,'mars'],[Infinity,'metropol']
  ];
  function pick(eraId, year) {
    if (eraId === 'simdi' || eraId == null) return 'bogaz';
    var y = (year === null || year === undefined || year === '') ? null : +year;
    if (y !== null && !isNaN(y)) {
      for (var i = 0; i < PICK_BY_YEAR.length; i++) if (y < PICK_BY_YEAR[i][0]) { var id = PICK_BY_YEAR[i][1]; return themes[id] ? id : (BY_ERA[eraId] || 'bogaz'); }
    }
    return BY_ERA[eraId] || 'bogaz';
  }

  /* ---------------- katmanlar ve döngü ---------------- */
  var themes = {}, layers = [], front = 0, G = { W: 0, H: 0, S: 3 }, G2 = { W: 0, H: 0, S: 3 }, PAD = 0;
  var cache = {}, cur = 'bogaz', curHome = null, forced = null, fading = false, fadeTimer = 0;
  var walkerCv = null, walkerCtx = null;

  function dioHasPlate(id) {
    var d = P.scene && P.scene.diorama;
    return Boolean(id && d && typeof d.hasPlate === 'function' && d.hasPlate(id));
  }
  function validScene(id) {
    return Boolean(id && (themes[id] || dioHasPlate(id)));
  }
  var raf = 0, last = 0, t0 = 0, reduced = false, running = false;
  var isDebug = false, dbgLast = 0;
  try { isDebug = /(?:^|[?&])debug(?:=|$)/.test((global.location && global.location.search) || ''); } catch (e) { isDebug = false; }

  function asOfYear() {
    var raw = P.config && P.config.ASOF;
    var y = raw ? parseInt(String(raw).slice(0, 4), 10) : NaN;
    return isNaN(y) ? new Date().getFullYear() : y;
  }
  var prevYear = asOfYear(), walkDir = 1, walk = null, settle = null, roadOffset = 0, lastWalkTs = 0;
  var MID = { gobeklitepe:-9600, ur_ziggurat:-2900, misir:-2560, hattusa:-1350, truva:-1180, babil:-575, atina:-440, antik:-250,
    cin_seddi:-210, roma:80, maya:350, ayasofya:537, bagdat:830, viking:980, hacli:1099, selcuklu:1229, mogol:1260, bursa:1399,
    yasak_sehir:1420, fetih:1453, ronesans:1504, suleymaniye:1557, kesif:1610, tac_mahal:1653, lale_devri:1728, abd_bagimsizlik:1776,
    fransiz_devrimi:1789, sanayi:1830, tanzimat:1856, londra:1886, eyfel:1889, canakkale:1915, cumhuriyet:1923, ikinci_dunya:1941,
    bm_newyork:1952, uzay:1961, ay_inisi:1969, tokyo_80:1980, berlin_duvari:1989, dijital:1996, silikon:2004, kus_yuvasi:2008,
    dubai:2010, yeni_istanbul:2017, mars:2021, metropol:2025 };

  function now() { return global.performance ? global.performance.now() : Date.now(); }
  // Kağıt diorama açıkken (P.paper, scenes/diorama.js) piksel tuvalleri gizli (paper.css: display:none).
  // Sahne durumu (levha, yürüyüş zamanı) burada yürümeye devam eder ama hiçbir şey çizilmez:
  // her yeni levhada ~55 ms (yavaş telefonda ~200 ms+) süren görünmez sahne kurulumu takılma yapıyordu.
  function drawOff() { return !!P.paper; }
  function staticFor(id) {
    if (cache[id]) return cache[id];
    var th = themes[id] || themes.bogaz;
    if (drawOff()) return (cache[id] = { cv: { width: 0, height: 0 }, st: {}, th: th, id: id });
    var cv = doc.createElement('canvas');
    cv.width = G2.W; cv.height = G2.H;
    var c = cv.getContext('2d');
    var st = {};
    try { st = th.build(c, G2, util) || {}; } catch (e) { if (global.console) global.console.error('[PUSULLA.scene] sahne çizilemedi:', id, e); }
    return (cache[id] = { cv: cv, st: st, th: th, id: id });
  }
  function paint(L, t) {
    if (!L || !L.ctx || !L.s || !L.offCtx || !L.s.cv.width || !L.s.cv.height) return;
    L.offCtx.drawImage(L.s.cv, 0, 0);
    if (L.s.th.frame) { try { L.s.th.frame(L.offCtx, G2, t, L.s.st, util); } catch (e) { /* tek kare hatası oyunu durdurmaz */ } }
    var sOff = L.s_off || 0;
    var y1 = Math.round(G.H * 0.45), y2 = Math.round(G.H * 0.70);
    var bandsDef = [[0, y1, 0.15], [y1, y2 - y1, 0.4], [y2, G.H - y2, 0.8]];
    for (var i = 0; i < bandsDef.length; i++) {
      var by = bandsDef[i][0], bh = bandsDef[i][1], k = bandsDef[i][2];
      if (bh <= 0) continue;
      var sx = Math.max(0, Math.min(2 * PAD, PAD + Math.round(PAD * k * sOff)));
      L.ctx.drawImage(L.off, sx, by, G.W, bh, 0, by, G.W, bh);
    }
  }
  function renderTo(oc, sc, t) {
    oc.drawImage(sc.cv, 0, 0);
    if (sc.th.frame) { try { sc.th.frame(oc, G2, t, sc.st, util); } catch (e) { /* tek kare hatası */ } }
  }
  // Kesintisiz panorama: eski sahne bir ekran genişliği kayar, yeni sahne karşıdan girer.
  function paintPan(L, A, B, shift, dir, t) {
    if (!L || !L.ctx || !L.offCtx || !L.off2Ctx || !A || !B) return;
    renderTo(L.offCtx, A, t); renderTo(L.off2Ctx, B, t);
    var dx = Math.max(0, Math.min(G.W, Math.round(shift)));
    var ax = dir > 0 ? -dx : dx, bx = dir > 0 ? G.W - dx : -(G.W - dx);
    var c2 = L.ctx, half = Math.max(4, PAD - 2), n = half * 2, k, e;
    // A, kenar payıyla birlikte tam çizilir; B dikişte renk yumuşatmasıyla (alfa rampası) biner
    c2.globalAlpha = 1;
    c2.drawImage(L.off, 0, 0, G2.W, G2.H, ax - PAD, 0, G2.W, G2.H);
    if (dir > 0) {
      e = bx;
      for (k = -half; k < half; k++) {
        c2.globalAlpha = (k + half + 0.5) / n;
        c2.drawImage(L.off2, PAD + k, 0, 1, G.H, e + k, 0, 1, G.H);
      }
      c2.globalAlpha = 1;
      c2.drawImage(L.off2, PAD + half, 0, G.W - half, G.H, e + half, 0, G.W - half, G.H);
    } else {
      e = bx + G.W;
      for (k = -half; k < half; k++) {
        c2.globalAlpha = 1 - (k + half + 0.5) / n;
        c2.drawImage(L.off2, PAD + G.W + k, 0, 1, G.H, e + k, 0, 1, G.H);
      }
      c2.globalAlpha = 1;
      c2.drawImage(L.off2, PAD, 0, G.W - half, G.H, bx, 0, G.W - half, G.H);
    }
    c2.globalAlpha = 1;
  }
  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function phaseName() { return (doc.body && doc.body.dataset && doc.body.dataset.phase) || ''; }
  function finishWalk() {
    if (!walk) return;
    if (fading) finishFade();
    if (walk.stroll) settle = { from: layers[front].s_off || 0, t0: now() };
    else { settle = null; for (var i = 0; i < layers.length; i++) layers[i].s_off = 0; }
    if (walk.pan && layers.length) {
      cur = walk.toId;
      layers[front].s = staticFor(walk.toId);
      layers.forEach(function (L) { L.cv.setAttribute('data-scene', walk.toId); });
    }
    prevYear = walk.target;
    walk = null;
    lastWalkTs = 0;
  }
  function frame() {
    var tMs = now();
    var t = reduced ? 20 : (tMs - t0) / 1000;
    var ph = phaseName();
    var showWalker = (ph === 'question' || ph === 'result');
    if (walk && !showWalker) finishWalk();

    var p = 0, moving = false;
    var mixFrom = cur, mixTo = null, mixT = 0;
    if (walk) {
      p = (tMs - walk.t0) / (walk.dur * 1000);
      var dt = lastWalkTs ? Math.min(0.1, (tMs - lastWalkTs) / 1000) : 0;
      lastWalkTs = tMs;
      if (p >= 1) {
        finishWalk();
      } else {
        moving = !reduced;
        if (walk.pan) {
          mixFrom = walk.fromId;
          mixTo = walk.toId;
          mixT = Math.max(0, Math.min(1, (ease(p) - 0.35) / 0.3));
        }
        roadOffset -= walk.dir * 40 * dt;
        if (walk.stroll) layers[front].s_off = walk.dir * 0.5 * ease(p);
      }
    } else {
      lastWalkTs = 0;
      if (settle) {
        var q = (tMs - settle.t0) / 1400;
        if (q >= 1) { layers[front].s_off = 0; settle = null; }
        else layers[front].s_off = settle.from * (1 - ease(q));
      }
    }

    if (drawOff()) { /* gizli piksel tuvalleri: çizim yok, yalnız yukarıdaki durum güncellemesi */ }
    else if (walk && walk.pan && walk.fromS && walk.toS) paintPan(layers[front], walk.fromS, walk.toS, ease(p) * G.W, walk.dir, t);
    else {
      paint(layers[front], t);
      if (fading) paint(layers[1 - front], t);
    }

    if (walkerCtx && !drawOff()) {
      walkerCtx.clearRect(0, 0, G.W, G.H);
      if (showWalker && P.scene && P.scene.walker) {
        var feetY = G.H - Math.ceil(46 / G.S) - 4;
        var cx = Math.floor(G.W / 2);
        try {
          P.scene.walker.road(walkerCtx, G, feetY, Math.round(roadOffset), mixFrom, mixTo, mixT);
          P.scene.walker.draw(walkerCtx, cx, feetY, walk ? walk.dir : walkDir, reduced ? 0 : t, moving);
        } catch (e) { /* walker hatası sahneyi durdurmaz */ }
      }
    }

    if (isDebug && tMs - dbgLast >= 1000) {
      dbgLast = tMs;
      if (global.console) global.console.log('[PUSULLA.scene] kare: ' + (now() - tMs).toFixed(2) + ' ms (' + (walk ? '~30' : '~12') + ' fps)');
    }
  }
  function loop(ts) {
    raf = 0;
    if (!running) return;
    var gate = walk ? 33 : 83;
    if (ts - last >= gate) { last = ts; frame(); }
    raf = global.requestAnimationFrame(loop);
  }
  function start() {
    if (reduced || doc.hidden) { frame(); running = false; return; }
    if (running) return;
    running = true; last = 0;
    if (!raf) raf = global.requestAnimationFrame(loop);
  }
  function stop() { running = false; if (raf) { global.cancelAnimationFrame(raf); raf = 0; } }

  function resize() {
    if (!layers.length) return;
    var vw = global.innerWidth, vh = global.innerHeight;
    if (!(vw > 0 && vh > 0)) return; // gizli/boyutsuz pencere: 0x0 tuval çizimi çökertmesin
    G.S = Math.max(2, Math.round(vh / 250));
    G.W = Math.ceil(vw / G.S); G.H = Math.ceil(vh / G.S);
    PAD = Math.ceil(G.W * 0.08);
    G2 = { W: G.W + 2 * PAD, H: G.H, S: G.S };
    cache = {};
    layers.forEach(function (L) {
      L.cv.width = G.W; L.cv.height = G.H;
      L.cv.style.width = (G.W * G.S) + 'px'; L.cv.style.height = (G.H * G.S) + 'px';
      L.ctx = L.cv.getContext('2d'); L.ctx.imageSmoothingEnabled = false;
      if (!L.off) L.off = doc.createElement('canvas');
      L.off.width = G2.W; L.off.height = G2.H;
      L.offCtx = L.off.getContext('2d'); L.offCtx.imageSmoothingEnabled = false;
      if (!L.off2) L.off2 = doc.createElement('canvas');
      L.off2.width = G2.W; L.off2.height = G2.H;
      L.off2Ctx = L.off2.getContext('2d'); L.off2Ctx.imageSmoothingEnabled = false;
      if (L.s) L.s = staticFor(L.s.id);
    });
    if (walkerCv) {
      walkerCv.width = G.W; walkerCv.height = G.H;
      walkerCv.style.width = (G.W * G.S) + 'px'; walkerCv.style.height = (G.H * G.S) + 'px';
      walkerCtx = walkerCv.getContext('2d'); walkerCtx.imageSmoothingEnabled = false;
    }
    if (!layers[front].s) layers[front].s = staticFor(cur);
    doc.documentElement.style.setProperty('--walker-h', ((24 + 10) * G.S) + 'px');
    frame();
  }
  function finishFade() {
    if (fadeTimer) global.clearTimeout(fadeTimer);
    fadeTimer = 0;
    if (!fading) return;
    front = 1 - front; fading = false;
  }
  function show(id) {
    if (!validScene(id)) id = (curHome && validScene(curHome)) ? curHome : 'bogaz';
    if (!layers.length) { cur = id; return; }
    if (id === cur && !fading) return;
    if (fading) finishFade();
    var back = layers[1 - front];
    back.s = staticFor(id);
    cur = id;
    layers.forEach(function (L) { L.cv.setAttribute('data-scene', id); });
    if (reduced) {
      front = 1 - front;
      layers[front].s_off = 0;
      layers[front].cv.style.opacity = '1'; layers[1 - front].cv.style.opacity = '0';
      frame(); return;
    }
    fading = true;
    paint(back, (now() - t0) / 1000);
    back.cv.style.opacity = '1';
    layers[front].cv.style.opacity = '0';
    fadeTimer = global.setTimeout(finishFade, 520);
  }

  function setScene(eraId, opts) {
    if (forced) { show(forced); return; }
    var yr = opts && opts.year;
    var hasYear = yr !== null && yr !== undefined && yr !== '' && !isNaN(+yr);
    var ph = phaseName(), inGame = (ph === 'question' || ph === 'result');
    var sc = (opts && opts.scene && validScene(opts.scene)) ? opts.scene : null;
    if (sc) curHome = sc;
    else if (eraId === 'simdi' && !hasYear && !(opts && opts.scene)) curHome = null;
    // Soru levhası kilidi: sorunun kendi levhası varken (soru + sonuç fazı) yıl/dönem başka levhaya götürmez.
    // Yalnız walkTo (geliştirici/test yürüyüşü) opts.free ile kilidi aşar.
    if (!sc && !(opts && opts.free) && inGame && curHome && validScene(curHome)) sc = curHome;
    var id = sc || pick(eraId, yr);
    var target = hasYear ? +yr : (id === 'bogaz' ? asOfYear() : (MID[id] !== undefined ? MID[id] : asOfYear()));
    var canWalk = !reduced && eraId !== 'simdi' && inGame && layers.length;
    // Levha değişimi (yeni soru) her zaman yumuşak geçiş: başka levhaya yürüyüş/kaydırma yok.
    if (sc && id !== cur) canWalk = false;

    if (!canWalk) {
      if (walk) finishWalk();
      for (var i = 0; i < layers.length; i++) layers[i].s_off = 0;
      show(id);
      prevYear = target;
      return;
    }

    if (walk) finishWalk();
    if (target === prevYear && id === cur) {
      prevYear = target;
      return;
    }

    var dir = target >= prevYear ? 1 : -1;
    walkDir = dir;
    var sameTheme = (id === cur);
    var dur = sameTheme ? 0.6 : Math.max(0.8, Math.min(2.4, 0.8 + 0.5 * Math.log10(1 + Math.abs(target - prevYear))));
    if (fading) finishFade();
    walk = { fromId: cur, toId: id, dir: dir, t0: now(), dur: dur, target: target, sameTheme: sameTheme, faded: false, pan: !sameTheme };
    settle = null;
    for (var si = 0; si < layers.length; si++) layers[si].s_off = 0;
    if (walk.pan) { walk.fromS =layers[front].s || staticFor(cur); walk.toS = staticFor(id); }
    lastWalkTs = walk.t0;
    last = 0;
    if (!running && !doc.hidden) start();
  }

  function stroll() {
    if (reduced || !layers.length || walk) return;
    var ph = phaseName();
    if (ph !== 'question') return;
    walk = { fromId: cur, toId: cur, dir: 1, t0: now(), dur: 0.9, target: prevYear, sameTheme: true, faded: false, pan: false, stroll: true };
    settle = null;
    walkDir = 1; lastWalkTs = walk.t0; last = 0;
    if (!running && !doc.hidden) start();
  }
  function walkTo(year) {
    var y = +year;
    var eras = (P.config && P.config.ERAS) || [];
    var eraId = 'simdi';
    for (var i = 0; i < eras.length; i++) {
      var e = eras[i];
      if (e.min === null || e.max === null || e.min === undefined || e.max === undefined) continue;
      if (y >= e.min && y <= e.max) { eraId = e.id; break; }
    }
    setScene(eraId, { year: y, free: true });
  }

  function mount(root) {
    if (layers.length) return;
    for (var i = 0; i < 2; i++) {
      var cv = doc.createElement('canvas');
      cv.className = 'pu-scene';
      cv.setAttribute('aria-hidden', 'true');
      cv.style.opacity = i === 0 ? '1' : '0';
      root.insertBefore(cv, root.firstChild);
      layers.push({ cv: cv, ctx: null, s: null, off: null, offCtx: null, s_off: 0 });
    }
    walkerCv = doc.createElement('canvas');
    walkerCv.className = 'pu-scene pu-walker';
    walkerCv.setAttribute('aria-hidden', 'true');
    walkerCv.style.opacity = '1';
    root.insertBefore(walkerCv, layers[0].cv.nextSibling);
    t0 = now();
    try {
      var mq = global.matchMedia('(prefers-reduced-motion: reduce)');
      reduced = mq.matches;
      var onMq = function (e) { reduced = e.matches; if (reduced) { if (walk) finishWalk(); stop(); frame(); } else start(); };
      if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
    } catch (e) { reduced = false; }
    resize();
    start();
    var m = /[?&]scene=([a-z0-9_]+)/.exec((global.location && global.location.search) || '');
    if (m && validScene(m[1])) { forced = m[1]; show(forced); }
    (function bindStroll() {
      var tries = 0;
      (function tryBind() {
        var ev = P.events;
        if (ev && ev.on) { ev.on('question:show', function () { global.setTimeout(stroll, 60); }); return; }
        if (++tries < 50) global.setTimeout(tryBind, 100);
      })();
    })();
    var tm = null;
    global.addEventListener('resize', function () { if (tm) global.clearTimeout(tm); tm = global.setTimeout(resize, 120); });
    doc.addEventListener('visibilitychange', function () { if (doc.hidden) stop(); else { if (!G.W) resize(); start(); } });
  }

  function state() {
    return { id: cur, home: curHome, dir: walk ? walk.dir : walkDir, walk: walk ? { from: walk.fromId, to: walk.toId, dir: walk.dir, p: (now() - walk.t0) / (walk.dur * 1000), dur: walk.dur, t0: walk.t0, stroll: !!walk.stroll } : null };
  }

  P.scene = {
    state: state,
    name: 'pusulla-sahne',
    mount: mount,
    setScene: setScene,
    walkTo: walkTo,
    setMode: function () {},
    register: function (id, th) { if (id && th && typeof th.build === 'function') themes[id] = th; },
    pick: pick,
    PICK_BY_YEAR: PICK_BY_YEAR,
    labels: { bogaz:'BOĞAZ', gobeklitepe:'GÖBEKLİTEPE', ur_ziggurat:'SÜMER UR', misir:'ESKİ MISIR', hattusa:'HİTİT HATTUŞA',
      truva:'TRUVA', babil:'BABİL', atina:'ATİNA AKROPOLİS', antik:'HELENİSTİK ÇAĞ', cin_seddi:'ÇİN SEDDİ', roma:'ROMA KOLEZYUM',
      maya:'MAYA TİKAL', ayasofya:'BİZANS AYASOFYA', bagdat:'ABBASİ BAĞDAT', viking:'VİKİNG FİYORDU', hacli:'HAÇLI SEFERLERİ',
      selcuklu:'SELÇUKLU DÖNEMİ', mogol:'MOĞOL BOZKIRI', bursa:'OSMANLI KURULUŞU', yasak_sehir:'MİNG YASAK ŞEHİR', fetih:'FETİH DÖNEMİ',
      ronesans:'RÖNESANS FLORANSA', suleymaniye:'OSMANLI KLASİK', kesif:'KEŞİFLER ÇAĞI', tac_mahal:'BABÜR TAC MAHAL',
      lale_devri:'LALE DEVRİ', abd_bagimsizlik:'ABD BAĞIMSIZLIĞI', fransiz_devrimi:'FRANSIZ DEVRİMİ', sanayi:'SANAYİ DEVRİMİ',
      tanzimat:'TANZİMAT', londra:'VİKTORYA LONDRASI', eyfel:'BELLE ÉPOQUE PARİS', canakkale:'ÇANAKKALE 1915',
      cumhuriyet:'CUMHURİYET DÖNEMİ', ikinci_dunya:'II. DÜNYA SAVAŞI', bm_newyork:'SAVAŞ SONRASI NEW YORK', uzay:'UZAY ÇAĞI',
      ay_inisi:"AY'A İNİŞ", tokyo_80:"TOKYO 80'LER", berlin_duvari:'BERLİN DUVARI', dijital:'DİJİTAL ÇAĞ', silikon:'WEB 2.0',
      kus_yuvasi:'PEKİN 2008', dubai:'DUBAİ', yeni_istanbul:'YENİ İSTANBUL', mars:'MARS ÇAĞI', metropol:'AKILLI ÇAĞ',
      stadyum:'AVRUPA STADYUMU', milli_park:'MİLLİ PARK', karadeniz:'KARADENİZ YAYLASI' },
    show: show,
    themes: themes,
    util: util
  };
})(typeof window !== 'undefined' ? window : globalThis);
