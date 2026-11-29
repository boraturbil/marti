/* PUSULLA — kağıt diorama sahnesi: arka plan levhası, kesme kağıt bulut/kuş/vapur ve kedi (kare kare).
 * Sahne seçimi ve yürüme zamanlaması scenes/core.js'te kalır; buradan yalnız P.scene.state() okunur.
 * ?bg=pixel eski piksel sahnelere döner. */
(function (global) {
  'use strict';
  var P = global.PUSULLA, doc = global.document;
  if (!P || !P.scene) return;
  if (/[?&]bg=pixel/.test((global.location && global.location.search) || '')) return;
  P.paper = true;

  var DIR = 'assets/paper/', IW = 2688, IH = 1520;
  // f: yolun (ayak çizgisi) görsel yüksekliğine oranı; water: vapur su hattı
  var PLATES = {
    bogaz: { f: 0.668, cloud: '#f29bb0', bird: '#3a2350', water: 0.535, boat: 'vapur' },
    gobeklitepe: { f: 0.600, cloud: '#f0a0b4', bird: '#4a2c3c', smoke: { x: 0.737, y: 0.485 } },
    misir: { f: 0.645, cloud: '#ffd9bd', bird: '#fff6e6', water: 0.552, boat: 'felucca' },
    roma: { f: 0.610, cloud: '#fff1df', bird: '#fff6e6' },
    cumhuriyet: { f: 0.722, cloud: '#ffe0d0', bird: '#fff6e6', water: 0.625, boat: 'vapur' },
    uzay: { f: 0.612, cloud: '#6a63a8', bird: null, stars: true }
  };
  var ALIAS = { ay_inisi: 'uzay', mars: 'uzay', hattusa: 'gobeklitepe', ur_ziggurat: 'misir', babil: 'misir', truva: 'roma', atina: 'roma', antik: 'roma', tanzimat: 'cumhuriyet', canakkale: 'cumhuriyet', ikinci_dunya: 'cumhuriyet' };
  function plateId(theme) { return PLATES[theme] ? theme : (ALIAS[theme] || 'bogaz'); }

  // kare şeritleri: w,h kare boyu; ax,gy ayak merkezi; stand ayakta boy (px)
  var CAT = {
    walk: { n: 8, w: 434, h: 564, ax: 233, gy: 560, stand: 547 },
    idle: { n: 3, w: 376, h: 621, ax: 198, gy: 618, stand: 610 },
    think: { n: 4, w: 372, h: 611, ax: 191, gy: 608, stand: 596 },
    happy: { n: 4, w: 407, h: 662, ax: 229, gy: 659, stand: 600 },
    shrug: { n: 4, w: 395, h: 606, ax: 203, gy: 603, stand: 591 }
  };

  var el = {}, vw = 0, vh = 0, dpr = 1, reduced = false, imgs = {};
  var react = null, reactT0 = 0, forceWalkUntil = 0, askedAt = 0, phase = '', catX = 0.5, lastT = 0, shown = ['', ''];
  var clouds = [], birds = [], stars = [];

  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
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

  /* ---------- kesme kağıt çizimleri ---------- */
  function shadow(c, on) {
    c.shadowColor = on ? 'rgba(40,15,60,.32)' : 'transparent';
    c.shadowBlur = on ? 3 * dpr : 0; c.shadowOffsetX = on ? 3 * dpr : 0; c.shadowOffsetY = on ? 5 * dpr : 0;
  }
  function cloudSprite(color, seed) {
    var R = rnd(seed), cv = doc.createElement('canvas');
    cv.width = 360; cv.height = 150;
    var c = cv.getContext('2d');
    function layer(dy, k, col) {
      c.beginPath(); c.moveTo(20, 104 + dy);
      var x = 20;
      while (x < 330) {
        var w = 36 + R() * 46, top = 104 + dy - (22 + R() * 52 * Math.sin(Math.PI * (x / 350))) * k;
        c.quadraticCurveTo(x + w * 0.25, top - 14, x + w * 0.6, top);
        c.quadraticCurveTo(x + w, top - 4, x + w, 96 + dy - R() * 14);
        x += w;
      }
      c.quadraticCurveTo(352, 116 + dy, 316, 118 + dy);
      for (var bx = 316; bx > 36; bx -= 28) c.lineTo(bx, 116 + dy + (R() - 0.5) * 7);
      c.closePath();
      c.shadowColor = 'rgba(40,15,60,.28)'; c.shadowBlur = 4; c.shadowOffsetY = 5;
      c.fillStyle = col; c.fill();
    }
    layer(0, 1, color);
    layer(12, 0.55, P.scene.util.mix(color, '#ffffff', 0.22));
    c.shadowColor = 'transparent'; c.globalCompositeOperation = 'source-atop';
    for (var i = 0; i < 900; i++) { c.fillStyle = R() > 0.5 ? 'rgba(255,255,255,.14)' : 'rgba(60,30,70,.09)'; c.fillRect(R() * 360, R() * 150, 1 + R() * 3, 1); }
    return cv;
  }
  function seedSky() {
    var R = rnd(77);
    clouds = [];
    for (var i = 0; i < 6; i++) clouds.push({ x: (i + R() * 0.6) / 6, y: 0.07 + R() * 0.2, s: 0.35 + R() * 0.5, v: 5 + R() * 11, i: i, cache: {} });
    birds = [];
    for (i = 0; i < 5; i++) birds.push({ x: R(), y: 0.2 + R() * 0.16, s: 0.7 + R() * 0.6, v: 22 + R() * 26, ph: R() * 6 });
    stars = [];
    for (i = 0; i < 38; i++) stars.push({ x: R(), y: R() * 0.34, r: 1 + R() * 2.4, ph: R() * 6 });
  }
  function poly(c, pts, col) {
    c.beginPath(); c.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath(); c.fillStyle = col; c.fill();
  }
  function boat(c, type, x, y, s, dir) {
    c.save(); c.translate(x, y); c.scale(dir * s, s); shadow(c, true);
    if (type === 'felucca') {
      poly(c, [-3, -6, -3, -86, 44, -20], '#fbefd6');
      poly(c, [-8, -12, -8, -62, -32, -20], '#f1dcb8');
      c.fillStyle = '#5a3524'; c.fillRect(-4, -90, 3, 84);
      poly(c, [-48, -12, 54, -14, 36, 2, -34, 2], '#8a4a2a');
      poly(c, [-44, -12, 50, -13, 46, -8, -41, -8], '#c9854a');
    } else {
      poly(c, [-64, -16, 70, -17, 56, 2, -56, 2], '#33415f');
      poly(c, [-60, -17, 66, -18, 62, -12, -57, -11], '#c8493c');
      poly(c, [-48, -34, 46, -35, 50, -18, -52, -17], '#fbf0da');
      poly(c, [-32, -48, 28, -49, 32, -35, -35, -34], '#f3e2c4');
      poly(c, [-8, -66, 8, -67, 10, -48, -9, -48], '#e8b23e');
      poly(c, [-8, -67, 8, -68, 8.5, -61, -8.5, -60], '#2b2238');
      shadow(c, false); c.fillStyle = '#ffd36b';
      for (var i = -42; i <= 38; i += 10) c.fillRect(i, -29, 5, 6);
      for (i = -27; i <= 22; i += 10) c.fillRect(i, -44, 5, 5);
    }
    c.restore();
  }
  function gull(c, x, y, s, flap, col) {
    var lift = flap * 9;
    c.save(); c.translate(x, y); c.scale(s, s); shadow(c, true);
    poly(c, [0, 0, -8, -4 - lift * 0.6, -19, -1 - lift, -8, 0 - lift * 0.3, 0, 4], col);
    poly(c, [0, 0, 8, -4 - lift * 0.6, 19, -1 - lift, 8, 0 - lift * 0.3, 0, 4], col);
    c.restore();
  }
  function drawFx(id, g, t) {
    var c = el.ctx, pl = PLATES[id], k = Math.max(0.55, Math.min(1.35, vh / 860)), i;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, vw, vh);
    if (pl.stars) for (i = 0; i < stars.length; i++) {
      var s = stars[i];
      c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + s.ph));
      c.fillStyle = '#fff2c4'; c.beginPath(); c.arc(s.x * vw, s.y * vh, s.r * k, 0, 7); c.fill();
    }
    c.globalAlpha = 1;
    for (i = 0; i < clouds.length; i++) {
      var cl = clouds[i], sp = cl.cache[id] || (cl.cache[id] = cloudSprite(pl.cloud, 11 + i * 97));
      var w = 270 * cl.s * k, h = w * sp.height / sp.width, span = vw + w * 2;
      var x = ((cl.x * span + t * cl.v) % span) - w;
      c.globalAlpha = pl.stars ? 0.6 : 0.88;
      c.drawImage(sp, x, cl.y * vh + Math.sin(t * 0.35 + i) * 3, w, h);
    }
    c.globalAlpha = 1;
    if (pl.bird) for (i = 0; i < birds.length; i++) {
      var b = birds[i], bx = ((b.x * (vw + 200) + t * b.v) % (vw + 200)) - 100;
      var flap = Math.sin(Math.floor(t * 10) * 0.9 + b.ph);
      gull(c, bx, b.y * vh + Math.sin(t * 0.8 + b.ph) * 8, b.s * k, flap, pl.bird);
    }
    if (pl.boat) {
      var wy = g.y + pl.water * g.H, bob = Math.sin(Math.floor(t * 8) / 8 * 2.2) * 1.6, bs = g.H / 1100;
      var sp1 = vw + 400;
      boat(c, pl.boat, ((t * 14 + vw * 0.72) % sp1) - 200, wy + bob, bs, 1);
      boat(c, pl.boat, vw + 200 - ((t * 8 + vw * 0.55) % sp1), wy - g.H * 0.018 - bob, bs * 0.62, -1);
    }
    if (pl.smoke) {
      var sx = g.x + pl.smoke.x * g.W, sy = g.y + pl.smoke.y * g.H;
      for (i = 0; i < 6; i++) {
        var q = (t * 0.22 + i / 6) % 1;
        c.globalAlpha = (1 - q) * 0.75; c.fillStyle = '#f6e6dc'; shadow(c, true);
        c.beginPath(); c.arc(sx + Math.sin(q * 6 + i) * 9 * q + q * 20, sy - q * g.H * 0.11, 3 + q * 11, 0, 7); c.fill();
      }
      c.globalAlpha = 1; shadow(c, false);
    }
    // su ve pencere parıltısı yerine küçük kağıt pırıltılar
    if (pl.water) for (i = 0; i < 16; i++) {
      var a = Math.sin(t * 1.7 + i * 2.3);
      if (a < 0.55) continue;
      c.globalAlpha = (a - 0.55) * 1.8; c.fillStyle = '#ffe2a8';
      c.fillRect(((i * 0.618) % 1) * vw, g.y + (pl.water - 0.03 + (i % 4) * 0.012) * g.H, 14, 2);
    }
    c.globalAlpha = 1;
  }

  /* ---------- kedi ---------- */
  function drawCat(name, frame, g, x, dir) {
    var s = CAT[name], H = Math.max(110, Math.min(330, vh * 0.27)), k = H / s.stand;
    var n = el.cat;
    if (n.dataset.anim !== name) { n.dataset.anim = name; n.style.backgroundImage = 'url(' + DIR + 'cat_' + name + '.webp)'; }
    n.style.width = (s.w * k) + 'px'; n.style.height = (s.h * k) + 'px';
    n.style.backgroundSize = (s.w * s.n * k) + 'px ' + (s.h * k) + 'px';
    n.style.backgroundPosition = (-frame * s.w * k) + 'px 0';
    n.style.transformOrigin = (s.ax * k) + 'px ' + (s.gy * k) + 'px';
    n.style.transform = 'translate3d(' + (x - s.ax * k) + 'px,' + (g.ry - s.gy * k) + 'px,0)' + (dir < 0 ? ' scaleX(-1)' : '');
    el.shade.style.width = (H * 0.46) + 'px'; el.shade.style.height = (H * 0.055) + 'px';
    el.shade.style.transform = 'translate3d(' + (x - H * 0.23) + 'px,' + (g.ry - H * 0.027) + 'px,0)';
  }
  function catPose(now, moving) {
    if (moving) return ['walk', Math.floor(now / 100) % 8];
    if (react) {
      var t = now - reactT0, i = Math.floor(t / 170);
      if (react === 'happy') return t < 2040 ? ['happy', i % 4] : ['idle', blink(now)];
      return i < 3 ? ['shrug', i] : (t < 1700 ? ['shrug', 2] : ['shrug', 3]);
    }
    if (phase === 'question' && now - askedAt > 5000) {
      var cyc = (now - askedAt - 5000) % 5200;
      return ['think', cyc < 1600 ? 0 : cyc < 3000 ? 1 : cyc < 4700 ? 2 : 3];
    }
    return ['idle', blink(now)];
  }
  function blink(now) { var m = now % 3600; return m > 3430 ? 2 : (m % 1800 < 900 ? 0 : 1); }

  function render(now) {
    var s = P.scene.state(), t = reduced ? 20 : now / 1000;
    phase = (doc.body.dataset && doc.body.dataset.phase) || '';
    var w = s.walk, id = plateId(s.id), g, dir = s.dir || 1;
    if (w && !reduced) {
      var p = Math.max(0, Math.min(1, w.p)), e = p * p * (3 - 2 * p);
      var from = plateId(w.from), to = plateId(w.to);
      dir = w.dir;
      if (from !== to) {
        place(0, from, -dir * e * vw * 0.12);
        g = place(1, to, dir * (1 - e) * vw * 1.12);
        el.plates[1].style.display = 'block';
        el.plates[1].classList.toggle('from-left', dir < 0);
        if (e < 0.5) g = geom(from);
        id = e < 0.5 ? from : to;
      } else {
        g = place(0, from, -dir * Math.sin(p * Math.PI) * vw * 0.025);
        el.plates[1].style.display = 'none';
        id = from;
      }
    } else {
      g = place(0, id, 0);
      el.plates[1].style.display = 'none';
    }
    drawFx(id, g, t);
    var inGame = phase === 'question' || phase === 'result';
    el.cat.style.display = el.shade.style.display = inGame ? 'block' : 'none';
    if (inGame) {
      var want = (phase === 'result' && vw >= 1100) ? 0.2 : 0.5;
      var dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
      var sliding = Math.abs(want - catX) > 0.006;
      catX = reduced ? want : catX + (want - catX) * Math.min(1, dt * 3.2);
      var moving = !reduced && (!!w || now < forceWalkUntil || (sliding && !react));
      var pose = reduced ? [react === 'happy' ? 'happy' : react ? 'shrug' : 'idle', react ? 2 : 0] : catPose(now, moving);
      drawCat(pose[0], pose[1], g, vw * catX, moving && sliding && !w && want < catX ? -1 : (moving ? dir : 1));
    }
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
    shown = ['', ''];
    render(global.performance.now());
  }

  function div(cls, parent) { var d = doc.createElement('div'); d.className = cls; parent.appendChild(d); return d; }
  var baseMount = P.scene.mount;
  P.scene.mount = function (root) {
    baseMount(root);
    if (el.root) return;
    doc.body.classList.add('paper');
    el.root = doc.createElement('div'); el.root.className = 'dio'; el.root.setAttribute('aria-hidden', 'true');
    el.plates = [div('dio-plate', el.root), div('dio-plate dio-plate--in', el.root)];
    el.fx = doc.createElement('canvas'); el.fx.className = 'dio-fx'; el.root.appendChild(el.fx);
    el.ctx = el.fx.getContext('2d');
    el.shade = div('dio-shade', el.root);
    el.cat = div('dio-cat', el.root);
    root.insertBefore(el.root, root.firstChild);
    Object.keys(PLATES).forEach(function (k) { var i = new global.Image(); i.src = DIR + 'bg_' + k + '.webp'; imgs[k] = i; });
    Object.keys(CAT).forEach(function (k) { var i = new global.Image(); i.src = DIR + 'cat_' + k + '.webp'; imgs['cat_' + k] = i; });
    try { reduced = global.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { reduced = false; }
    seedSky();
    resize();
    global.addEventListener('resize', resize);
    global.requestAnimationFrame(loop);
    (function bind(tries) {
      var ev = P.events;
      if (!ev || !ev.on) { if (tries < 60) global.setTimeout(function () { bind(tries + 1); }, 100); return; }
      ev.on('question:show', function () { react = null; askedAt = global.performance.now(); forceWalkUntil = askedAt + 1500; });
      ev.on('result:show', function (d) {
        var tier = (d && d.tierId) || 'zayif';
        react = (tier === 'tam' || tier === 'cokyakin' || tier === 'yakin') ? 'happy' : 'shrug';
        reactT0 = global.performance.now(); forceWalkUntil = 0;
      });
      ev.on('answer:invalid', function () { react = 'shrug'; reactT0 = global.performance.now(); global.setTimeout(function () { if (phase === 'question') react = null; }, 1400); });
      ev.on('menu:show', function () { react = null; });
    })(0);
  };
  P.scene.diorama = { plateId: plateId, render: function () { render(global.performance.now()); } };
})(typeof window !== 'undefined' ? window : globalThis);
