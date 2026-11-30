'use strict';
/* PUSULLA v3 — Generates v3/scenes/plates72.js from v3/rev/levha72_manifest.json and v3/tools/paper/plate_f.json.
 * Usage: node v3/tools/paper/register_plates.js
 */
var fs = require('fs');
var path = require('path');

var V3_DIR = path.resolve(__dirname, '..', '..');
var MANIFEST_PATH = path.join(V3_DIR, 'rev', 'levha72_manifest.json');
var MANIFEST100_PATH = path.join(V3_DIR, 'rev', 'levha100_manifest.json');
var PLATE_F_PATH = path.join(__dirname, 'plate_f.json');
var PROPS_DIR = path.join(V3_DIR, 'assets', 'paper', 'props');
var OUT_PATH = path.join(V3_DIR, 'scenes', 'plates72.js');

var manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
var plateF = JSON.parse(fs.readFileSync(PLATE_F_PATH, 'utf8'));
var propFiles = fs.existsSync(PROPS_DIR) ? fs.readdirSync(PROPS_DIR) : [];
var propSet = {};
propFiles.forEach(function (f) {
  if (/\.webp$/i.test(f)) propSet[f.replace(/\.webp$/i, '')] = true;
});

// Map manifest mover_library entries to existing files in assets/paper/props/
var DIRECT_MAP = {
  bulut_a: { s: 'bogaz_bulut1', kind: 'cloud', lane: 'sky', w: 0.11, v: 7 },
  bulut_b: { s: 'bogaz_bulut2', kind: 'cloud', lane: 'sky', w: 0.12, v: 6 },
  marti: { s: 'bogaz_kus', kind: 'bird', frames: 2, beak: 'bogaz', lane: 'sky', w: 0.032, y: 0.22, v: 34, flap: 3.2 },
  suru: { s: 'gobeklitepe_suru', kind: 'mover', lane: 'sky_far', w: 0.12, sky: 0.12, v: 15, bob: 5 },
  ucurtma: { s: 'roma_ucurtma', kind: 'mover', lane: 'sky', w: 0.065, sky: 0.20, v: 6, bob: 14, sway: 0.16 },
  yolcu_ucagi: { s: 'dijital_yolcu_ucagi', kind: 'mover', lane: 'sky_far', w: 0.105, sky: 0.12, v: 52, bob: 3, gap: 1.4 },
  ucak_eski: { s: 'cumhuriyet_ucak', kind: 'mover', lane: 'sky', w: 0.085, sky: 0.18, v: 62, bob: 9, sway: 0.05, gap: 1.2 },
  helikopter: { s: 'dijital_helikopter', kind: 'mover', lane: 'sky', w: 0.065, sky: 0.21, v: -28, bob: 7, sway: 0.06, gap: 1.0 },
  zeplin: { s: 'stadyum_zeplin', kind: 'mover', lane: 'sky_far', w: 0.135, sky: 0.14, v: 9, bob: 5, gap: 0.8 },
  kuyruklu: { s: 'uzay_kuyruklu', kind: 'mover', lane: 'sky_far', w: 0.125, sky: 0.08, v: 190, bob: 0, tilt: 0.16, gap: 2.8 },
  gezegen: { s: 'uzay_gezegen', kind: 'mover', lane: 'sky_far', w: 0.115, sky: 0.12, v: 3, bob: 5 },
  uydu: { s: 'uzay_uydu', kind: 'mover', lane: 'sky', w: 0.085, sky: 0.24, v: 11, bob: 8, sway: 0.22 },
  roket: { s: 'uzay_roket', kind: 'mover', lane: 'sky', w: 0.115, sky: 0.20, v: 85, bob: 5, gap: 1.6 },
  vapur: { s: 'bogaz_vapur', kind: 'mover', lane: 'water', w: 0.095, v: 11, bob: 0.8 },
  balikci: { s: 'bogaz_balikci', kind: 'mover', lane: 'water', w: 0.048, v: -5, bob: 1.0 },
  kayik: { s: 'misir_kayik', kind: 'mover', lane: 'water', w: 0.085, v: -6, bob: 0.8 },
  kalyon: { s: 'suleymaniye_kalyon', kind: 'mover', lane: 'water', w: 0.085, v: -6, bob: 0.6 },
  buharli_gemi: { s: 'sanayi_buharli_gemi', kind: 'mover', lane: 'water', w: 0.105, v: -13, bob: 0.7 },
  sandal: { s: 'milli_park_sandal', kind: 'mover', lane: 'water', w: 0.075, v: 7, bob: 1.0 },
  buharli_tren: { s: 'sanayi_buharli_tren', kind: 'mover', lane: 'mid', w: 0.22, v: 26, bob: 0, gap: 0.6 },
  tramvay: { s: 'stadyum_tramvay', kind: 'mover', lane: 'mid', w: 0.125, v: 30, bob: 0, gap: 0.5 },
  ceylan: { s: 'gobeklitepe_ceylan', kind: 'mover', lane: 'mid', w: 0.028, v: 28, hop: 6, gap: 1.4 },
  yaprak: { s: 'roma_yaprak', kind: 'mover', lane: 'sky_low', w: 0.08, sky: 0.26, v: 46, bob: 16, sway: 0.38 }
};

