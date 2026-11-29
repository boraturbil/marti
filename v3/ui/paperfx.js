/* PUSULLA — kağıt efektleri: soru buruşuk top olarak sırayla sağdan/soldan fırlatılır, seker, açılıp karta dönüşür;
 * eski kart buruşup atılır ya da yırtılır; iyi cevapta kağıt konfeti. Metin hep gerçek DOM'dur (net kalır).
 * game.js süreyi INTRO_MS kadar geç başlatır. */
(function (global) {
  'use strict';
  var P = global.PUSULLA, doc = global.document;
  if (!P || !P.paper) return;

  var FLY = 560, BOUNCE = 210, UNFOLD = 520, INTRO = FLY + BOUNCE + UNFOLD;
  var cv, ctx, W = 0, H = 0, jobs = [], raf = 0, side = 1, lastCard = null, lastTier = null, skip = null;

  function reduced() { try { return global.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function snd(n) { if (P.sound && P.sound.play) P.sound.play(n, 60); }
  function now() { return global.performance.now(); }
  function ensure() {
    if (!cv) { cv = doc.createElement('canvas'); cv.className = 'paperfx'; cv.setAttribute('aria-hidden', 'true'); doc.body.appendChild(cv); ctx = cv.getContext('2d'); }
    var d = Math.min(2, global.devicePixelRatio || 1);
    if (W !== global.innerWidth || H !== global.innerHeight) {
      W = global.innerWidth; H = global.innerHeight;
      cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    }
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function add(dur, draw, done) {
    jobs.push({ t0: now(), dur: dur, draw: draw, done: done });
    if (!raf) raf = global.requestAnimationFrame(tick);
  }
  function tick() {
    raf = 0; ensure();
    ctx.clearRect(0, 0, W, H);
    var t = now(), keep = [], finished = [];
    jobs.forEach(function (j) {
      var p = Math.min(1, Math.max(0, (t - j.t0) / j.dur));
      j.draw(p);
      (p < 1 ? keep : finished).push(j);
    });
    jobs = keep;
    finished.forEach(function (j) { if (j.done) j.done(); });
    if (jobs.length) { if (!raf) raf = global.requestAnimationFrame(tick); } else ctx.clearRect(0, 0, W, H);
  }

  /* ---------- buruşuk kağıt ağı: u=0 top, u=1 düz kart ---------- */
  function mesh() {
    var N = 16, m = { rim: [], mid: [], tone: [] };
    for (var i = 0; i < N; i++) {
      m.rim.push({ r: 0.82 + Math.random() * 0.3, a: i / N * Math.PI * 2 + (Math.random() - 0.5) * 0.22 });
      m.mid.push({ r: 0.4 + Math.random() * 0.28, a: (i + 0.5) / N * Math.PI * 2 + (Math.random() - 0.5) * 0.5 });
    }
    for (i = 0; i < N * 3; i++) m.tone.push(Math.random() * 2 - 1);
    return m;
  }
  function onRect(a, w, h) {
    var c = Math.cos(a), s = Math.sin(a), k = 1 / Math.max(Math.abs(c) / (w / 2), Math.abs(s) / (h / 2));
    return [c * k, s * k];
  }
  function drawPaper(m, cx, cy, radius, w, h, u, rot) {
    var N = m.rim.length;
    function pt(v, inner) {
      var a = v.a + rot * (1 - u);
      var bx = Math.cos(a) * v.r * radius, by = Math.sin(a) * v.r * radius;
      var rc = onRect(v.a, w, h), kk = inner ? 0.52 : 1;
      return [cx + bx + (rc[0] * kk - bx) * u, cy + by + (rc[1] * kk - by) * u];
    }
    var rim = m.rim.map(function (v) { return pt(v, false); }), mid = m.mid.map(function (v) { return pt(v, true); });
    ctx.save();
    ctx.shadowColor = 'rgba(40,15,60,.4)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 8;
    ctx.beginPath(); rim.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath();
    ctx.fillStyle = '#f4e7cc'; ctx.fill();
    ctx.restore();
    var tn = 0;
    function tri(a, b, c) {
      var v = m.tone[tn++ % m.tone.length] * (1 - u * 0.93);
      var l = Math.round(228 + v * 30);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.closePath();
      ctx.fillStyle = 'rgb(' + Math.min(255, l + 16) + ',' + Math.min(255, l + 4) + ',' + (l - 22) + ')'; ctx.fill();
      ctx.strokeStyle = 'rgba(120,85,60,' + (0.34 * (1 - u) + 0.04) + ')'; ctx.lineWidth = 1; ctx.stroke();
    }
    for (var i = 0; i < N; i++) {
      var j = (i + 1) % N;
      tri(rim[i], rim[j], mid[i]); tri(rim[j], mid[j], mid[i]); tri(mid[i], mid[j], [cx, cy]);
    }
  }
  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  function mix(a, b, t) { return a + (b - a) * t; }

  /* ---------- gelen soru ---------- */
  function intro() {
    var main = doc.querySelector('.scr--question .qmain'), card = main && main.querySelector('.qbody');
    if (!card) return;
    ensure();
    side = -side;
    var r = card.getBoundingClientRect();
    if (!r.width) return;
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2, rad = Math.min(70, Math.max(38, H * 0.065)), m = mesh();
    var sx = side < 0 ? -rad * 2 : W + rad * 2, sy = H * 0.7, floor = cy + Math.min(110, H * 0.12);
    main.classList.add('fx-wait');
    var done = false;
    function finish() {
      if (done) return;
      done = true; skip = null; jobs = jobs.filter(function (j) { return !j.intro; });
      main.classList.remove('fx-wait'); main.classList.add('fx-land');
      global.setTimeout(function () { main.classList.remove('fx-land'); }, 420);
      var inp = main.parentNode.querySelector('.answer input');
      if (inp && !inp.disabled) { try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); } }
    }
    skip = finish;
    var bounced = false, opened = false;
    snd('paper_throw');
    add(INTRO, function (p) {
      var t = p * INTRO;
      if (t < FLY) {
        var q = t / FLY;
        drawPaper(m, mix(sx, cx - side * 60, q), mix(sy, floor, q) - Math.sin(q * Math.PI) * H * 0.42, rad, r.width, r.height, 0, side * q * 9);
      } else if (t < FLY + BOUNCE) {
        if (!bounced) { bounced = true; snd('paper_bounce'); }
        var b = (t - FLY) / BOUNCE;
        drawPaper(m, mix(cx - side * 60, cx, b), mix(floor, cy, b) - Math.sin(b * Math.PI) * 74, rad * (1 + 0.12 * Math.sin(b * Math.PI)), r.width, r.height, 0, side * (9 + b * 2.4));
      } else {
        if (!opened) { opened = true; snd('paper_unfold'); }
        var o = (t - FLY - BOUNCE) / UNFOLD;
        // stop-motion hissi: açılma 8 basamakta
        drawPaper(m, cx, cy, rad, r.width, r.height, ease(Math.ceil(o * 8) / 8), side * 11.4);
      }
    }, finish);
    jobs[jobs.length - 1].intro = true;
    global.setTimeout(finish, INTRO + 250); // sekme kısılsa bile kart görünür kalsın
  }

  /* ---------- giden kart ---------- */
  function toss(r, dir) {
    var m = mesh(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, h = Math.min(r.height, 240);
    snd('paper_crumple');
    add(430, function (p) {
      if (p < 0.45) drawPaper(m, cx, cy, 52, r.width, h, 1 - ease(p / 0.45), 0);
      else { var q = (p - 0.45) / 0.55; drawPaper(m, cx + dir * q * q * (W * 0.65), cy - Math.sin(q * Math.PI) * 120 + q * q * H * 0.35, 52, r.width, h, 0, dir * q * 8); }
    });
  }
  function tear(r) {
    var cx = r.left + r.width / 2, h = Math.min(r.height, 240), top = r.top, teeth = [];
    for (var i = 0; i <= 12; i++) teeth.push((Math.random() - 0.5) * 24 + (i % 2 ? 9 : -9));
    snd('paper_tear');
    add(560, function (p) {
      [-1, 1].forEach(function (k) {
        ctx.save();
        ctx.translate(cx + k * ease(p) * 170, top + p * p * H * 0.55); ctx.rotate(k * p * 0.42);
        ctx.globalAlpha = 1 - p * p;
        ctx.shadowColor = 'rgba(40,15,60,.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 6;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(k * r.width / 2, 0); ctx.lineTo(k * r.width / 2, h); ctx.lineTo(0, h);
        for (var i = 12; i >= 0; i--) ctx.lineTo(teeth[i], h * i / 12);
        ctx.closePath(); ctx.fillStyle = '#f4e7cc'; ctx.fill();
        ctx.restore();
      });
    });
  }

  /* ---------- konfeti ---------- */
  function confetti(n) {
    ensure();
    var cols = ['#c8363c', '#2448a0', '#e8a526', '#1f8a80', '#f6ead2', '#e57a9a'], bits = [];
    for (var i = 0; i < n; i++) {
      var left = i % 2 === 0;
      bits.push({ x: left ? -10 : W + 10, y: H * (0.55 + Math.random() * 0.2), vx: (left ? 1 : -1) * (W * 0.12 + Math.random() * W * 0.32), vy: -(H * 0.55 + Math.random() * H * 0.6),
        w: 7 + Math.random() * 11, h: 5 + Math.random() * 8, a: Math.random() * 6, va: (Math.random() - 0.5) * 14, c: cols[i % cols.length], ph: Math.random() * 6 });
    }
    var T = 2.4;
    add(T * 1000, function (p) {
      var t = p * T, drag = (1 - Math.exp(-1.7 * t)) / 1.7;
      bits.forEach(function (b) {
        ctx.save();
        ctx.translate(b.x + b.vx * drag + Math.sin(t * 6 + b.ph) * 9, b.y + b.vy * drag + H * 0.3 * t * t * 0.6);
        ctx.rotate(b.a + b.va * t); ctx.scale(1, Math.max(0.15, Math.abs(Math.cos(t * 8 + b.ph))));
        ctx.globalAlpha = p > 0.8 ? (1 - p) / 0.2 : 1;
        ctx.fillStyle = b.c; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        ctx.restore();
      });
    });
  }

  /* ---------- pusula dönüşü: kağıt kırpıntıları (spin.js) ----------
   * (x,y) merkez, n kırpıntı, opts.ang halka üstündeki açı (yoksa tüm halka), opts.dir teğet yön (+1/-1), opts.ring yarıçap px. */
  function burst(x, y, n, opts) {
    if (reduced()) return;
    opts = opts || {};
    ensure();
    var cols = ['#c8363c', '#2448a0', '#e8a526', '#1f8a80', '#f6ead2', '#e57a9a'], R = opts.ring || 150, dir = opts.dir < 0 ? -1 : 1, bits = [];
    for (var i = 0; i < n; i++) {
      var a = opts.ang === undefined || opts.ang === null ? Math.random() * Math.PI * 2 : opts.ang + (Math.random() - 0.5) * 0.5;
      var tang = dir * (160 + Math.random() * 200), out = 60 + Math.random() * 120;
      bits.push({ x: x + Math.cos(a) * R, y: y + Math.sin(a) * R,
        vx: -Math.sin(a) * tang + Math.cos(a) * out, vy: Math.cos(a) * tang + Math.sin(a) * out,
        w: 4 + Math.random() * 5, h: 3 + Math.random() * 4, a: Math.random() * 6, va: (Math.random() - 0.5) * 16, c: cols[i % cols.length] });
    }
    var T = 0.9;
    add(T * 1000, function (p) {
      var t = p * T;
      ctx.save();
      ctx.globalAlpha = p > 0.7 ? (1 - p) / 0.3 : 1;
      bits.forEach(function (b) {
        ctx.save();
        ctx.translate(b.x + b.vx * t, b.y + b.vy * t + 260 * t * t);
        ctx.rotate(b.a + b.va * t);
        ctx.fillStyle = b.c; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        ctx.restore();
      });
      ctx.restore();
    });
  }

  function remember() {
    var c = doc.querySelector('.scr--question .qbody');
    if (c) { var r = c.getBoundingClientRect(); if (r.width) lastCard = r; }
  }

  function bind(tries) {
    var ev = P.events;
    if (!ev || !ev.on) { if (tries < 60) global.setTimeout(function () { bind(tries + 1); }, 100); return; }
    ev.on('result:show', function (d) {
      if (skip) skip();
      lastTier = (d && d.tierId) || 'zayif';
      if (!reduced() && (lastTier === 'tam' || lastTier === 'cokyakin')) confetti(lastTier === 'tam' ? 150 : 70);
      global.setTimeout(remember, 520);
    });
    ev.on('question:show', function () {
      if (skip) skip();
      if (reduced()) return;
      var old = lastCard, tier = lastTier;
      lastCard = null; lastTier = null;
      if (old) { ensure(); if (tier === 'zayif' || tier === 'uzak' || tier === 'sure') tear(old); else toss(old, side); }
      // ekran düzeni oturduktan sonra ölç
      var main = doc.querySelector('.scr--question .qmain');
      if (main) main.classList.add('fx-wait');
      global.setTimeout(function () { if (main) main.classList.remove('fx-wait'); intro(); }, old ? 300 : 30);
    });
    ev.on('menu:show', function () { if (skip) skip(); jobs = []; lastCard = null; if (ctx) ctx.clearRect(0, 0, W, H); });
    ev.on('day:complete', function () { if (!reduced()) confetti(160); });
  }
  // yazmaya başlayan ya da tıklayan oyuncu animasyonu geçer
  doc.addEventListener('keydown', function () { if (skip) skip(); }, true);
  doc.addEventListener('pointerdown', function () { if (skip) skip(); }, true);
  bind(0);
  P.paperfx = { INTRO_MS: INTRO + 60, confetti: confetti, burst: burst, isReduced: reduced };
})(typeof window !== 'undefined' ? window : globalThis);
