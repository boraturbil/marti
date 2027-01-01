(function (global) {
  'use strict';

  var P = (global.PUSULLA = global.PUSULLA || {});
  var bus = P.events || P.bus;

  function hasQueryFlag(flag) {
    if (global.PUSULLA_RELEASE) return false; // yayın paketinde deneme bayrakları kapalı
    try {
      if (!global.location || !global.location.search) return false;
      var re = new RegExp('(?:^\\?|&)' + flag + '(?:=|&|$)');
      return re.test(global.location.search);
    } catch (e) {
      return false;
    }
  }

  function getConfig(key, fallback) {
    if (P.config && P.config[key] !== undefined) return P.config[key];
    return fallback;
  }

  // Geliştirici modu: yerelde (localhost/file) varsayılan AÇIK; ?dev=0 kapatır, ?dev=1 açar (localStorage'a yazılır).
  var devCache = null;
  function isDevMode() {
    if (global.PUSULLA_RELEASE) return false; // yayın paketi (yayin/paketle.mjs); telefon uygulaması da localhost'tan açılır
    if (devCache !== null) return devCache;
    var v = null;
    try {
      var m = /[?&]dev=([01])/.exec(String(global.location && global.location.search || ''));
      if (m) { v = m[1] === '1'; try { global.localStorage.setItem('pusulla.v3.dev', m[1]); } catch (e) {} }
      else { var ls = global.localStorage.getItem('pusulla.v3.dev'); if (ls === '1') v = true; else if (ls === '0') v = false; }
    } catch (e) {}
    if (v === null) {
      var h = String(global.location && global.location.hostname || '');
      var pr = String(global.location && global.location.protocol || '');
      v = (h === 'localhost' || h === '127.0.0.1' || pr === 'file:');
    }
    devCache = v;
    return v;
  }
  function randomDayKey() {
    var d = new Date(Date.UTC(2026, 0, 1) + Math.floor(Math.random() * 3650) * 86400000);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }
  function getTodayKey() {
    if (P.daily && typeof P.daily.getTodayKey === 'function') {
      return P.daily.getTodayKey();
    }
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function getYesterdayKey(dayKey) {
    var parts = String(dayKey).split('-');
    var dt = new Date(Date.UTC(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10) - 1));
    var y = dt.getUTCFullYear();
    var m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    var d = String(dt.getUTCDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  // Menü modları: 8 bağımsız yön modu (4 ana + 4 çapraz combo) + OYNA
  var DEFAULT_MODES = [
    { id: 'yaygin', label: P.t('mode.yaygin.name'), group: 'normal', dir: 'K ↑', kind: 'pop' },
    { id: 'nadir', label: P.t('mode.nadir.name'), group: 'normal', dir: 'G ↓', kind: 'pop' },
    { id: 'eski', label: P.t('mode.eski.name'), group: 'normal', dir: 'B ←', kind: 'time' },
    { id: 'yeni', label: P.t('mode.yeni.name'), group: 'normal', dir: 'D →', kind: 'time' },
    { id: 'klasik', label: P.t('mode.klasik.name'), group: 'combo', dir: 'KB ↖', kind: 'combo' },
    { id: 'gundem', label: P.t('mode.gundem.name'), group: 'combo', dir: 'KD ↗', kind: 'combo' },
    { id: 'antika', label: P.t('mode.antika.name'), group: 'combo', dir: 'GB ↙', kind: 'combo' },
    { id: 'kesif', label: P.t('mode.kesif.name'), group: 'combo', dir: 'GD ↘', kind: 'combo' }
  ];

  // Mock / fallback soru havuzu
  var MOCK_QUESTIONS = [
    {
      id: 'q_ilce',
      subject: 'İSTANBUL İLÇESİ',
      text: 'Bir tane İSTANBUL İLÇESİ söyle.',
      scope: '39 ilçe',
      closed: true,
      poolSize: 39,
      kind: 'pop',
      axis: 'P',
      hasPop: true,
      hasTime: false,
      stubHint: 'Geçerli: "Kadıköy", yazım hatası: "kadioky", NADİR liste dışı tam puan: "Şile", yok: "yok"',
      items: [
        { label: 'Kadıköy', norm: 'kadikoy', share: 18, year: null, era: 'simdi', rankP: 1 },
        { label: 'Beşiktaş', norm: 'besiktas', share: 14, year: null, era: 'simdi', rankP: 2 },
        { label: 'Üsküdar', norm: 'uskudar', share: 11, year: null, era: 'simdi', rankP: 3 },
        { label: 'Şile', norm: 'sile', share: null, year: null, era: 'simdi', rankP: null }
      ],
      typos: { kadioky: 'Kadıköy', besikts: 'Beşiktaş', uskdar: 'Üsküdar' }
    },
    {
      id: 'q_tarayici',
      subject: 'WEB TARAYICI',
      text: 'Bir tane WEB TARAYICI söyle.',
      scope: '1990–2026',
      closed: false,
      poolSize: 48,
      kind: 'time',
      axis: 'B',
      hasPop: true,
      hasTime: true,
      stubHint: 'Geçerli: "WorldWideWeb" (1990) veya "Firefox" (2004), yazım hatası: "firefoks", NADİR liste dışı: "Lynx"',
      items: [
        { label: 'WorldWideWeb', norm: 'worldwideweb', share: 2, year: 1990, era: 'dijital', rankT: 1, rankP: 12 },
        { label: 'Netscape Navigator', norm: 'netscape', share: 6, year: 1994, era: 'dijital', rankT: 2, rankP: 6 },
        { label: 'Firefox', norm: 'firefox', share: 16, year: 2004, era: 'dijital', rankT: 4, rankP: 2 },
        { label: 'Chrome', norm: 'chrome', share: 45, year: 2008, era: 'dijital', rankT: 5, rankP: 1 },
        { label: 'Lynx', norm: 'lynx', share: null, year: 1992, era: 'dijital', rankT: 3, rankP: null }
      ],
      typos: { firefoks: 'Firefox', netscap: 'Netscape Navigator', krom: 'Chrome' }
    },
    {
      id: 'q_corba',
      subject: 'ÇORBA',
      text: 'Bir tane ÇORBA söyle.',
      scope: 'Türk ve dünya mutfağı',
      closed: false,
      poolSize: 120,
      kind: 'pop',
      axis: 'P',
      hasPop: true,
      hasTime: false,
      stubHint: 'Geçerli: "Mercimek", yazım hatası: "mercimke", NADİR liste dışı: "Tarhun"',
      items: [
        { label: 'Mercimek Çorbası', norm: 'mercimek', share: 32, year: null, era: 'simdi', rankP: 1 },
        { label: 'Tarhana Çorbası', norm: 'tarhana', share: 19, year: null, era: 'simdi', rankP: 2 },
        { label: 'Ezogelin Çorbası', norm: 'ezogelin', share: 15, year: null, era: 'simdi', rankP: 3 },
        { label: 'Tarhun Çorbası', norm: 'tarhun', share: null, year: null, era: 'simdi', rankP: null }
      ],
      typos: { mercimke: 'Mercimek Çorbası', tarhna: 'Tarhana Çorbası' }
    },
    {
      id: 'q_gezegen',
      subject: 'GEZEGEN',
      text: 'Güneş sisteminden bir GEZEGEN söyle.',
      scope: '8 gezegen',
      closed: true,
      poolSize: 8,
      kind: 'combo',
      axis: 'B',
      hasPop: true,
      hasTime: true,
      stubHint: 'Geçerli: "Jüpiter", yazım hatası: "jupter", NADİR liste dışı: "Neptün"',
      items: [
        { label: 'Mars', norm: 'mars', share: 28, year: -2000, era: 'antik', rankT: 1, rankP: 1 },
        { label: 'Jüpiter', norm: 'jupiter', share: 24, year: 1610, era: 'erken_modern', rankT: 6, rankP: 2 },
        { label: 'Satürn', norm: 'saturn', share: 18, year: 1610, era: 'erken_modern', rankT: 6, rankP: 3 },
        { label: 'Neptün', norm: 'neptun', share: null, year: 1846, era: 'sanayi', rankT: 8, rankP: null }
      ],
      typos: { jupter: 'Jüpiter', marsa: 'Mars' }
    },
    {
      id: 'q_icat',
      subject: 'İCAT',
      text: 'Bir tane İCAT söyle.',
      scope: 'Tarih boyunca',
      closed: false,
      poolSize: 210,
      kind: 'time',
      axis: 'B',
      hasPop: true,
      hasTime: true,
      stubHint: 'Geçerli: "Matbaa" (1450) veya "Telefon" (1876), NADİR liste dışı: "Astrolab"',
      items: [
        { label: 'Astrolab', norm: 'astrolab', share: null, year: 200, era: 'antik', rankT: 1, rankP: null },
        { label: 'Matbaa', norm: 'matbaa', share: 22, year: 1450, era: 'erken_modern', rankT: 2, rankP: 2 },
        { label: 'Telefon', norm: 'telefon', share: 25, year: 1876, era: 'sanayi', rankT: 5, rankP: 1 },
        { label: 'İnternet', norm: 'internet', share: 20, year: 1969, era: 'elektronik', rankT: 6, rankP: 3 }
      ],
      typos: { matba: 'Matbaa', telfon: 'Telefon' }
    }
  ];

  var memReports = [];
  var poolIndexCache = Object.create(null);
  var siblingExactCache = Object.create(null);
  var loadingPools = Object.create(null);
  var questionSeq = 0;

  var state = {
    phase: 'menu',
    modeId: null,
    activeSubModeId: null,
    daily: false,
    routeIndex: 0,
    dailyKey: null,
    dailyScore: 0,
    index: 0,
    total: 5,
    score: 0,
    rows: [],
    roundQuestions: [],
    question: null,
    lastResult: null,
    pendingConfirm: null,
    lastRawInput: '',
    triedInputs: Object.create(null),
    lastReportKind: 'none',
    hasNoneThisQuestion: false,
    eraId: 'simdi',
    locked: false,
    deadline: 0
  };

  var timerHandle = null;
  var timerLeft = 30;
  var lastWarnSecond = -1;

  function normText(s) {
    s = P.lower(String(s || '').trim());
    // Türkçede kesme işaretinden sonrası ektir (Ankara'nın); İngilizcede adın parçasıdır (McDonald's)
    if (P.lang === 'en') s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, 'and').replace(/\+/g, 'plus').replace(/#/g, 'sharp');
    else s = s.replace(/['’].*$/, '');
    return s
      .replace(/ç/g, 'c')
      .replace(/ğ/g, 'g')
      .replace(/ı/g, 'i')
      .replace(/ö/g, 'o')
      .replace(/ş/g, 's')
      .replace(/ü/g, 'u')
      .replace(/â/g, 'a')
      .replace(/î/g, 'i')
      .replace(/û/g, 'u')
      .replace(/[^a-z0-9]/g, '');
  }

  function eraOfYear(year) {
    if (year === null || year === undefined || isNaN(year)) return 'simdi';
    if (P.engine && typeof P.engine.eraOf === 'function') {
      try {
        var res = P.engine.eraOf(year);
        if (res) return typeof res === 'string' ? res : (res.id || 'simdi');
      } catch (e) { /* fallback */ }
    }
    var eras = getConfig('ERAS', []);
    for (var i = 0; i < eras.length; i++) {
      var er = eras[i];
      if (er.min !== null && er.max !== null && year >= er.min && year <= er.max) {
        return er.id;
      }
    }
    return 'simdi';
  }

  function safeSetScene(eraId, opts) {
    try {
      if (P.scene && typeof P.scene.setScene === 'function') {
        P.scene.setScene(eraId, opts || {});
      }
    } catch (e) {
      // scene yoksa veya hata atarsa sessizce gec
    }
  }
  function prefetchScene(nq) {
    try {
      if (nq && nq.scene && P.scene && typeof P.scene.prefetch === 'function') P.scene.prefetch(nq.scene);
    } catch (e) { /* ön yükleme isteğe bağlı */ }
  }

  function safeSetModeScene(modeId) {
    try {
      if (P.scene && typeof P.scene.setMode === 'function') {
        P.scene.setMode(modeId);
      }
    } catch (e) {
      // sessizce gec
    }
  }

  function setBodyAttrs() {
    if (!global.document || !global.document.body) return;
    var b = global.document.body;
    b.setAttribute('data-phase', state.phase || 'menu');
    b.setAttribute('data-mode', state.modeId || '');
    b.setAttribute('data-era', state.eraId || 'simdi');
  }

  // --- Dinamik Veri & Havuz Yukleyici ---
  // axesOf sonucu soru başına önbellekli: günlük rota kurulurken her soru 8 mod için ayrı ayrı soruluyordu
  // (Oyna'dan sonraki donmanın parçası, 2026-12-05). Havuz ya da pay nesnesi değişirse yeniden hesaplanır.
  var axesMemo = typeof WeakMap === 'function' ? new WeakMap() : null;
  function getPoolRegistry() {
    return P.poolRegistry || global.PUSULLA_POOL_REGISTRY || null;
  }
  function axesFor(q) {
    var pool = typeof q.pool === 'string' ? getRawPool(q.pool) : q.pool;
    var m = axesMemo && axesMemo.get(q);
    if (m && m.pool === pool && m.share === q.share) return m.res;
    var res;
    if (!pool && typeof q.pool === 'string') {
      var reg = getPoolRegistry();
      var rq = reg && reg.questions && q.id && reg.questions[q.id];
      if (rq) {
        res = {
          time: Boolean(rq.time),
          pop: Boolean(rq.pop),
          combo: Boolean(rq.combo),
          axis: rq.axis || null,
          modes: Array.isArray(rq.modes) ? rq.modes.slice() : []
        };
      }
    }
    if (!res) res = P.engine.axesOf(q, pool);
    if (axesMemo) axesMemo.set(q, { pool: pool, share: q.share, res: res });
    return res;
  }
  // Menüde boşta kalan anlarda soruların eksen/mod bilgisi hesaplanır ve günün ilk 1-2 sorusunun havuzu önden ısıtılır.
  function prefetchDailyStart() {
    if (!P.poolLoader || typeof P.poolLoader.prefetchQuestions !== 'function') return;
    if (state.phase !== 'menu') return;
    try {
      var all = getLoadedQuestions();
      if (!all.length) return;
      var byId = Object.create(null);
      for (var i = 0; i < all.length; i++) if (all[i] && all[i].id) byId[all[i].id] = all[i];
      var todayKey = getTodayKey();
      var s = readStore();
      var rec = s && s.days && s.days[todayKey];
      var route = (rec && rec.route) || getRoute();
      var targets = [];
      if (rec && rec.fmt === 2 && !rec.completed && rec.qids) {
        var curLeg = (rec.cursor && typeof rec.cursor.leg === 'number') ? rec.cursor.leg : 0;
        for (var l = curLeg; l < route.length && targets.length < 2; l++) {
          var m = route[l];
          var answered = (rec.legs && rec.legs[m] && Array.isArray(rec.legs[m].rows)) ? rec.legs[m].rows.length : 0;
          var ids = rec.qids[m] || [];
          for (var qi = answered; qi < ids.length && targets.length < 2; qi++) {
            if (byId[ids[qi]]) targets.push(byId[ids[qi]]);
          }
        }
      } else if (!rec && !isDevMode() && P.daily && typeof P.daily.getDailyRoute === 'function') {
        var plan = P.daily.getDailyRoute(todayKey, all);
        var qids = planDayQids(route, plan, todayKey, null);
        var firstIds = qids[route[0]] || [];
        for (var fi = 0; fi < firstIds.length && targets.length < 2; fi++) {
          if (byId[firstIds[fi]]) targets.push(byId[firstIds[fi]]);
        }
      }
      if (targets.length) P.poolLoader.prefetchQuestions(targets);
    } catch (e) { /* ön yükleme isteğe bağlı */ }
  }
  function warmAxes() {
    var list = (P.data && Array.isArray(P.data.questions) && P.data.questions.length && P.data.questions) ||
      (Array.isArray(P.data) && P.data.length && P.data) || (Array.isArray(global.PUSULLA_QUESTIONS) ? global.PUSULLA_QUESTIONS : []);
    if (!list.length || !P.engine || typeof P.engine.axesOf !== 'function') return;
    var i = 0, ric = global.requestIdleCallback;
    var clock = function () { return global.performance ? global.performance.now() : Date.now(); };
    function step(dl) {
      var t0 = clock();
      do { // her çağrıda en az bir soru (zaman aşımıyla gelen çağrı da ilerlesin)
        var q = list[i++];
        if (q) { try { axesFor(q); } catch (e) { /* sorun olursa oyun anında yeniden dener */ } }
      } while (i < list.length && (dl && typeof dl.timeRemaining === 'function' ? dl.timeRemaining() > 4 : clock() - t0 < 4));
      if (i < list.length) next();
      else prefetchDailyStart();
    }
    function next() { if (ric) ric.call(global, step, { timeout: 3000 }); else global.setTimeout(step, 40); }
    next();
  }
  function hydrateQuestionAxes(list) {
    if (!Array.isArray(list)) return list;
    for (var i = 0; i < list.length; i++) {
      var q = list[i];
      if (!q) continue;
      if (!q.poolSize && typeof q.pool === 'string' && P.poolLoader && typeof P.poolLoader.getPoolRowCount === 'function') {
        var rc = P.poolLoader.getPoolRowCount(q.pool);
        if (rc > 0) q.poolSize = rc;
      }
      if (q.axis && Array.isArray(q.modes)) continue;
      if (P.engine && typeof P.engine.axesOf === 'function') {
        try {
          var axInfo = axesFor(q);
          if (axInfo) {
            // 'N' = hiçbir moda uygun değil (pay kapsamı ve yıl verisi yetersiz): günlük rotaya girmez
            q.axis = axInfo.axis || 'N';
            q.modes = Array.isArray(axInfo.modes) ? axInfo.modes.slice() : [];
            q.hasTime = Boolean(axInfo.time);
            q.hasPop = Boolean(axInfo.pop);
          }
        } catch (e) { /* ignore */ }
      }
    }
    return list;
  }

  function getLoadedQuestions() {
    if (hasQueryFlag('mock')) return MOCK_QUESTIONS.slice();
    if (P.data && Array.isArray(P.data.questions) && P.data.questions.length) {
      return hydrateQuestionAxes(P.data.questions);
    }
    if (Array.isArray(P.data) && P.data.length) {
      return hydrateQuestionAxes(P.data);
    }
    if (Array.isArray(global.PUSULLA_QUESTIONS) && global.PUSULLA_QUESTIONS.length) {
      return hydrateQuestionAxes(global.PUSULLA_QUESTIONS);
    }
    return MOCK_QUESTIONS.slice();
  }

  function getRawPool(poolId) {
    if (!poolId) return null;
    if (P.data && P.data.pools && P.data.pools[poolId]) {
      return P.data.pools[poolId];
    }
    if (global.PUSULLA_POOLS && global.PUSULLA_POOLS[poolId]) {
      return global.PUSULLA_POOLS[poolId];
    }
    return null;
  }

  function loadPoolScript(poolId, cb) {
    if (P.poolLoader && typeof P.poolLoader.ensurePool === 'function') {
      P.poolLoader.ensurePool(poolId, cb);
      return;
    }
    if (!poolId || getRawPool(poolId)) {
      if (cb) cb(true);
      return;
    }
    if (!global.document || !global.document.createElement || !global.document.head) {
      if (cb) cb(false);
      return;
    }
    if (loadingPools[poolId]) {
      loadingPools[poolId].push(cb);
      return;
    }
    loadingPools[poolId] = cb ? [cb] : [];
    var script = global.document.createElement('script');
    script.src = (P.lang === 'en' ? 'data/en/pool/' : 'data/pool/') + encodeURIComponent(poolId) + '.js';
    script.async = true;
    var done = function (ok) {
      var cbs = loadingPools[poolId] || [];
      delete loadingPools[poolId];
      for (var i = 0; i < cbs.length; i++) {
        if (typeof cbs[i] === 'function') cbs[i](ok);
      }
    };
    script.onload = function () { done(true); };
    script.onerror = function () {
      if (global.console && typeof global.console.warn === 'function') {
        global.console.warn('[PUSULLA] Havuz yuklenemedi:', poolId);
      }
      done(false);
    };
    global.document.head.appendChild(script);
  }

  function ensureQuestionData(q, cb) {
    if (!q || typeof q.pool !== 'string') {
      if (cb) cb(true);
      return;
    }
    if (P.poolLoader && typeof P.poolLoader.ensureQuestion === 'function') {
      P.poolLoader.ensureQuestion(q, cb);
      return;
    }
    loadPoolScript(q.pool, cb);
  }

  function isQuestionDataReady(q) {
    if (!q || typeof q.pool !== 'string') return true;
    if (P.poolLoader && typeof P.poolLoader.isQuestionReady === 'function') {
      return P.poolLoader.isQuestionReady(q);
    }
    return Boolean(getRawPool(q.pool));
  }

  function withReadyQuestion(q, fn) {
    if (isQuestionDataReady(q)) {
      fn();
      return;
    }
    var tok = questionSeq;
    ensureQuestionData(q, function () {
      if (tok !== questionSeq || state.question !== q || state.phase !== 'question') return;
      fn();
    });
  }

  function preloadNextQuestionPool() {
    var targets = [];
    for (var offset = 1; offset <= 2; offset++) {
      var nextIdx = state.index + offset;
      if (nextIdx < state.roundQuestions.length && state.roundQuestions[nextIdx]) {
        targets.push(state.roundQuestions[nextIdx]);
      }
    }
    // Günlük rotada mevcut modun sonuna yaklaşıldıysa sonraki modun ilk 1-2 sorusunu da önden yükle
    if (state.daily && targets.length < 2 && state.dailyKey) {
      try {
        var s = readStore();
        var rec = s && s.days && s.days[state.dailyKey];
        var route = (rec && rec.route) || getRoute();
        var nextMode = route[state.routeIndex + 1];
        var nextIds = (rec && rec.qids && nextMode) ? rec.qids[nextMode] : null;
        if (Array.isArray(nextIds) && nextIds.length) {
          var all = getLoadedQuestions();
          var byId = Object.create(null);
          for (var i = 0; i < all.length; i++) if (all[i] && all[i].id) byId[all[i].id] = all[i];
          for (var j = 0; j < nextIds.length && targets.length < 2; j++) {
            if (byId[nextIds[j]]) targets.push(byId[nextIds[j]]);
          }
        }
      } catch (e) { /* ön yükleme isteğe bağlı */ }
    }
    if (P.poolLoader && typeof P.poolLoader.prefetchQuestions === 'function') {
      P.poolLoader.prefetchQuestions(targets);
    } else {
      for (var t = 0; t < targets.length; t++) {
        if (targets[t] && typeof targets[t].pool === 'string') loadPoolScript(targets[t].pool);
      }
    }
  }

  // Havuz satirlarini standart nesnelere cevir
  function normalizePoolItems(q) {
    if (Array.isArray(q.items)) return q.items;
    var poolObj = typeof q.pool === 'string' ? getRawPool(q.pool) : q.pool;
    if (!poolObj) return [];
    var rows = Array.isArray(poolObj) ? poolObj : (poolObj.rows || []);
    var cols = poolObj.cols || ['label', 'aliases', 'year', 'src', 'sl', 'f'];
    var shareMap = {};
    if (q.share && Array.isArray(q.share.list)) {
      for (var si = 0; si < q.share.list.length; si++) {
        var pair = q.share.list[si];
        shareMap[normText(pair[0])] = { share: pair[1], rankP: si + 1 };
      }
    }
    var out = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (Array.isArray(r)) {
        var obj = {};
        for (var c = 0; c < cols.length; c++) {
          obj[cols[c]] = r[c];
        }
        var nLabel = normText(obj.label);
        var sh = shareMap[nLabel];
        out.push({
          label: obj.label,
          aliases: obj.aliases || [],
          norm: nLabel,
          year: obj.year !== undefined ? obj.year : null,
          src: obj.src || null,
          sl: obj.sl || 0,
          f: obj.f || 0,
          approx: Boolean((obj.f || 0) & 1),
          share: sh ? sh.share : null,
          rankP: sh ? sh.rankP : null,
          era: eraOfYear(obj.year)
        });
      } else if (r && typeof r === 'object') {
        var nL = r.norm || normText(r.label);
        var sh2 = shareMap[nL];
        out.push({
          label: r.label,
          aliases: r.aliases || [],
          norm: nL,
          year: r.year !== undefined ? r.year : null,
          src: r.src || null,
          sl: r.sl || 0,
          f: r.f || 0,
          approx: Boolean(r.approx || ((r.f || 0) & 1)),
          share: r.share !== undefined ? r.share : (sh2 ? sh2.share : null),
          rankP: r.rankP !== undefined ? r.rankP : (sh2 ? sh2.rankP : null),
          era: r.era || eraOfYear(r.year)
        });
      }
    }
    return out;
  }

  // --- Store & Durum Yardimcilari ---
  function readStore() {
    if (P.store && typeof P.store.read === 'function') {
      return P.store.read();
    }
    return {
      version: 3,
      days: {},
      stats: {
        playedDays: 0,
        streak: 0,
        bestStreak: 0,
        lastCompletedDay: null,
        bestDayScore: 0,
        bestByMode: {},
        modeTotals: {},
        modeCounts: {},
        modeAvgV: 2,
        tierCounts: { tam: 0, cokyakin: 0, yakin: 0, uzak: 0, zayif: 0 }
      },
      recentFreeIds: [],
      pending: null
    };
  }

  function writeStore(data) {
    if (P.store && typeof P.store.write === 'function') {
      P.store.write(data);
    }
  }

  function getRoute() {
    return getConfig('DAILY_ROUTE', ['yaygin', 'gundem', 'yeni', 'kesif', 'nadir', 'antika', 'eski', 'klasik']);
  }

  function perMode() { return getConfig('DAILY_PER_MODE', 3); }

  // Bugünün kaydından: {modeId: biten satır 0..3} ve özet (meta)
  function getDailyProgressForToday(storeData) {
    var todayKey = getTodayKey();
    var dayRec = (storeData.days && storeData.days[todayKey]) || null;
    var route = getRoute();
    var per = perMode();
    var progress = {};
    var tiers = {};
    var done = 0;
    for (var i = 0; i < route.length; i++) {
      var leg = dayRec && dayRec.legs && dayRec.legs[route[i]];
      var rows = (leg && Array.isArray(leg.rows)) ? leg.rows.slice(0, per) : [];
      progress[route[i]] = rows.length;
      tiers[route[i]] = rows.map(function (r) { return r.tierId; });
      done += rows.length;
    }
    var meta = {
      done: done,
      total: route.length * per,
      started: done > 0,
      completed: Boolean(dayRec && dayRec.completed),
      score: (dayRec && dayRec.totalScore) || 0,
      tiers: tiers
    };
    return { progress: progress, meta: meta };
  }

  function getStoreSummary() {
    var s = readStore();
    var st = s.stats || {};
    var best = st.bestDayScore || 0;
    var dp = getDailyProgressForToday(s);
    if (st.bestByMode) {
      var keys = Object.keys(st.bestByMode);
      for (var i = 0; i < keys.length; i++) {
        if (st.bestByMode[keys[i]] > best) best = st.bestByMode[keys[i]];
      }
    }
    return {
      playedDays: st.playedDays || 0,
      streak: st.streak || 0,
      bestStreak: st.bestStreak || 0,
      bestDayScore: st.bestDayScore || 0,
      best: best,
      bestByMode: st.bestByMode || {},
      modeTotals: st.modeTotals || {},
      modeCounts: st.modeCounts || {},
      tierCounts: st.tierCounts || { tam: 0, cokyakin: 0, yakin: 0, uzak: 0, zayif: 0 },
      dailyProgress: dp.progress,
      dailyMeta: dp.meta,
      reportsCount: getReportsCount(),
      hasPending: Boolean(s.pending)
    };
  }

  // localStorage'a yazilan sonuc kopyasi: oyuncu + en iyi + ilk ~60 nokta (video_oyunu ~4.8k nokta tasimasin)
  var PENDING_DOT_CAP = 60;
  function capResultForStore(r) {
    if (!r || !Array.isArray(r.dots)) return r;
    var out = Object.assign({}, r);
    var keep = [];
    var restCount = 0;
    for (var i = 0; i < r.dots.length; i++) {
      var d = r.dots[i];
      if (d && (d.isPlayer || d.isBest)) {
        keep.push(d);
      } else if (restCount < PENDING_DOT_CAP) {
        restCount++;
        keep.push(d);
      }
    }
    out.dots = keep;
    if (Array.isArray(r.best)) out.best = r.best.slice(0, 20);
    return out;
  }

  function savePending() {
    var s = readStore();
    var ids = [];
    for (var i = 0; i < state.roundQuestions.length; i++) {
      ids.push(state.roundQuestions[i].id);
    }
    var pend = {
      dayKey: getTodayKey(),
      modeId: state.modeId,
      activeSubModeId: state.activeSubModeId,
      daily: state.daily,
      index: state.index,
      total: state.total,
      score: state.score,
      rows: state.rows.slice(),
      questionIds: ids,
      phase: state.phase,
      deadline: state.phase === 'question' ? state.deadline : null,
      lastResult: capResultForStore(state.lastResult)
    };
    s.pending = pend;
    writeStore(s);
  }

  function clearPending() {
    var s = readStore();
    if (s.pending) {
      s.pending = null;
      writeStore(s);
    }
  }

  function getReportsCount() {
    var key = getConfig('REPORTS_STORAGE_KEY', 'pusulla.v3.reports');
    try {
      if (global.localStorage) {
        var raw = global.localStorage.getItem(key);
        if (raw) {
          var arr = JSON.parse(raw);
          if (Array.isArray(arr)) return arr.length;
        }
      }
    } catch (e) { /* fallback */ }
    if (P.store && typeof P.store.readReports === 'function') {
      return P.store.readReports().length;
    }
    return memReports.length;
  }

  function saveReportEntry(entry) {
    var key = getConfig('REPORTS_STORAGE_KEY', 'pusulla.v3.reports');
    var list = [];
    try {
      if (global.localStorage) {
        var raw = global.localStorage.getItem(key);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) list = parsed;
        }
        list.push(entry);
        if (list.length > 300) list = list.slice(list.length - 300);
        global.localStorage.setItem(key, JSON.stringify(list));
        return list.length;
      }
    } catch (e) {
      // localStorage erisilemezse bellek ici / store fallback
    }
    memReports.push(entry);
    if (memReports.length > 300) memReports.shift();
    if (P.store && typeof P.store.addReport === 'function') {
      return P.store.addReport(entry);
    }
    return memReports.length;
  }

  // --- Zamanlayici ---
  function stopTimer() {
    if (timerHandle) {
      global.clearInterval(timerHandle);
      timerHandle = null;
    }
  }

  // Duvar saati tabanli sayac: arka plan sekmesi interval'i kisse bile sure gercek zamanla akar.
  function timerTick() {
    if (!timerHandle) return;
    var roundSec = getConfig('ROUND_SECONDS', 30);
    var warnSec = getConfig('WARN', 5);
    if (state.phase !== 'question') {
      stopTimer();
      return;
    }
    timerLeft = Math.max(0, +(((state.deadline || 0) - Date.now()) / 1000).toFixed(2));
    if (timerLeft > roundSec) timerLeft = roundSec;
    bus.emit('timer:tick', { left: timerLeft, total: roundSec });

    var ceilSec = Math.ceil(timerLeft);
    if (ceilSec <= warnSec && ceilSec > 0 && ceilSec !== lastWarnSecond) {
      lastWarnSecond = ceilSec;
      bus.emit('timer:warn', { left: ceilSec });
    }

    if (timerLeft <= 0) {
      stopTimer();
      handleTimeout();
    }
  }

  // state.deadline (ms, Date.now) showQuestion'da ayarlanir; devam ederken kalan sure korunur.
  function startTimer() {
    stopTimer();
    var roundSec = getConfig('ROUND_SECONDS', 30);
    if (!state.deadline) state.deadline = Date.now() + roundSec * 1000;
    lastWarnSecond = -1;
    timerHandle = global.setInterval(timerTick, 250);
    timerTick();
  }

  // --- Soru Secimi ---
  function getAxesOf(q) {
    if (P.engine && typeof P.engine.axesOf === 'function') {
      try {
        var res = axesFor(q);
        if (res && typeof res === 'object') return res.axis || null;
        if (typeof res === 'string') return res;
      } catch (e) { /* fallback */ }
    }
    if (P.daily && typeof P.daily.axisOf === 'function') {
      return P.daily.axisOf(q);
    }
    return q.axis || 'B';
  }

  function isEligibleForMode(q, modeId) {
    // Puanlama v2: mod uygunluğu engine.axesOf().modes listesinden (pay kapsamı / karma kapıları)
    if (P.engine && typeof P.engine.axesOf === 'function') {
      try {
        var axRes = axesFor(q);
        if (axRes && Array.isArray(axRes.modes)) return axRes.modes.indexOf(modeId) >= 0;
      } catch (e) { /* fallback */ }
    }
    var ax = getAxesOf(q);
    if (modeId === 'yaygin' || modeId === 'nadir') return ax === 'P' || ax === 'B';
    if (modeId === 'eski' || modeId === 'yeni') return ax === 'T' || ax === 'B';
    if (modeId === 'klasik' || modeId === 'gundem' || modeId === 'antika' || modeId === 'kesif') {
      return ax === 'B';
    }
    return true;
  }

  function selectFreeQuestions(modeId, count) {
    var all = getLoadedQuestions();
    var todayKey = getTodayKey();
    var s = readStore();
    var recent = s.recentFreeIds || [];
    var dailyExcluded = {};

    if (P.daily && typeof P.daily.getDailyRoute === 'function' && all.length >= 24) {
      var dSet = P.daily.getDailyRoute(todayKey, all).legs;
      var legs = getRoute();
      for (var li = 0; li < legs.length; li++) {
        var arr = dSet[legs[li]] || [];
        for (var ai = 0; ai < arr.length; ai++) {
          dailyExcluded[arr[ai].id] = true;
        }
      }
    }

    var recentSet = {};
    for (var ri = 0; ri < recent.length; ri++) {
      recentSet[recent[ri]] = true;
    }

    var eligible = [];
    for (var i = 0; i < all.length; i++) {
      if (isEligibleForMode(all[i], modeId)) eligible.push(all[i]);
    }
    if (!eligible.length) eligible = all.slice();

    var fresh = [];
    var fallback = [];
    for (var j = 0; j < eligible.length; j++) {
      var q = eligible[j];
      if (!dailyExcluded[q.id] && !recentSet[q.id]) {
        fresh.push(q);
      } else {
        fallback.push(q);
      }
    }

    var picked = [];
    if (isDevMode()) {
      // Serbest oyun her açılışta farklı sorular versin (Fisher-Yates)
      [fresh, fallback].forEach(function (arr) {
        for (var si = arr.length - 1; si > 0; si--) {
          var sj = Math.floor(Math.random() * (si + 1));
          var tmp = arr[si]; arr[si] = arr[sj]; arr[sj] = tmp;
        }
      });
    }
    var pool = fresh.concat(fallback);
    for (var k = 0; k < count && pool.length > 0; k++) {
      picked.push(pool[k % pool.length]);
    }
    return picked;
  }

  // --- Eslestirme & Puanlama (engine.js / matcher.js ile veya fallback) ---
  function getMergedInvalid(q) {
    var base = (q && Array.isArray(q.invalid)) ? q.invalid : [];
    var extMap = (global.PUSULLA_INVALID && typeof global.PUSULLA_INVALID === 'object') ? global.PUSULLA_INVALID : null;
    var extra = (q && extMap && Array.isArray(extMap[q.id])) ? extMap[q.id] : [];
    if (!extra.length) return base;
    return base.concat(extra);
  }

  function foldExactKey(s) {
    if (P.matcher && typeof P.matcher.normFold === 'function') return P.matcher.normFold(s);
    return normText(s);
  }

  function compactExactKey(s) {
    if (P.matcher && typeof P.matcher.compact === 'function') return P.matcher.compact(s);
    return String(s || '').replace(/\s+/g, '');
  }

  function getSiblingExactMap(sibQ) {
    if (!sibQ) return null;
    var poolId = typeof sibQ.pool === 'string' ? sibQ.pool : null;
    var rawPool = poolId ? getRawPool(poolId) : sibQ.pool;
    var rows = null;
    var cols = null;
    if (Array.isArray(rawPool)) {
      rows = rawPool;
    } else if (rawPool && Array.isArray(rawPool.rows)) {
      rows = rawPool.rows;
      cols = rawPool.cols || null;
    } else if (Array.isArray(sibQ.items)) {
      rows = sibQ.items;
    }
    if (!rows || !rows.length) return null;

    var cacheKey = (poolId || sibQ.id) + '|' + rows.length;
    if (siblingExactCache[cacheKey]) return siblingExactCache[cacheKey];

    var map = Object.create(null);
    var c = cols || ['label', 'aliases', 'year', 'src', 'sl', 'f'];
    var lblIdx = c.indexOf('label');
    var aliIdx = c.indexOf('aliases');
    var fIdx = c.indexOf('f');

    function addKey(str) {
      var k = foldExactKey(str);
      if (!k) return;
      map[k] = true;
      var kc = compactExactKey(k);
      if (kc && kc !== k) map[kc] = true;
    }

    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (!r) continue;
      if (Array.isArray(r)) {
        var lbl = lblIdx >= 0 ? r[lblIdx] : r[0];
        var ali = aliIdx >= 0 ? r[aliIdx] : r[1];
        var flg = fIdx >= 0 ? (r[fIdx] || 0) : 0;
        if (lbl) addKey(lbl);
        if (!(flg & 8) && Array.isArray(ali)) {
          for (var a = 0; a < ali.length; a++) addKey(ali[a]);
        }
      } else if (typeof r === 'object') {
        if (r.label) addKey(r.label);
        if (!(r.f & 8) && Array.isArray(r.aliases)) {
          for (var a2 = 0; a2 < r.aliases.length; a2++) addKey(r.aliases[a2]);
        }
      }
    }
    siblingExactCache[cacheKey] = map;
    return map;
  }

  function findSiblingHint(q, raw) {
    if (!q || !q.id) return null;
    var sibMap = global.PUSULLA_SIBLINGS;
    if (!sibMap || typeof sibMap !== 'object') return null;
    var sibIds = sibMap[q.id];
    if (!Array.isArray(sibIds) || !sibIds.length) return null;

    var qKey = foldExactKey(raw);
    if (!qKey) return null;
    var qComp = compactExactKey(qKey);

    var all = getLoadedQuestions();
    var byId = Object.create(null);
    for (var i = 0; i < all.length; i++) {
      if (all[i] && all[i].id) byId[all[i].id] = all[i];
    }

    for (var s = 0; s < sibIds.length; s++) {
      var sid = sibIds[s];
      if (!sid || sid === q.id) continue;
      var sibQ = byId[sid];
      if (!sibQ || !sibQ.subject) continue;
      var exact = getSiblingExactMap(sibQ);
      if (!exact) continue;
      if (exact[qKey] || (qComp && exact[qComp])) {
        var shown = String(raw || '').trim();
        return {
          status: 'gecersiz',
          type: 'invalid',
          siblingHint: true,
          siblingId: sibQ.id,
          siblingSubject: sibQ.subject,
          reason: P.t('g.sibling', { raw: shown, other: sibQ.subject, subject: q.subject || '' })
        };
      }
    }
    return null;
  }

  function matchAnswer(q, raw) {
    var items = normalizePoolItems(q);
    var rawPool = typeof q.pool === 'string' ? getRawPool(q.pool) : q.pool;
    var mergedInvalid = getMergedInvalid(q);

    // matcher.js entegrasyonu (createIndex + matchAnswer)
    if (P.matcher && typeof P.matcher.matchAnswer === 'function') {
      try {
        var idxKey = q.id + '|' + (typeof q.pool === 'string' ? q.pool : 'inline') + '|' + mergedInvalid.length;
        var idx = poolIndexCache[idxKey];
        if (!idx && typeof P.matcher.createIndex === 'function') {
          var qForIndex = mergedInvalid !== q.invalid ? Object.assign({}, q, { invalid: mergedInvalid }) : q;
          idx = P.matcher.createIndex(rawPool || items, qForIndex);
          poolIndexCache[idxKey] = idx;
        }
        var mRes = idx
          ? P.matcher.matchAnswer(raw, idx, {
              poolId: typeof q.pool === 'string' ? q.pool : (q.pool && q.pool.id),
              subject: q.subject
            })
          : null;
        if (mRes) {
          if (typeof mRes.rowIndex === 'number' && mRes.rowIndex >= 0 && items[mRes.rowIndex]) {
            var matchedItem = Object.assign({}, items[mRes.rowIndex], { _rowIndex: mRes.rowIndex });
            mRes.row = matchedItem;
          }
          if (mRes.type === 'none') {
            var sibRes = findSiblingHint(q, raw);
            if (sibRes) return sibRes;
          }
          return mRes;
        }
      } catch (e) {
        // fallback matcher'a dus
      }
    }

    // Yerlesik fallback matcher
    var n = normText(raw);
    if (!n) return { type: 'invalid', reason: P.t('g.type') };

    // Gecersiz anahtarlar
    if (mergedInvalid.length) {
      for (var ii = 0; ii < mergedInvalid.length; ii++) {
        var grp = mergedInvalid[ii];
        var aliases = grp.aliases || [];
        for (var ai = 0; ai < aliases.length; ai++) {
          if (normText(aliases[ai]) === n) {
            return { type: 'invalid', reason: grp.reason || P.t('q.invalid') };
          }
        }
      }
    }

    // Tam eslesme (label + aliases)
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.norm === n) return { type: 'valid', row: it, fuzzy: false };
      if (Array.isArray(it.aliases)) {
        for (var j = 0; j < it.aliases.length; j++) {
          if (normText(it.aliases[j]) === n) {
            return { type: 'valid', row: it, fuzzy: false };
          }
        }
      }
    }

    // Yazim hatasi -> onay iste (otomatik kabul YOK)
    if (q.typos && q.typos[n]) {
      return { type: 'confirm', suggestion: q.typos[n], label: q.typos[n] };
    }

    var sibFallback = findSiblingHint(q, raw);
    if (sibFallback) return sibFallback;

    return { type: 'none', newerThanAsOf: false };
  }

  function scoreAnswer(modeId, item, q) {
    var items = normalizePoolItems(q);
    var rawPool = typeof q.pool === 'string' ? getRawPool(q.pool) : q.pool;

    // engine.js entegrasyonu (scoreAnswer)
    if (P.engine && typeof P.engine.scoreAnswer === 'function') {
      try {
        var eRes = P.engine.scoreAnswer({
          modeId: modeId,
          question: q,
          pool: rawPool || items,
          rowIndex: item && typeof item._rowIndex === 'number' ? item._rowIndex : -1,
          row: item
        });
        if (eRes && typeof eRes.points === 'number') {
          return eRes;
        }
      } catch (e) {
        // fallback scorer'a dus
      }
    }

    // Yerlesik fallback puanlama (§2.7 + Karar 9)
    var points = 50;
    var tierId = 'yakin';

    if (modeId === 'nadir') {
      if (item.share === null || item.share === undefined) {
        points = 100;
      } else if (item.share <= 0.5) {
        points = 100;
      } else if (item.share <= 1.5) {
        points = 70;
      } else if (item.share <= 4) {
        points = 50;
      } else if (item.share <= 10) {
        points = 30;
      } else {
        points = 10;
      }
    } else if (modeId === 'yaygin') {
      var rp = item.rankP || 1;
      var nPop = Math.max(2, items.length);
      var dPop = (rp - 1) / (nPop - 1);
      if (item.share === null || item.share === undefined) points = 10;
      else if (rp === 1) points = 100;
      else if (dPop <= 0.10) points = 70;
      else if (dPop <= 0.25) points = 50;
      else if (dPop <= 0.50) points = 30;
      else points = 10;
    } else if (modeId === 'eski' || modeId === 'yeni') {
      if (item.year === null || item.year === undefined) {
        points = 10;
      } else {
        var years = [];
        for (var i = 0; i < items.length; i++) {
          if (items[i].year !== null && items[i].year !== undefined) years.push(items[i].year);
        }
        var minY = years.length ? Math.min.apply(null, years) : item.year;
        var maxY = years.length ? Math.max.apply(null, years) : item.year;
        var targetY = modeId === 'eski' ? minY : maxY;
        var span = Math.max(1, maxY - minY);
        var dy = Math.abs(item.year - targetY) / span;
        if (item.year === targetY) points = 100;
        else if (dy <= 0.03) points = 70;
        else if (dy <= 0.10) points = 50;
        else if (dy <= 0.30) points = 30;
        else points = 10;
      }
    } else {
      // Combo modlari (klasik, gundem, antika, kesif)
      points = item.share ? Math.min(100, Math.max(30, Math.round(item.share * 3))) : 70;
    }

    if (points >= 100) tierId = 'tam';
    else if (points >= 70) tierId = 'cokyakin';
    else if (points >= 50) tierId = 'yakin';
    else if (points >= 30) tierId = 'uzak';
    else tierId = 'zayif';
    // gösterilen katman ile sayılan puan hep aynı olsun: puan katmanın sabit puanıdır (100/70/50/30/10)
    points = { tam: 100, cokyakin: 70, yakin: 50, uzak: 30, zayif: 10 }[tierId];

    return { points: points, tierId: tierId };
  }

  function tierEmojiOf(tierId) {
    var map = { tam: '🟨', cokyakin: '🟪', yakin: '🟩', uzak: '🟦', zayif: '🟥', pas: '⬜', sure: '⬜' };
    return map[tierId] || '⬜';
  }

  function buildShareText(dayNumber, totalScore, rec) {
    var modesCfg = getConfig('MODES', {});
    var route = getRoute();
    var per = perMode();
    var lines = ['PUSULLA #' + dayNumber + ' · ' + totalScore + '/' + getConfig('DAY_MAX', 2400)];
    for (var i = 0; i < route.length; i++) {
      var legId = route[i];
      var arrow = (modesCfg[legId] && modesCfg[legId].arrow) || '•';
      var legData = (rec.legs && rec.legs[legId]) || { rows: [], score: 0 };
      var squares = '';
      for (var j = 0; j < per; j++) {
        var r = legData.rows && legData.rows[j];
        squares += r ? tierEmojiOf(r.tierId) : '⬜';
      }
      lines.push(arrow + squares + ' ' + (legData.score || 0));
    }
    return lines.join('\n');
  }

  // --- Ekran Gecisleri ---
  function showMenu() {
    questionSeq++;
    stopTimer();
    state.phase = 'menu';
    state.modeId = null;
    state.activeSubModeId = null;
    state.daily = false;
    state.question = null;
    state.pendingConfirm = null;
    state.eraId = 'simdi';
    state.locked = false;
    setBodyAttrs();

    safeSetScene('simdi', { year: null, modeId: null });

    var summary = getStoreSummary();
    bus.emit('menu:show', {
      dailyProgress: summary.dailyProgress,
      daily: summary.dailyMeta,
      best: summary.best,
      streak: summary.streak
    });
  }

  function showQuestion(deadlineMs) {
    questionSeq++;
    var total = state.total || getConfig('QUESTIONS_PER_ROUND', 5);
    var q = state.roundQuestions[state.index] || MOCK_QUESTIONS[state.index % MOCK_QUESTIONS.length];
    state.phase = 'question';
    state.question = q;
    state.pendingConfirm = null;
    state.lastRawInput = '';
    state.triedInputs = Object.create(null);
    state.hasNoneThisQuestion = false;
    state.locked = false;
    // kagit top animasyonu surerken sure baslamaz (timerTick fazlayi ROUND_SECONDS'a kirpar)
    var introMs = (P.paperfx && !P.paperfx.isReduced()) ? P.paperfx.INTRO_MS : 0;
    state.deadline = deadlineMs || (Date.now() + introMs + getConfig('ROUND_SECONDS', 30) * 1000);

    state.activeSubModeId = state.modeId;

    setBodyAttrs();

    var items = normalizePoolItems(q);
    var pSize = q.poolSize || items.length || (P.poolLoader && typeof q.pool === 'string' ? P.poolLoader.getPoolRowCount(q.pool) : 0) || 0;

    // Her soru kendi levhasını gösterir (q.scene); sonraki sorunun levhası önden ısıtılır.
    if (q.scene) safeSetScene('simdi', { year: null, modeId: state.modeId, scene: q.scene });
    prefetchScene(state.roundQuestions[state.index + 1]);

    bus.emit('question:show', {
      index: state.index,
      total: total,
      modeId: state.modeId,
      subModeId: state.activeSubModeId,
      subject: q.subject,
      text: q.text,
      scope: q.scope || '',
      closed: Boolean(q.closed),
      poolSize: pSize,
      stubHint: q.stubHint || ''
    });

    ensureQuestionData(q);
    preloadNextQuestionPool();
    if (!state.daily) savePending();
    startTimer();
  }

  // Mod tanıtım kartı (2026-12-05, ui/modeintro.js): günün rotasında her modun ilk sorusundan önce ~3,5 sn
  // gelip kendiliğinden giden bilgi kartı (düğme/tuş yok). Kağıt sahne yoksa (?bg=pixel, node testleri) atlanır.
  var modeIntro = { timer: 0, token: 0 };
  function clearModeIntro() {
    if (modeIntro.timer) global.clearTimeout(modeIntro.timer);
    modeIntro.timer = 0;
    modeIntro.token++;
  }
  function modeIntroOn() {
    return Boolean(global.document && P.paper && P.ui && P.ui.parts && P.ui.parts.question) &&
      !hasQueryFlag('mock') && !hasQueryFlag('nointro') && getConfig('MODE_INTRO_MS', 2000) > 0;
  }
  function introThenQuestion(extra) {
    if (!modeIntroOn()) { showQuestion(); return; }
    clearModeIntro();
    var ms = getConfig('MODE_INTRO_MS', 2000), tok = modeIntro.token;
    state.phase = 'intro';
    state.question = null;
    state.locked = false;
    setBodyAttrs();
    prefetchScene(state.roundQuestions[state.index]); // ilk sorunun levhası kart açıkken yüklensin
    if (P.poolLoader && typeof P.poolLoader.prefetchQuestions === 'function') {
      P.poolLoader.prefetchQuestions(state.roundQuestions.slice(state.index, state.index + 3));
    }
    var d = { modeId: state.modeId, daily: !!state.daily, total: state.total, ms: ms };
    if (extra) for (var k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) d[k] = extra[k];
    bus.emit('mode:intro', d);
    modeIntro.timer = global.setTimeout(function () {
      modeIntro.timer = 0;
      if (tok === modeIntro.token && state.phase === 'intro') showQuestion();
    }, ms);
  }

  function startMode(modeId) {
    if (state.locked) return;
    state.locked = true;
    state.modeId = modeId;
    state.daily = false;
    state.index = 0;
    state.total = getConfig('QUESTIONS_PER_ROUND', 5);
    state.score = 0;
    state.rows = [];
    state.lastResult = null;
    state.roundQuestions = selectFreeQuestions(modeId, state.total);
    setBodyAttrs();

    safeSetModeScene(modeId);

    bus.emit('mode:start', {
      modeId: modeId,
      daily: false,
      total: state.total
    });

    showQuestion();
  }

  function buildResultPayload(item, points, tierId, q, effectiveModeId, scored) {
    if (scored && Array.isArray(scored.dots) && scored.player) {
      return {
        kind: scored.kind || ((effectiveModeId === 'eski' || effectiveModeId === 'yeni')
          ? 'time'
          : ((effectiveModeId === 'yaygin' || effectiveModeId === 'nadir') ? 'pop' : 'combo')),
        modeId: state.modeId,
        subModeId: effectiveModeId,
        tierId: tierId,
        points: points,
        player: scored.player,
        best: Array.isArray(scored.best) ? scored.best : [],
        dots: scored.dots,
        poolSize: scored.poolSize || q.poolSize || scored.dots.length || 0,
        scene: (q && q.scene) || null
      };
    }

    var items = normalizePoolItems(q);
    var dots = [];
    var limit = Math.min(items.length, 60);
    var playerIncluded = false;
    for (var i = 0; i < limit; i++) {
      var it = items[i];
      var isP = item ? (it.norm === item.norm) : false;
      if (isP) playerIncluded = true;
      dots.push({
        label: it.label,
        year: it.year !== undefined ? it.year : null,
        approx: Boolean(it.approx),
        share: it.share !== undefined ? it.share : null,
        info: it.label,
        src: it.src || 'havuz',
        isPlayer: isP,
        isBest: i === 0
      });
    }
    if (item && !playerIncluded) {
      dots.push({
        label: item.label,
        year: item.year !== undefined ? item.year : null,
        approx: Boolean(item.approx),
        share: item.share !== undefined ? item.share : null,
        info: item.label,
        src: item.src || 'havuz',
        isPlayer: true,
        isBest: false
      });
    }

    var kind = (effectiveModeId === 'eski' || effectiveModeId === 'yeni')
      ? 'time'
      : ((effectiveModeId === 'yaygin' || effectiveModeId === 'nadir') ? 'pop' : 'combo');

    return {
      kind: kind,
      modeId: state.modeId,
      subModeId: effectiveModeId,
      tierId: tierId,
      points: points,
      player: item ? {
        label: item.label,
        year: item.year !== undefined ? item.year : null,
        share: item.share !== undefined ? item.share : null,
        rankT: item.rankT || null,
        rankP: item.rankP || null
      } : { label: '—', year: null, share: null, rankT: null, rankP: null },
      best: items.length ? [items[0]] : [],
      dots: dots,
      poolSize: q.poolSize || items.length || 0,
      scene: (q && q.scene) || null
    };
  }

  function finalizeAnswer(item, raw, fuzzy) {
    stopTimer();
    var q = state.question;
    var effectiveModeId = state.activeSubModeId || state.modeId || 'yaygin';
    var scored = scoreAnswer(effectiveModeId, item, q);
    var points = scored.points;
    var tierId = scored.tierId;

    state.score += points;

    state.rows.push({
      qId: q.id,
      subject: q.subject,
      answer: item.label,
      points: points,
      tierId: tierId
    });
    if (state.daily) persistDailyAnswer();

    state.lastReportKind = fuzzy ? 'fuzzy' : 'wrong';

    bus.emit('answer:valid', {
      label: item.label,
      raw: raw,
      fuzzy: !!fuzzy,
      tierId: tierId,
      points: points,
      year: item.year !== undefined ? item.year : null,
      share: item.share !== undefined ? item.share : null
    });

    var eraId = item.era || eraOfYear(item.year);
    state.eraId = eraId;
    bus.emit('era:change', { eraId: eraId, year: item.year !== undefined ? item.year : null, scene: (q && q.scene) || null });
    safeSetScene(eraId, { year: item.year !== undefined ? item.year : null, modeId: state.modeId, scene: q && q.scene });

    var resultPayload = buildResultPayload(item, points, tierId, q, effectiveModeId, scored);
    state.phase = 'result';
    state.lastResult = resultPayload;
    state.locked = false;
    setBodyAttrs();
    if (!state.daily) savePending();
    bus.emit('result:show', resultPayload);
  }

  function recordZeroResult(labelText, tierId) {
    var q = state.question;
    var effectiveModeId = state.activeSubModeId || state.modeId || 'yaygin';
    state.rows.push({
      qId: q.id,
      subject: q.subject,
      answer: labelText,
      points: 0,
      tierId: tierId
    });
    if (state.daily) persistDailyAnswer();

    // Cevap yokken (GEÇ / süre) de hedef ve örnek cevaplar modun ölçütüne göre gelsin:
    // motor puanlamasını herhangi bir satırla çalıştır, sonra "oyuncu" işaretini kaldır.
    var zeroScored = null;
    try {
      if (P.engine && typeof P.engine.scoreAnswer === 'function') {
        var zPool = typeof q.pool === 'string' ? getRawPool(q.pool) : q.pool;
        var eRes = P.engine.scoreAnswer({ modeId: effectiveModeId, question: q, pool: zPool || normalizePoolItems(q), rowIndex: 0 });
        if (eRes && Array.isArray(eRes.dots) && eRes.dots.length) {
          zeroScored = Object.assign({}, eRes, {
            player: { label: '—', year: null, share: null, rankT: null, rankP: null },
            dots: eRes.dots.map(function (d) { var o = Object.assign({}, d); o.isPlayer = false; return o; })
          });
        }
      }
    } catch (e) {
      zeroScored = null;
    }
    var resultPayload = buildResultPayload(null, 0, 'zayif', q, effectiveModeId, zeroScored);
    state.phase = 'result';
    state.lastResult = resultPayload;
    state.locked = false;
    setBodyAttrs();
    if (!state.daily) savePending();
    bus.emit('result:show', resultPayload);
  }

  function handleTimeout() {
    if (state.phase !== 'question') return;
    // Kullanıcı isteği: süre dolduğunda kutuda yazı varsa Enter'a basılmamış olsa bile o cevap değerlendirilir.
    var draft = { raw: '' };
    try { bus.emit('answer:draft', draft); } catch (e) { draft.raw = ''; }
    var rawT = String(draft.raw || '').trim();
    if (!rawT && state.pendingConfirm) rawT = state.pendingConfirm.raw || '';
    var qT = state.question;
    var finishTimeout = function () {
      if (rawT) {
        var resT = null;
        try { resT = matchAnswer(qT, rawT); } catch (e) { resT = null; }
        var rowT = resT && resT.row;
        if (rowT && (resT.type === 'valid' || resT.type === 'confirm')) {
          state.pendingConfirm = null;
          state.locked = true;
          finalizeAnswer(rowT, rawT, Boolean(resT.fuzzy || resT.autoFuzzy || resT.type === 'confirm'));
          return;
        }
      }
      state.pendingConfirm = null;
      state.locked = true;
      bus.emit('answer:timeout', {});
      recordZeroResult(P.t('g.timeUp'), 'sure');
    };
    if (isQuestionDataReady(qT)) {
      finishTimeout();
    } else {
      state.locked = true;
      var tokT = questionSeq;
      ensureQuestionData(qT, function () {
        if (tokT !== questionSeq || state.question !== qT || state.phase !== 'question') return;
        finishTimeout();
      });
    }
  }

  // --- Serbest oyun turu sonu (5 soru, tek mod) ---
  function finishRound() {
    stopTimer();
    clearPending();
    state.phase = 'summary';
    setBodyAttrs();

    var s = readStore();

    // Serbest oyunda son 40 soruyu kaydet
    s.recentFreeIds = s.recentFreeIds || [];
    for (var ri = 0; ri < state.roundQuestions.length; ri++) {
      s.recentFreeIds.push(state.roundQuestions[ri].id);
    }
    if (s.recentFreeIds.length > 40) {
      s.recentFreeIds = s.recentFreeIds.slice(s.recentFreeIds.length - 40);
    }

    // Genel mod & katman istatistikleri
    s.stats.bestByMode = s.stats.bestByMode || {};
    if (state.score > (s.stats.bestByMode[state.modeId] || 0)) {
      s.stats.bestByMode[state.modeId] = state.score;
    }
    s.stats.modeTotals = s.stats.modeTotals || {};
    s.stats.modeCounts = s.stats.modeCounts || {};
    s.stats.modeTotals[state.modeId] = (s.stats.modeTotals[state.modeId] || 0) + state.score;
    s.stats.modeCounts[state.modeId] = (s.stats.modeCounts[state.modeId] || 0) + (state.rows.length || 1);
    s.stats.modeAvgV = 2;
    s.stats.tierCounts = s.stats.tierCounts || { tam: 0, cokyakin: 0, yakin: 0, uzak: 0, zayif: 0 };
    for (var ti = 0; ti < state.rows.length; ti++) {
      var tId = state.rows[ti].tierId;
      if (s.stats.tierCounts[tId] !== undefined) {
        s.stats.tierCounts[tId] += 1;
      }
    }

    writeStore(s);

    bus.emit('round:end', {
      modeId: state.modeId,
      score: state.score,
      max: getConfig('ROUND_MAX', 500),
      rows: state.rows.slice()
    });
  }

  // =====================================================================
  // OYNA: günün oyunu (8 mod x 3 soru, sabit saat yönü rotası)
  // Kayıt: s.days[gün] = { fmt:2, route, seedKey, dayNumber, qids, legs, cursor, completed, totalScore, shareText }
  // =====================================================================
  function dayNumberOf(key) {
    return (P.daily && typeof P.daily.dayKeyToEpochDay === 'function')
      ? Math.max(1, P.daily.dayKeyToEpochDay(key) + 1)
      : 1;
  }

  function modeName(id) {
    var m = getConfig('MODES', {})[id];
    return (m && m.name) || String(id || '').toUpperCase();
  }

  function modeArrow(id) {
    var m = getConfig('MODES', {})[id];
    return (m && m.arrow) || '•';
  }

  function sumLegScore(leg) {
    var t = 0;
    var rows = (leg && leg.rows) || [];
    for (var i = 0; i < rows.length; i++) t += rows[i].points || 0;
    return t;
  }

  function sumDayScore(rec) {
    var route = rec.route || getRoute();
    var t = 0;
    for (var i = 0; i < route.length; i++) {
      var leg = rec.legs && rec.legs[route[i]];
      t += leg ? sumLegScore(leg) : 0;
    }
    return t;
  }

  /* Günün soru dağıtımı: hiçbir soru gün içinde iki kez sorulmaz (kullanıcı kuralı 2026-12-02).
   * Tek istisna: çapraz modlara (klasik/gündem/antika/keşif) uygun soru az olduğu için bu dört mod şimdilik
   * aynı soruları paylaşabilir; yine de bir mod içinde tekrar yok ve çapraz sorular diğer modlarda kullanılmaz.
   * keep: { mod: [zaten cevaplanmış soru id'leri] } (yarım günün onarımı; bunlar yerinde kalır). */
  var COMBO_LEGS = ['klasik', 'gundem', 'antika', 'kesif'];
  function planDayQids(route, plan, seedKey, keep) {
    var per = perMode(), all = getLoadedQuestions(), qids = {}, used = {}, comboUse = {};
    var elig = {};
    route.forEach(function (m) { elig[m] = all.filter(function (q) { return isEligibleForMode(q, m); }); });
    var comboQ = {};
    COMBO_LEGS.forEach(function (m) { (elig[m] || []).forEach(function (q) { comboQ[q.id] = true; }); });
    function isCombo(m) { return COMBO_LEGS.indexOf(m) >= 0; }
    function rng(tag) { return P.daily && P.daily.mulberry32 ? P.daily.mulberry32(P.daily.fnv1a(seedKey + '|' + tag)) : Math.random; }
    function shuffled(list, tag) { return P.daily && P.daily.shuffle ? P.daily.shuffle(list.slice(), rng(tag)) : list.slice(); }
    // cevaplanmış sorular yerinde kalır ve "kullanıldı" sayılır
    route.forEach(function (m) {
      qids[m] = ((keep && keep[m]) || []).slice(0, per);
      qids[m].forEach(function (id) { if (isCombo(m)) comboUse[id] = (comboUse[id] || 0) + 1; else used[id] = true; });
    });
    function canTake(m, id) {
      if (qids[m].indexOf(id) >= 0) return false; // aynı modda iki kez yok
      if (isCombo(m)) return !used[id];
      return !used[id] && !comboUse[id];
    }
    function take(m, id) { qids[m].push(id); if (isCombo(m)) comboUse[id] = (comboUse[id] || 0) + 1; else used[id] = true; }
    // önce çapraz olmayan modlar (çapraz soruları kullanmadan), sonra çapraz modlar (en az kullanılan önce)
    var order = route.filter(function (m) { return !isCombo(m); }).concat(route.filter(isCombo));
    order.forEach(function (m) {
      var pref = ((plan && plan.legs && plan.legs[m]) || []).map(function (q) { return q.id; });
      var pool = shuffled(elig[m] || [], 'doldur|' + m).map(function (q) { return q.id; });
      var cand = pref.concat(pool);
      if (!isCombo(m)) cand = cand.filter(function (id) { return !comboQ[id]; }).concat(cand.filter(function (id) { return comboQ[id]; }));
      else cand.sort(function (a, b) { return (comboUse[a] || 0) - (comboUse[b] || 0); }); // sort kararlı: eşitlikte karışık sıra korunur
      for (var c = 0; c < cand.length && qids[m].length < per; c++) {
        if (canTake(m, cand[c])) take(m, cand[c]);
      }
    });
    // son çare (uygun soru tükendiyse): henüz hiç kullanılmamış herhangi bir soru; tekrar yine yok
    order.forEach(function (m) {
      if (qids[m].length >= per) return;
      var rest = shuffled(all, 'yedek|' + m).map(function (q) { return q.id; });
      for (var c = 0; c < rest.length && qids[m].length < per; c++) {
        var id = rest[c];
        if (!used[id] && !comboUse[id] && qids[m].indexOf(id) < 0) take(m, id);
      }
    });
    // yalnız yozlaşmış durumda (yüklü soru günden azsa) boş mod kalmasın: mod içinde yine tekrar yok
    order.forEach(function (m) {
      if (qids[m].length) return;
      var any = shuffled(elig[m].length ? elig[m] : all, 'bos|' + m).map(function (q) { return q.id; });
      for (var c = 0; c < any.length && qids[m].length < per; c++) if (qids[m].indexOf(any[c]) < 0) take(m, any[c]);
    });
    return qids;
  }
  // yarım günün kaydı tekrar içeriyorsa cevaplanmamış yerleri yeniden dağıt
  function repairDayQids(rec) {
    if (!rec || rec.fmt !== 2 || rec.completed || !rec.qids) return false;
    var route = rec.route || getRoute(), seen = {}, bad = false;
    var all = getLoadedQuestions(), byId = {};
    all.forEach(function (q) { byId[q.id] = q; });
    route.forEach(function (m) {
      var ids = rec.qids[m] || [], inLeg = {}, answered = ((rec.legs && rec.legs[m] && rec.legs[m].rows) || []).length;
      ids.forEach(function (id, k) { if (k >= answered && (!byId[id] || !isEligibleForMode(byId[id], m))) bad = true; });
      ids.forEach(function (id) {
        if (inLeg[id]) bad = true;
        inLeg[id] = true;
        if (COMBO_LEGS.indexOf(m) < 0) { if (seen[id]) bad = true; seen[id] = true; }
      });
    });
    route.forEach(function (m) {
      if (COMBO_LEGS.indexOf(m) >= 0) (rec.qids[m] || []).forEach(function (id) { if (seen[id]) bad = true; });
    });
    if (!bad) return false;
    var keep = {};
    route.forEach(function (m) {
      var L = rec.legs && rec.legs[m];
      keep[m] = ((L && L.rows) || []).map(function (r) { return r.qId; }).filter(Boolean);
    });
    var plan = P.daily && P.daily.getDailyRoute ? P.daily.getDailyRoute(rec.seedKey || getTodayKey(), getLoadedQuestions()) : { legs: {} };
    rec.qids = planDayQids(route, plan, rec.seedKey || getTodayKey(), keep);
    return true;
  }

  function ensureDayRecord(s, key) {
    s.days = s.days || {};
    var rec = s.days[key];
    if (rec && rec.fmt === 2) { repairDayQids(rec); return rec; }
    if (rec && rec.completed) return rec; // eski biçimde tamamlanmış gün: olduğu gibi göster

    var route = getRoute().slice();
    var all = getLoadedQuestions();
    var seedKey = isDevMode() ? randomDayKey() : key;
    var plan = (P.daily && typeof P.daily.getDailyRoute === 'function')
      ? P.daily.getDailyRoute(seedKey, all)
      : { legs: {} };
    var qids = planDayQids(route, plan, seedKey, null);
    var legs = {};
    for (var i = 0; i < route.length; i++) legs[route[i]] = { rows: [], score: 0, completed: false };
    rec = {
      fmt: 2,
      route: route,
      seedKey: seedKey,
      dayNumber: dayNumberOf(key),
      qids: qids,
      legs: legs,
      cursor: { leg: 0, q: 0, phase: 'question' },
      completed: false,
      totalScore: 0,
      shareText: ''
    };
    s.days[key] = rec;
    return rec;
  }

  // Günlük bir cevap işlendikten hemen sonra: satırları, puanı ve konumu kalıcı yaz.
  function persistDailyAnswer() {
    var s = readStore();
    var rec = s.days && s.days[state.dailyKey];
    if (!rec || rec.fmt !== 2) return;
    var m = state.modeId;
    var leg = rec.legs[m] = rec.legs[m] || { rows: [], score: 0, completed: false };
    leg.rows = state.rows.slice();
    leg.score = sumLegScore(leg);
    state.score = leg.score;
    rec.totalScore = sumDayScore(rec);
    state.dailyScore = rec.totalScore;
    var done = state.index + 1 >= state.total;
    if (done) {
      leg.completed = true;
      rec.cursor = { leg: state.routeIndex, q: state.total, phase: 'board' };
    } else {
      rec.cursor = { leg: state.routeIndex, q: state.index + 1, phase: 'question' };
    }
    var last = state.rows[state.rows.length - 1];
    s.stats.tierCounts = s.stats.tierCounts || { tam: 0, cokyakin: 0, yakin: 0, uzak: 0, zayif: 0 };
    if (last && s.stats.tierCounts[last.tierId] !== undefined) s.stats.tierCounts[last.tierId] += 1;
    writeStore(s);
  }

  function startDailyLeg(rec, leg) {
    var route = rec.route || getRoute();
    var m = route[leg];
    var per = perMode();
    var legRec = rec.legs[m] = rec.legs[m] || { rows: [], score: 0, completed: false };
    var all = getLoadedQuestions();
    var qMap = {};
    for (var i = 0; i < all.length; i++) qMap[all[i].id] = all[i];
    var ids = (rec.qids && rec.qids[m]) || [];
    // kayıttaki id eksik/uygunsuzsa günün dağıtımı yeniden kurulur (tekrar üretmeyen tek yol: planDayQids)
    var broken = false;
    for (var k0 = 0; k0 < Math.min(per, ids.length || per); k0++) { if (!qMap[ids[k0]]) broken = true; }
    if (broken) {
      var keep = {};
      route.forEach(function (rm) { var L = rec.legs && rec.legs[rm]; keep[rm] = ((L && L.rows) || []).map(function (r) { return r.qId; }).filter(Boolean); });
      var plan0 = P.daily && P.daily.getDailyRoute ? P.daily.getDailyRoute(rec.seedKey || getTodayKey(), all) : { legs: {} };
      rec.qids = planDayQids(route, plan0, rec.seedKey || getTodayKey(), keep);
      ids = rec.qids[m] || [];
      var s0 = readStore(); if (s0.days && s0.days[state.dailyKey || getTodayKey()]) { s0.days[state.dailyKey || getTodayKey()].qids = rec.qids; writeStore(s0); }
    }
    var qs = [];
    for (var k = 0; k < per; k++) {
      var qq = qMap[ids[k]];
      if (qq && qs.indexOf(qq) < 0) qs.push(qq);
    }

    clearPending();
    state.locked = false;
    state.modeId = m;
    state.daily = true;
    state.dailyKey = state.dailyKey || getTodayKey();
    state.routeIndex = leg;
    state.total = per;
    state.rows = (legRec.rows || []).slice(0, per);
    state.index = state.rows.length;
    state.score = sumLegScore({ rows: state.rows });
    state.dailyScore = rec.totalScore || 0;
    state.roundQuestions = qs;
    state.lastResult = null;
    setBodyAttrs();

    safeSetModeScene(m);

    bus.emit('mode:start', {
      modeId: m,
      daily: true,
      total: per,
      routeIndex: leg,
      routeTotal: route.length,
      tiers: state.rows.map(function (r) { return r.tierId; }),
      score: state.score
    });

    // yalnız modun başında (yarıda kalmış moda dönüşte kart yok)
    if (state.index === 0) introThenQuestion({ routeIndex: leg, routeTotal: route.length, prevModeId: leg > 0 ? route[leg - 1] : null });
    else showQuestion();
  }

  function emitModeBoard(rec, leg) {
    var route = rec.route || getRoute();
    var m = route[leg];
    var L = rec.legs[m] || { rows: [], score: 0 };
    var nextId = route[leg + 1] || null;

    stopTimer();
    state.daily = true;
    state.modeId = m;
    state.routeIndex = leg;
    state.phase = 'summary';
    state.locked = false;
    state.question = null;
    setBodyAttrs();
    safeSetModeScene(m);

    bus.emit('daily:modeEnd', {
      modeId: m,
      routeIndex: leg,
      routeTotal: route.length,
      rows: (L.rows || []).slice(),
      score: sumLegScore(L), // satırların toplamı: tabloda görünen puanlarla hep tutarlı
      max: getConfig('MODE_DAILY_MAX', 300),
      dayScore: rec.totalScore || 0,
      dayMax: getConfig('DAY_MAX', 2400),
      nextModeId: nextId,
      nextModeName: nextId ? modeName(nextId) : ''
    });
  }

  function emitDayComplete(rec, s) {
    var route = rec.route || getRoute();
    var per = perMode();
    var legs = [];
    var rows = [];
    for (var i = 0; i < route.length; i++) {
      var m = route[i];
      var L = (rec.legs && rec.legs[m]) || { rows: [], score: 0 };
      var lr = (L.rows || []).slice(0, per);
      legs.push({
        modeId: m,
        name: modeName(m),
        arrow: modeArrow(m),
        tiers: lr.map(function (r) { return r.tierId; }),
        points: lr.map(function (r) { return r.points || 0; }),
        score: sumLegScore({ rows: lr }),
        max: getConfig('MODE_DAILY_MAX', 300)
      });
      for (var r = 0; r < lr.length; r++) {
        rows.push({ modeId: m, qId: lr[r].qId, subject: lr[r].subject, answer: lr[r].answer, points: lr[r].points, tierId: lr[r].tierId });
      }
    }
    stopTimer();
    state.daily = true;
    state.phase = 'summary';
    state.locked = false;
    state.question = null;
    state.dailyScore = rec.totalScore || 0;
    setBodyAttrs();
    bus.emit('day:complete', {
      score: sumDayScore(rec),
      max: getConfig('DAY_MAX', 2400),
      streak: (s && s.stats && s.stats.streak) || 1,
      shareText: rec.shareText || '',
      dayNumber: rec.dayNumber || dayNumberOf(getTodayKey()),
      legs: legs,
      rows: rows,
      dev: isDevMode()
    });
  }

  function applyDayCompletion(s, key, total) {
    s.stats.playedDays = (s.stats.playedDays || 0) + 1;
    var yKey = getYesterdayKey(key);
    if (s.stats.lastCompletedDay === yKey) {
      s.stats.streak = (s.stats.streak || 0) + 1;
    } else if (s.stats.lastCompletedDay !== key) {
      s.stats.streak = 1;
    }
    if (s.stats.streak > (s.stats.bestStreak || 0)) {
      s.stats.bestStreak = s.stats.streak;
    }
    s.stats.lastCompletedDay = key;
    if (total > (s.stats.bestDayScore || 0)) {
      s.stats.bestDayScore = total;
    }
  }

  function finishDay() {
    stopTimer();
    var s = readStore();
    var key = state.dailyKey || getTodayKey();
    var rec = s.days && s.days[key];
    if (!rec) return;
    if (!rec.completed) {
      rec.completed = true;
      rec.totalScore = sumDayScore(rec);
      applyDayCompletion(s, key, rec.totalScore);
      rec.shareText = buildShareText(rec.dayNumber || dayNumberOf(key), rec.totalScore, rec);
      writeStore(s);
    }
    emitDayComplete(rec, s);
  }

  function finishDailyLeg() {
    stopTimer();
    var s = readStore();
    var rec = s.days && s.days[state.dailyKey];
    if (!rec) { showMenu(); return; }
    var route = rec.route || getRoute();
    if (state.routeIndex < route.length - 1) {
      rec.cursor = { leg: state.routeIndex, q: state.total, phase: 'board' };
      writeStore(s);
      emitModeBoard(rec, state.routeIndex);
    } else {
      finishDay();
    }
  }

  function resumeFromPending(pending) {
    if (!pending || !pending.modeId || !Array.isArray(pending.questionIds) || !pending.questionIds.length) {
      return false;
    }
    if (pending.daily) {
      // Eski günlük (4x5) bekleyen kaydı: artık geçersiz
      clearPending();
      return false;
    }
    var all = getLoadedQuestions();
    var qMap = {};
    for (var i = 0; i < all.length; i++) qMap[all[i].id] = all[i];
    var rQs = [];
    for (var j = 0; j < pending.questionIds.length; j++) {
      var pq = qMap[pending.questionIds[j]];
      if (pq && isEligibleForMode(pq, pending.modeId)) rQs.push(pq);
    }
    if (!rQs.length) {
      clearPending();
      return false;
    }

    state.modeId = pending.modeId;
    state.activeSubModeId = pending.activeSubModeId || pending.modeId;
    state.daily = false;
    state.index = pending.index || 0;
    state.total = pending.total || rQs.length;
    state.score = pending.score || 0;
    state.rows = Array.isArray(pending.rows) ? pending.rows : [];
    state.roundQuestions = rQs;
    state.deadline = 0;
    state.pendingConfirm = null;

    safeSetModeScene(state.modeId);
    bus.emit('mode:start', { modeId: state.modeId, daily: false, total: state.total });

    if (pending.phase === 'result' && pending.lastResult) {
      state.question = rQs[state.index] || rQs[0];
      state.phase = 'result';
      state.lastResult = pending.lastResult;
      state.locked = false;
      setBodyAttrs();
      if (state.question && state.question.scene) safeSetScene('simdi', { year: null, modeId: state.modeId, scene: state.question.scene });
      preloadNextQuestionPool();
      bus.emit('result:show', pending.lastResult);
    } else {
      var dl = (pending.phase === 'question' && typeof pending.deadline === 'number') ? pending.deadline : 0;
      showQuestion(dl);
    }
    return true;
  }

  // Tüm §2.9 olaylarını tek seferde yayan ?mock turu
  function runMockTour() {
    var modes = getConfig('MODES', DEFAULT_MODES);
    var keymap = getConfig('KEYMAP', {});
    var asOf = getConfig('ASOF', '2026-11-22');

    bus.emit('app:ready', { asOf: asOf, modes: modes, keymap: keymap });
    bus.emit('menu:show', {
      dailyProgress: { yaygin: 0, gundem: 0, yeni: 0, kesif: 0, nadir: 0, antika: 0, eski: 0, klasik: 0 },
      daily: { done: 0, total: 24, started: false, completed: false, score: 0, tiers: {} },
      best: 420,
      streak: 1
    });
    bus.emit('menu:focus', { modeId: 'yaygin' });
    bus.emit('mode:start', { modeId: 'nadir', daily: false, total: 5 });
    bus.emit('question:show', {
      index: 0,
      total: 5,
      modeId: 'nadir',
      subject: MOCK_QUESTIONS[0].subject,
      text: MOCK_QUESTIONS[0].text,
      scope: MOCK_QUESTIONS[0].scope,
      closed: MOCK_QUESTIONS[0].closed,
      poolSize: MOCK_QUESTIONS[0].poolSize
    });
    bus.emit('timer:tick', { left: 29.75, total: 30 });
    bus.emit('timer:warn', { left: 5 });
    bus.emit('answer:invalid', { raw: 'a', reason: 'En az 2 karakter yaz.' });
    bus.emit('answer:none', { raw: 'yok', newerThanAsOf: false, canReport: true });
    bus.emit('report:saved', { count: 1 });
    bus.emit('answer:confirm', { raw: 'kadioky', suggestion: 'Kadıköy', label: 'Kadıköy' });
    bus.emit('answer:valid', { label: 'Şile', raw: 'Şile', fuzzy: false, tierId: 'tam', points: 100, year: null, share: null });
    bus.emit('era:change', { eraId: 'erken_modern', year: 1450 });
    bus.emit('result:show', {
      kind: 'pop',
      modeId: 'nadir',
      tierId: 'tam',
      points: 100,
      player: { label: 'Şile', year: null, share: null, rankT: null, rankP: null },
      best: [MOCK_QUESTIONS[0].items[0]],
      dots: [{ label: 'Şile', year: null, approx: false, share: null, info: 'Şile', src: 'stub', isPlayer: true, isBest: false }],
      poolSize: 39
    });
    bus.emit('answer:pass', {});
    bus.emit('answer:timeout', {});
    bus.emit('round:end', { modeId: 'nadir', score: 100, max: 500, rows: [] });
    var mockRoute = getRoute();
    var mockTiers = ['tam', 'cokyakin', 'yakin'];
    bus.emit('daily:modeEnd', {
      modeId: mockRoute[0],
      routeIndex: 0,
      routeTotal: 8,
      rows: [
        { qId: 'm1', subject: 'ÇORBA', answer: 'Mercimek Çorbası', points: 100, tierId: 'tam' },
        { qId: 'm2', subject: 'GEZEGEN', answer: 'Mars', points: 70, tierId: 'cokyakin' },
        { qId: 'm3', subject: 'İCAT', answer: 'Matbaa', points: 50, tierId: 'yakin' }
      ],
      score: 220,
      max: 300,
      dayScore: 220,
      dayMax: 2400,
      nextModeId: mockRoute[1],
      nextModeName: modeName(mockRoute[1])
    });
    bus.emit('day:complete', {
      score: 1760,
      max: 2400,
      streak: 1,
      shareText: 'PUSULLA #1 · 1760/2400',
      dayNumber: 1,
      dev: true,
      rows: [],
      legs: mockRoute.map(function (m) {
        return { modeId: m, name: modeName(m), arrow: modeArrow(m), tiers: mockTiers.slice(), score: 220, max: 300 };
      })
    });
    bus.emit('stats:show', getStoreSummary());

    showMenu();
  }

  P.actions = {
    startDaily: function () {
      var s = readStore();
      var todayKey = getTodayKey();
      var rec = ensureDayRecord(s, todayKey);
      writeStore(s);
      clearPending();
      state.dailyKey = todayKey;
      state.daily = true;
      if (rec.completed) {
        emitDayComplete(rec, s);
        return;
      }
      var route = rec.route || getRoute();
      var cur = rec.cursor || { leg: 0, q: 0, phase: 'question' };
      if (cur.phase === 'board') {
        if (cur.leg >= route.length - 1) finishDay();
        else emitModeBoard(rec, cur.leg);
        return;
      }
      startDailyLeg(rec, cur.leg);
    },
    // Mod sonuç tablosundan bir sonraki moda geç
    nextDailyMode: function () {
      if (!state.daily || state.phase !== 'summary') return;
      var s = readStore();
      var rec = s.days && s.days[state.dailyKey];
      if (!rec || rec.fmt !== 2 || !rec.cursor || rec.cursor.phase !== 'board') return;
      var route = rec.route || getRoute();
      var leg = rec.cursor.leg;
      if (leg >= route.length - 1) {
        finishDay();
        return;
      }
      rec.cursor = { leg: leg + 1, q: 0, phase: 'question' };
      writeStore(s);
      startDailyLeg(rec, leg + 1);
    },
    // Yalnız geliştirici modu: bugünün kaydını sil ve yeni gün başlat
    resetDaily: function () {
      if (!isDevMode()) return;
      var s = readStore();
      if (s.days) delete s.days[getTodayKey()];
      writeStore(s);
      P.actions.startDaily();
    },
    selectMode: function (modeId) {
      if (!modeId) return;
      if (modeId === 'rota') {
        P.actions.startDaily();
        return;
      }
      state.locked = false;
      startMode(modeId);
    },
    focusMode: function (modeId) {
      if (!modeId) return;
      bus.emit('menu:focus', { modeId: modeId });
    },
    submit: function (text) {
      if (state.phase !== 'question' || state.locked || state.pendingConfirm) return;
      var raw = String(text || '').trim();
      var tryKey = normText(raw) || P.lower(raw);
      if (!tryKey) return;
      var nowT = Date.now();
      if (state.triedInputs && state.triedInputs[tryKey] && nowT - state.triedInputs[tryKey] < 700) return; // çift tetik
      if (state.triedInputs) state.triedInputs[tryKey] = nowT;
      state.lastRawInput = raw;
      if (raw.length < 1) {
        bus.emit('answer:invalid', { raw: raw, reason: P.t('g.type') });
        return;
      }

      var q = state.question;
      var evaluate = function () {
        var res = matchAnswer(q, raw);

        if (res.type === 'invalid') {
          bus.emit('answer:invalid', { raw: res.siblingHint ? '' : raw, reason: res.reason || P.t('q.invalid') });
          return;
        }

        // Yazim hatasi: yakin eslesme otomatik kabul (autoFuzzy), belirsiz olan "Şunu mu demek istedin?" onayi
        if (res.type === 'valid' && res.autoFuzzy && res.row) {
          state.locked = true;
          finalizeAnswer(res.row, raw, true);
          return;
        }
        if (res.type === 'confirm' || (res.type === 'valid' && res.fuzzy && !res.autoFuzzy)) {
          var sugLabel = res.label || res.suggestion || (res.row && res.row.label);
          state.pendingConfirm = { raw: raw, label: sugLabel, row: res.row || null };
          bus.emit('answer:confirm', { raw: raw, suggestion: sugLabel, label: sugLabel });
          return;
        }

        if (res.type === 'valid' && res.row) {
          state.locked = true;
          finalizeAnswer(res.row, raw, false);
          return;
        }

        state.hasNoneThisQuestion = true;
        state.lastReportKind = 'none';
        bus.emit('answer:none', { raw: raw, newerThanAsOf: Boolean(res.newerThanAsOf), canReport: true });
      };
      if (isQuestionDataReady(q)) {
        evaluate();
      } else {
        state.locked = true;
        var tokS = questionSeq;
        ensureQuestionData(q, function () {
          if (tokS !== questionSeq || state.question !== q || state.phase !== 'question') return;
          state.locked = false;
          evaluate();
        });
      }
    },
    // Oyuncu öneri açıkken kutuyu düzenlemeye başladı: öneri sessizce kapanır, yeni yazı normal gönderilir.
    cancelConfirm: function () {
      if (state.phase !== 'question' || state.locked) return;
      state.pendingConfirm = null;
    },
    confirmSuggestion: function (accept) {
      if (state.phase !== 'question' || !state.pendingConfirm || state.locked) return;
      var pending = state.pendingConfirm;
      state.pendingConfirm = null;

      if (!accept) {
        // Hayir: soru bitmez, sayac akmaya devam eder; oyuncu yeniden yazar
        bus.emit('answer:invalid', { raw: pending.raw, reason: P.t('g.rejected') });
        return;
      }

      state.locked = true;
      if (pending.row) {
        finalizeAnswer(pending.row, pending.raw, true);
        return;
      }

      var q = state.question;
      var items = normalizePoolItems(q);
      var targetNorm = normText(pending.label);
      for (var i = 0; i < items.length; i++) {
        if (items[i].norm === targetNorm || items[i].label === pending.label) {
          finalizeAnswer(items[i], pending.raw, true);
          return;
        }
      }
      finalizeAnswer({ label: pending.label, norm: targetNorm, share: 10, year: null, era: 'simdi' }, pending.raw, true);
    },
    pass: function () {
      if (state.phase !== 'question' || state.locked) return;
      state.locked = true;
      stopTimer();
      bus.emit('answer:pass', {});
      // Geçen oyuncu da örnek cevapları görsün: süre dolması gibi 0 puanlı sonuç paneli, SONRAKİ ile devam
      var qP = state.question;
      if (isQuestionDataReady(qP)) {
        recordZeroResult(P.t('g.passed'), 'pas');
      } else {
        var tokP = questionSeq;
        ensureQuestionData(qP, function () {
          if (tokP !== questionSeq || state.question !== qP || state.phase !== 'question') return;
          recordZeroResult(P.t('g.passed'), 'pas');
        });
      }
    },
    next: function () {
      if (state.phase !== 'result' || state.locked) return;
      state.locked = true;
      state.index += 1;
      if (state.index >= state.total) {
        if (state.daily) finishDailyLeg();
        else finishRound();
      } else {
        showQuestion();
      }
    },
    toMenu: function () {
      clearModeIntro();
      showMenu();
    },
    report: function () {
      if (state.phase !== 'question' && state.phase !== 'result') return;
      var qId = state.question ? state.question.id : 'unknown';
      var rawText = state.lastRawInput || (state.lastResult && state.lastResult.player && state.lastResult.player.label) || '';
      var entry = {
        d: getTodayKey(),
        q: qId,
        t: String(rawText).slice(0, 60),
        k: state.lastReportKind || 'none'
      };
      var count = saveReportEntry(entry);
      bus.emit('report:saved', { count: count });
    },
    copyShare: function () {
      var s = readStore();
      var todayKey = getTodayKey();
      var dayRec = s.days && s.days[todayKey];
      var text = (dayRec && dayRec.shareText) || ('PUSULLA #' + dayNumberOf(todayKey) + ' · ' + state.dailyScore + '/' + getConfig('DAY_MAX', 2400));
      if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === 'function') {
        global.navigator.clipboard.writeText(text).catch(function () {});
      }
      return text;
    },
    showStats: function () {
      stopTimer();
      state.phase = 'stats';
      setBodyAttrs();
      bus.emit('stats:show', getStoreSummary());
    }
  };

  P.state = {
    get: function () {
      return {
        phase: state.phase,
        modeId: state.modeId,
        index: state.index,
        score: state.score,
        question: state.question ? { id: state.question.id, subject: state.question.subject, text: state.question.text } : null,
        lastResult: state.lastResult ? Object.assign({}, state.lastResult) : null
      };
    }
  };

  P.game = {
    init: init,
    runMockTour: runMockTour,
    stopTimer: stopTimer
  };

  function init() {
    if (global.document && typeof global.document.addEventListener === 'function' && !init._vis) {
      init._vis = true;
      global.document.addEventListener('visibilitychange', function () {
        if (!global.document.hidden) timerTick();
      });
    }
    var root = global.document ? global.document.getElementById('app') : null;
    if (P.ui && typeof P.ui.mount === 'function' && root) {
      P.ui.mount(root);
    }

    if (hasQueryFlag('mock')) {
      runMockTour();
      return;
    }

    bus.emit('app:ready', {
      asOf: getConfig('ASOF', '2026-11-22'),
      modes: getConfig('MODES', DEFAULT_MODES),
      keymap: getConfig('KEYMAP', {})
    });
    warmAxes();

    var s = readStore();
    if (s.pending && resumeFromPending(s.pending)) {
      return;
    }

    showMenu();
  }

  if (global.document) {
    if (global.document.readyState === 'loading') {
      global.document.addEventListener('DOMContentLoaded', init);
    } else if (!P.ui) {
      global.setTimeout(init, 0);
    } else {
      init();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
