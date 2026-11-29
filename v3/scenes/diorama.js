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
  /* 72 levha seti (scenes/plates72.js): her sorunun kendi levhası. Eski 12 levhanın elle ölçülmüş değerleri korunur. */
  var P72 = P.plates72 || { PLATES: {}, CAST: {} };
  Object.keys(P72.PLATES).forEach(function (k) {
    var d = P72.PLATES[k];
    if (!PLATES[k]) PLATES[k] = { f: d.f };
    PLATES[k].tint = d.tint; PLATES[k].tod = d.tod; PLATES[k].layout = d.layout; PLATES[k].sat = d.sat;
  });
  /* Yeni levhanın dosyası yoksa/yüklenemezse anlamca en yakın eski levha (rastgele/alakasız levha asla). */
  var NEW_ALIAS = { laboratuvar: 'sanayi', kristal_maden: 'gobeklitepe', manav: 'karadeniz', havalimani: 'dijital',
    konser_salonu: 'sanayi', liman: 'bogaz', kis_pazari: 'sanayi', pastane_sokagi: 'cumhuriyet', and_teraslari: 'milli_park',
    ocakbasi: 'gobeklitepe', alp_mandira: 'milli_park', baharat_carsisi: 'suleymaniye', kahve_tepeleri: 'karadeniz',
    dunya_fuari: 'sanayi', paris_bulvar: 'sanayi', londra_nehri: 'sanayi', amazon: 'milli_park', himalaya: 'milli_park',
    tropik_ada: 'bogaz', fiyort_teknoloji: 'dijital', garaj_1980: 'dijital', arcade_sokagi: 'dijital', amsterdam_kanal: 'sanayi',
    singapur_marina: 'dijital', oyun_dunyasi: 'dijital', seul_gece: 'dijital', otomobil_kenti: 'sanayi', carsi_bulvari: 'cumhuriyet',
    hongkong_finans: 'dijital', veri_kampusu: 'dijital', ofis_kuleleri: 'dijital', hollywood_1950: 'cumhuriyet', yesilcam: 'cumhuriyet',
    dizi_seti: 'dijital', acik_konser: 'stadyum', oyuncak_kasaba: 'karadeniz', cremona_atolye: 'roma', havana_sokak: 'cumhuriyet',
    amfi_tiyatro: 'roma', spor_parki: 'stadyum', derbi_stadyum: 'stadyum', chicago_kort: 'stadyum', monaco: 'bogaz', sahil_spor: 'bogaz',
    buenos_aires: 'stadyum', barselona_1992: 'stadyum', savan: 'gobeklitepe', kasaba_meydani: 'cumhuriyet', rasathane: 'uzay',
    buz_uydu: 'uzay', col_gecesi: 'misir', bilim_muzesi: 'sanayi', song_cin: 'suleymaniye', bm_meydani: 'cumhuriyet',
    lozan_1923: 'cumhuriyet', anadolu_sehri: 'cumhuriyet', selimiye_edirne: 'suleymaniye', arkeoloji_bahcesi: 'roma',
    ankara: 'cumhuriyet', kampus: 'cumhuriyet' };
  Object.keys(NEW_ALIAS).forEach(function (k) { ALIAS[k] = NEW_ALIAS[k]; });
  var broken = {}; // yüklenemeyen levhalar
  function usable(id) { return Boolean(id && PLATES[id] && !broken[id]); }
  function homeId() { try { var s = P.scene.state(); return s && s.home; } catch (e) { return null; } }
  // Çözüm sırası: kendi levhası -> anlamca yakın ALIAS -> sorunun ev levhası -> bogaz
  function plateId(theme) {
    if (usable(theme)) return theme;
    if (usable(ALIAS[theme])) return ALIAS[theme];
    var h = homeId();
    if (h && h !== theme) { if (usable(h)) return h; if (usable(ALIAS[h])) return ALIAS[h]; }
    return 'bogaz';
  }
  function hasPlate(id) { return Boolean(id && PLATES[id]); }

  /* Her levhanın kendi gök ve araç kadrosu. y: ekran yüksekliğine oran (gök) | water: levha yüksekliğine oran (su).
   * w: genişlik (levha yüksekliğine oran). v: hız px/sn (eksi = sola, görsel aynalanır).
 * Sudaki/yerdeki öğeler levha üzerinde ÖLÇÜLMÜŞ şeritlerde durur (water = teknenin alt çizgisi).
 * front: öndeki korkuluk/rıhtımın üst çizgisi; sudaki hiçbir şey bunun altına çizilmez. xr: levha genişliğinde izinli aralık. */
  var CAST = {
    bogaz: { clouds: ['bulut1', 'bulut2'], nClouds: 4, bird: { n: 4, w: 0.03, y: 0.24, v: 34, flap: 3.2 }, front: 0.538,
      movers: [{ s: 'balikci', w: 0.042, water: 0.522, v: -4, bob: 0.7 }, { s: 'vapur', w: 0.072, water: 0.535, v: 11, bob: 0.6 }] },
    gobeklitepe: { clouds: ['bulut1', 'bulut2'], nClouds: 4, bird: { n: 3, w: 0.05, y: 0.22, v: 24, flap: 1.7 },
      movers: [{ s: 'suru', w: 0.13, sky: 0.13, v: 15, bob: 5 }, { s: 'ceylan', w: 0.026, water: 0.452, v: 30, hop: 6, gap: 1.5, xr: [0.69, 0.97] }],
      smoke: { x: 0.737, y: 0.485 } },
    misir: { clouds: ['bulut1', 'bulut2'], nClouds: 4, bird: { n: 3, w: 0.048, y: 0.2, v: 28, flap: 2 }, front: 0.568,
      movers: [{ s: 'felucca', w: 0.064, water: 0.552, v: 9, bob: 0.8 }, { s: 'kayik', w: 0.078, water: 0.565, v: -6, bob: 0.6 }], water: 0.55 },
    roma: { clouds: ['bulut1', 'bulut2'], nClouds: 4, bird: { n: 4, w: 0.038, y: 0.24, v: 30, flap: 3 },
      movers: [{ s: 'ucurtma', w: 0.065, sky: 0.2, v: 5, bob: 8, sway: 0.16 }, { s: 'yaprak', w: 0.085, sky: 0.3, v: 52, bob: 8, sway: 0.4 }] },
    cumhuriyet: { clouds: ['bulut1', 'bulut2'], nClouds: 4, bird: { n: 4, w: 0.028, y: 0.24, v: 52, flap: 4.2 }, front: 0.622,
      movers: [{ s: 'vapur', w: 0.062, water: 0.621, v: 9, bob: 0.5, xr: [0.02, 0.48] }, { s: 'ucak', w: 0.085, sky: 0.19, v: 66, bob: 6, sway: 0.05, gap: 1.2 }], water: 0.618 },
    uzay: { clouds: ['bulut1'], nClouds: 2, cloudAlpha: 0.55, bird: null, stars: true,
      movers: [{ s: 'kuyruklu', w: 0.12, sky: 0.07, v: 210, bob: 0, tilt: 0.16, gap: 3 },
        { s: 'gezegen', w: 0.11, sky: 0.18, v: 3, bob: 4 }, { s: 'roket', w: 0.11, sky: 0.25, v: 90, bob: 4, gap: 1.6 },
        { s: 'uydu', w: 0.08, sky: 0.32, v: 11, bob: 5, sway: 0.22 }, { s: 'astronot', w: 0.07, sky: 0.38, v: -9, bob: 6, sway: 0.3 }] },
    suleymaniye: { clouds: ['bulut1', 'bulut2'], nClouds: 4, bird: { n: 4, w: 0.028, y: 0.22, v: 32, flap: 3.4 }, front: 0.618,
      movers: [{ s: 'kalyon', w: 0.078, water: 0.600, v: -6, bob: 0.5, xr: [0.65, 0.99] }, { s: 'kayik', w: 0.064, water: 0.615, v: 10, bob: 0.6, xr: [0.64, 0.99] }] },
    sanayi: { clouds: ['bulut1', 'bulut2'], nClouds: 4, bird: { n: 3, w: 0.032, y: 0.20, v: 30, flap: 2.6 }, front: 0.622, water: 0.618,
      movers: [{ s: 'buharli_tren', w: 0.20, water: 0.509, v: 26, bob: 0, gap: 0.6, xr: [0.33, 0.89] }, { s: 'buharli_gemi', w: 0.068, water: 0.621, v: -12, bob: 0.5, xr: [0.02, 0.37] }],
      smoke: { x: 0.225, y: 0.315 } },
    dijital: { clouds: ['bulut1', 'bulut2'], nClouds: 3, cloudAlpha: 0.5, bird: null, stars: true, water: 0.535,
      movers: [{ s: 'yolcu_ucagi', w: 0.11, sky: 0.14, v: 52, bob: 4, gap: 1.4 }, { s: 'helikopter', w: 0.065, sky: 0.28, v: -28, bob: 5, sway: 0.06, gap: 1.0 }] },
    stadyum: { clouds: ['bulut1', 'bulut2'], nClouds: 4, bird: { n: 4, w: 0.030, y: 0.22, v: 34, flap: 3.2 }, front: 0.562,
      movers: [{ s: 'tramvay', w: 0.13, water: 0.545, v: 32, bob: 0, gap: 0.5 }, { s: 'zeplin', w: 0.13, sky: 0.16, v: 9, bob: 4, gap: 0.8 }] },
    milli_park: { clouds: ['bulut1', 'bulut2'], nClouds: 4, bird: { n: 2, w: 0.045, y: 0.18, v: 24, flap: 1.6 }, front: 0.632,
      movers: [{ s: 'sandal', w: 0.072, water: 0.625, v: 7, bob: 0.8, xr: [0.22, 0.62] }] },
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

  /* Tüm kadro tek yol kuralı kullanır: src = props/ altındaki dosya adı (örn. bogaz_vapur -> props/bogaz_vapur.webp).
   * Eski 12 levha elle ölçülmüş kadrolarını korur; yalnız adları src'ye çevrilir. */
  Object.keys(CAST).forEach(function (id) {
    var c = CAST[id];
    c.clouds = c.clouds.map(function (s) { return id + '_' + s; });
    c.movers.forEach(function (m) { m.src = id + '_' + m.s; });
    if (c.bird) { c.bird.src = id + '_kus'; c.bird.beak = id; }
    c.particles = [];
  });
  /* Yeni 60 levha: plates72 kadrosundan yalnız gök şeritleri (sky_far/sky/sky_low), bulut ve kuş.
   * Su/yol (water/mid) şeritleri levha üzerinde henüz ölçülmedi: sandal karada yüzmesin diye atlanır.
   * missing:true (sprite'ı olmayan) öğeler atlanır; yeni görsel üretilmez. */
  function adaptCast(id, c) {
    var d = PLATES[id], interior = d.layout === 'interior', night = d.tod === 'night';
    var out = { clouds: [], nClouds: 0, bird: null, stars: !!c.stars, movers: [], particles: (c.particles || []).slice(), plates72: true };
    (c.movers || []).forEach(function (m) {
      if (!m || m.missing || !m.src) return;
      if (m.kind === 'cloud') { if (!interior && out.clouds.indexOf(m.src) < 0) out.clouds.push(m.src); return; }
      if (m.kind === 'bird') {
        if (!interior && !out.bird) out.bird = { src: m.src, beak: m.beak || 'bogaz', n: 3 + (hash(id) % 2), w: m.w || 0.03, y: m.y || 0.22, v: m.v || 30, flap: m.flap || 3 };
        return;
      }
      if (m.lane !== 'sky' && m.lane !== 'sky_far' && m.lane !== 'sky_low') return;
      var far = m.lane === 'sky_far';
      out.movers.push({ src: m.src, w: (m.w || 0.08) * (far ? 0.8 : 1), sky: m.sky != null ? m.sky : 0.2, v: (m.v || 10) * (far ? 0.6 : 1),
        bob: m.bob != null ? m.bob : 5, sway: m.sway, gap: m.gap, tilt: m.tilt, lane: m.lane, alpha: far ? 0.8 : 1 });
    });
    out.nClouds = interior ? 0 : (c.nClouds || 0);
    if (out.nClouds && !out.clouds.length) out.clouds = ['bogaz_bulut1', 'bogaz_bulut2'];
    if (out.nClouds > 2 && out.clouds.length === 1) out.clouds.push(out.clouds[0] === 'bogaz_bulut1' ? 'bogaz_bulut2' : 'bogaz_bulut1');
    if (night) out.cloudAlpha = 0.5; else if (d.tod === 'dusk') out.cloudAlpha = 0.82;
    if (!out.nClouds) out.clouds = [];
    return out;
  }
  Object.keys(P72.CAST || {}).forEach(function (id) { if (!CAST[id] && PLATES[id]) CAST[id] = adaptCast(id, P72.CAST[id]); });
  Object.keys(PLATES).forEach(function (id) { if (!CAST[id]) CAST[id] = { clouds: [], nClouds: 0, bird: null, movers: [], particles: [] }; });
  function tintFilter(id) {
    var t = PLATES[id] && PLATES[id].tint;
    if (!t || (!t.hue && (t.sat == null || t.sat === 1) && (t.bright == null || t.bright === 1))) return '';
    return 'hue-rotate(' + (t.hue || 0) + 'deg) saturate(' + (t.sat == null ? 1 : t.sat) + ') brightness(' + (t.bright == null ? 1 : t.bright) + ')';
  }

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
  // vis: ekrandaki levha; from: üstte sönen eski levha (soru değişiminde yumuşak geçiş)
  var vis = { id: null, theme: null, from: null, fromTheme: null, t0: 0 }, DR = { dx: 0, k: 1 };
  var FADE_MS = 600, FADE_MS_REDUCED = 300, bgOrder = [];
  var cardZone = null, cardZoneAt = 0;

  function refreshCardZone(now) {
    if (phase !== 'question') { cardZone = null; return; }
    if (now - cardZoneAt < 100 && cardZone) return;
    cardZoneAt = now;
    var node = doc.querySelector('.qmain:not([data-sub="result"]) .qbody');
    if (!node) { cardZone = null; return; }
    var r = node.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0)) { cardZone = null; return; }
    cardZone = { l: r.left - 24, r: r.right + 24, t: r.top - 28, b: r.bottom + 20 };
  }
  function cardFade(box) {
    if (!cardZone) return 1;
    if (box.b <= cardZone.t || box.t >= cardZone.b) return 1;
    if (box.r > cardZone.l && box.l < cardZone.r) return 0;
    var d = box.r <= cardZone.l ? (cardZone.l - box.r) : (box.l - cardZone.r);
    return Math.max(0, Math.min(1, d / 64));
  }
  function boxFade(box, placed) {
    var f = 1, minGap = 12, soft = 36;
    for (var i = 0; i < placed.length; i++) {
      var p = placed[i];
      var gx = Math.max(box.l - p.r, p.l - box.r);
      var gy = Math.max(box.t - p.b, p.t - box.b);
      var gap = Math.max(gx, gy);
      if (gap <= minGap) return 0;
      if (gap < minGap + soft) f = Math.min(f, (gap - minGap) / soft);
    }
    return f;
  }

  function img(path) {
    var i = imgs[path];
    if (!i) {
      i = imgs[path] = new global.Image();
      if (path.indexOf('bg_') === 0) {
        var pid = path.slice(3);
        i.onerror = function () { broken[pid] = true; };
        bgOrder.push(path);
      }
      i.src = DIR + path + '.webp';
      if (i.decode) i.decode().catch(function () {});
    }
    return i;
  }
  // en çok 4 levha görseli bellekte (ekrandaki, sönen ve önden yüklenen dışındakiler bırakılır)
  function trimPlates() {
    while (bgOrder.length > 4) {
      var k = -1;
      for (var j = 0; j < bgOrder.length; j++) {
        var p = bgOrder[j];
        if (p !== 'bg_' + vis.id && p !== 'bg_' + vis.from && p !== 'bg_' + shown[0] && p !== 'bg_' + shown[1]) { k = j; break; }
      }
      if (k < 0) return;
      delete imgs[bgOrder[k]];
      bgOrder.splice(k, 1);
    }
  }
  function ready(i) { return i && i.complete && i.naturalWidth > 0; }
  function rnd(seed) { seed = seed % 2147483647 || 1; return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function hash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 131 + s.charCodeAt(i)) % 2147483647; return h; }

  function geom(id) {
    var f = PLATES[id].f, ry = Math.round(vh * 0.64);
    var H = Math.max(ry / f, (vh - ry) / (1 - f), vw * 1.08 * IH / IW) * DR.k;
    var W = H * IW / IH;
    // boşta kayma: ölçek (vw/2, ry) etrafında; ayak çizgisi ry sabit kalır
    return { W: W, H: H, x: (vw - W) / 2 + DR.dx, y: ry - f * H, ry: ry };
  }
  function updateDrift(t) {
    if (reduced) { DR.dx = 0; DR.k = 1; return; }
    DR.dx = Math.sin(t / 56 * 2 * Math.PI + 1.3) * 0.005 * vw;
    DR.k = 1.012 + 0.012 * Math.sin(t / 64 * 2 * Math.PI + 0.4);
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
    var filter = hue ? 'hue-rotate(' + hue + 'deg) saturate(1.08)' : tintFilter(id);
    var set = { theme: theme, id: id, cast: cast, hue: hue, filter: filter, wind: R() > 0.5 ? 1 : -1, clouds: [], birds: [], movers: [], stars: [], parts: [], tint: {} };

    // Gök şeritleri: her hareketli kendi dikey şeridinde; aynı şerittekiler aynı hızda ve eşit aralıklı.
    var lanes = [];
    var nCl = (cast.nClouds && cast.clouds.length) ? cast.nClouds : 0;
    var nFar = nCl >= 3 ? Math.floor(nCl / 2) : nCl;
    var nNear = nCl - nFar;
    if (nFar > 0) lanes.push({ kind: 'cloud', far: true, n: nFar, pref: 0.11 });
    if (nNear > 0) lanes.push({ kind: 'cloud', far: false, n: nNear, pref: 0.21 });
    if (cast.bird) lanes.push({ kind: 'bird', pref: cast.bird.y || 0.25 });
    var skyMovers = [], waterMovers = [];
    cast.movers.forEach(function (m) {
      if (m.water) waterMovers.push(m);
      else skyMovers.push(m);
    });
    skyMovers.forEach(function (m) { lanes.push({ kind: 'mover', m: m, pref: m.sky != null ? m.sky : 0.22 }); });
    lanes.sort(function (a, b) { return a.pref - b.pref; });
    var yMin = lanes.length >= 5 ? 0.08 : 0.10, yMax = 0.30;
    lanes.forEach(function (ln, idx) {
      var ly = lanes.length === 1 ? 0.16 : (yMin + (yMax - yMin) * (idx / (lanes.length - 1)));
      if (ln.kind === 'cloud') {
        var ph0 = R(), spd = ln.far ? 5.5 : 9.5;
        for (i = 0; i < ln.n; i++) {
          set.clouds.push({
            s: cast.clouds[(i + (ln.far ? 0 : 1)) % cast.clouds.length],
            x: (ph0 + i / ln.n) % 1, y: ly,
            w: (ln.far ? 0.072 : 0.094) * (0.94 + R() * 0.12),
            v: spd, flip: R() > 0.5, delay: R(), far: ln.far
          });
        }
      } else if (ln.kind === 'bird') {
        var cx = R(), dir = R() > 0.35 ? 1 : -1, bn = cast.bird.n;
        for (i = 0; i < bn; i++) {
          set.birds.push({
            x: (cx + i * 0.085) % 1, y: ly + ((i % 2) ? 0.008 : -0.008),
            s: 0.78 + (i % 2) * 0.16, v: cast.bird.v, dir: dir, ph: R() * 6, delay: R()
          });
        }
      } else if (ln.kind === 'mover') {
        set.movers.push({ m: ln.m, x: R(), laneY: ly, dy: 0, flipDir: R() > 0.6 ? -1 : 1, ph: R() * 6, delay: R() });
      }
    });
    waterMovers.sort(function (a, b) { return a.water - b.water; });
    waterMovers.forEach(function (m) {
      set.movers.push({ m: m, x: R(), dy: 0, flipDir: 1, ph: R() * 6, delay: R() });
    });

    if (cast.stars) for (i = 0; i < 46; i++) set.stars.push({ x: R(), y: R() * 0.4, r: 1 + R() * 2.2, ph: R() * 6 });
    // kod ile çizilen mat kağıt parçacıklar (görsel yok): kar, yağmur, toz, ateşböceği, kıvılcım, kabarcık, yaprak
    (cast.particles || []).forEach(function (kind) {
      var spec = PART[kind]; if (!spec) return;
      for (var j = 0; j < spec.n; j++) set.parts.push({ k: kind, x: R(), y: R(), r: spec.r[0] + R() * (spec.r[1] - spec.r[0]), v: 0.6 + R() * 0.8, ph: R() * 6 });
    });
    // görselleri önden yükle
    set.clouds.forEach(function (c) { img('props/' + c.s); });
    set.movers.forEach(function (o) { img('props/' + o.m.src); });
    if (cast.bird) { img('props/' + cast.bird.src + 'A'); img('props/' + cast.bird.src + 'B'); }
    return set;
  }
  // parçacık türleri: n adet, r yarıçap aralığı (px), renk; hepsi mat, parıltısız
  var PART = {
    kar: { n: 34, r: [1.6, 3.6], col: '#fbf4ea' }, yagmur: { n: 36, r: [9, 16], col: '#cfd8e6' },
    toz: { n: 18, r: [1, 2.2], col: '#f3dfb8' }, atesbocegi: { n: 14, r: [1.6, 2.6], col: '#f4e27a' },
    kivilcim: { n: 12, r: [1.2, 2.4], col: '#f2a25a' }, kabarcik: { n: 12, r: [3, 7], col: '#e9f3f6' },
    yaprak: { n: 8, r: [3, 5], col: '#c98a4a' }
  };
  function drawParticles(c, set, t, k, leaving) {
    if (reduced || !set.parts.length) return;
    var a0 = leaving ? 1 - k : Math.min(1, k * 1.5);
    set.parts.forEach(function (p) {
      var x, y, al = 0.8, kind = p.k;
      if (kind === 'kar') { y = wrap(p.y + t * 0.035 * p.v, 1.05) - 0.03; x = p.x + Math.sin(t * 0.6 + p.ph) * 0.012; }
      else if (kind === 'yagmur') { y = wrap(p.y + t * 0.6 * p.v, 1.1) - 0.05; x = wrap(p.x - y * 0.08, 1); al = 0.45; }
      else if (kind === 'toz') { y = 0.25 + p.y * 0.6 + Math.sin(t * 0.21 + p.ph) * 0.02; x = wrap(p.x + t * 0.006 * p.v, 1); al = 0.5; }
      else if (kind === 'atesbocegi') { y = 0.45 + p.y * 0.35 + Math.sin(t * 0.5 + p.ph) * 0.03; x = p.x + Math.sin(t * 0.3 + p.ph * 2) * 0.03; al = 0.35 + 0.55 * Math.max(0, Math.sin(t * 1.3 + p.ph)); }
      else if (kind === 'kivilcim') { var q = wrap(p.y + t * 0.05 * p.v, 1); y = 0.85 - q * 0.45; x = p.x + Math.sin(t + p.ph) * 0.01; al = 0.8 * (1 - q); }
      else if (kind === 'kabarcik') { var q2 = wrap(p.y + t * 0.03 * p.v, 1); y = 0.9 - q2 * 0.6; x = p.x + Math.sin(t * 0.9 + p.ph) * 0.008; al = 0.55 * (1 - q2); }
      else { y = wrap(p.y + t * 0.03 * p.v, 1.05) - 0.03; x = wrap(p.x + t * 0.01 + Math.sin(t * 0.8 + p.ph) * 0.02, 1); }
      c.globalAlpha = Math.max(0, al * a0);
      c.fillStyle = PART[kind].col;
      if (kind === 'yagmur') { c.fillRect(x * vw, y * vh, 1.6, p.r); }
      else if (kind === 'kabarcik') { c.strokeStyle = PART[kind].col; c.lineWidth = 1.2; c.beginPath(); c.arc(x * vw, y * vh, p.r, 0, 7); c.stroke(); }
      else if (kind === 'yaprak') { c.save(); c.translate(x * vw, y * vh); c.rotate(Math.sin(t + p.ph)); c.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9); c.restore(); }
      else { c.beginPath(); c.arc(x * vw, y * vh, p.r, 0, 7); c.fill(); }
    });
    c.globalAlpha = 1;
  }
  function tinted(set, name) {
    var im = img('props/' + name);
    if (!ready(im)) return null;
    if (!set.filter) return im;
    if (set.tint[name]) return set.tint[name];
    var cv = doc.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight;
    var c = cv.getContext('2d');
    if (typeof c.filter !== 'string') return (set.tint[name] = im); // Safari: renksiz kabul
    c.filter = set.filter;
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

    // Gök öğeleri: çakışmayı önlemek için öncelik sırasıyla kutu hesapla (gök araçları -> kuşlar -> bulutlar),
    // sonra arkadan öne çiz (bulutlar -> gök araçları -> kuşlar). Soru kartı üstüne hiçbiri gelmez.
    var placed = [], skyDraws = [], cloudDraws = [], birdDraws = [];

    set.movers.forEach(function (o) {
      var m = o.m;
      if (m.water) return;
      var im = img('props/' + m.src); if (!ready(im)) return;
      var e = stage(o.delay), w = m.w * g.H * (s * 0.95 + 0.1), dir = (m.v < 0 ? -1 : 1) * o.flipDir;
      var span = (vw + w * 2) * (1 + (m.gap || 0)), travel = wrap(o.x * (vw + w) + t * Math.abs(m.v), span) - w;
      var x = (dir > 0 ? travel : vw - travel) + DR.dx * (m.lane === 'sky_far' ? 0.6 : 0.9);
      var bob = Math.min(m.bob || 0, 6);
      var y = (o.laneY != null ? o.laneY : (m.sky + o.dy)) * vh + Math.sin(t * 0.9 + o.ph) * bob - e.off * (vh * 0.4);
      var rot = (m.tilt || 0) * dir;
      if (m.sway) rot += Math.sin(t * 0.8 + o.ph) * m.sway;
      var dw = w * e.pop, dh = dw * (im.height || im.naturalHeight) / (im.width || im.naturalWidth);
      var box = { l: x - dw / 2, r: x + dw / 2, t: y - dh / 2, b: y + dh / 2 };
      var fade = cardFade(box) * boxFade(box, placed);
      var alpha = e.a * fade * (m.alpha || 1);
      if (alpha <= 0.01) return;
      placed.push(box);
      skyDraws.push({ im: im, x: x, y: y, w: dw, alpha: alpha, flip: dir < 0, rot: rot });
    });

    if (cast.bird) set.birds.forEach(function (b) {
      var e = stage(b.delay);
      var cyc = (t * cast.bird.flap + b.ph) % 5, up = cyc < 3.4 ? (cyc % 1) < 0.5 : true;
      var name = up ? 'kusA' : 'kusB', im = img('props/' + cast.bird.src + (up ? 'A' : 'B')); if (!ready(im)) return;
      var a = BEAK[cast.bird.beak + '_kusA'], bk = BEAK[cast.bird.beak + '_' + name]; if (!a || !bk) return;
      var size = cast.bird.w * g.H * b.s * s, sc = size / a[2];
      var span = vw + 360, tr = wrap(b.x * span + t * b.v, span) - 180;
      var x = (b.dir > 0 ? tr : vw - tr) - b.dir * e.off * vw * 0.45;
      var y = b.y * vh + Math.sin(t * 0.8 + b.ph) * 4 - e.off * vh * 0.2;
      var bw = bk[2] * sc, bh = bk[3] * sc;
      var box = { l: x - bw * 0.6, r: x + bw * 0.6, t: y - bh * 0.6, b: y + bh * 0.6 };
      var alpha = e.a * cardFade(box) * boxFade(box, placed);
      if (alpha <= 0.01) return;
      placed.push(box);
      birdDraws.push({ im: im, x: x, y: y, dir: b.dir, bk: bk, sc: sc, size: size, alpha: alpha });
    });

    set.clouds.forEach(function (cl) {
      var im = tinted(set, cl.s); if (!im) return;
      var e = stage(cl.delay), w = cl.w * Math.max(vw, vh * 1.1) * 0.82 * (cl.far ? 0.72 : 1), span = vw + w * 2;
      var x = wrap(cl.x * span + t * cl.v * set.wind, span) - w + DR.dx * (cl.far ? 0.6 : 0.8);
      var y = cl.y * vh + Math.sin(t * 0.35 + cl.delay * 9) * 3 - e.off * (vh * 0.38);
      var dw = w * e.pop, dh = dw * (im.height || im.naturalHeight) / (im.width || im.naturalWidth);
      var box = { l: x - dw / 2, r: x + dw / 2, t: y - dh / 2, b: y + dh / 2 };
      var fade = cardFade(box) * boxFade(box, placed);
      var alpha = e.a * fade * (cast.cloudAlpha || 0.94) * (cl.far ? 0.75 : 1);
      if (alpha <= 0.01) return;
      placed.push(box);
      cloudDraws.push({ im: im, x: x, y: y, w: dw, alpha: alpha, flip: cl.flip });
    });

    cloudDraws.forEach(function (d) {
      c.globalAlpha = d.alpha;
      sprite(c, d.im, d.x, d.y, d.w, { flip: d.flip });
    });
    skyDraws.forEach(function (d) {
      c.globalAlpha = d.alpha;
      sprite(c, d.im, d.x, d.y, d.w, { flip: d.flip, rot: d.rot });
    });
    birdDraws.forEach(function (d) {
      c.globalAlpha = d.alpha;
      c.save(); c.translate(d.x, d.y); c.scale(d.dir, 1);
      c.drawImage(d.im, -d.bk[0] * d.sc + d.size / 2, -d.bk[1] * d.sc, d.bk[2] * d.sc, d.bk[3] * d.sc);
      c.restore();
    });

    // Su ve yol araçları: derinlik sırasıyla (uzaktan yakına) çizilir, korkuluk/rıhtım/köprü sınırında kırpılır.
    set.movers.forEach(function (o) {
      var m = o.m;
      if (!m.water) return;
      var im = img('props/' + m.src); if (!ready(im)) return;
      var e = stage(o.delay), w = m.w * g.H, dir = (m.v < 0 ? -1 : 1) * o.flipDir;
      var span = (vw + w * 2) * (1 + (m.gap || 0)), travel = wrap(o.x * (vw + w) + t * Math.abs(m.v), span) - w;
      var x = (dir > 0 ? travel : vw - travel) + DR.dx, rot = (m.tilt || 0) * dir, fade = 1;
      if (m.xr) {
        var rx0 = g.x + m.xr[0] * g.W, rx1 = g.x + m.xr[1] * g.W;
        var x0 = Math.max(0, rx0) + w * 0.45, x1 = Math.min(vw, rx1) - w * 0.45;
        var len = x1 - x0;
        if (len <= 20) return;
        var u = wrap(o.x * len + t * Math.abs(m.v), len * (1 + (m.gap || 0)));
        if (u > len) return;
        x = dir > 0 ? x0 + u : x1 - u;
        fade = Math.min(1, u / 48, (len - u) / 48);
      }
      var step = Math.floor(t * 9) / 9;
      var y = g.y + (m.water + o.dy) * g.H + Math.sin(step * 2.1 + o.ph) * (m.bob || 0) + e.off * 40;
      if (m.hop) { var j = (t * 1.5 + o.ph) % 1; y -= Math.sin(j * Math.PI) * m.hop; rot += (j - 0.5) * 0.22 * dir; }
      else rot += Math.sin(step * 1.5 + o.ph) * 0.012;
      c.globalAlpha = e.a * Math.max(0, fade) * (m.alpha || 1);
      c.save();
      if (cast.front || m.xr) {
        var clipL = m.xr ? Math.max(0, g.x + m.xr[0] * g.W) : 0;
        var clipR = m.xr ? Math.min(vw, g.x + m.xr[1] * g.W) : vw;
        var clipB = cast.front ? (g.y + cast.front * g.H) : vh;
        c.beginPath();
        c.rect(clipL, 0, Math.max(0, clipR - clipL), Math.max(0, clipB));
        c.clip();
      }
      sprite(c, im, x, y, w * e.pop, { flip: dir < 0, rot: rot, bottom: true });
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
      var wy = g.y + (cast.water - 0.01 + (i % 4) * 0.012) * g.H;
      if (cast.front && wy >= g.y + cast.front * g.H - 2) continue;
      c.globalAlpha = (tw - 0.55) * 1.8 * (leaving ? 1 - k : k); c.fillStyle = '#ffe2a8';
      c.fillRect(((i * 0.618) % 1) * vw, wy, 14, 2);
    }
    drawParticles(c, set, t, k, leaving);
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
    var oldDx = 0, curDx = 0, skyTheme = vis.theme || s.id;
    updateDrift(t);
    var p1 = el.plates[1];
    if (vis.id === null) { vis.id = id; vis.theme = s.id; }
    var from = w ? plateId(w.from) : null, to = w ? plateId(w.to) : null;
    if (w && !reduced && from !== to) {
      // levhalar arası yürüyüş (yalnız sorusuz/serbest yürüyüş: walkTo): kaydırmalı panorama
      var p = Math.max(0, Math.min(1, w.p)), e = p * p * (3 - 2 * p);
      oldDx = -dir * e * vw * 0.12;
      var inDx = dir * (1 - e) * vw * 1.12;
      curDx = p < 0.5 ? oldDx : inDx;
      place(0, from, oldDx);
      place(1, to, inDx);
      p1.style.display = 'block'; p1.style.opacity = '1'; p1.classList.remove('is-fade');
      p1.classList.toggle('from-left', dir < 0);
      g = geom(e < 0.5 ? from : to);
      vis.id = to; vis.theme = w.to; vis.from = null;
      skyTheme = w.p < 0.5 ? w.from : w.to;
    } else {
      // aynı levha: yeni levha yüklenince eskisinin üstünden yumuşak geçiş (crossfade); yüklenene dek eskisi kalır
      if (id !== vis.id && ready(img('bg_' + id))) {
        vis.from = vis.id; vis.fromTheme = vis.theme; vis.id = id; vis.theme = s.id; vis.t0 = now;
        trimPlates();
      } else if (id === vis.id) vis.theme = s.id;
      if (w && !reduced) {
        var pw = Math.max(0, Math.min(1, w.p));
        oldDx = curDx = -dir * Math.sin(pw * Math.PI) * vw * 0.025; // levha içinde kısa kaydırma (yıl yürüyüşü)
      }
      g = place(0, vis.id, oldDx);
      var fu = vis.from ? (now - vis.t0) / (reduced ? FADE_MS_REDUCED : FADE_MS) : 1;
      if (vis.from && fu < 1) {
        place(1, vis.from, oldDx);
        p1.classList.add('is-fade'); p1.classList.remove('from-left');
        p1.style.opacity = String(1 - fu * fu * (3 - 2 * fu));
        p1.style.display = 'block';
      } else {
        vis.from = null;
        p1.style.display = 'none'; p1.style.opacity = '1'; p1.classList.remove('is-fade');
      }
      skyTheme = vis.theme || s.id;
    }
    // gök kadrosu levhayla birlikte değişir: yeni araçlar eski zeminde görünmesin
    refreshCardZone(now);
    drawSky(now, skyTheme, t, oldDx, curDx);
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
    shown = ['', '']; cat.key = ''; cardZone = null; cardZoneAt = 0;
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
    // 72 levhanın hepsi önden yüklenmez (~45 MB): ekrandaki levha render'da, sonraki soru prefetch ile yüklenir
    Object.keys(CAT).forEach(function (k) { img('cat_' + k); });
    try { reduced = global.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { reduced = false; }
    resize();
    global.addEventListener('resize', resize);
    global.requestAnimationFrame(loop);
    (function bind(tries) {
      var ev = P.events;
      if (!ev || !ev.on) { if (tries < 60) global.setTimeout(function () { bind(tries + 1); }, 100); return; }
      ev.on('question:show', function () { react = null; cardZone = null; cardZoneAt = 0; askedAt = global.performance.now(); });
      ev.on('result:show', function (d) {
        var tier = (d && d.tierId) || 'zayif';
        react = (tier === 'tam' || tier === 'cokyakin' || tier === 'yakin') ? 'happy' : 'shrug';
        cardZone = null; cardZoneAt = 0;
        reactT0 = global.performance.now();
      });
      ev.on('answer:invalid', function () { react = 'shrug'; reactT0 = global.performance.now(); global.setTimeout(function () { if (phase === 'question') react = null; }, 1400); });
      ev.on('menu:show', function () { react = null; cardZone = null; cardZoneAt = 0; });
    })(0);
  };
  P.scene.prefetch = function (theme) { if (theme && hasPlate(theme)) { img('bg_' + plateId(theme)); trimPlates(); } };
  P.scene.diorama = { plateId: plateId, hasPlate: hasPlate, ALIAS: ALIAS, PLATES: PLATES, CAST: CAST,
    visible: function () { return { id: vis.id, from: vis.from }; },
    render: function () { render(global.performance.now()); } };
})(typeof window !== 'undefined' ? window : globalThis);
