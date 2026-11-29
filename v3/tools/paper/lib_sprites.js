/* Ortak hareketli kütüphanesi (levha72 L1-L4 + F1): kodla çizilmiş kesme kağıt sprite'lar.
 * Tarayıcıda çalışır (tools/paper/lib_sprites_run.js headless Edge ile çağırır):
 *   PAPERLIB.names -> ['kirlangic_a', ...]; PAPERLIB.render(name) -> canvas (şeffaf zemin, sağa bakar).
 * Görünüm: düz renkli kağıt katmanları, her katmanın altında koyu kenar (yığılmış kağıt), üst kenarda ışık,
 * hafif lif dokusu ve yumuşak gölge. Renkler eski props paletinden (krem, kiremit kırmızı, lacivert, hardal). */
(function (global) {
  'use strict';
  var C = {
    cream: '#f3e6cc', cream2: '#e8d5b0', red: '#c4483f', red2: '#9e3530', navy: '#2f3f6e', navy2: '#222d52',
    mustard: '#d9a23a', mustard2: '#b8822a', teal: '#3f8c8a', teal2: '#2c6866', ink: '#3a2a3e', wood: '#a86a3c', wood2: '#7f4b28',
    white: '#fbf5ea', grey: '#8b8496', sky: '#9fc3d6', glass: '#bfe0e6', green: '#6f9a4a', green2: '#4f7536', pink: '#f2c4b8', plum: '#5a3550',
    orange: '#e08a3c', sand: '#e2c48e'
  };
  var seed = 1;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  function shade(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function f(v) { return Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); }
    return '#' + ((1 << 24) | (f(r) << 16) | (f(g) << 8) | f(b)).toString(16).slice(1);
  }

  /* Bir kağıt katmanı: path(c) yolu çizer. alt kenar (koyu kopya, aşağı kaydırılmış), dolgu (dikey ton),
   * üst kenar ışığı (içe kırpılmış beyaz çizgi), lif dokusu, ince mürekkep kontur. */
  function layer(c, path, fill, o) {
    o = o || {};
    var lift = o.lift == null ? 5 : o.lift;
    c.save();
    // alt kağıt (kalınlık) + yumuşak gölge
    c.shadowColor = 'rgba(40, 18, 52, ' + (o.shadow == null ? 0.32 : o.shadow) + ')';
    c.shadowBlur = o.blur == null ? 10 : o.blur; c.shadowOffsetY = o.blur == null ? 6 : o.blur * 0.6;
    c.translate(0, lift); path(c); c.fillStyle = o.edge || shade(fill, -0.32); c.fill();
    c.restore();
    c.save();
    path(c);
    var bb = o.bb || [0, 0, c.canvas.width, c.canvas.height];
    var g = c.createLinearGradient(0, bb[1], 0, bb[3]);
    g.addColorStop(0, shade(fill, 0.1)); g.addColorStop(0.55, fill); g.addColorStop(1, shade(fill, -0.1));
    c.fillStyle = g; c.fill();
    c.clip();
    // üst kenar ışığı: yolun biraz aşağı kaydırılmış kopyasının dışı aydınlık kalır
    if (o.hi !== 0) {
    c.save();
    c.globalCompositeOperation = 'source-atop';
    c.lineWidth = o.hi || 5; c.strokeStyle = 'rgba(255, 248, 235, .38)';
    c.translate(0, (o.hi || 5) * 0.6); path(c); c.stroke();
    c.restore();
    }
    // lif dokusu
    var n = Math.round((bb[2] - bb[0]) * (bb[3] - bb[1]) / 180);
    for (var i = 0; i < n; i++) {
      c.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(60,30,20,.09)';
      c.fillRect(bb[0] + rnd() * (bb[2] - bb[0]), bb[1] + rnd() * (bb[3] - bb[1]), 1.6 + rnd() * 2, 1.2);
    }
    c.restore();
    if (o.stroke !== false) { c.save(); path(c); c.lineWidth = 1.6; c.strokeStyle = 'rgba(40, 20, 40, .35)'; c.stroke(); c.restore(); }
  }
  function poly(pts) { return function (c) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); }; }
  function rr(x, y, w, h, r) { return function (c) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }; }
  function ell(x, y, rx, ry, rot) { return function (c) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); }; }
  function circ(x, y, r) { return ell(x, y, r, r); }
  function curve(fn) { return function (c) { c.beginPath(); fn(c); c.closePath(); }; }
  function bb(x0, y0, x1, y1) { return [x0, y0, x1, y1]; }

  /* ---------- kuşlar / gök (sağa bakar) ---------- */
  function kirlangic(c, up) {
    var wing = up
      ? curve(function (c) { c.moveTo(250, 170); c.quadraticCurveTo(200, 70, 120, 20); c.quadraticCurveTo(190, 60, 300, 150); })
      : curve(function (c) { c.moveTo(250, 175); c.quadraticCurveTo(190, 250, 110, 300); c.quadraticCurveTo(200, 270, 300, 185); });
    var far = up
      ? curve(function (c) { c.moveTo(285, 160); c.quadraticCurveTo(300, 80, 350, 30); c.quadraticCurveTo(330, 100, 320, 160); })
      : curve(function (c) { c.moveTo(285, 180); c.quadraticCurveTo(300, 240, 340, 280); c.quadraticCurveTo(330, 220, 320, 180); });
    layer(c, far, C.navy2, { lift: 3, bb: bb(280, 20, 360, 290) });
    // gövde + çatal kuyruk
    layer(c, curve(function (c) {
      c.moveTo(395, 165); c.quadraticCurveTo(360, 140, 300, 150); c.lineTo(190, 160); c.lineTo(70, 130); c.lineTo(175, 175);
      c.lineTo(70, 215); c.lineTo(200, 190); c.quadraticCurveTo(320, 205, 395, 172);
    }), C.navy, { bb: bb(60, 130, 400, 215) });
    layer(c, curve(function (c) { c.moveTo(380, 172); c.quadraticCurveTo(330, 200, 250, 188); c.quadraticCurveTo(320, 178, 380, 168); }), C.white, { lift: 2, blur: 2, bb: bb(250, 165, 385, 200) });
    layer(c, circ(372, 166, 13), C.red, { lift: 2, blur: 2, bb: bb(359, 153, 385, 179) });
    layer(c, poly([392, 160, 418, 167, 392, 172]), C.ink, { lift: 1, blur: 0, bb: bb(392, 160, 418, 172) });
    c.fillStyle = '#fff'; c.beginPath(); c.arc(378, 158, 3.4, 0, 7); c.fill();
    layer(c, wing, C.navy, { bb: bb(110, 20, 300, 300) });
  }
  function yarasa(c, up) {
    var w = up
      ? curve(function (c) { c.moveTo(200, 150); c.lineTo(110, 60); c.lineTo(60, 90); c.lineTo(80, 130); c.lineTo(40, 150); c.lineTo(110, 160); c.lineTo(150, 190);
        c.lineTo(200, 175); c.lineTo(250, 190); c.lineTo(290, 160); c.lineTo(360, 150); c.lineTo(320, 130); c.lineTo(340, 90); c.lineTo(290, 60); c.closePath(); })
      : curve(function (c) { c.moveTo(200, 150); c.lineTo(120, 170); c.lineTo(60, 230); c.lineTo(100, 220); c.lineTo(90, 260); c.lineTo(150, 215); c.lineTo(200, 185);
        c.lineTo(250, 215); c.lineTo(310, 260); c.lineTo(300, 220); c.lineTo(340, 230); c.lineTo(280, 170); c.closePath(); });
    layer(c, w, C.plum, { bb: bb(40, 60, 360, 260) });
    layer(c, ell(200, 165, 26, 34), shade(C.plum, -0.2), { lift: 3, bb: bb(174, 131, 226, 199) });
    layer(c, poly([182, 140, 188, 118, 196, 136]), shade(C.plum, -0.2), { lift: 1, blur: 0, bb: bb(182, 118, 196, 140) });
    layer(c, poly([204, 136, 212, 118, 218, 140]), shade(C.plum, -0.2), { lift: 1, blur: 0, bb: bb(204, 118, 218, 140) });
    c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(193, 152, 3.5, 0, 7); c.arc(208, 152, 3.5, 0, 7); c.fill();
  }
  function kelebek(c, open) {
    var sx = open ? 1 : 0.42; // kapalı kanat: yandan daralmış
    function wing(cx, top, col, dir) {
      return curve(function (c) {
        c.moveTo(cx, 150);
        c.bezierCurveTo(cx + dir * 30 * sx, top ? 40 : 170, cx + dir * 150 * sx, top ? 30 : 220, cx + dir * 120 * sx, top ? 120 : 250);
        c.quadraticCurveTo(cx + dir * 60 * sx, top ? 160 : 200, cx, top ? 155 : 165);
      });
    }
    layer(c, wing(200, true, 0, -1), C.orange, { bb: bb(60, 30, 200, 160) });
    layer(c, wing(200, false, 0, -1), C.mustard, { bb: bb(60, 150, 200, 250) });
    layer(c, wing(200, true, 0, 1), C.orange, { bb: bb(200, 30, 340, 160) });
    layer(c, wing(200, false, 0, 1), C.mustard, { bb: bb(200, 150, 340, 250) });
    if (open) [[130, 95], [270, 95], [150, 205], [250, 205]].forEach(function (p) { layer(c, circ(p[0], p[1], 14), C.cream, { lift: 2, blur: 1, bb: bb(p[0] - 14, p[1] - 14, p[0] + 14, p[1] + 14) }); });
    layer(c, ell(200, 160, 9, 52), C.ink, { lift: 2, bb: bb(191, 108, 209, 212) });
    c.strokeStyle = C.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(200, 112); c.quadraticCurveTo(190, 80, 175, 72); c.moveTo(200, 112); c.quadraticCurveTo(212, 80, 228, 72); c.stroke();
  }
  function balon(c) {
    var cols = [C.red, C.cream, C.mustard, C.cream, C.teal, C.cream, C.red];
    // zarf: dilimler
    for (var i = 0; i < cols.length; i++) {
      (function (i) {
        var a0 = -1 + i * (2 / cols.length), a1 = a0 + 2 / cols.length;
        layer(c, curve(function (c) {
          c.moveTo(200 + a0 * 40, 330);
          c.bezierCurveTo(200 + a0 * 175, 260, 200 + a0 * 175, 40, 200 + a0 * 10, 30);
          c.lineTo(200 + a1 * 10, 30);
          c.bezierCurveTo(200 + a1 * 175, 40, 200 + a1 * 175, 260, 200 + a1 * 40, 330);
        }), cols[i], { lift: i === 0 || i === cols.length - 1 ? 6 : 2, blur: i === 0 ? 12 : 3, bb: bb(30, 30, 370, 330) });
      })(i);
    }
    layer(c, rr(158, 322, 84, 22, 6), C.red2, { lift: 3, bb: bb(158, 322, 242, 344) });
    c.strokeStyle = C.wood2; c.lineWidth = 3;
    c.beginPath(); c.moveTo(165, 344); c.lineTo(178, 400); c.moveTo(235, 344); c.lineTo(222, 400); c.moveTo(200, 344); c.lineTo(200, 400); c.stroke();
    layer(c, rr(170, 398, 60, 42, 7), C.wood, { bb: bb(170, 398, 230, 440) });
    c.strokeStyle = 'rgba(60,30,10,.35)'; c.lineWidth = 2; for (var k = 0; k < 3; k++) { c.beginPath(); c.moveTo(172, 410 + k * 10); c.lineTo(228, 410 + k * 10); c.stroke(); }
  }
  function kagitUcak(c) {
    layer(c, poly([40, 150, 380, 120, 150, 190]), C.cream2, { bb: bb(40, 120, 380, 190) });            // alt kanat
    layer(c, poly([40, 150, 380, 120, 175, 128, 60, 96]), C.white, { bb: bb(40, 96, 380, 150) });     // üst kanat
    layer(c, poly([150, 190, 380, 120, 175, 160]), shade(C.cream2, -0.12), { lift: 2, blur: 3, bb: bb(150, 120, 380, 190) }); // gövde kıvrımı
    c.strokeStyle = 'rgba(120,90,60,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(380, 120); c.lineTo(48, 150); c.stroke();
  }
  function bulutInce(c) {
    var parts = [[90, 150, 70, 34], [170, 132, 82, 44], [260, 140, 90, 40], [350, 150, 80, 32], [430, 158, 60, 24], [220, 168, 200, 20]];
    layer(c, curve(function (c) { parts.forEach(function (p) { c.moveTo(p[0] + p[2], p[1]); c.ellipse(p[0], p[1], p[2], p[3], 0, 0, Math.PI * 2); }); }), C.pink, { lift: 6, hi: 0, stroke: false, bb: bb(20, 90, 490, 190) });
    // üst kat: aynı biçimin daha açık, yukarı kaymış daha küçük kopyası (kat kat kağıt bulut)
    layer(c, curve(function (c) { [[150, 128, 56, 26], [240, 118, 66, 30], [330, 132, 58, 22], [240, 140, 150, 16]].forEach(function (p) { c.moveTo(p[0] + p[2], p[1]); c.ellipse(p[0], p[1], p[2], p[3], 0, 0, Math.PI * 2); }); }), shade(C.pink, 0.45), { lift: 4, blur: 5, hi: 0, stroke: false, bb: bb(90, 90, 400, 160) });
  }
  function fener(c) {
    c.save(); var g = c.createRadialGradient(200, 200, 20, 200, 200, 170); g.addColorStop(0, 'rgba(255,200,110,.55)'); g.addColorStop(1, 'rgba(255,200,110,0)');
    c.fillStyle = g; c.fillRect(20, 20, 360, 360); c.restore();
    c.strokeStyle = C.ink; c.lineWidth = 3; c.beginPath(); c.moveTo(200, 30); c.lineTo(200, 90); c.stroke();
    layer(c, rr(170, 86, 60, 22, 5), C.mustard2, { lift: 3, bb: bb(170, 86, 230, 108) });
    layer(c, ell(200, 200, 98, 100), C.red, { bb: bb(102, 100, 298, 300) });
    c.save(); ell(200, 200, 98, 100)(c); c.clip();
    c.strokeStyle = 'rgba(120,30,30,.45)'; c.lineWidth = 3;
    [-60, -30, 0, 30, 60].forEach(function (dx) { c.beginPath(); c.ellipse(200, 200, Math.abs(dx) + 4, 100, 0, 0, Math.PI * 2); c.stroke(); });
    var gl = c.createRadialGradient(185, 185, 5, 200, 200, 100); gl.addColorStop(0, 'rgba(255,230,150,.65)'); gl.addColorStop(1, 'rgba(255,230,150,0)');
    c.fillStyle = gl; c.fillRect(100, 100, 200, 200); c.restore();
    layer(c, rr(170, 292, 60, 22, 5), C.mustard2, { lift: 3, bb: bb(170, 292, 230, 314) });
    c.strokeStyle = C.mustard; c.lineWidth = 4; [186, 200, 214].forEach(function (x) { c.beginPath(); c.moveTo(x, 314); c.lineTo(x + (x - 200) * 0.3, 360); c.stroke(); });
  }
  function pervaneli(c) {
    layer(c, poly([70, 150, 110, 95, 140, 100, 128, 152]), C.red, { bb: bb(70, 95, 140, 152) });                // kuyruk
    layer(c, curve(function (c) { c.moveTo(70, 150); c.quadraticCurveTo(220, 128, 360, 140); c.quadraticCurveTo(388, 158, 360, 176); c.quadraticCurveTo(220, 188, 90, 168); }), C.cream, { bb: bb(70, 128, 390, 188) });
    layer(c, rr(118, 174, 230, 16, 7), C.red, { lift: 3, bb: bb(118, 174, 348, 190) }); // kanat (yan görünüm)
    layer(c, curve(function (c) { c.moveTo(250, 138); c.quadraticCurveTo(270, 108, 305, 116); c.lineTo(312, 140); }), C.glass, { lift: 2, blur: 2, bb: bb(250, 108, 312, 140) });
    layer(c, ell(372, 158, 12, 16), C.red2, { lift: 2, bb: bb(360, 142, 384, 174) });
    c.fillStyle = 'rgba(70,50,60,.55)'; c.fillRect(382, 112, 6, 92);
    c.strokeStyle = C.red2; c.lineWidth = 3; c.beginPath(); c.moveTo(205, 190); c.lineTo(195, 226); c.moveTo(285, 190); c.lineTo(295, 226); c.stroke();
    layer(c, rr(150, 222, 80, 16, 8), C.cream2, { lift: 2, bb: bb(150, 222, 230, 238) });
    layer(c, rr(260, 222, 80, 16, 8), C.cream2, { lift: 2, bb: bb(260, 222, 340, 238) });
  }

  /* ---------- su (alt kenar = su çizgisi, sağa bakar) ---------- */
  function yelkenli(c) {
    c.fillStyle = C.wood2; c.fillRect(236, 40, 8, 290);
    layer(c, curve(function (c) { c.moveTo(232, 52); c.quadraticCurveTo(150, 180, 120, 300); c.lineTo(232, 300); }), C.white, { bb: bb(120, 52, 232, 300) });
    layer(c, curve(function (c) { c.moveTo(248, 70); c.quadraticCurveTo(320, 180, 350, 292); c.lineTo(248, 292); }), C.cream2, { bb: bb(248, 70, 350, 292) });
    layer(c, poly([248, 38, 290, 48, 248, 58]), C.red, { lift: 2, blur: 2, bb: bb(248, 38, 290, 58) });
    layer(c, curve(function (c) { c.moveTo(70, 318); c.lineTo(400, 318); c.quadraticCurveTo(370, 380, 320, 392); c.lineTo(130, 392); c.quadraticCurveTo(90, 370, 70, 318); }), C.red, { bb: bb(70, 318, 400, 392) });
    layer(c, rr(110, 330, 270, 10, 4), C.cream, { lift: 1, blur: 1, bb: bb(110, 330, 380, 340) });
  }
  function kargoGemisi(c) {
    var cont = [C.red, C.teal, C.mustard, C.navy, C.orange, C.green, C.red2, C.teal];
    for (var r = 0; r < 2; r++) for (var i = 0; i < 6; i++) {
      var x = 110 + i * 52, y = 230 - r * 34;
      if (r === 1 && (i === 0 || i === 5)) continue;
      layer(c, rr(x, y, 48, 30, 3), cont[(i * 3 + r * 5) % cont.length], { lift: 2, blur: 2, bb: bb(x, y, x + 48, y + 30) });
    }
    layer(c, rr(430, 150, 64, 110, 5), C.white, { bb: bb(430, 150, 494, 260) });
    layer(c, rr(438, 160, 48, 14, 3), C.glass, { lift: 1, blur: 0, bb: bb(438, 160, 486, 174) });
    layer(c, rr(450, 112, 26, 40, 3), C.red, { lift: 2, bb: bb(450, 112, 476, 152) });
    layer(c, curve(function (c) { c.moveTo(40, 260); c.lineTo(560, 260); c.lineTo(520, 330); c.lineTo(80, 330); }), C.navy, { bb: bb(40, 260, 560, 330) });
    layer(c, rr(76, 306, 452, 12, 4), C.red, { lift: 1, blur: 1, bb: bb(76, 306, 528, 318) });
  }

  /* ---------- yol (alt kenar = yol çizgisi, sağa bakar) ---------- */
  function wheel(c, x, y, r) {
    layer(c, circ(x, y, r), C.ink, { lift: 2, bb: bb(x - r, y - r, x + r, y + r) });
    layer(c, circ(x, y, r * 0.45), C.grey, { lift: 1, blur: 0, bb: bb(x - r, y - r, x + r, y + r) });
  }
  function otobus(c) {
    layer(c, rr(40, 120, 520, 170, 22), C.red, { bb: bb(40, 120, 560, 290) });
    layer(c, rr(40, 238, 520, 30, 6), C.cream, { lift: 2, blur: 2, bb: bb(40, 238, 560, 268) });
    for (var i = 0; i < 7; i++) layer(c, rr(64 + i * 62, 140, 50, 56, 6), C.glass, { lift: 2, blur: 1, bb: bb(64 + i * 62, 140, 114 + i * 62, 196) });
    layer(c, rr(500, 140, 50, 90, 8), C.glass, { lift: 2, blur: 1, bb: bb(500, 140, 550, 230) });
    layer(c, rr(456, 204, 34, 64, 4), shade(C.red, -0.2), { lift: 1, blur: 0, bb: bb(456, 204, 490, 268) });
    wheel(c, 130, 292, 34); wheel(c, 450, 292, 34);
  }
  function tren(c) {
    function car(x, nose) {
      layer(c, nose ? curve(function (c) { c.moveTo(x, 130); c.lineTo(x + 230, 130); c.quadraticCurveTo(x + 300, 140, x + 310, 230); c.lineTo(x + 310, 280); c.lineTo(x, 280); })
        : rr(x, 130, 270, 150, 14), C.white, { bb: bb(x, 130, x + 310, 280) });
      layer(c, rr(x, 236, nose ? 310 : 270, 16, 3), C.teal, { lift: 1, blur: 1, bb: bb(x, 236, x + 310, 252) });
      for (var i = 0; i < 4; i++) layer(c, rr(x + 18 + i * 60, 152, 46, 50, 6), C.navy, { lift: 1, blur: 0, bb: bb(x, 152, x + 270, 202) });
      if (nose) layer(c, curve(function (c) { c.moveTo(x + 258, 150); c.quadraticCurveTo(x + 292, 160, x + 300, 205); c.lineTo(x + 258, 205); }), C.glass, { lift: 1, blur: 0, bb: bb(x + 258, 150, x + 300, 205) });
      wheel(c, x + 50, 290, 20); wheel(c, x + 100, 290, 20); wheel(c, x + (nose ? 220 : 170), 290, 20); wheel(c, x + (nose ? 270 : 220), 290, 20);
    }
    car(20, false); car(300, true);
  }
  function araba(c) {
    layer(c, curve(function (c) { c.moveTo(60, 250); c.lineTo(60, 200); c.quadraticCurveTo(70, 180, 120, 176); c.lineTo(160, 176); c.quadraticCurveTo(190, 120, 250, 116);
      c.lineTo(320, 116); c.quadraticCurveTo(360, 120, 390, 176); c.lineTo(460, 182); c.quadraticCurveTo(500, 190, 500, 230); c.lineTo(500, 250); }), C.teal, { bb: bb(60, 116, 500, 250) });
    layer(c, curve(function (c) { c.moveTo(180, 176); c.quadraticCurveTo(200, 134, 250, 130); c.lineTo(276, 130); c.lineTo(276, 176); }), C.glass, { lift: 1, blur: 0, bb: bb(180, 130, 276, 176) });
    layer(c, curve(function (c) { c.moveTo(290, 176); c.lineTo(290, 130); c.lineTo(318, 130); c.quadraticCurveTo(350, 134, 372, 176); }), C.glass, { lift: 1, blur: 0, bb: bb(290, 130, 372, 176) });
    layer(c, rr(60, 214, 440, 10, 4), C.cream, { lift: 1, blur: 1, bb: bb(60, 214, 500, 224) });
    layer(c, rr(486, 196, 18, 12, 4), C.mustard, { lift: 1, blur: 0, bb: bb(486, 196, 504, 208) });
    wheel(c, 150, 256, 34); wheel(c, 410, 256, 34);
  }

  /* ---------- ön plan parçaları (F1): kenara/köşeye yaslanır ---------- */
  function flama(c) {
    c.strokeStyle = C.wood2; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 30); c.quadraticCurveTo(400, 110, 800, 30); c.stroke();
    var cols = [C.red, C.cream, C.mustard, C.teal, C.cream, C.red, C.mustard, C.teal, C.cream, C.red, C.mustard];
    for (var i = 0; i < 11; i++) {
      var x = 30 + i * 70, t = x / 800, y = 30 + 4 * 80 * t * (1 - t) * 0.5 * 2;
      layer(c, poly([x - 24, y, x + 24, y + 2, x, y + 58]), cols[i], { lift: 3, blur: 5, bb: bb(x - 24, y, x + 24, y + 58) });
    }
  }
  function cimTutam(c) {
    var cols = [C.green2, C.green, shade(C.green, 0.2), C.green2, C.green];
    for (var i = 0; i < 9; i++) {
      var x = 40 + i * 38 + rnd() * 10, h = 120 + rnd() * 110, lean = (rnd() - 0.4) * 80;
      (function (x, h, lean, col) {
        layer(c, curve(function (c) { c.moveTo(x - 14, 300); c.quadraticCurveTo(x + lean * 0.3, 300 - h * 0.6, x + lean, 300 - h); c.quadraticCurveTo(x + lean * 0.2 + 10, 300 - h * 0.5, x + 14, 300); }),
          col, { lift: 3, blur: 6, bb: bb(x - 60, 300 - h, x + 60, 300) });
      })(x, h, lean, cols[i % cols.length]);
    }
  }
  function dalSol(c) {
    c.strokeStyle = C.wood2; c.lineWidth = 12; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 30); c.quadraticCurveTo(200, 50, 380, 150); c.stroke();
    for (var i = 0; i < 12; i++) {
      var t = 0.08 + i / 13, x = 380 * t, y = 30 + (150 - 30) * t * t + 10, a = (i % 2 ? 1 : -1) * 0.6 + 1.2;
      (function (x, y, a, col) {
        layer(c, curve(function (c) { c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * 40 - 18, y + Math.sin(a) * 40, x + Math.cos(a) * 75, y + Math.sin(a) * 75); c.quadraticCurveTo(x + Math.cos(a) * 40 + 18, y + Math.sin(a) * 40, x, y); }),
          col, { lift: 3, blur: 6, bb: bb(x - 80, y - 20, x + 80, y + 90) });
      })(x, y, a, i % 3 ? C.green : C.green2);
    }
  }
  function perde(c) {
    layer(c, curve(function (c) { c.moveTo(0, 0); c.lineTo(160, 0); c.quadraticCurveTo(120, 300, 150, 560); c.quadraticCurveTo(80, 600, 0, 600); }), C.red2, { bb: bb(0, 0, 160, 600) });
    c.strokeStyle = 'rgba(60,10,20,.35)'; c.lineWidth = 6;
    [40, 85, 125].forEach(function (x) { c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x - 20, 300, x * 0.9, 590); c.stroke(); });
    layer(c, rr(0, 0, 175, 40, 6), C.mustard2, { lift: 4, bb: bb(0, 0, 175, 40) });
  }
  function sarmasik(c) {
    c.strokeStyle = C.green2; c.lineWidth = 6; c.beginPath(); c.moveTo(20, 0); c.bezierCurveTo(80, 150, -10, 300, 60, 600); c.stroke();
    for (var i = 0; i < 14; i++) {
      var y = 20 + i * 42, x = 30 + Math.sin(i * 1.3) * 30, s = i % 2 ? 1 : -1;
      (function (x, y, s) {
        layer(c, curve(function (c) { c.moveTo(x, y); c.quadraticCurveTo(x + s * 30, y - 26, x + s * 52, y); c.quadraticCurveTo(x + s * 30, y + 22, x, y); }), i % 3 ? C.green : C.green2, { lift: 2, blur: 4, bb: bb(x - 55, y - 30, x + 55, y + 30) });
      })(x, y, s);
    }
  }
  function kayaKenar(c) {
    layer(c, poly([0, 400, 0, 120, 60, 60, 120, 110, 170, 40, 230, 120, 300, 180, 380, 260, 400, 400]), '#6d5a72', { bb: bb(0, 40, 400, 400) });
    layer(c, poly([150, 260, 175, 150, 200, 260]), '#8fd0dc', { lift: 2, blur: 4, bb: bb(150, 150, 200, 260) });
    layer(c, poly([200, 280, 235, 175, 265, 285]), '#b9a0e0', { lift: 2, blur: 4, bb: bb(200, 175, 265, 285) });
    layer(c, poly([90, 300, 110, 210, 135, 300]), '#9fe0c4', { lift: 2, blur: 4, bb: bb(90, 210, 135, 300) });
  }

  // ad -> [genişlik, yükseklik, çizim]; alt kenara oturanlar (su/yol) kendi tuvallerinde alt boşluk bırakmaz
  var DEF = {
    kirlangic_a: [440, 320, function (c) { kirlangic(c, true); }], kirlangic_b: [440, 320, function (c) { kirlangic(c, false); }],
    yarasa_a: [400, 280, function (c) { yarasa(c, true); }], yarasa_b: [400, 280, function (c) { yarasa(c, false); }],
    kelebek_a: [400, 280, function (c) { kelebek(c, true); }], kelebek_b: [400, 280, function (c) { kelebek(c, false); }],
    balon: [400, 460, balon], kagit_ucak: [420, 220, kagitUcak], bulut_ince: [520, 210, bulutInce], fener: [400, 380, fener], pervaneli: [420, 250, pervaneli],
    yelkenli: [460, 400, yelkenli], kargo_gemisi: [600, 340, kargoGemisi],
    otobus: [600, 334, otobus], tren: [640, 316, tren], araba: [560, 296, araba],
    fg_flama: [800, 160, flama], fg_cim_tutam: [420, 310, cimTutam], fg_dal_sol: [440, 300, dalSol], fg_perde: [200, 620, perde], fg_sarmasik: [140, 620, sarmasik], fg_kaya_kenar: [400, 400, kayaKenar]
  };
  function render(name) {
    var d = DEF[name]; if (!d) return null;
    seed = 9973;
    for (var i = 0; i < name.length; i++) seed = (seed * 31 + name.charCodeAt(i)) % 2147483647;
    var cv = global.document.createElement('canvas'); cv.width = d[0]; cv.height = d[1];
    var c = cv.getContext('2d'); c.lineJoin = 'round';
    d[2](c);
    return cv;
  }
  global.PAPERLIB = { names: Object.keys(DEF), render: render };
})(typeof window !== 'undefined' ? window : globalThis);