var PLATES = {};
var CAST = {};
var missingSprites = {};

var TOD_TINT = {
  day: { hue: 0, sat: 1.0, bright: 1.0 },
  dusk: { hue: -8, sat: 1.04, bright: 0.97 },
  night: { hue: -18, sat: 0.92, bright: 0.90 },
  interior: { hue: 4, sat: 0.96, bright: 0.98 },
  dawn: { hue: -4, sat: 1.02, bright: 0.99 }
};

// Yeni 100 levha (rev/levha100_manifest.json). Dosya yüklenemezse düşülecek anlamca yakın eski levha.
var ALIAS100 = { 'antalya_ilce': 'bogaz', 'izmir_ilce': 'tropik_ada', 'tr_golu': 'milli_park', 'gol': 'milli_park', 'agac': 'milli_park', 'kopek_irki': 'milli_park', 'bursa_ilce': 'karadeniz', 'kanada_eyalet': 'himalaya', 'selale': 'amazon', 'tr_halk_oyunu': 'anadolu_sehri', 'ist_semti': 'kasaba_meydani', 'tr_sarkici': 'konser_salonu', 'yabanci_sarkici': 'konser_salonu', 'tr_havalimani': 'havalimani', 'tr_unesco': 'gobeklitepe', 'yanardag': 'gobeklitepe', 'tr_basbakan': 'lozan_1923', 'kedi_irki': 'pastane_sokagi', 'saat_markasi': 'cremona_atolye', 'olcu_birimi': 'cremona_atolye', 'tr_oyuncu': 'yesilcam', 'tr_tv_kanali': 'yesilcam', 'yonetmen': 'dizi_seti', 'yabanci_dizi': 'dizi_seti', 'eurovision_tr': 'dizi_seti', 'tr_gazete': 'sanayi', 'tr_banka': 'hongkong_finans', 'col': 'col_gecesi', 'firavun': 'col_gecesi', 'alman_eyaleti': 'alp_mandira', 'italya_bolgesi': 'kahve_tepeleri', 'kahve_cesidi': 'kahve_tepeleri', 'abd_eyaleti': 'savan', 'balik': 'liman', 'zeytinyagli': 'manav', 'sos': 'manav', 'kuruyemis': 'manav', 'vitamin': 'manav', 'market_zinciri': 'manav', 'makarna': 'ocakbasi', 'ekmek_hamur': 'ocakbasi', 'fast_food': 'ocakbasi', 'dunya_yemegi': 'baharat_carsisi', 'bakliyat': 'and_teraslari', 'meze': 'monaco', 'f1_takimi': 'monaco', 'cikolata_markasi': 'laboratuvar', 'burc': 'rasathane', 'filozof': 'amfi_tiyatro', 'muharebe': 'amfi_tiyatro', 'dinozor': 'arkeoloji_bahcesi', 'yunan_tanri': 'arkeoloji_bahcesi', 'abd_baskani': 'bm_meydani', 'dil': 'bilim_muzesi', 'tablo': 'bilim_muzesi', 'dunya_muzesi': 'bilim_muzesi', 'ressam': 'amsterdam_kanal', 'dunya_yazari': 'londra_nehri', 'nobel_edebiyat': 'kis_pazari', 'dunya_romani': 'oyuncak_kasaba', 'masal': 'oyuncak_kasaba', 'kutu_oyunu': 'oyuncak_kasaba', 'oyuncak_markasi': 'oyuncak_kasaba', 'cizgi_karakter': 'oyuncak_kasaba', 'bocek': 'oyuncak_kasaba', 'cicek': 'oyuncak_kasaba', 'kus': 'oyuncak_kasaba', 'tr_futbolcu': 'derbi_stadyum', 'futbolcu': 'derbi_stadyum', 'sl_sampiyon': 'derbi_stadyum', 'tr_olimpiyat': 'spor_parki', 'spor_markasi': 'spor_parki', 'tenisci': 'chicago_kort', 'nba_oyuncusu': 'chicago_kort', 'ballon_dor': 'acik_konser', 'dans': 'acik_konser', 'dk_ev_sahibi': 'buenos_aires', 'atletizm_stadyumu': 'barselona_1992', 'satranc_sampiyon': 'kampus', 'teknoloji_sirketi': 'veri_kampusu', 'uygulama': 'veri_kampusu', 'bilgisayar_markasi': 'garaj_1980', 'yazilim': 'ofis_kuleleri', 'web_sitesi': 'arcade_sokagi', 'oyun_karakteri': 'oyun_dunyasi', 'ulasim_araci': 'dunya_fuari', 'oscar_filmi': 'hollywood_1950', 'marvel_filmi': 'seul_gece', 'super_kahraman': 'kristal_maden', 'hp_karakter': 'roma', 'anime': 'singapur_marina', 'elektronik_markasi': 'carsi_bulvari', 'moda_markasi': 'carsi_bulvari', 'kozmetik_markasi': 'carsi_bulvari', 'motosiklet_markasi': 'otomobil_kenti', 'gazli_icecek': 'sahil_spor', 'kasif': 'havana_sokak', 'disney_filmi': 'song_cin', 'tr_romani': 'song_cin', 'tr_sairi': 'song_cin' };
// "stadyum" eski levhanın kimliği: soru havuzundaki yeni stadyum levhası ayrı adla kaydedilir.
var RENAME100 = { stadyum: 'atletizm_stadyumu' };
var entries100 = JSON.parse(fs.readFileSync(MANIFEST100_PATH, 'utf8')).plates.map(function (p) {
  var id = RENAME100[p.plate_id] || p.plate_id;
  var tod = p.time_of_day || 'day';
  var inside = p.interior === true;
  return { plate_id: id, time_of_day: tod, layout: inside ? 'interior' : 'exterior',
    movers: (!inside && tod !== 'night') ? [{ lib: 'marti', lane: 'sky' }] : [], motion: null };
});

