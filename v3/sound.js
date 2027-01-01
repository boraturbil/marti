/* PUSULLA ses katmanı — klasik script, çevrimdışı. Sahibi: ses. Yalnız PUSULLA.events dinler.
   Dosyalar: sound/*.mp3 (HTMLAudio; file:// uyumlu). Ayar: localStorage 'pusulla.v3.sound' {on, vol}. */
(function () {
  'use strict';
  var P = (window.PUSULLA = window.PUSULLA || {});
  var DIR = 'sound/';
  var SFX = ['ui_hover', 'ui_click', 'mode_select', 'tam', 'cokyakin', 'yakin', 'uzak', 'invalid', 'none',
    'pass', 'timeout', 'warn', 'streak', 'round_end', 'day_complete', 'era_change', 'confirm',
    'paper_throw', 'paper_bounce', 'paper_unfold', 'paper_crumple', 'paper_tear'];
  var MUSIC = ['muzik_menu', 'muzik_soru', 'muzik_gerilim'];
  var SFX_VOL = 0.8, MUSIC_VOL = 0.55;

  var cfg = { on: true, vol: 0.7 };
  try {
    var s = JSON.parse(localStorage.getItem('pusulla.v3.sound') || 'null');
    if (s && typeof s === 'object') { cfg.on = s.on !== false; if (typeof s.vol === 'number') cfg.vol = Math.min(1, Math.max(0, s.vol)); }
  } catch (e) { /* localStorage yoksa bellekte */ }
  function save() { try { localStorage.setItem('pusulla.v3.sound', JSON.stringify(cfg)); } catch (e) {} }

  var unlocked = false;       // ilk kullanıcı etkileşimi öncesi ses çalınmaz
  var cache = {};             // ad -> Audio (taban)
  function base(name) {
    if (!cache[name]) {
      var a = new Audio(DIR + name + '.mp3');
      a.preload = 'auto';
      cache[name] = a;
    }
    return cache[name];
  }

  /* iOS, Audio.volume yazımını yok sayar: orada ses düzeyi Web Audio gain düğümüyle verilir. */
  var volFixed = (function () { try { var t = new Audio(); t.volume = 0.5; return t.volume !== 0.5; } catch (e) { return false; } })();
  function setVol(a, v) {
    v = Math.max(0, Math.min(1, v));
    if (!volFixed) { a.volume = v; return; }
    try {
      var c = ac();
      if (!c) return;
      if (!a._g) { a._g = c.createGain(); c.createMediaElementSource(a).connect(a._g); a._g.connect(c.destination); }
      a._g.gain.value = v;
    } catch (e) {}
  }

  /* ---- SFX ---- */
  var lastPlay = {};
  function sfx(name, gap) {
    if (!cfg.on || !unlocked) return;
    var now = Date.now();
    if (gap && lastPlay[name] && now - lastPlay[name] < gap) return;
    lastPlay[name] = now;
    try {
      var a = base(name).cloneNode(true);
      setVol(a, cfg.vol * SFX_VOL);
      if (a._g) a.addEventListener('ended', function () { try { a._g.disconnect(); } catch (e) {} });
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () {});
    } catch (e) {}
  }

  /* ---- Web Audio sentezi (pusula dönüşü: tik, tur notası, sürtünme). Dosya yok; yalnız jest içinde açılır. ---- */
  var actx = null, voices = 0, lastSynth = {};
  function ac() {
    if (!actx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { actx = new C(); } catch (e) { return null; }
    }
    if (actx.state === 'suspended') { try { actx.resume(); } catch (e) {} }
    return actx;
  }
  function noiseBuf(c, sec) {
    var len = Math.max(1, Math.floor(c.sampleRate * sec)), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }
  function synth(kind, opts) {
    if (!cfg.on || !unlocked) return;
    opts = opts || {};
    var now = Date.now();
    if (kind === 'tick') { if (lastSynth.tick && now - lastSynth.tick < 35) return; }
    if (voices >= 6) return;
    var c = ac();
    if (!c) return;
    lastSynth[kind] = now;
    var t0 = c.currentTime + 0.005, dur = 0, master = c.createGain(), base = cfg.vol * SFX_VOL;
    master.connect(c.destination);
    function env(g, peak, att, dec) {
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + att);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + att + dec);
    }
    if (kind === 'tick') {
      // kağıt çıtırtısı: kısa üçgen tını + band geçiren gürültü
      master.gain.value = base * 0.12;
      dur = 0.045;
      var o = c.createOscillator(), og = c.createGain();
      o.type = 'triangle'; o.frequency.value = 1800;
      o.connect(og); og.connect(master); env(og, 1, 0.003, 0.04); o.start(t0); o.stop(t0 + 0.05);
      var n = c.createBufferSource(), bp = c.createBiquadFilter(), ng = c.createGain();
      n.buffer = noiseBuf(c, 0.025); bp.type = 'bandpass'; bp.frequency.value = 2500; bp.Q.value = 1.5;
      n.connect(bp); bp.connect(ng); ng.connect(master); env(ng, 0.6, 0.002, 0.024); n.start(t0); n.stop(t0 + 0.03);
    } else if (kind === 'turn') {
      // tur notası: yükselen kalimba tınısı (bir oktavla sınırlı)
      master.gain.value = base * 0.22;
      dur = 0.4;
      var f = 523.25 * Math.pow(2, Math.min((opts.n || 1) - 1, 12) / 12);
      var s1 = c.createOscillator(), g1 = c.createGain(), s2 = c.createOscillator(), g2 = c.createGain();
      s1.type = 'sine'; s1.frequency.value = f; s1.connect(g1); g1.connect(master); env(g1, 1, 0.006, 0.35); s1.start(t0); s1.stop(t0 + 0.4);
      s2.type = 'sine'; s2.frequency.value = f * 2.76; s2.connect(g2); g2.connect(master); env(g2, 0.18, 0.006, 0.2); s2.start(t0); s2.stop(t0 + 0.25);
    } else if (kind === 'whoosh') {
      // hızlı bırakma: band geçiren gürültü süpürmesi, hıza göre
      var sp = Math.min(1, Math.max(0, +opts.s || 0));
      if (sp < 0.15) return;
      master.gain.value = base * 0.25 * sp;
      dur = 0.35;
      var wn = c.createBufferSource(), wb = c.createBiquadFilter(), wg = c.createGain();
      wn.buffer = noiseBuf(c, 0.35); wb.type = 'bandpass'; wb.Q.value = 1.2;
      wb.frequency.setValueAtTime(400, t0); wb.frequency.linearRampToValueAtTime(400 + 1200 * sp, t0 + 0.3);
      wn.connect(wb); wb.connect(wg); wg.connect(master);
      wg.gain.setValueAtTime(0.0001, t0); wg.gain.linearRampToValueAtTime(1, t0 + 0.05); wg.gain.linearRampToValueAtTime(0.0001, t0 + 0.35);
      wn.start(t0); wn.stop(t0 + 0.36);
    } else return;
    voices++;
    setTimeout(function () { voices = Math.max(0, voices - 1); try { master.disconnect(); } catch (e) {} }, (dur + 0.15) * 1000);
  }

  /* ---- Müzik (çapraz geçişli döngü) ---- */
  var cur = null, curName = '', fades = [];
  function tickFades() {
    for (var i = fades.length - 1; i >= 0; i--) {
      var f = fades[i], t = Math.min(1, (Date.now() - f.t0) / f.ms);
      var v = f.from + (f.to - f.from) * t;
      setVol(f.a, v * cfg.vol * MUSIC_VOL);
      f.a._lv = v;
      if (t >= 1) { if (f.to === 0) { try { f.a.pause(); } catch (e) {} } fades.splice(i, 1); }
    }
    if (!fades.length && timer) { clearInterval(timer); timer = null; }
  }
  var timer = null;
  function fade(a, to, ms) {
    fades = fades.filter(function (f) { return f.a !== a; });
    fades.push({ a: a, from: a._lv || 0, to: to, ms: ms, t0: Date.now() });
    if (!timer) timer = setInterval(tickFades, 50);
  }
  var wanted = '';
  function music(name) {
    wanted = name;
    if (!cfg.on || !unlocked) return;
    if (name === curName && cur && !cur.paused) return;
    if (cur) fade(cur, 0, 900);
    curName = name;
    if (!name) { cur = null; return; }
    var a = new Audio(DIR + name + '.mp3');
    a.loop = true; a._lv = 0; setVol(a, 0);
    cur = a;
    var pr = a.play();
    if (pr && pr.catch) pr.catch(function () {});
    fade(a, 1, 1200);
  }

  /* ---- Uygulama arkaya alınınca sus, dönünce sürdür ---- */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      fades.forEach(function (f) { if (f.to === 0) { try { f.a.pause(); } catch (e) {} } });
      if (cur) { try { cur.pause(); } catch (e) {} }
      if (actx && actx.suspend) { try { actx.suspend(); } catch (e) {} }
    } else if (cfg.on && unlocked) {
      if (actx && actx.resume) { try { actx.resume(); } catch (e) {} }
      if (cur) { var pr = cur.play(); if (pr && pr.catch) pr.catch(function () {}); }
    }
  });

  /* ---- Açma/kapama ---- */
  function applyEnabled() {
    if (!cfg.on) {
      fades = [];
      if (actx && actx.suspend) { try { actx.suspend(); } catch (e) {} }
      if (cur) { try { cur.pause(); } catch (e) {} }
      cur = null; curName = '';
    } else if (unlocked) {
      music(wanted);
    }
    try { document.body && (document.body.dataset.sound = cfg.on ? 'on' : 'off'); } catch (e) {}
    try {
      var bs = document.querySelectorAll('[data-snd]');
      for (var i = 0; i < bs.length; i++) bs[i].textContent = P.t(cfg.on ? 'sound.on' : 'sound.off');
    } catch (e) {}
  }
  P.sound = {
    play: function (name, gap) { sfx(name, gap); },
    synth: synth,
    setEnabled: function (b) { cfg.on = !!b; save(); applyEnabled(); },
    isEnabled: function () { return cfg.on; },
    setVolume: function (v) { cfg.vol = Math.min(1, Math.max(0, +v || 0)); save(); if (cur) setVol(cur, cfg.vol * MUSIC_VOL * (cur._lv == null ? 1 : cur._lv)); },
    getVolume: function () { return cfg.vol; },
    refresh: applyEnabled
  };

  /* ---- Kilit açma (ilk etkileşim) ---- */
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.removeEventListener(ev, unlock, true); });
    // ses dosyalarını önceden ısıt
    SFX.concat(MUSIC).forEach(function (n) { try { base(n).load(); } catch (e) {} });
    music(wanted || 'muzik_menu');
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, unlock, true); });

  /* ---- M tuşu (yazı alanındayken devre dışı) ---- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'm' && e.key !== 'M') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    P.sound.setEnabled(!cfg.on);
  }, false);

  /* ---- Genel tık (butonlar, bağlantılar) ---- */
  document.addEventListener('pointerdown', function (e) {
    var t = e.target && e.target.closest && e.target.closest('button,[role=button],a,.btn,[data-action]');
    if (t) sfx('ui_click', 80);
  }, true);

  /* ---- Olay haritası ---- */
  var streak = 0;
  var tierSfx = { tam: 'tam', cokyakin: 'cokyakin', yakin: 'yakin', uzak: 'uzak', zayif: 'uzak' };
  function bind() {
    var ev = P.events;
    if (!ev || !ev.on) return false;
    function on(n, fn) { ev.on(n, function (d) { try { fn(d || {}); } catch (e) { console.error('[sound]', n, e); } }); }

    on('app:ready', function () { music('muzik_menu'); });
    on('menu:show', function () { music('muzik_menu'); });
    on('menu:focus', function () { sfx('ui_hover', 60); });
    on('mode:start', function () { streak = 0; sfx('mode_select'); music('muzik_soru'); });
    on('question:show', function () { music('muzik_soru'); });
    on('timer:warn', function (d) {
      sfx('warn');
      if (typeof d.left === 'number' && d.left <= 3) music('muzik_gerilim');
    });
    on('answer:valid', function (d) {
      sfx(tierSfx[d.tierId] || 'yakin');
      if (d.tierId === 'tam' || d.tierId === 'cokyakin') {
        streak++;
        if (streak >= 2) setTimeout(function () { sfx('streak'); }, 650);
      } else streak = 0;
      music('muzik_soru');
    });
    on('answer:invalid', function () { sfx('invalid'); streak = 0; });
    on('answer:none', function () { sfx('none'); streak = 0; });
    on('answer:pass', function () { sfx('pass'); streak = 0; music('muzik_soru'); });
    on('answer:timeout', function () { sfx('timeout'); streak = 0; music('muzik_soru'); });
    on('answer:confirm', function () { sfx('confirm'); });
    on('era:change', function () { sfx('era_change', 400); });
    on('round:end', function () { sfx('round_end'); music('muzik_menu'); });
    on('day:complete', function () { setTimeout(function () { sfx('day_complete'); }, 400); music('muzik_menu'); });
    on('stats:show', function () { music('muzik_menu'); });
    return true;
  }
  // bus.js ses bloğundan önce yüklenir; yine de geç gelirse bekle.
  if (!bind()) {
    var tries = 0, iv = setInterval(function () { if (bind() || ++tries > 100) clearInterval(iv); }, 100);
  }
  if (document.readyState !== 'loading') applyEnabled();
  else document.addEventListener('DOMContentLoaded', applyEnabled);
})();
