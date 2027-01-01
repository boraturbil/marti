/* PUSULLA görsel katman — günün sonucu paylaşım görseli (Instagram hikâyesi, 1080x1920).
   Boğaz levhası arka planda, ortada sevinen kedi (cat_happy 3. kare), üstte pusula + kağıt harfli
   logo, altta puan kartı ve 8 mod x 3 soru katman kareleri (cevaplar gizli). */
(function (global) {
  'use strict';
  var P = global.PUSULLA;
  var ui = P && P.ui;
  if (!ui) return;
  var U = ui.util, h = U.h, doc = global.document;

  var W = 1080, H = 1920; // Instagram üst/alt ~250 px arayüz altında kalır: içerik 236..1660 arasında
  var SRC = { bg: 'assets/paper/bg_bogaz.webp', cat: 'assets/paper/cat_happy.webp', rose: 'assets/paper/pusula.webp' };
  var CAT_FRAMES = 4, CAT_FRAME = 2; // zıplayıp yumruk kaldıran kare
  var TIER = { tam: '#dca62b', cokyakin: '#8a5cb8', yakin: '#6f9a3c', uzak: '#3f7f96', zayif: '#b54848', pas: '#b3a593', sure: '#b3a593' };
  var INK = '#2c1d38', COBALT = '#2448a0', RED = '#c8363c', GOLD = '#e8a526', SHEET = '#f6ead2', EDGE = '#bfa274';
  var FONT = '"Baloo 2", "Segoe UI", system-ui, sans-serif';
  var imgs = null;

  function load(src) {
    return new Promise(function (res) {
      var im = new global.Image();
      im.onload = function () { res(im); };
      im.onerror = function () { res(null); };
      im.src = src;
    });
  }
  function loadAll() {
    if (imgs) return imgs;
    imgs = Promise.all([load(SRC.bg), load(SRC.cat), load(SRC.rose)]).then(function (a) { return { bg: a[0], cat: a[1], rose: a[2] }; });
    return imgs;
  }
  function fontsReady() {
    try {
      if (doc.fonts && doc.fonts.load) return Promise.all([doc.fonts.load('800 100px "Baloo 2"'), doc.fonts.load('700 40px "Baloo 2"')]).catch(function () {});
    } catch (e) { /* yok */ }
    return Promise.resolve();
  }

  // deterministik küçük rastgele (aynı gün aynı görsel)
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function roundRect(c, x, y, w, hh, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + hh - r); c.quadraticCurveTo(x + w, y + hh, x + w - r, y + hh);
    c.lineTo(x + r, y + hh); c.quadraticCurveTo(x, y + hh, x, y + hh - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }
  // kesme kağıt parça: alt kenar gölgesi + yumuşak düşen gölge
  function paper(c, x, y, w, hh, r, fill, rot) {
    c.save();
    c.translate(x + w / 2, y + hh / 2); c.rotate(rot || 0); c.translate(-w / 2, -hh / 2);
    c.shadowColor = 'rgba(35, 12, 50, .45)'; c.shadowBlur = 26; c.shadowOffsetY = 12;
    roundRect(c, 0, 6, w, hh, r); c.fillStyle = EDGE; c.fill();
    c.shadowColor = 'transparent';
    roundRect(c, 0, 0, w, hh, r); c.fillStyle = fill; c.fill();
    c.restore();
  }
  function grain(c, x, y, w, hh, rand, alpha) {
    c.save();
    c.globalAlpha = alpha;
    for (var i = 0; i < w * hh / 900; i++) {
      c.fillStyle = rand() < 0.5 ? '#7a5a3a' : '#ffffff';
      c.fillRect(x + rand() * w, y + rand() * hh, 2, 2);
    }
    c.restore();
  }

  function drawBg(c, im) {
    if (im) {
      var s = H / im.height, w = im.width * s;
      c.drawImage(im, (W - w) * 0.42, 0, w, H);
    } else {
      var g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#f2b36b'); g.addColorStop(0.6, '#c96a5a'); g.addColorStop(1, '#3d2b4a');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
    // logo ve puan kartı okunur kalsın: üst ve alt kenarı hafif koyulaştır
    var t = c.createLinearGradient(0, 0, 0, 620);
    t.addColorStop(0, 'rgba(44, 20, 60, .55)'); t.addColorStop(1, 'rgba(44, 20, 60, 0)');
    c.fillStyle = t; c.fillRect(0, 0, W, 620);
    var b = c.createLinearGradient(0, H - 760, 0, H);
    b.addColorStop(0, 'rgba(44, 20, 60, 0)'); b.addColorStop(1, 'rgba(44, 20, 60, .7)');
    c.fillStyle = b; c.fillRect(0, H - 760, W, 760);
  }

  function drawLogo(c, rose, rand) {
    var cx = W / 2;
    if (rose) {
      c.save();
      c.shadowColor = 'rgba(20, 6, 30, .5)'; c.shadowBlur = 30; c.shadowOffsetY = 12;
      c.drawImage(rose, cx - 80, 236, 160, 160);
      c.restore();
    }
    var word = 'Pusulla', tw = 108, th = 140, gap = 12;
    var x0 = cx - (word.length * tw + (word.length - 1) * gap) / 2, y0 = 414;
    for (var i = 0; i < word.length; i++) {
      var fill = i === 0 ? RED : (i === 4 ? GOLD : SHEET);
      var col = i === 0 ? '#fff3dc' : (i === 4 ? INK : COBALT);
      var rot = (i % 2 ? 3 : -4) * Math.PI / 180, dy = i % 2 ? 4 : -4;
      paper(c, x0 + i * (tw + gap), y0 + dy, tw, th, 16, fill, rot);
      c.save();
      c.translate(x0 + i * (tw + gap) + tw / 2, y0 + dy + th / 2); c.rotate(rot);
      c.fillStyle = col; c.font = '800 116px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(word.charAt(i), 0, 11);
      c.restore();
    }
    grain(c, x0, y0 - 10, word.length * (tw + gap), th + 20, rand, 0.05);
  }

  function drawRibbon(c, text) {
    c.save();
    c.font = '700 46px ' + FONT;
    var w = c.measureText(text).width + 90, x = (W - w) / 2, y = 588;
    c.translate(W / 2, y + 32); c.rotate(-1.2 * Math.PI / 180); c.translate(-W / 2, -(y + 32));
    c.shadowColor = 'rgba(20, 6, 30, .4)'; c.shadowBlur = 16; c.shadowOffsetY = 8;
    c.fillStyle = COBALT;
    c.beginPath(); c.moveTo(x - 26, y); c.lineTo(x + w + 26, y); c.lineTo(x + w + 4, y + 32); c.lineTo(x + w + 26, y + 64); c.lineTo(x - 26, y + 64); c.lineTo(x - 4, y + 32); c.closePath(); c.fill();
    c.shadowColor = 'transparent';
    c.fillStyle = '#fff8e8'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(text, W / 2, y + 35);
    c.restore();
  }

  function drawConfetti(c, rand) {
    var cols = [RED, GOLD, COBALT, '#6f9a3c', '#f6ead2', '#d2793f'];
    for (var i = 0; i < 46; i++) {
      var x = rand() * W, y = 680 + rand() * 600;
      if (x > 280 && x < 800 && y > 700) continue; // kedinin üstüne düşmesin
      c.save();
      c.translate(x, y); c.rotate(rand() * Math.PI);
      c.fillStyle = cols[i % cols.length];
      c.shadowColor = 'rgba(20, 6, 30, .3)'; c.shadowBlur = 4; c.shadowOffsetY = 3;
      c.fillRect(-11, -6, 22 + rand() * 10, 12);
      c.restore();
    }
  }

  function drawCat(c, im) {
    if (!im) return;
    var fw = im.width / CAT_FRAMES, sx = fw * CAT_FRAME, s = 1.02;
    var w = fw * s, hh = im.height * s;
    c.save();
    c.shadowColor = 'rgba(20, 6, 30, .45)'; c.shadowBlur = 36; c.shadowOffsetY = 22;
    c.drawImage(im, sx, 0, fw, im.height, (W - w) / 2, 1334 - hh, w, hh);
    c.restore();
  }

  function drawCard(c, d, rand) {
    var x = 110, y = 1300, w = W - 220, hh = 360;
    paper(c, x, y, w, hh, 26, SHEET, -0.8 * Math.PI / 180);
    grain(c, x + 10, y + 10, w - 20, hh - 20, rand, 0.06);
    c.save();
    c.translate(W / 2, y + hh / 2); c.rotate(-0.8 * Math.PI / 180); c.translate(-W / 2, -(y + hh / 2));
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    // puan: büyük rakam + küçük "/ 2400 puan"
    var sc = String(d.score || 0), mx = ' / ' + (d.max || 2400);
    c.font = '800 190px ' + FONT; var sw = c.measureText(sc).width;
    c.font = '700 54px ' + FONT; var mw = c.measureText(mx).width;
    var sx = W / 2 - (sw + mw) / 2;
    c.textAlign = 'left';
    c.fillStyle = COBALT; c.font = '800 190px ' + FONT; c.fillText(sc, sx, y + 178);
    c.fillStyle = '#6f5d70'; c.font = '700 54px ' + FONT; c.fillText(mx, sx + sw + 6, y + 178);
    c.textAlign = 'center';
    c.fillStyle = INK; c.font = '700 40px ' + FONT;
    c.fillText('puan' + (d.streak ? '  ·  seri ' + d.streak + ' gün' : ''), W / 2, y + 228);
    // 8 mod x 3 soru kareleri (cevaplar gizli)
    var legs = d.legs || [], n = legs.length || 8, cell = 26, cg = 5, colW = 3 * cell + 2 * cg, gapX = 16;
    var gx = W / 2 - (n * colW + (n - 1) * gapX) / 2, gy = y + 256;
    for (var i = 0; i < n; i++) {
      var L = legs[i] || {}, tiers = L.tiers || [];
      for (var k = 0; k < 3; k++) {
        var t = tiers[k];
        roundRect(c, gx + i * (colW + gapX) + k * (cell + cg), gy, cell, cell, 5);
        c.fillStyle = t ? (TIER[t] || TIER.pas) : 'rgba(44, 29, 56, .12)';
        c.fill();
      }
    }
    c.fillStyle = '#6f5d70'; c.font = '700 34px ' + FONT;
    var site = (P.config && P.config.SITE) || '';
    c.fillText(site ? 'Sen de oyna: ' + site : 'Sen de oyna: Pusulla', W / 2, y + 330);
    c.restore();
  }

  function make(d) {
    return Promise.all([loadAll(), fontsReady()]).then(function (a) {
      var im = a[0];
      var cv = doc.createElement('canvas');
      cv.width = W; cv.height = H;
      var c = cv.getContext('2d');
      var rand = rng((d.dayNumber || 1) * 7919 + (d.score || 0));
      drawBg(c, im.bg);
      drawLogo(c, im.rose, rand);
      drawRibbon(c, 'Günün oyunu' + (d.dayNumber ? ' #' + d.dayNumber : ''));
      drawConfetti(c, rand);
      drawCat(c, im.cat);
      drawCard(c, d, rand);
      return cv;
    });
  }

  function toBlob(cv) {
    return new Promise(function (res) {
      try { cv.toBlob(function (b) { res(b); }, 'image/png'); } catch (e) { res(null); } // file:// altında tuval kilitli olabilir
    });
  }

  /* ---------- önizleme penceresi: görsel + PAYLAŞ / İNDİR / KAPAT ---------- */
  var ov = null, onKey = null;
  function close() {
    if (!ov) return;
    if (ov.parentNode) ov.parentNode.removeChild(ov);
    ov = null;
    if (onKey) global.removeEventListener('keydown', onKey, true);
    onKey = null;
    var b = doc.querySelector('.scr:not([hidden]) .acts .btn');
    if (b) { try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
  }
  function open(d, status) {
    close();
    var note = h('p', { class: 'story-note', role: 'status', 'aria-live': 'polite', text: 'Görsel hazırlanıyor…' });
    var frame = h('div', { class: 'story-frame' });
    var acts = h('div', { class: 'story-acts' });
    var win = h('div', { class: 'story-win', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Paylaşım görseli' }, [frame, h('div', { class: 'story-side' }, [
      h('div', { class: 'story-title', text: 'Hikâyende paylaş' }),
      h('p', { class: 'story-sub', text: 'Puanın ve 24 karen; cevaplar görünmez.' }),
      acts, note
    ])]);
    ov = h('div', { class: 'story-ov', onclick: function (e) { if (e.target === ov) close(); } }, [win]);
    ui.root.appendChild(ov);
    onKey = function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); }
      else if (e.key === 'Enter' && (!e.target || e.target.tagName !== 'BUTTON')) { e.preventDefault(); e.stopImmediatePropagation(); var b = acts.querySelector('.btn'); if (b) b.click(); }
    };
    global.addEventListener('keydown', onKey, true);
    var name = 'pusulla-' + (d.dayNumber || 'gun') + '.png';
    make(d).then(function (cv) {
      if (!ov) return;
      cv.className = 'story-img';
      cv.setAttribute('role', 'img');
      cv.setAttribute('aria-label', 'Pusulla günün sonucu: ' + (d.score || 0) + ' / ' + (d.max || 2400) + ' puan');
      frame.appendChild(cv);
      return toBlob(cv).then(function (blob) {
        if (!ov) return;
        if (!blob) { note.textContent = 'Görseli kaydetmek için oyunu bir web adresinden aç (dosyadan açınca tarayıcı izin vermiyor).'; acts.appendChild(h('button', { class: 'btn btn-ghost', type: 'button', onclick: close }, ['KAPAT', U.kbd('Esc')])); return; }
        var file = null;
        try { file = new global.File([blob], name, { type: 'image/png' }); } catch (e) { file = null; }
        var nav = global.navigator;
        var native = global.PUSULLA_NATIVE; // telefon uygulaması: sistem paylaşım penceresi (yayin/kopru.js)
        if (native && native.shareImage) {
          acts.appendChild(h('button', { class: 'btn btn-primary', type: 'button', onclick: function () {
            native.shareImage(blob, name, d.shareText ? String(d.shareText) : 'Pusulla').then(function () { note.textContent = ''; }, function () { note.textContent = 'Paylaşım açılamadı.'; });
          } }, ['PAYLAŞ']));
          acts.appendChild(h('button', { class: 'btn btn-ghost', type: 'button', onclick: close }, ['KAPAT']));
          note.textContent = '';
          return;
        }
        var canShare = !!(file && nav && nav.share && nav.canShare && nav.canShare({ files: [file] }));
        function download() {
          var url = global.URL.createObjectURL(blob);
          var a = h('a', { href: url, download: name });
          doc.body.appendChild(a); a.click(); doc.body.removeChild(a);
          global.setTimeout(function () { global.URL.revokeObjectURL(url); }, 4000);
          note.textContent = 'İndirildi: ' + name;
          if (status) status.textContent = '';
        }
        if (canShare) {
          acts.appendChild(h('button', { class: 'btn btn-primary', type: 'button', onclick: function () {
            nav.share({ files: [file], text: d.shareText ? String(d.shareText) : 'Pusulla' }).then(function () { note.textContent = 'Paylaşıldı.'; }, function (e) { if (!e || e.name !== 'AbortError') download(); });
          } }, ['PAYLAŞ', U.kbd('↵')]));
          acts.appendChild(h('button', { class: 'btn btn-ghost', type: 'button', onclick: download }, ['İNDİR']));
        } else {
          acts.appendChild(h('button', { class: 'btn btn-primary', type: 'button', onclick: download }, ['İNDİR', U.kbd('↵')]));
        }
        acts.appendChild(h('button', { class: 'btn btn-ghost', type: 'button', onclick: close }, ['KAPAT', U.kbd('Esc')]));
        note.textContent = canShare ? '' : 'Görseli indirip Instagram hikâyene ekleyebilirsin.';
        var first = acts.querySelector('.btn');
        if (first) { try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); } }
      });
    });
  }

  ui.parts.story = { make: make, open: open, close: close, SIZE: [W, H] };
})(typeof window !== 'undefined' ? window : globalThis);