manifest.questions.concat(entries100).forEach(function (q) {
  var pid = q.plate_id;
  var f = typeof plateF[pid] === 'number' ? plateF[pid] : 0.668;
  var tod = q.time_of_day || 'day';
  var layout = q.layout || (tod === 'interior' ? 'interior' : 'exterior');
  var sat = (pid === 'suleymaniye' || pid === 'karadeniz') ? 0.94 : 1;

  PLATES[pid] = {
    f: f,
    tint: TOD_TINT[tod] || TOD_TINT.day,
    sat: sat,
    tod: tod,
    layout: layout
  };

  var rawMovers = q.movers || [];
  var movers = [];
  var hasWaterLane = false;
  var hasMidLane = false;

  rawMovers.forEach(function (mv) {
    var lib = mv.lib;
    var lane = mv.lane || (manifest.mover_library[lib] && manifest.mover_library[lib].lane) || 'sky';
    if (lane === 'water') hasWaterLane = true;
    if (lane === 'mid') hasMidLane = true;

    var info = DIRECT_MAP[lib];
    var exists = false;
    if (info) {
      if (info.frames === 2) {
        exists = Boolean(propSet[info.s + 'A'] && propSet[info.s + 'B']);
      } else {
        exists = Boolean(propSet[info.s]);
      }
    } else if (propSet['lib/' + lib] || propSet[pid + '_' + lib]) {
      exists = true;
    }

    if (!exists) {
      missingSprites[lib] = (missingSprites[lib] || 0) + 1;
      movers.push({ lib: lib, lane: lane, src: null, missing: true });
      return;
    }

    var entry = {
      lib: lib,
      lane: lane,
      src: info ? info.s : (pid + '_' + lib),
      kind: info ? info.kind : 'mover',
      w: info ? info.w : 0.08,
      v: info ? info.v : 18
    };
    if (info && info.frames) { entry.frames = info.frames; entry.beak = info.beak; entry.flap = info.flap; entry.y = info.y; }
    if (info && info.bob !== undefined) entry.bob = info.bob;
    if (info && info.sway !== undefined) entry.sway = info.sway;
    if (info && info.gap !== undefined) entry.gap = info.gap;
    if (info && info.hop !== undefined) entry.hop = info.hop;
    if (info && info.tilt !== undefined) entry.tilt = info.tilt;
    if (lane === 'water') {
      entry.water = +(f - 0.115).toFixed(3);
    } else if (lane === 'mid') {
      entry.water = +(f - 0.105).toFixed(3);
    } else if (lane === 'sky_far') {
      entry.sky = (info && info.sky) || 0.10;
    } else if (lane === 'sky_low') {
      entry.sky = (info && info.sky) || 0.27;
    } else {
      entry.sky = (info && info.sky) || 0.19;
    }
    movers.push(entry);
  });

  var particles = (q.motion && Array.isArray(q.motion.particles)) ? q.motion.particles.slice() : [];
  var fg = (q.motion && q.motion.fg_piece) || null;
  if (fg && !propSet['lib/' + fg] && !propSet[fg]) {
    missingSprites[fg] = (missingSprites[fg] || 0) + 1;
  }

  var nClouds = layout === 'interior' || pid === 'uzay' ? 0 : (tod === 'night' ? 2 : 4);
  var front = (hasWaterLane || hasMidLane) ? +(f - 0.095).toFixed(3) : null;
  var water = (hasWaterLane || particles.indexOf('su_parilti') >= 0) ? +(f - 0.115).toFixed(3) : null;

  CAST[pid] = {
    movers: movers,
    particles: particles,
    fg: fg,
    nClouds: nClouds,
    front: front,
    water: water,
    stars: (tod === 'night' && !(ALIAS100[pid] && layout === 'interior')) || particles.indexOf('yildiz') >= 0
  };
});

var src = [
  '/* PUSULLA v3 — levha kaydi (tools/paper/register_plates.js tarafindan uretildi). */',
  '(function (global) {',
  "  'use strict';",
  '  var P = (global.PUSULLA = global.PUSULLA || {});',
  '  P.plates72 = {',
  '    ALIAS: ' + JSON.stringify(ALIAS100) + ',',
  '    PLATES: ' + JSON.stringify(PLATES, null, 2).replace(/\n/g, '\n    ') + ',',
  '    CAST: ' + JSON.stringify(CAST, null, 2).replace(/\n/g, '\n    '),
  '  };',
  '})(typeof window !== "undefined" ? window : globalThis);',
  ''
].join('\n');

fs.writeFileSync(OUT_PATH, src, 'utf8');
console.log('Wrote', OUT_PATH, 'with', Object.keys(PLATES).length, 'plates.');
console.log('Missing sprites (' + Object.keys(missingSprites).length + '):', Object.keys(missingSprites).join(', '));
