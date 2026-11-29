(function (root) {
  'use strict';

  var T = function (id, label, points, emoji, cssVar) {
    return { id: id, label: label, points: points, emoji: emoji, cssVar: cssVar };
  };

  var TIERS = [
    T('tam',      'TAM İSABET', 100, '🟨', '--tier-tam'),
    T('cokyakin', 'ÇOK YAKIN',   70, '🟩', '--tier-cokyakin'),
    T('yakin',    'YAKIN',       50, '🟦', '--tier-yakin'),
    T('uzak',     'UZAK',        30, '🟧', '--tier-uzak'),
    T('zayif',    'ZAYIF',       10, '🟥', '--tier-zayif')
  ];

  var TIER_MAP = {};
  for (var ti = 0; ti < TIERS.length; ti++) {
    TIER_MAP[TIERS[ti].id] = TIERS[ti];
  }

  // 9 giriş: 8 bağımsız yön modu (4 ana + 4 çapraz) + OYNA (günün oyunu)
  var MODES = {
    yaygin: {
      id: 'yaygin',
      name: 'YAYGIN',
      dir: 'K',
      arrow: '↑',
      group: 'normal',
      kind: 'pop',
      axis: 'P',
      requires: ['P'],
      dailyLeg: true,
      cssVar: '--mode-yaygin',
      hint: 'En çok yazılan cevabı söyle.'
    },
    nadir: {
      id: 'nadir',
      name: 'NADİR',
      dir: 'G',
      arrow: '↓',
      group: 'normal',
      kind: 'pop',
      axis: 'P',
      requires: ['P'],
      dailyLeg: true,
      cssVar: '--mode-nadir',
      hint: 'En az yazılan ama geçerli cevabı söyle.'
    },
    eski: {
      id: 'eski',
      name: 'EN ESKİ',
      dir: 'B',
      arrow: '←',
      group: 'normal',
      kind: 'time',
      axis: 'T',
      requires: ['T'],
      dailyLeg: true,
      cssVar: '--mode-eski',
      hint: 'En erken tarihli cevabı söyle.'
    },
    yeni: {
      id: 'yeni',
      name: 'EN YENİ',
      dir: 'D',
      arrow: '→',
      group: 'normal',
      kind: 'time',
      axis: 'T',
      requires: ['T'],
      dailyLeg: true,
      cssVar: '--mode-yeni',
      hint: 'En geç tarihli cevabı söyle.'
    },
    klasik: {
      id: 'klasik',
      name: 'KLASİK',
      dir: 'KB',
      arrow: '↖',
      group: 'combo',
      kind: 'combo',
      axis: 'B',
      requires: ['T', 'P'],
      dailyLeg: true,
      cssVar: '--mode-klasik',
      hint: 'Hem eski hem yaygın cevabı söyle.'
    },
    gundem: {
      id: 'gundem',
      name: 'GÜNDEM',
      dir: 'KD',
      arrow: '↗',
      group: 'combo',
      kind: 'combo',
      axis: 'B',
      requires: ['T', 'P'],
      dailyLeg: true,
      cssVar: '--mode-gundem',
      hint: 'Hem yeni hem yaygın cevabı söyle.'
    },
    antika: {
      id: 'antika',
      name: 'ANTİKA',
      dir: 'GB',
      arrow: '↙',
      group: 'combo',
      kind: 'combo',
      axis: 'B',
      requires: ['T', 'P'],
      dailyLeg: true,
      cssVar: '--mode-antika',
      hint: 'Hem eski hem nadir cevabı söyle.'
    },
    kesif: {
      id: 'kesif',
      name: 'KEŞİF',
      dir: 'GD',
      arrow: '↘',
      group: 'combo',
      kind: 'combo',
      axis: 'B',
      requires: ['T', 'P'],
      dailyLeg: true,
      cssVar: '--mode-kesif',
      hint: 'Hem yeni hem nadir cevabı söyle.'
    },
    rota: {
      id: 'rota',
      name: 'OYNA',
      dir: 'MERKEZ',
      arrow: '◎',
      group: 'daily',
      kind: 'daily',
      axis: 'DAILY',
      requires: ['T', 'P'],
      dailyLeg: false,
      cssVar: '--mode-rota',
      hint: 'Pusulanın 8 yönünden 3’er soru: toplam 24 soru.'
    }
  };

  var KEYMAP = {
    COMBO_MS: 250,
    arrows: {
      ArrowUp: 'yaygin',
      ArrowDown: 'nadir',
      ArrowLeft: 'eski',
      ArrowRight: 'yeni'
    },
    arrowCombos: {
      'ArrowUp+ArrowLeft': 'klasik',
      'ArrowLeft+ArrowUp': 'klasik',
      'ArrowUp+ArrowRight': 'gundem',
      'ArrowRight+ArrowUp': 'gundem',
      'ArrowDown+ArrowLeft': 'antika',
      'ArrowLeft+ArrowDown': 'antika',
      'ArrowDown+ArrowRight': 'kesif',
      'ArrowRight+ArrowDown': 'kesif'
    },
    numpad: {
      Numpad8: 'yaygin',
      Numpad2: 'nadir',
      Numpad4: 'eski',
      Numpad6: 'yeni',
      Numpad7: 'klasik',
      Numpad9: 'gundem',
      Numpad1: 'antika',
      Numpad3: 'kesif',
      Numpad5: 'rota'
    },
    wasd: {
      KeyW: 'yaygin',
      KeyX: 'nadir',
      KeyA: 'eski',
      KeyD: 'yeni',
      KeyQ: 'klasik',
      KeyE: 'gundem',
      KeyZ: 'antika',
      KeyC: 'kesif',
      KeyS: 'rota'
    },
    actions: {
      confirm: ['Enter', 'Space'],
      menu: ['Escape'],
      sound: ['KeyM']
    }
  };

  var ERAS = [
    { id: 'antik',        name: 'Antik Çağ',     min: -Infinity, max: 499 },
    { id: 'ortacag',      name: 'Orta Çağ',      min: 500,       max: 1449 },
    { id: 'erken_modern', name: 'Erken Modern',  min: 1450,      max: 1799 },
    { id: 'sanayi',       name: 'Sanayi Çağı',   min: 1800,      max: 1899 },
    { id: 'yy20_basi',    name: '20. YY Başı',   min: 1900,      max: 1949 },
    { id: 'elektronik',   name: 'Elektronik',    min: 1950,      max: 1989 },
    { id: 'dijital',      name: 'Dijital Çağ',   min: 1990,      max: 2009 },
    { id: 'akilli',       name: 'Akıllı Çağ',    min: 2010,      max: Infinity },
    { id: 'simdi',        name: 'Şimdi',         min: null,      max: null }
  ];

  var config = {
    ROUND_SECONDS: 30,
    FUZZY_MIN_LEN: 5,
    FUZZY_AUTO_MIN: 0.7,
    FUZZY_CONFIRM_MIN: 0.6,
    FUZZY_MAX_DIST: [[5, 1], [8, 2], [12, 3]],
    FUZZY_AUTO_MAX_DIST: [[5, 1], [7, 2]],
    FUZZY_BIG_POOL: 2000,
    QUESTIONS_PER_ROUND: 5,
    ROUND_MAX: 500,
    DAY_MAX: 2400,
    MODE_DAILY_MAX: 300,
    DAILY_PER_MODE: 3,
    DAILY_ROUTE: ['yaygin', 'gundem', 'yeni', 'kesif', 'nadir', 'antika', 'eski', 'klasik'],
    COMBO_MODES: ['klasik', 'gundem', 'antika', 'kesif'],
    SKIP_AFTER: 5,
    WARN: 5,
    EPOCH: '2026-12-01', // §8.2-S5
    STORAGE_KEY: 'pusulla.v3',
    REPORTS_STORAGE_KEY: 'pusulla.v3.reports',
    SEED_PREFIX: 'pusulla|',
    BOTH_FEEDS_SINGLE: true,
    DAILY_LEGS: ['yaygin', 'nadir', 'eski', 'yeni'],
    NORMAL_MODES: ['yaygin', 'nadir', 'eski', 'yeni'],
    MODE_ORDER: ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif', 'rota'],
    MENU_MODES: ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif', 'rota'],
    MODES: MODES,
    KEYMAP: KEYMAP,
    TIERS: TIERS,
    TIER_MAP: TIER_MAP,
    TAM_BY_MODE: { yaygin: 1, nadir: 2, eski: 1, yeni: 1, klasik: 3, gundem: 3, antika: 3, kesif: 3 },
    // Puanlama v2 (v3/rev/PUANLAMA_V2.md): karma ağırlıklar [pay, zaman], zaman ölçeği tabanı,
    // veri eksik satırların sabit katmanı ve mod uygunluk kapıları.
    COMBO_WEIGHTS: { klasik: [0.7, 0.3], gundem: [0.7, 0.3], antika: [0.5, 0.5], kesif: [0.5, 0.5] },
    TIME_TAU_MIN: 10,
    PIN_TIER: { yaygin: 'zayif', nadir: 'yakin', klasik: 'zayif', gundem: 'zayif', antika: 'uzak', kesif: 'uzak', eski: 'zayif', yeni: 'zayif' },
    POP_MIN_KNOWN: 8,
    POP_MIN_COVERAGE: 0.6,
    POP_GATE_TOP: 30, // kapsam en bilinen 30 satır üzerinden ölçülür (kullanıcı kararı 2026-11-29)
    COMBO_MIN_ROWS: 8,
    TIME_MIN_DISTINCT_YEARS: 4,
    // Kullanıcı kararı 2026-11-29: her soru için izin verilen modlar açıkça onaylanır (v3/rev/agy/mode_fit.json).
    MODE_FIT: {
      ist_ilce_01: ['yaygin', 'nadir'],
      tr_il_01: ['yaygin', 'nadir'],
      ulke_01: ['yaygin', 'nadir'],
      baskent_01: ['yaygin', 'nadir'],
      dunya_sehri_01: ['yaygin', 'nadir'],
      corba_01: ['yaygin', 'nadir'],
      kahvaltilik_01: ['yaygin', 'nadir'],
      tatli_01: ['yaygin', 'nadir'],
      meyve_01: ['yaygin', 'nadir'],
      sebze_01: ['yaygin', 'nadir'],
      hayvan_01: ['yaygin', 'nadir'],
      meslek_01: ['yaygin', 'nadir'],
      spor_dali_01: ['yaygin', 'nadir'],
      turk_markasi_01: ['yaygin', 'nadir'],
      tarayici_01: ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'],
      isletim_sistemi_01: ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'],
      oyun_konsolu_01: ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'],
      prog_dili_01: ['yaygin', 'nadir', 'eski', 'yeni'],
      sosyal_medya_01: ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'],
      video_oyunu_01: ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'],
      telefon_markasi_01: ['yaygin', 'nadir', 'eski', 'yeni'],
      otomobil_markasi_01: ['yaygin', 'nadir', 'eski', 'yeni'],
      havayolu_01: ['yaygin', 'nadir', 'eski', 'yeni'],
      turk_filmi_01: ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'],
      film_01: ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'],
      turk_dizisi_01: ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'],
      sarki_01: ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'],
      super_lig_01: ['yaygin', 'nadir'],
      para_birimi_01: ['yaygin', 'nadir', 'eski', 'yeni'],
      pixar_01: ['yaygin', 'nadir', 'eski', 'yeni'],
      element_01: ['yaygin', 'nadir', 'yeni'],
      gezegen_01: ['yaygin', 'nadir', 'yeni'],
      osmanli_padisahi_01: ['yaygin', 'nadir', 'eski', 'yeni'],
      cumhurbaskani_01: ['yaygin', 'nadir', 'eski', 'yeni'],
      dk_sampiyon_01: ['yaygin', 'nadir', 'eski', 'yeni'],
      olimpiyat_sehri_01: ['yaygin', 'nadir', 'eski', 'yeni'],
      icat_01: ['yaygin', 'nadir'],
      sinan_yapisi_01: ['yaygin', 'nadir', 'eski', 'yeni'],
      ist_muze_01: ['yaygin', 'nadir'],
      ankara_ilce_01: ['yaygin', 'nadir'],
      turk_universitesi_01: ['yaygin', 'nadir'],
      antik_kent_tr_01: ['yaygin', 'nadir'],
      milli_park_tr_01: ['yaygin', 'nadir'],
      avrupa_kulubu_01: ['yaygin', 'nadir'],
      nba_takimi_01: ['yaygin', 'nadir'],
      f1_pilotu_01: ['yaygin', 'nadir'],
      spor_ekipmani_01: ['yaygin', 'nadir'],
      bilim_insani_01: ['yaygin', 'nadir'],
      insan_organi_01: ['yaygin', 'nadir'],
      degerli_tas_01: ['yaygin', 'nadir'],
      takimyildiz_01: ['yaygin', 'nadir'],
      turk_kebabi_01: ['yaygin', 'nadir'],
      peynir_cesidi_01: ['yaygin', 'nadir'],
      baharat_01: ['yaygin', 'nadir'],
      icecek_01: ['yaygin', 'nadir'],
      muzik_aleti_01: ['yaygin', 'nadir'],
      muzik_turu_01: ['yaygin', 'nadir'],
      turk_muzik_grubu_01: ['yaygin', 'nadir'],
      klasik_besteci_01: ['yaygin', 'nadir'],
      deniz_okyanus_01: ['yaygin', 'nadir'],
      nehir_01: ['yaygin', 'nadir'],
      dag_01: ['yaygin', 'nadir'],
      ada_01: ['yaygin', 'nadir'],
      antik_uygarlik_01: ['yaygin', 'nadir', 'eski'],
      savas_antlasma_01: ['yaygin', 'nadir', 'eski', 'yeni'],
      dunya_harikasi_01: ['yaygin', 'nadir'],
      yapay_zeka_01: ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'],
      dosya_uzantisi_01: ['yaygin', 'nadir'],
      bilgisayar_donanimi_01: ['yaygin', 'nadir']
    },
    PASS_TIER: T('pas', 'PAS', 0, '⬜', '--tier-pas'),
    TIMEOUT_TIER: T('sure', 'SÜRE DOLDU', 0, '⬜', '--tier-sure'),
    ERAS: ERAS
  };

  root.PUSULLA = root.PUSULLA || {};
  root.PUSULLA.config = config;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = config;
  }
})(typeof window !== 'undefined' ? window : globalThis);
