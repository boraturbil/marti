/* PUSULLA PUSULA SPIN — menü pusulasını çevirme (DOM katmanı).
 * Saf mantık: ui/spin_core.js. Kadran SABİT; yalnız iğne döner. Üç giriş:
 *  1) basılı sürükleme (eski), 2) imleç turu (basılı tuş yok, daire): 3 tam tur -> iğnenin gösterdiği mod seçilir (bilgisi açılır),
 *  3) OYNA ortası: iğne bir tur döner, YAYGIN'a yerleşir, sonra oyun başlar. */
(function (global) {
  'use strict';
  var P = global.PUSULLA = global.PUSULLA || {};
  var ui = P.ui;
  if (!ui || !P.paper || !P.spinCore) return;

  var KEY = global.PUSULLA.lang === 'en' ? 'pusulla.v3.en.spin' : 'pusulla.v3.spin', SESSION_END_MS = 4000, SETTLE_MS = 380, REC_MS = 1200, MOBILE = '(max-width: 640px)';
  var HOVER_IDLE_MS = 1300, LAUNCH_DELAY_MS = 350, OYNA_MS = 1300, OYNA_DELAY_MS = 300;
  var core = null, rose = null, wrap = null, hud = null, nEl = null, sEl = null, rEl = null;
  var drag = null, mode = 'idle', raf = 0, lastFrame = 0;
  var sessionT = 0, pulseT = 0, stampT = 0, suppressT = 0, recUntil = 0, speedAt = 0, rpmShown = 0;
  var suppress = false, lastAng = undefined;
  var settleFrom = 0, settleTo = 0, settleT0 = 0;
  var hoverIdleT = 0, launchT = 0, pendingId = null, hvShown = 0, hvTarget = 0, hvFrom = null, hvV = 0, hvIdleSpin = 0, hvProgAt = 0;
  var oynaBusy = false, oynaT = 0, oynaGo = null, oynaFrom = 0, oynaTo = 0, oynaT0 = 0, lastSegO = 0;
  var activeFn = null, landFn = null;
  var lastText = {};
  var bound = false;

  function reduced() { try { return global.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function mobile() { try { return global.matchMedia(MOBILE).matches; } catch (e) { return false; } }
  function now() { return global.performance ? global.performance.now() : Date.now(); }
  function synth(k, o) { try { if (P.sound && P.sound.synth) P.sound.synth(k, o); } catch (e) { /* ses yoksa sessiz */ } }
  function play(n) { try { if (P.sound && P.sound.play) P.sound.play(n, 0); } catch (e) { /* ses yoksa sessiz */ } }
  function isActive() { try { return activeFn ? !!activeFn() : true; } catch (e) { return false; } }

  function geom() {
    var r = wrap.getBoundingClientRect();
    if (!r.width) return null;
    var k = r.width / 432;
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, k: k, R: 150 * k, rMin: 35 * k, rMax: 900 * k }; // pusula dışında da (sayfanın her yerinde) imleç turu algılanır
  }
  function loadBest() {
    try { var s = JSON.parse(global.localStorage.getItem(KEY) || 'null'); return s && +s.best > 0 ? +s.best : 0; } catch (e) { return 0; }
  }
  function saveBest() {
    try { global.localStorage.setItem(KEY, JSON.stringify({ best: core.best })); } catch (e) { /* bellekte kalsın */ }
  }
  function easeOutBack(x) { var c1 = 1.4, c3 = c1 + 1, u = x - 1; return 1 + c3 * u * u * u + c1 * u * u; }
  function scaleFor(v) { return reduced() ? 1 : 1 + Math.min(Math.abs(v) / 1440, 1) * 0.03; }
  function dirNow() { return core.v >= 0 ? 1 : -1; }

  /* ---------- sayaç (HUD) ---------- */
  function buildHud(sec) {
    hud = global.document.createElement('div');
    hud.className = 'spin-hud';
    hud.setAttribute('aria-hidden', 'true');
    hud.innerHTML = '<b class="spin-n">0</b><span class="spin-l">' + global.PUSULLA.t('spin.turns') + '</span><span class="spin-s"></span><span class="spin-r"></span>';
    nEl = hud.querySelector('.spin-n'); sEl = hud.querySelector('.spin-s'); rEl = hud.querySelector('.spin-r');
    sec.appendChild(hud);
  }
  function setText(el, key, text) {
    if (lastText[key] === text) return;
    lastText[key] = text; el.textContent = text;
  }
  function updateHud() {
    if (!hud) return;
    hud.classList.toggle('on', core.visible);
    var rec = now() < recUntil;
    var hoverNow = mode === 'hover' || mode === 'launch';
    setText(nEl, 'n', String(core.combo));
    setText(rEl, 'r', rec ? global.PUSULLA.t('spin.record') : global.PUSULLA.t('spin.best', { n: core.best }));
    hud.classList.toggle('rec', rec);
    setText(sEl, 's', rpmShown > 0 ? global.PUSULLA.t('spin.rpm', { n: rpmShown }) : '');
  }
  function updateSpeed() {
    var t = now();
    if (t - speedAt < 120) return;
    speedAt = t;
    var rpm = Math.round(Math.abs(core.v) / 360 * 60);
    rpmShown = Math.round(rpmShown * 0.6 + rpm * 0.4);
    if (rpm === 0 && rpmShown < 3) rpmShown = 0;
  }
  function bump() {
    if (!nEl || reduced()) return;
    nEl.classList.remove('bump'); void nEl.offsetWidth; nEl.classList.add('bump');
  }
  function stamp() {
    if (!hud || reduced()) return;
    hud.classList.remove('stamp'); void hud.offsetWidth; hud.classList.add('stamp');
    global.clearTimeout(stampT);
    stampT = global.setTimeout(function () { hud.classList.remove('stamp'); }, 600);
  }
  function pulse() {
    if (reduced()) return;
    wrap.classList.add('spin-pulse');
    global.clearTimeout(pulseT);
    pulseT = global.setTimeout(function () { wrap.classList.remove('spin-pulse'); }, 260);
  }
  function burst(n, ang, dir) {
    var f = P.paperfx;
    if (!f || !f.burst || reduced()) return;
    var g = geom();
    if (!g) return;
    f.burst(g.cx, g.cy, n, { ang: ang, dir: dir, ring: g.R });
  }

  /* ---------- olaylar ---------- */
  function handle(evs) {
    for (var i = 0; i < evs.length; i++) {
      var e = evs[i];
      if (e.type === 'seg') {
        synth('tick');
      } else if (e.type === 'turn') {
        synth('turn', { n: e.n });
        pulse(); bump();
        burst(6 + Math.min(e.n, 10), lastAng, dirNow());
      } else if (e.type === 'milestone') {
        play(e.n >= 50 ? 'tam' : 'streak');
        if (e.n <= 10) burst(40, lastAng, dirNow());
        else if (e.n <= 30) burst(70, lastAng, dirNow());
        else burst(120, undefined, dirNow());
        stamp();
      } else if (e.type === 'record') {
        recUntil = now() + REC_MS;
        play('tam');
        saveBest();
        global.setTimeout(updateHud, REC_MS + 20);
        stamp();
      } else if (e.type === 'launch') {
        onHoverLaunch();
      }
    }
  }

  /* ---------- basılı sürükleme (eski giriş) ---------- */
  function listen(on) {
    var m = on ? 'addEventListener' : 'removeEventListener';
    global[m]('pointermove', onMove);
    global[m]('pointerup', onUp);
    global[m]('pointercancel', onCancel);
  }
  function begin(pid) {
    global.clearTimeout(sessionT); sessionT = 0;
    mode = 'drag';
    rose.spinBegin();
    try { wrap.setPointerCapture(pid); } catch (e) { /* yakalama olmasa da sürükleme çalışır */ }
    suppress = true;
  }
  function onDown(e) {
    if (!core || !rose || !wrap) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (mode === 'hover') endHover();
    if (drag || mode === 'settle' || mode === 'oyna' || mode === 'launch') return;
    if (mobile()) return;
    var g = geom();
    if (!g || !g.k) return;
    core.press(e.clientX, e.clientY);
    lastAng = Math.atan2(e.clientY - g.cy, e.clientX - g.cx);
    drag = { id: e.pointerId, engaged: false };
    listen(true);
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var g = geom();
    if (!g) return;
    lastAng = Math.atan2(e.clientY - g.cy, e.clientX - g.cx);
    var evs = core.move(e.clientX, e.clientY, g.cx, g.cy, g.rMin, g.rMax, e.timeStamp);
    for (var i = 0; i < evs.length; i++) {
      if (evs[i].type === 'engage' && !drag.engaged) { drag.engaged = true; begin(e.pointerId); }
    }
    if (!drag.engaged) return;
    handle(evs);
    rose.spinSet(core.spin);
    rose.spinScale(scaleFor(core.v));
    updateSpeed(); updateHud();
  }
  function endDrag() {
    listen(false);
    var was = !!(drag && drag.engaged);
    drag = null;
    global.clearTimeout(suppressT);
    suppressT = global.setTimeout(function () { suppress = false; }, 300);
    return was;
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var was = endDrag();
    core.release(e.timeStamp);
    if (!was) { if (rose.isSpinning()) rose.spinEnd(); return; }
    if (reduced()) { // hareket azaltma: eylemsizlik yok, anında en yakın tam tura
      mode = 'settle';
      rose.spinSet(Math.round(core.spin / 360) * 360);
      finishSettle();
      return;
    }
    var s = Math.min(Math.abs(core.v) / 1440, 1);
    if (s >= 0.15) synth('whoosh', { s: s });
    if (Math.abs(core.v) < 90) { startSettle(); return; }
    mode = 'coast';
    kick();
  }
  function onCancel(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var was = endDrag();
    core.release(e.timeStamp);
    if (!was) { if (rose.isSpinning()) rose.spinEnd(); return; }
    core.stop(); // iptal: fırlatma yok, doğrudan geri yaylanır
    startSettle();
  }
  function onLost(e) {
    var pid = e.pointerId;
    // pointerup, lostpointercapture'dan önce gelir; yine de kısa gecikmeyle bak
    global.setTimeout(function () {
      if (drag && drag.id === pid && drag.engaged) onCancel({ pointerId: pid, timeStamp: now() });
    }, 0);
  }
  // yakalanan sürüklemeden sonra tıklamayı yut (tag ve dilim tıklamaları dahil)
  function onClickCapture(e) {
    if (!suppress) return;
    suppress = false;
    e.stopPropagation(); e.preventDefault();
  }

  /* ---------- imleç turu (basılı tuş yok) ---------- */
  function onHover(e) {
    if (drag || !core || !rose || !wrap) return;
    if (mode !== 'idle' && mode !== 'hover') return;
    if (e.buttons || (e.pointerType && e.pointerType !== 'mouse')) return;
    if (mobile() || !isActive()) return;
    var g = geom();
    if (!g || !g.k) return;
    var evs = core.hover(e.clientX, e.clientY, g.cx, g.cy, g.rMin, g.rMax, e.timeStamp);
    lastAng = Math.atan2(e.clientY - g.cy, e.clientX - g.cx);
    if (!evs.length && !(mode === 'hover')) return; // düz hareket: hiçbir şey olmaz
    if (mode === 'idle' && core.hovering) {
      mode = 'hover';
      global.clearTimeout(sessionT); sessionT = 0;
      rose.spinBegin();
      hvShown = 0; hvTarget = 0; hvV = 0; hvIdleSpin = 0; hvProgAt = now(); lastFrame = 0;
    }
    var reset = false;
    for (var i = 0; i < evs.length; i++) if (evs[i].type === 'hreset') reset = true;
    handle(evs);
    if (reset && mode === 'hover') { endHover(); return; }
    if (mode === 'hover') {
      if (Math.abs(core.spin - hvIdleSpin) >= 3) { // sayaç yalnızca iğne gerçekten ilerlerse beklemeyi tazeler
        hvIdleSpin = core.spin; hvProgAt = now();
        global.clearTimeout(hoverIdleT);
        hoverIdleT = global.setTimeout(endHover, HOVER_IDLE_MS);
      } else if (!hoverIdleT) hoverIdleT = global.setTimeout(endHover, HOVER_IDLE_MS);
      hvTarget = core.spin; // iğne hedefe akıcı yaklaşır (tick)
      kick();
    }
    updateHud();
  }
  // imleç turu bitti: sayaç sıfırlanır, iğne yaylanır (kadran zaten sabit)
  function endHover() {
    global.clearTimeout(hoverIdleT); hoverIdleT = 0;
    if (mode !== 'hover') return;
    core.hoverStop();
    if (reduced()) { rose.spinSet(Math.round(core.spin / 360) * 360); finishSettle(); return; }
    startSettle();
  }
  // 3. tam tur: kutlama, 350 ms sonra iğnenin gösterdiği mod seçilir
  function onHoverLaunch() {
    mode = 'launch';
    global.clearTimeout(hoverIdleT); hoverIdleT = 0;
    pendingId = rose.pointedId(core.spin);
    play('tam');
    burst(60, undefined, 1);
    stamp();
    launchT = global.setTimeout(doHoverLaunch, LAUNCH_DELAY_MS);
  }
  function doHoverLaunch() {
    launchT = 0;
    var id = pendingId; pendingId = null;
    if (mode !== 'launch') return;
    if (!isActive()) { mode = 'idle'; rose.spinEnd(); return; }
    if (!id) { startSettle(); return; } // geçerli mod yok: yalnız sayaç kalır
    mode = 'idle';
    rose.commitSpin(id);
    if (raf) { global.cancelAnimationFrame(raf); raf = 0; }
    lastFrame = 0;
    global.clearTimeout(sessionT);
    endSession();
    if (landFn) landFn(id);
  }

  /* ---------- OYNA ortası: çark dönüşü, sonra YAYGIN ve oyun ---------- */
  // go: oyunu başlatan işlev (menu.js). Dönüyorsa true (ikinci basış yutulur).
  function oyna(go) {
    if (oynaBusy) return true;
    if (!core || !rose || !wrap || mode !== 'idle' || drag || !isActive()) return false;
    if (!P.spinCore.landDeg) return false;
    oynaBusy = true; oynaGo = go;
    var from = rose.baseAng();
    var to = P.spinCore.landDeg(from, rose.dirAng('yaygin'), 1);
    if (reduced()) {
      rose.commitSpin('yaygin');
      oynaT = global.setTimeout(oynaLaunch, OYNA_DELAY_MS);
      return true;
    }
    mode = 'oyna';
    oynaFrom = from; oynaTo = to; oynaT0 = now();
    lastSegO = Math.floor(from / 45);
    rose.spinBegin();
    synth('whoosh', { s: 1 });
    kick();
    return true;
  }
  function tickOyna() {
    var t = now(), p = Math.min(1, (t - oynaT0) / OYNA_MS);
    var a = oynaFrom + (oynaTo - oynaFrom) * P.spinCore.easeOutQuart(p);
    rose.spinSet(a - rose.baseAng());
    var si = Math.floor(a / 45), diff = si - lastSegO;
    if (diff) {
      lastSegO = si;
      var n = Math.min(Math.abs(diff), 3);
      for (var i = 0; i < n; i++) synth('tick');
    }
    if (p >= 1) { landOyna(); return; }
    kick();
  }
  function landOyna() {
    mode = 'idle';
    rose.commitSpin('yaygin');
    synth('turn', { n: 1 });
    burst(36, undefined, 1);
    oynaT = global.setTimeout(oynaLaunch, OYNA_DELAY_MS);
  }
  function oynaLaunch() {
    oynaT = 0;
    var go = oynaGo; oynaGo = null; oynaBusy = false;
    if (go && isActive()) go();
  }

  /* ---------- dönüş animasyonu ---------- */
  function kick() { if (!raf) raf = global.requestAnimationFrame(tick); }
  function startSettle() {
    var fromHover = mode === 'hover';
    mode = 'settle';
    settleFrom = fromHover ? hvShown : core.spin;
    settleTo = core.settleTarget();
    settleT0 = now();
    kick();
  }
  function tick() {
    raf = 0;
    if (!core || !rose) return;
    if (mode === 'oyna') { tickOyna(); return; }
    var t = now();
    var dt = lastFrame ? Math.min(0.05, (t - lastFrame) / 1000) : 1 / 60;
    lastFrame = t;
    if (mode === 'hover' || mode === 'launch') {
      hvTarget = core.spin;
      var hvPrev = hvShown;
      hvShown += (hvTarget - hvShown) * (1 - Math.exp(-dt * 16)); // akıcı takip
      hvV = 0.85 * hvV + 0.15 * (Math.abs(hvShown - hvPrev) / dt); // iğne hızı (deg/sn)
      rpmShown = mode === 'hover' ? Math.round(hvV / 360 * 60) : 0;
      updateHud();
      if (Math.abs(hvTarget - hvShown) < 0.05) hvShown = hvTarget;
      rose.spinSet(hvShown);
      if (mode === 'hover' && t - hvProgAt > HOVER_IDLE_MS) { endHover(); return; } // bekçi: iğne ilerlemiyorsa sayaç biter
      if (mode === 'hover' || hvShown !== hvTarget) kick(); else lastFrame = 0;
      return;
    }
    if (mode === 'coast') {
      var r = core.inertia(dt);
      handle(r.events);
      rose.spinSet(core.spin);
      rose.spinScale(scaleFor(core.v));
      updateSpeed(); updateHud();
      if (r.done) startSettle(); else kick();
      return;
    }
    if (mode === 'settle') {
      var p = Math.min(1, (t - settleT0) / SETTLE_MS);
      var deg = settleFrom + (settleTo - settleFrom) * easeOutBack(p);
      handle(core.settleSet(deg));
      rose.spinSet(deg);
      rose.spinScale(1);
      updateHud();
      if (p >= 1) finishSettle(); else kick();
    }
  }
  function finishSettle() {
    mode = 'idle';
    if (raf) { global.cancelAnimationFrame(raf); raf = 0; }
    core.settleEnd();
    rose.spinEnd();
    lastFrame = 0;
    global.clearTimeout(sessionT);
    sessionT = global.setTimeout(endSession, SESSION_END_MS);
    updateHud();
  }
  function endSession() {
    sessionT = 0;
    if (!core) return;
    saveBest();
    core.endSession();
    rpmShown = 0;
    updateHud();
  }

  /* ---------- sıfırlama (mod başladı, ekran değişti, sekme gizlendi) ---------- */
  function reset() {
    if (!core) return;
    if (raf) { global.cancelAnimationFrame(raf); raf = 0; }
    global.clearTimeout(sessionT); sessionT = 0;
    global.clearTimeout(suppressT); suppress = false;
    global.clearTimeout(hoverIdleT); hoverIdleT = 0;
    global.clearTimeout(launchT); launchT = 0; pendingId = null;
    global.clearTimeout(oynaT); oynaT = 0; oynaGo = null; oynaBusy = false;
    if (drag) { listen(false); try { wrap.releasePointerCapture(drag.id); } catch (e) { /* zaten bırakıldı */ } drag = null; }
    mode = 'idle'; lastFrame = 0;
    if (rose.isSpinning()) rose.spinEnd();
    saveBest();
    core.stop();
    core.endSession();
    rpmShown = 0;
    if (hud) hud.classList.remove('on', 'stamp', 'rec');
    updateHud();
  }
  function bindBus(tries) {
    var ev = P.events;
    if (!ev || !ev.on) { if (tries < 60) global.setTimeout(function () { bindBus(tries + 1); }, 100); return; }
    ev.on('mode:start', reset);
    ev.on('stats:show', reset);
    ev.on('day:complete', reset);
  }

  ui.parts.spin = {
    // opts: {active: fn() -> menü ekranı açık mı, land: fn(id) -> iğnenin durduğu modun bilgisini göster (menu.js)}
    attach: function (r, sec, opts) {
      if (!r || !r.spinBegin || !r.el || !sec || bound) return;
      bound = true;
      rose = r;
      wrap = r.el;
      activeFn = opts && opts.active || null;
      landFn = opts && opts.land || null;
      core = P.spinCore.createCore({ best: loadBest() });
      buildHud(sec);
      wrap.addEventListener('pointerdown', onDown);
      global.addEventListener('pointermove', onHover); // yalnız pusula kutusu değil: tüm sayfa
      global.document.addEventListener('mouseleave', function () { if (mode === 'hover') endHover(); });
      wrap.addEventListener('lostpointercapture', onLost);
      wrap.addEventListener('click', onClickCapture, true);
      global.document.addEventListener('visibilitychange', function () { if (global.document.hidden) reset(); });
      bindBus(0);
    },
    // OYNA ortası: true ise çark dönüyor/başlatılacak (menü start'ı yutulur)
    oyna: oyna,
    busy: function () { return oynaBusy || mode === 'oyna' || mode === 'launch'; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
