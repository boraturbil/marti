/* PUSULLA — kağıt diorama sahnesi: arka plan levhası, sahneye özel kesme kağıt bulut/kuş/araçlar ve kedi (kare kare).
 * Sahne seçimi ve yürüme zamanlaması scenes/core.js'te kalır; buradan yalnız P.scene.state() okunur.
 * ?bg=pixel eski piksel sahnelere döner. */
(function (global) {
  'use strict';
  var P = global.PUSULLA, doc = global.document;
  if (!P || !P.scene) return;
  if (/[?&]bg=pixel/.test((global.location && global.location.search) || '')) return;
  P.paper = true;

  var DIR = 'assets/paper/', IW = 2688, IH = 1520;
  // f: yolun (ayak çizgisi) görsel yüksekliğine oranı
  var PLATES = { bogaz: { f: 0.668 }, gobeklitepe: { f: 0.600 }, misir: { f: 0.645 }, roma: { f: 0.610 }, cumhuriyet: { f: 0.722 }, uzay: { f: 0.612 },
    suleymaniye: { f: 0.725 }, sanayi: { f: 0.720 }, dijital: { f: 0.652 }, stadyum: { f: 0.660 }, milli_park: { f: 0.722 }, karadeniz: { f: 0.718 } };
  var ALIAS = { ay_inisi: 'uzay', mars: 'uzay', hattusa: 'gobeklitepe', ur_ziggurat: 'misir', babil: 'misir', truva: 'roma', atina: 'roma', antik: 'roma',
    tanzimat: 'cumhuriyet', canakkale: 'cumhuriyet', ikinci_dunya: 'cumhuriyet',
    fetih: 'suleymaniye', lale_devri: 'suleymaniye', bursa: 'suleymaniye',
    londra: 'sanayi', eyfel: 'sanayi',
    silikon: 'dijital', tokyo_80: 'dijital', berlin_duvari: 'dijital',
    metropol: 'stadyum' };
  function plateId(theme) { return PLATES[theme] ? theme : (ALIAS[theme] || 'bogaz'); }

  /* Her levhanın kendi gök ve araç kadrosu. y: ekran yüksekliğine oran (gök) | water: levha yüksekliğine oran (su).
   * w: genişlik (levha yüksekliğine oran). v: hız px/sn (eksi = sola, görsel aynalanır).
 * Sudaki/yerdeki öğeler levha üzerinde ÖLÇÜLMÜŞ şeritlerde durur (water = teknenin alt çizgisi).
 * front: öndeki korkuluk/rıhtımın üst çizgisi; sudaki hiçbir şey bunun altına çizilmez. xr: levha genişliğinde izinli aralık. */
  var CAST = {
    bogaz: { clouds: ['bulut1', 'bulut2'], nClouds: 5, bird: { n: 4, w: 0.03, y: 0.24, v: 34, flap: 3.2 }, front: 0.5545,
      movers: [{ s: 'vapur', w: 0.1, water: 0.5515, v: 11, bob: 0.8 }, { s: 'balikci', w: 0.048, water: 0.537, v: -4, bob: 1 }] },
    gobeklitepe: { clouds: ['bulut1', 'bulut2'], nClouds: 4, bird: { n: 3, w: 0.05, y: 0.22, v: 24, flap: 1.7 },
      movers: [{ s: 'suru', w: 0.13, sky: 0.13, v: 15, bob: 5 }, { s: 'ceylan', w: 0.026, water: 0.452, v: 30, hop: 6, gap: 1.5, xr: [0.69, 0.97] }],
      smoke: { x: 0.737, y: 0.485 } },
    misir: { clouds: ['bulut1', 'bulut2'], nClouds: 4, bird: { n: 3, w: 0.048, y: 0.2, v: 28, flap: 2 }, front: 0.5885,
      movers: [{ s: 'felucca', w: 0.07, water: 0.562, v: 9, bob: 1 }, { s: 'kayik', w: 0.098, water: 0.583, v: -6, bob: 0.8 }], water: 0.55 },
    roma: { clouds: ['bulut1', 'bulut2'], nClouds: 5, bird: { n: 4, w: 0.038, y: 0.24, v: 30, flap: 3 },
      movers: [{ s: 'ucurtma', w: 0.065, sky: 0.2, v: 5, bob: 14, sway: 0.16 }, { s: 'yaprak', w: 0.085, sky: 0.25, v: 52, bob: 18, sway: 0.4 }] },
    cumhuriyet: { clouds: ['bulut1', 'bulut2'], nClouds: 5, bird: { n: 5, w: 0.028, y: 0.24, v: 56, flap: 4.2 }, front: 0.655,
      movers: [{ s: 'vapur', w: 0.075, water: 0.653, v: 9, bob: 0.7 }, { s: 'ucak', w: 0.085, sky: 0.19, v: 66, bob: 10, sway: 0.05, gap: 1.2 }], water: 0.633 },
    uzay: { clouds: ['bulut1'], nClouds: 2, cloudAlpha: 0.55, bird: null, stars: true,
      movers: [{ s: 'gezegen', w: 0.12, sky: 0.12, v: 3, bob: 6 }, { s: 'uydu', w: 0.085, sky: 0.3, v: 11, bob: 8, sway: 0.25 },
        { s: 'astronot', w: 0.075, sky: 0.29, v: -9, bob: 14, sway: 0.35 }, { s: 'roket', w: 0.12, sky: 0.22, v: 90, bob: 5, gap: 1.6 },
        { s: 'kuyruklu', w: 0.13, sky: 0.07, v: 210, bob: 0, tilt: 0.16, gap: 3 }] },
    suleymaniye: { clouds: ['bulut1', 'bulut2'], nClouds: 4, bird: { n: 4, w: 0.028, y: 0.22, v: 32, flap: 3.4 }, front: 0.628,
      movers: [{ s: 'kayik', w: 0.068, water: 0.620, v: 10, bob: 0.8, xr: [0.64, 0.99] }, { s: 'kalyon', w: 0.085, water: 0.605, v: -6, bob: 0.6, xr: [0.65, 0.99] }] },
    sanayi: { clouds: ['bulut1', 'bulut2'], nClouds: 4, bird: { n: 3, w: 0.032, y: 0.20, v: 30, flap: 2.6 }, front: 0.640, water: 0.625,
      movers: [{ s: 'buharli_tren', w: 0.24, water: 0.507, v: 26, bob: 0, gap: 0.6 }, { s: 'buharli_gemi', w: 0.11, water: 0.635, v: -14, bob: 0.7 }],
      smoke: { x: 0.225, y: 0.315 } },
    dijital: { clouds: ['bulut1', 'bulut2'], nClouds: 3, cloudAlpha: 0.5, bird: null, stars: true, water: 0.535,
      movers: [{ s: 'yolcu_ucagi', w: 0.11, sky: 0.14, v: 52, bob: 4, gap: 1.4 }, { s: 'helikopter', w: 0.065, sky: 0.23, v: -28, bob: 8, sway: 0.06, gap: 1.0 }] },
    stadyum: { clouds: ['bulut1', 'bulut2'], nClouds: 4, bird: { n: 4, w: 0.030, y: 0.22, v: 34, flap: 3.2 }, front: 0.565,
      movers: [{ s: 'tramvay', w: 0.13, water: 0.545, v: 32, bob: 0, gap: 0.5 }, { s: 'zeplin', w: 0.14, sky: 0.16, v: 9, bob: 5, gap: 0.8 }] },
    milli_park: { clouds: ['bulut1', 'bulut2'], nClouds: 4, bird: { n: 2, w: 0.045, y: 0.18, v: 24, flap: 1.6 }, front: 0.635,
      movers: [{ s: 'sandal', w: 0.075, water: 0.625, v: 7, bob: 1.0, xr: [0.22, 0.62] }] },
    karadeniz: { clouds: ['bulut1', 'bulut2'], nClouds: 4, bird: { n: 4, w: 0.034, y: 0.22, v: 36, flap: 3.0 },
      movers: [] }
  };
  // kuş karelerinde gaga ucu (iki kare bu noktadan hizalanır): [x, y, genişlik, yükseklik]
  var BEAK = {
    bogaz_kusA: [414, 327, 416, 419], bogaz_kusB: [443, 42, 528, 305], gobeklitepe_kusA: [602, 288, 604, 489], gobeklitepe_kusB: [638, 34, 640, 345],
    misir_kusA: [585, 315, 587, 489], misir_kusB: [634, 83, 636, 314], roma_kusA: [562, 289, 564, 593], roma_kusB: [608, 22, 610, 333],
    cumhuriyet_kusA: [513, 311, 515, 454], cumhuriyet_kusB: [539, 35, 541, 380],
    suleymaniye_kusA: [349, 193, 351, 365], suleymaniye_kusB: [390, 44, 392, 295],
    sanayi_kusA: [354, 164, 356, 296], sanayi_kusB: [377, 36, 379, 227],
    stadyum_kusA: [395, 206, 397, 421], stadyum_kusB: [465, 48, 467, 328],
    milli_park_kusA: [357, 264, 359, 405], milli_park_kusB: [389, 58, 391, 263],
    karadeniz_kusA: [285, 189, 287, 280], karadeniz_kusB: [288, 40, 290, 239]
  };

  // kare şeritleri: w,h kare boyu; ax,gy ayak merkezi; stand ayakta boy (px)
  var CAT = {
    walk: { n: 8, w: 434, h: 564, ax: 233, gy: 560, stand: 547 },
    idle: { n: 3, w: 376, h: 621, ax: 198, gy: 618, stand: 610 },
    think: { n: 4, w: 372, h: 611, ax: 191, gy: 608, stand: 596 },
    happy: { n: 4, w: 407, h: 662, ax: 229, gy: 659, stand: 600 },
    shrug: { n: 4, w: 395, h: 606, ax: 203, gy: 603, stand: 591 }
  };

  var el = {}, vw = 0, vh = 0, dpr = 1, reduced = false, imgs = {}, shown = ['', ''];
  var react = null, reactT0 = 0, askedAt = 0, phase = '', lastT = 0;
  var cat = { x: 0.5, face: 1, walk: null, clock: 0, key: '' };
  var sky = { cur: null, old: null, t0: 0 };

  function img(path) {
    var i = imgs[path];
    if (!i) { i = imgs[path] = new global.Image(); i.src = DIR + path + '.webp'; if (i.decode) i.decode().catch(function () {}); }
    return i;
  }
  function ready(i) { return i && i.complete && i.naturalWidth > 0; }
  function rnd(seed) { seed = seed % 2147483647 || 1; return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function hash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 131 + s.charCodeAt(i)) % 2147483647; return h; }

  function geom(id) {
    var f = PLATES[id].f, ry = Math.round(vh * 0.64);
    var H = Math.max(ry / f, (vh - ry) / (1 - f), vw * 1.08 * IH / IW);
    var W = H * IW / IH;
    return { W: W, H: H, x: (vw - W) / 2, y: ry - f * H, ry: ry };
  }
  function place(i, id, dx) {
    var node = el.plates[i], g = geom(id);
    if (shown[i] !== id) { node.style.backgroundImage = 'url(' + DIR + 'bg_' + id + '.webp)'; shown[i] = id; }
    node.style.width = g.W + 'px'; node.style.height = g.H + 'px';
    node.style.transform = 'translate3d(' + (g.x + dx) + 'px,' + g.y + 'px,0)';
    return g;
  }

  /* ---------- sahne kadrosu: tema adından türeyen dizilim ve renk ---------- */
  function makeSet(theme) {
    var id = plateId(theme), cast = CAST[id], R = rnd(hash(theme) + 17), i;
    // kendi levhası olmayan temalar aynı levhayı paylaşır: bulut rengi ve yönü temaya göre değişir
    var hue = theme === id ? 0 : Math.round(R() * 70 - 35);
    var set = { theme: theme, id: id, cast: cast, hue: hue, wind: R() > 0.5 ? 1 : -1, clouds: [], birds: [], movers: [], stars: [], tint: {} };
    var n = cast.nClouds + (R() > 0.55 ? 1 : 0);
    for (i = 0; i < n; i++) set.clouds.push({ s: cast.clouds[(i + (R() > 0.5 ? 1 : 0)) % cast.clouds.length], x: (i + R() * 0.7) / n,
      y: 0.05 + R() * 0.18, w: 0.085 + R() * 0.085, v: 4 + R() * 9, flip: R() > 0.5, delay: R() });
    if (cast.bird) {
      var cx = R(), cy = cast.bird.y + R() * 0.08, dir = R() > 0.35 ? 1 : -1;
      for (i = 0; i < cast.bird.n; i++) set.birds.push({ x: cx + (R() - 0.5) * 0.26, y: cy + (R() - 0.5) * 0.12, s: 0.65 + R() * 0.55, v: cast.bird.v * (0.85 + R() * 0.3), dir: dir, ph: R() * 6, delay: R() });
    }
    cast.movers.forEach(function (m) { set.movers.push({ m: m, x: R(), dy: (R() - 0.5) * (m.sky ? 0.05 : 0), flipDir: (!m.water && R() > 0.6) ? -1 : 1, ph: R() * 6, delay: R() }); });
    if (cast.stars) for (i = 0; i < 46; i++) set.stars.push({ x: R(), y: R() * 0.4, r: 1 + R() * 2.2, ph: R() * 6 });
    // görselleri önden yükle
    set.clouds.forEach(function (c) { img('props/' + id + '_' + c.s); });
    set.movers.forEach(function (o) { img('props/' + id + '_' + o.m.s); });
    if (cast.bird) { img('props/' + id + '_kusA'); img('props/' + id + '_kusB'); }
    return set;
  }
  function tinted(set, name) {
    var im = img('props/' + set.id + '_' + name);
    if (!ready(im)) return null;
    if (!set.hue) return im;
    if (set.tint[name]) return set.tint[name];
    var cv = doc.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
    var c = cv.getContext('2d');
    if (typeof c.filter === 'string') c.filter = 'hue-rotate(' + set.hue + 'deg) saturate(1.08)';
    c.drawImage(im, 0, 0);
    return (set.tint[name] = cv);
  }
  function sprite(c, im, x, y, w, opt) {
    var h = w * (im.height || im.naturalHeight) / (im.width || im.naturalWidth);
    c.save(); c.translate(x, y);
    if (opt && opt.rot) c.rotate(opt.rot);
    if (opt && opt.flip) c.scale(-1, 1);
    c.drawImage(im, -w / 2, opt && opt.bottom ? -h : -h / 2, w, h);
    c.restore();
  }
  function wrap(v, span) { return ((v % span) + span) % span; }
  function back(u) { var k = 1.5; u -= 1; return 1 + u * u * ((k + 1) * u + k); }

  /* k: 0..1 giriş (1 = yerinde) ya da çıkış (leaving: 0 = yerinde, 1 = gitti) */
  function drawSet(c, set, g, t, k, leaving) {
    var s = Math.max(0.55, Math.min(1.35, vh / 860)), cast = set.cast;
    function stage(delay) {
      var u = Math.max(0, Math.min(1, (k - delay * 0.35) / 0.65));
      if (leaving) return { a: 1 - u, off: u * u, pop: 1 - u * 0.25 };
      var q = Math.floor(u * 9) / 9; // stop-motion basamakları
      if (u >= 1) q = 1;
      return { a: Math.min(1, u * 2.5), off: 1 - back(q), pop: 0.6 + 0.4 * back(q) };
    }
    set.stars.forEach(function (st) {
      var e = stage(st.x);
      c.globalAlpha = e.a * (0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + st.ph)));
      c.fillStyle = '#fff2c4'; c.beginPath(); c.arc(st.x * vw, st.y * vh, st.r * s * e.pop, 0, 7); c.fill();
    });
    set.clouds.forEach(function (cl) {
      var im = tinted(set, cl.s); if (!im) return;
      var e = stage(cl.delay), w = cl.w * Math.max(vw, vh * 1.1) * 0.82, span = vw + w * 2;
      var x = wrap(cl.x * span + t * cl.v * set.wind, span) - w;
      c.globalAlpha = e.a * (cast.cloudAlpha || 0.94);
      sprite(c, im, x, cl.y * vh + Math.sin(t * 0.35 + cl.delay * 9) * 4 - e.off * (vh * 0.38), w * e.pop, { flip: cl.flip });
    });
    set.movers.forEach(function (o) {
      var m = o.m, im = img('props/' + set.id + '_' + m.s); if (!ready(im)) return;
      var e = stage(o.delay), w = m.w * g.H * (m.sky ? s * 0.95 + 0.1 : 1), dir = (m.v < 0 ? -1 : 1) * o.flipDir;
      var span = (vw + w * 2) * (1 + (m.gap || 0)), travel = wrap(o.x * (vw + w) + t * Math.abs(m.v), span) - w;
      var x = dir > 0 ? travel : vw - travel, y, rot = (m.tilt || 0) * dir, fade = 1;
      if (m.xr) {
        var x0 = g.x + m.xr[0] * g.W, len = Math.min(vw, g.x + m.xr[1] * g.W) - x0;
        if (len <= w) return;
        var u = wrap(o.x * len + t * Math.abs(m.v), len * (1 + (m.gap || 0)));
        if (u > len) return;
        x = dir > 0 ? x0 + u : x0 + len - u; fade = Math.min(1, u / 40, (len - u) / 40);
      }
      var step = Math.floor(t * 9) / 9;
      if (m.water) {
        y = g.y + (m.water + o.dy) * g.H + Math.sin(step * 2.1 + o.ph) * (m.bob || 0) + e.off * 40;
        if (m.hop) { var j = (t * 1.5 + o.ph) % 1; y -= Math.sin(j * Math.PI) * m.hop; rot += (j - 0.5) * 0.22 * dir; }
        else rot += Math.sin(step * 1.5 + o.ph) * 0.012;
      } else {
        y = (m.sky + o.dy) * vh + Math.sin(t * 0.9 + o.ph) * (m.bob || 0) - e.off * (vh * 0.4);
        if (m.sway) rot += Math.sin(t * 0.8 + o.ph) * m.sway;
      }
      c.globalAlpha = e.a * Math.max(0, fade);
      c.save();
      // sudakiler öndeki korkuluğun arkasında kalır
      if (m.water && cast.front) { c.beginPath(); c.rect(0, 0, vw, g.y + cast.front * g.H); c.clip(); }
      sprite(c, im, x, y, w * e.pop, { flip: dir < 0, rot: rot, bottom: !!m.water });
      c.restore();
    });
    if (cast.bird) set.birds.forEach(function (b) {
      var e = stage(b.delay);
      // kanat: iki kare + arada kısa süzülme
      var cyc = (t * cast.bird.flap + b.ph) % 5, up = cyc < 3.4 ? (cyc % 1) < 0.5 : true;
      var name = up ? 'kusA' : 'kusB', im = img('props/' + set.id + '_' + name); if (!ready(im)) return;
      var a = BEAK[set.id + '_kusA'], bk = BEAK[set.id + '_' + name];
      var size = cast.bird.w * g.H * b.s * s, sc = size / a[2];
      var span = vw + 360, tr = wrap(b.x * span + t * b.v, span) - 180;
      var x = (b.dir > 0 ? tr : vw - tr) - b.dir * e.off * vw * 0.45;
      var y = b.y * vh + Math.sin(t * 0.8 + b.ph) * 9 - e.off * vh * 0.2;
      c.globalAlpha = e.a;
      c.save(); c.translate(x, y); c.scale(b.dir, 1);
      c.drawImage(im, -bk[0] * sc + size / 2, -bk[1] * sc, bk[2] * sc, bk[3] * sc);
      c.restore();
    });
    var i;
    if (cast.smoke) {
      var sx = g.x + cast.smoke.x * g.W, sy = g.y + cast.smoke.y * g.H;
      c.shadowColor = 'rgba(40,15,60,.3)'; c.shadowBlur = 3 * dpr; c.shadowOffsetY = 4 * dpr;
      for (i = 0; i < 6; i++) {
        var q = (t * 0.22 + i / 6) % 1;
        c.globalAlpha = (1 - q) * 0.75 * (leaving ? 1 - k : k); c.fillStyle = '#f6e6dc';
        c.beginPath(); c.arc(sx + Math.sin(q * 6 + i) * 9 * q + q * 20, sy - q * g.H * 0.11, 3 + q * 11, 0, 7); c.fill();
      }
      c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    }
    if (cast.water) for (i = 0; i < 16; i++) {
      var tw = Math.sin(t * 1.7 + i * 2.3);
      if (tw < 0.55) continue;
      c.globalAlpha = (tw - 0.55) * 1.8 * (leaving ? 1 - k : k); c.fillStyle = '#ffe2a8';
      c.fillRect(((i * 0.618) % 1) * vw, g.y + (cast.water - 0.01 + (i % 4) * 0.012) * g.H, 14, 2);
    }
    c.globalAlpha = 1;
  }
  var OUT_MS = 520, IN_MS = 1000;
  function drawSky(now, theme, t, oldDx, curDx) {
    if (!sky.cur) { sky.cur = makeSet(theme); sky.t0 = now - OUT_MS; }
    else if (sky.cur.theme !== theme) { sky.old = sky.cur; sky.cur = makeSet(theme); sky.t0 = now; }
    var c = el.ctx, dt = reduced ? 1e9 : now - sky.t0;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, vw, vh);
    if (sky.old) {
      if (dt < OUT_MS) {
        c.save(); c.translate(oldDx || 0, 0);
        drawSet(c, sky.old, geom(sky.old.id), t, dt / OUT_MS, true);
        c.restore();
      } else sky.old = null;
    }
    // yenisi, eskisi büyük ölçüde gittikten sonra girer
    if (dt > OUT_MS * 0.75) {
      c.save(); c.translate(curDx || 0, 0);
      drawSet(c, sky.cur, geom(sky.cur.id), t, Math.min(1, (dt - OUT_MS * 0.75) / IN_MS), false);
      c.restore();
    }
  }

  /* ---------- kedi (tuvale çizilir: kare/animasyon değişirken asla boş kalmaz) ---------- */
  function drawCat(name, frame, g, x, face) {
    var s = CAT[name], H = Math.max(110, Math.min(330, vh * 0.27)), k = H / s.stand;
    var bw = Math.ceil(H * 1.1), bh = Math.ceil(H * 1.22), ox = bw / 2, oy = bh - Math.ceil(H * 0.03);
    var cv = el.cat;
    if (cv.width !== Math.round(bw * dpr) || cv.height !== Math.round(bh * dpr)) {
      cv.width = Math.round(bw * dpr); cv.height = Math.round(bh * dpr); cv.style.width = bw + 'px'; cv.style.height = bh + 'px'; cat.key = '';
    }
    var im = img('cat_' + name);
    // dönüş: kağıt figür kendi ekseninde çevrilir; genişlik hiçbir zaman sıfıra inmez
    var sx = (face < 0 ? -1 : 1) * Math.max(0.34, Math.abs(face)), hop = (1 - Math.abs(face)) * H * 0.05;
    cv.dataset.anim = name; cv.dataset.dir = face < 0 ? '-1' : '1';
    var key = name + frame + ':' + sx.toFixed(2);
    if (key !== cat.key && ready(im)) {
      var c = el.catCtx;
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, bw, bh);
      c.translate(ox, oy); c.scale(sx, 1); c.imageSmoothingQuality = 'high';
      c.drawImage(im, frame * s.w, 0, s.w, s.h, -s.ax * k, -s.gy * k, s.w * k, s.h * k);
      cat.key = key;
    }
    cv.style.transform = 'translate3d(' + (x - ox) + 'px,' + (g.ry - oy - hop) + 'px,0)';
    el.shade.style.width = (H * 0.46) + 'px'; el.shade.style.height = (H * 0.055) + 'px';
    el.shade.style.transform = 'translate3d(' + (x - H * 0.23) + 'px,' + (g.ry - H * 0.027) + 'px,0)';
  }
  function blink(now) { var m = now % 3600; return m > 3430 ? 2 : (m % 1800 < 900 ? 0 : 1); }
  function catPose(now, moving) {
    if (moving) return ['walk', Math.floor(cat.clock) % 8];
    if (react) {
      var t = Math.max(0, now - reactT0), i = Math.floor(t / 170);
      if (react === 'happy') return t < 2040 ? ['happy', i % 4] : ['idle', blink(now)];
      return i < 3 ? ['shrug', i] : (t < 1700 ? ['shrug', 2] : ['shrug', 3]);
    }
    if (phase === 'question' && now - askedAt > 5000) {
      var cyc = (now - askedAt - 5000) % 5200;
      return ['think', cyc < 1600 ? 0 : cyc < 3000 ? 1 : cyc < 4700 ? 2 : 3];
    }
    return ['idle', blink(now)];
  }
  function walkDirection(w, want, x) {
    if (w) return w.dir < 0 ? -1 : 1;
    return want < x ? -1 : 1;
  }
  /* Yürüyüş TEK oturumdur: kenara kayma ile dönem geçişi birleşir, aynı anda başlar-biter;
   * kedi bir kez yürür, bir kez durur. Yön oturum boyunca değişmez. */
  function updateCat(now, dt, w, g, want, dir) {
    if (reduced) {
      cat.x = want; cat.walk = null;
      drawCat(react === 'happy' ? 'happy' : react ? 'shrug' : 'idle', react ? 2 : 0, g, vw * cat.x, 1);
      return;
    }
    var moving = false;
    if (w && w.p < 1) {
      if (!cat.walk || cat.walk.wT0 !== w.t0) {
        cat.walk = { wT0: w.t0, x0: cat.x, x1: want, p0: 0 };
      } else if (cat.walk.x1 !== want) {
        cat.walk.x0 = cat.x;
        cat.walk.x1 = want;
        cat.walk.p0 = w.p;
      }
      var p0 = cat.walk.p0 || 0;
      var u = p0 < 1 ? Math.max(0, Math.min(1, (w.p - p0) / (1 - p0))) : 1;
      var e = u * u * (3 - 2 * u);
      cat.x = cat.walk.x0 + (cat.walk.x1 - cat.walk.x0) * e;
      moving = true;
      cat.face = dir;
    } else {
      if (cat.walk && cat.walk.wT0 !== undefined) {
        cat.x = want;
        cat.walk = null;
        if (react) reactT0 = now;
      }
      var far = Math.abs(want - cat.x) > 0.025;
      if (far && (!cat.walk || cat.walk.x1 !== want)) {
        var slide = 650 + Math.abs(want - cat.x) * 1800;
        cat.walk = { t0: now, dur: slide, x0: cat.x, x1: want, dir: dir };
      }
      if (cat.walk) {
        var u2 = Math.min(1, (now - cat.walk.t0) / cat.walk.dur);
        var e2 = u2 * u2 * (3 - 2 * u2);
        cat.x = cat.walk.x0 + (cat.walk.x1 - cat.walk.x0) * e2;
        if (u2 >= 1) { cat.x = cat.walk.x1; cat.walk = null; if (react) reactT0 = now; }
        else { moving = true; cat.face = cat.walk.dir; }
      } else {
        cat.x = want;
      }
    }
    if (!moving) {
      cat.face += Math.max(-dt * 9, Math.min(dt * 9, 1 - cat.face)); // dururken sağa bakar
      cat.clock = 0;
    } else {
      cat.clock += dt * 10;
    }
    var pose = catPose(now, moving);
    drawCat(pose[0], pose[1], g, vw * cat.x, cat.face);
  }

  function render(now) {
    var s = P.scene.state(), t = reduced ? 20 : now / 1000;
    phase = (doc.body.dataset && doc.body.dataset.phase) || '';
    var w = (s.walk && !s.walk.stroll) ? s.walk : null, id = plateId(s.id), g;
    var want = (phase === 'result' && vw >= 1100) ? 0.2 : 0.5;
    var dir = walkDirection(w, want, cat.x);
    var oldDx = 0, curDx = 0;
    if (w && !reduced) {
      var p = Math.max(0, Math.min(1, w.p)), e = p * p * (3 - 2 * p);
      var from = plateId(w.from), to = plateId(w.to);
      if (from !== to) {
        oldDx = -dir * e * vw * 0.12;
        var inDx = dir * (1 - e) * vw * 1.12;
        curDx = p < 0.5 ? oldDx : inDx;
        place(0, from, oldDx);
        place(1, to, inDx);
        el.plates[1].style.display = 'block';
        el.plates[1].classList.toggle('from-left', dir < 0);
        g = geom(e < 0.5 ? from : to);
      } else {
        oldDx = curDx = -dir * Math.sin(p * Math.PI) * vw * 0.025;
        g = place(0, from, oldDx);
        el.plates[1].style.display = 'none';
      }
    } else {
      g = place(0, id, 0);
      el.plates[1].style.display = 'none';
    }
    // gök kadrosu levhayla birlikte değişir: yeni araçlar eski zeminde görünmesin
    drawSky(now, (w && !reduced) ? (w.p < 0.5 ? w.from : w.to) : s.id, t, oldDx, curDx);
    var inGame = phase === 'question' || phase === 'result';
    el.cat.style.display = el.shade.style.display = inGame ? 'block' : 'none';
    var dt = Math.max(0, Math.min(0.05, (now - lastT) / 1000));
    if (inGame) updateCat(now, dt, w, g, want, dir);
    else { cat.x = 0.5; cat.face = 1; cat.walk = null; }
    lastT = now;
  }
  var last = 0;
  function loop(now) {
    global.requestAnimationFrame(loop);
    if (doc.hidden || now - last < 15) return;
    last = now;
    render(now);
  }

  function resize() {
    vw = global.innerWidth; vh = global.innerHeight;
    if (!(vw > 0 && vh > 0)) return;
    dpr = Math.min(2, global.devicePixelRatio || 1);
    el.fx.width = Math.round(vw * dpr); el.fx.height = Math.round(vh * dpr);
    el.fx.style.width = vw + 'px'; el.fx.style.height = vh + 'px';
    doc.documentElement.style.setProperty('--road-y', Math.round(vh * 0.64) + 'px');
    shown = ['', '']; cat.key = '';
    render(global.performance.now());
  }

  function div(cls, parent) { var d = doc.createElement('div'); d.className = cls; parent.appendChild(d); return d; }
  function canvas(cls, parent) { var d = doc.createElement('canvas'); d.className = cls; parent.appendChild(d); return d; }
  var baseMount = P.scene.mount;
  P.scene.mount = function (root) {
    baseMount(root);
    if (el.root) return;
    doc.body.classList.add('paper');
    el.root = doc.createElement('div'); el.root.className = 'dio'; el.root.setAttribute('aria-hidden', 'true');
    el.plates = [div('dio-plate', el.root), div('dio-plate dio-plate--in', el.root)];
    el.fx = canvas('dio-fx', el.root); el.ctx = el.fx.getContext('2d');
    el.shade = div('dio-shade', el.root);
    el.cat = canvas('dio-cat', el.root); el.catCtx = el.cat.getContext('2d');
    root.insertBefore(el.root, root.firstChild);
    Object.keys(PLATES).forEach(function (k) { img('bg_' + k); });
    Object.keys(CAT).forEach(function (k) { img('cat_' + k); });
    try { reduced = global.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { reduced = false; }
    resize();
    global.addEventListener('resize', resize);
    global.requestAnimationFrame(loop);
    (function bind(tries) {
      var ev = P.events;
      if (!ev || !ev.on) { if (tries < 60) global.setTimeout(function () { bind(tries + 1); }, 100); return; }
      ev.on('question:show', function () { react = null; askedAt = global.performance.now(); });
      ev.on('result:show', function (d) {
        var tier = (d && d.tierId) || 'zayif';
        react = (tier === 'tam' || tier === 'cokyakin' || tier === 'yakin') ? 'happy' : 'shrug';
        reactT0 = global.performance.now();
      });
      ev.on('answer:invalid', function () { react = 'shrug'; reactT0 = global.performance.now(); global.setTimeout(function () { if (phase === 'question') react = null; }, 1400); });
      ev.on('menu:show', function () { react = null; });
    })(0);
  };
  P.scene.diorama = { plateId: plateId, render: function () { render(global.performance.now()); } };
})(typeof window !== 'undefined' ? window : globalThis);
