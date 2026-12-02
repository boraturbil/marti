/* PUSULLA görsel katman — menü: pusula gülü, odak açıklaması, günün rotası defteri. */
(function (global) {
  'use strict';
  var ui = global.PUSULLA && global.PUSULLA.ui;
  if (!ui) return;
  var U = ui.util, h = U.h;

  var ROUTE = ['yaygin', 'gundem', 'yeni', 'kesif', 'nadir', 'antika', 'eski', 'klasik']; // saat yönü
  var ARROWS = { yaygin: '↑', gundem: '↗', yeni: '→', kesif: '↘', nadir: '↓', antika: '↙', eski: '←', klasik: '↖' };
  function route() { var r = U.cfg().DAILY_ROUTE; return (r && r.length) ? r : ROUTE; }
  var DESC = {
    yaygin: 'Çoğu insanın aklına ilk gelen cevabı yaz. Tahmini paylarda ne kadar üstteysen o kadar puan.',
    nadir: 'Geçerli ama az kişinin söyleyeceği cevabı bul. Listede hiç olmayan geçerli bir cevap tam puan alır.',
    eski: 'Kümedeki en eski olanı yaz. Hedefe yıl olarak ne kadar yakınsan o kadar puan.',
    yeni: 'Kümedeki en yeni olanı yaz. Veriler belli bir tarihte donar; daha yenisini bildirebilirsin.',
    gundem: 'Hem yeni hem yaygın olanı yaz. Puan iki ölçütün birleşimidir: ikisine de ne kadar yakınsan o kadar yüksek.',
    kesif: 'Hem yeni hem nadir olanı yaz. Puan iki ölçütün birleşimidir: ikisine de ne kadar yakınsan o kadar yüksek.',
    antika: 'Hem eski hem nadir olanı yaz. Puan iki ölçütün birleşimidir: ikisine de ne kadar yakınsan o kadar yüksek.',
    klasik: 'Hem eski hem yaygın olanı yaz. Puan iki ölçütün birleşimidir: ikisine de ne kadar yakınsan o kadar yüksek.',
    rota: 'Herkes için aynı gün: pusulanın 8 yönünden saat yönünde 3’er soru, toplam 24. Çıkarsan kaldığın yerden devam edersin.'
  };
  var DEG = { yaygin: 0, gundem: 45, yeni: 90, kesif: 135, nadir: 180, antika: 225, eski: 270, klasik: 315 };

  var rose = null, els = {}, data = { dailyProgress: {}, daily: null, best: null, streak: 0 };
  var held = {}, lastArrow = null;

  function isMix(id) { return id === 'klasik' || id === 'gundem' || id === 'antika' || id === 'kesif'; }
  function dailyMeta() { return data.daily || { done: 0, total: 24, started: false, completed: false, score: 0, tiers: {} }; }

  function cap(t) { t = String(t || ''); return t.charAt(0).toLocaleUpperCase('tr') + t.slice(1).toLocaleLowerCase('tr'); }

  function todayText() {
    var d = new Date();
    try {
      var wd = d.toLocaleDateString('tr-TR', { weekday: 'long' });
      var dt = d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
      return cap(wd) + ', ' + dt;
    } catch (e) { return ''; }
  }

  function renderInfo(id) {
    var box = U.clear(els.info);
    var dirs = ui.parts.rose.byId;
    var dir = dirs[id];
    var mix = isMix(id);
    var info = U.modeInfo(id === 'rota' ? 'rota' : id);
    var over = id === 'rota' ? 'Merkez · günlük' : (dir ? cap(dir.card) + ' · ' + ('00' + DEG[id]).slice(-3) + '°' + (mix ? ' · çapraz' : '') : '');
    var title = id === 'rota' ? 'Oyna' : (dir ? cap(dir.name) : info.name);
    var color = id === 'rota' ? 'var(--mode-rota)' : 'var(--mode-' + id + ')';
    var prog = data.dailyProgress || {};
    var meta = dailyMeta();

    U.append(box, [
      h('div', { class: 'over', text: over }),
      h('h2', { class: 'mi-title', style: 'color:' + color, text: title }),
      h('div', { class: 'mi-goal', text: info.hint || '' }),
      h('p', { class: 'mi-desc', text: DESC[id] || '' })
    ]);

    var CD = ui.parts.countdown;
    if (id === 'rota' && meta.completed && CD && CD.variant() === 'b') {
      // fikir B: günün oyunu bittiyse bilgi kartı yeni oyuna geri sayar
      U.append(box, h('div', { class: 'mi-cd' }, [
        h('span', { class: 'over', text: 'Yeni oyuna' }),
        CD.tiles({ cls: 'cd-tiles--card' }),
        h('p', { class: 'mi-cd-note' }, ['Bugünün 24 sorusunu bitirdin: ', h('b', { text: String(meta.score || 0) + ' puan' }), '. Yeni sorular gece 00:00’da.'])
      ]));
      U.append(box, h('button', { class: 'btn btn-primary btn-cta', type: 'button', style: '--accent:var(--mode-rota)', onclick: function () { start(id); } }, ['Sonucu gör', U.kbd('↵')]));
      return;
    }
    var f1, f2;
    if (id === 'rota') { f1 = ['Bugün', meta.done, '/ ' + meta.total]; f2 = ['Seri', data.streak || 0, 'gün']; }
    else { f1 = ['Günlük', Math.min(3, +prog[id] || 0), '/ 3']; f2 = ['Oyun', 'Serbest', '']; }
    U.append(box, h('div', { class: 'facts' }, [f1, f2].map(function (f) {
      return h('div', null, [h('span', { class: 'over', text: f[0] }), h('b', null, [String(f[1]), f[2] ? h('small', { text: ' ' + f[2] }) : null])]);
    })));

    var label = id === 'rota' ? (meta.completed ? 'Sonucu gör' : (meta.started ? 'Devam et' : 'Oyna')) : 'Serbest oyna';
    var btn = h('button', { class: 'btn btn-primary btn-cta', type: 'button', style: '--accent:' + color, onclick: function () { start(id); } }, [label, U.kbd('↵')]);
    U.append(box, btn);
  }

  function renderLog() {
    var box = U.clear(els.log);
    var meta = dailyMeta();
    var prog = data.dailyProgress || {};
    U.append(box, h('div', { class: 'over', text: 'Bugünün oyunu' }));
    var list = h('div', { class: 'legs' });
    route().forEach(function (id) {
      var n = Math.max(0, Math.min(3, +prog[id] || 0));
      var tiers = (meta.tiers && meta.tiers[id]) || [];
      var sq = h('span', { class: 'sq', 'aria-hidden': 'true' });
      for (var i = 0; i < 3; i++) sq.appendChild(h('i', tiers[i] ? { class: 'on', style: 'background:var(--tier-' + tiers[i] + ')' } : null));
      list.appendChild(h('button', {
        class: 'leg', type: 'button', 'aria-label': U.modeInfo(id).name + ' ' + n + ' / 3',
        onclick: function () { setFocus(id, true); }, onmouseenter: function () { setFocus(id, true); }
      }, [
        h('span', { class: 'ar', style: 'color:var(--mode-' + id + ')', text: ARROWS[id] || '' }),
        h('span', { class: 'nm', text: U.modeInfo(id).name }),
        sq,
        h('span', { class: 'pt' + (n ? '' : ' none'), text: n + '/3' })
      ]));
    });
    box.appendChild(list);
    U.append(box, h('div', { class: 'total' }, [h('span', { class: 'over', text: 'Toplam' }), h('b', null, [String(meta.done), h('small', { text: ' / ' + meta.total })])]));
    var sub = [];
    sub.push('Seri ' + (data.streak || 0) + ' gün');
    if (data.best !== null && data.best !== undefined) sub.push('En iyi ' + data.best);
    U.append(box, h('div', { class: 'sub', text: sub.join(' · ') }));
    if (rose) rose.setProgress(prog, meta);
    els.streak.textContent = 'Seri ' + (data.streak || 0) + ' gün';
    syncCountdown(meta);
  }

  /* Yeni oyuna geri sayım (yalnız günün oyunu bittiyse). Fikirler ?sayac=a|b|c:
   * A pusulanın ortası (TAMAM + sayaç), B bilgi kartı (renderInfo), C üst şerit (seri etiketinin yanında). */
  var cdOn = { a: false, c: false }, cdBound = false;
  function syncCountdown(meta) {
    var CD = ui.parts.countdown; if (!CD) return;
    var v = CD.variant(), done = !!(meta && meta.completed);
    cdOn.a = done && v === 'a' && !!rose;
    cdOn.c = done && v === 'c';
    if (els.cdTag) els.cdTag.hidden = !cdOn.c;
    var hub = rose && rose.el && rose.el.querySelector('.pc-hub');
    if (hub) {
      hub.classList.toggle('is-cd', cdOn.a);
      var top = hub.querySelector('.pc-rota');
      if (top) top.textContent = cdOn.a ? 'TAMAM' : 'OYNA';
    }
    if (cdBound) return;
    cdBound = true;
    CD.watch(function (ms) {
      if (cdOn.a && hub) { var t = hub.querySelector('.pc-total'); if (t) t.textContent = CD.fmt(ms); }
      if (cdOn.c && els.cdTime) els.cdTime.textContent = CD.fmt(ms);
    });
  }

  function setFocus(id, emit) {
    if (!id || !rose || rose.current() === id) return;
    rose.setFocus(id);
    renderInfo(id);
    if (emit) U.act('focusMode', id); // yalnız değişince: iğne tıkı bir kez
  }

  function start(id) {
    id = id || (rose && rose.current()) || 'rota';
    var go = function () {
      if (id === 'rota') U.act('startDaily');
      else U.act('selectMode', id);
    };
    // OYNA ortası: çark bir tur döner (spin.js); ikinci basış yutulur
    if (id === 'rota' && ui.parts.spin && ui.parts.spin.oyna && ui.parts.spin.oyna(go)) return;
    go();
  }

  function keyTarget(e) {
    var km = ui.keymap || {};
    var code = e.code;
    if (km.arrows && km.arrows[code]) {
      var now = Date.now(), other = null;
      for (var k in held) if (held[k] && k !== code && km.arrows[k]) other = k;
      if (!other && lastArrow && lastArrow.code !== code && now - lastArrow.t <= (km.COMBO_MS || 250)) other = lastArrow.code;
      lastArrow = { code: code, t: now };
      if (other && km.arrowCombos && km.arrowCombos[other + '+' + code]) return km.arrowCombos[other + '+' + code];
      return km.arrows[code];
    }
    if (km.numpad && km.numpad[code]) return km.numpad[code];
    if (km.wasd && km.wasd[code]) return km.wasd[code];
    return null;
  }

  function isConfirm(e) {
    var km = (ui.keymap && ui.keymap.actions && ui.keymap.actions.confirm) || ['Enter', 'Space'];
    return km.indexOf(e.code) >= 0 || e.key === 'Enter' || e.code === 'NumpadEnter';
  }

  ui.parts.menu = {
    init: function (sec) {
      var snd = window.PUSULLA && window.PUSULLA.sound;
      els.streak = h('span', { class: 'streak', text: 'Seri 0 gün' });
      var top = h('header', { class: 'top' }, [
        h('div', { class: 'top-l' }, [h('div', { class: 'date', text: todayText() }), els.streak,
          els.cdTag = h('span', { class: 'cd-tag', hidden: true, title: 'Sorular her gece 00:00’da yenilenir' }, [h('span', { text: 'Yeni oyun' }), els.cdTime = h('b', { text: '--:--:--' })])]),
        h('div', { class: 'brand' }, [brandGlyph(), h('span', { text: 'Pusulla' })]),
        h('nav', { class: 'nav' }, [
          h('button', { class: 'lnk', type: 'button', text: 'Nasıl oynanır', onclick: function () { if (ui.parts.overlay) ui.parts.overlay.open('help'); } }),
          h('button', { class: 'lnk', type: 'button', text: 'İstatistik', onclick: function () { U.act('showStats'); } }),
          h('button', { class: 'lnk', type: 'button', text: 'Hakkında', onclick: function () { if (ui.parts.overlay) ui.parts.overlay.open('about'); } }),
          els.snd = h('button', { class: 'lnk lnk-snd', type: 'button', 'data-snd': '1', text: 'Ses', title: 'Sesi aç/kapat (M)', onclick: function () {
            var s = window.PUSULLA && window.PUSULLA.sound; if (s) s.setEnabled(!s.isEnabled());
          } })
        ])
      ]);
      // sound.js yazıyı "Ses: açık/kapalı" yapar; durumu aria-pressed'e çevir, yazıyı "Ses"e döndür
      function syncSnd() {
        var t = els.snd.textContent; if (t === 'Ses') return;
        var on = !/kapal/i.test(t);
        els.snd.setAttribute('aria-pressed', on ? 'true' : 'false');
        els.snd.textContent = 'Ses';
      }
      if (global.MutationObserver) new global.MutationObserver(syncSnd).observe(els.snd, { childList: true, characterData: true, subtree: true });
      els.snd.setAttribute('aria-pressed', snd && snd.isEnabled && !snd.isEnabled() ? 'false' : 'true');
      els.info = h('section', { class: 'mi panel', 'aria-live': 'polite' });
      els.roseWrap = h('div', { class: 'rose-wrap' });
      els.logoWrap = h('h1', { class: 'logo-wrap' });
      els.log = h('aside', { class: 'log panel' });
      var main = h('main', { class: 'menu' }, [els.info, h('div', { class: 'center-col' }, [els.logoWrap, els.roseWrap]), els.log]);
      var foot = h('footer', { class: 'keys' }, [
        h('span', null, [U.kbd('↑'), U.kbd('↓'), U.kbd('←'), U.kbd('→'), 'Yön seç']),
        h('span', null, [U.kbd('S'), 'Oyna']),
        h('span', null, [U.kbd('↵'), 'Başla'])
      ]);
      U.append(sec, [top, main, foot]);

      if (ui.parts.logo) ui.parts.logo.create(els.logoWrap);
      rose = ui.parts.rose.create(els.roseWrap);
      if (ui.parts.spin) ui.parts.spin.attach(rose, sec, { // pusula dönüşü (yalnız kağıt pusula)
        active: function () { return ui.screen === 'menu'; },
        launch: function (id) { setFocus(id, false); start(id); }
      });
      var hits = rose.el.querySelectorAll('.hit');
      for (var i = 0; i < hits.length; i++) {
        (function (el) {
          var id = el.getAttribute('data-id');
          el.addEventListener('mouseenter', function () { if (rose.isSpinning && rose.isSpinning()) return; setFocus(id, true); });
          el.addEventListener('focus', function () { if (rose.isSpinning && rose.isSpinning()) return; setFocus(id, true); });
          el.addEventListener('click', function () { setFocus(id, false); start(id); });
        })(hits[i]);
      }
      global.document.addEventListener('keyup', function (e) { held[e.code] = false; });
      global.addEventListener('blur', function () { held = {}; });
      setFocus('rota', false);
      renderLog();
    },
    onShow: function () {
      if (!rose) return;
      if (rose.fit) rose.fit();
      if (rose.resume) rose.resume();
      rose.focusEl(rose.current() || 'rota');
    },
    onKey: function (e) {
      if (e.repeat && !(ui.keymap && ui.keymap.arrows && ui.keymap.arrows[e.code])) return;
      var tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      var id = keyTarget(e);
      if (id) {
        held[e.code] = true;
        e.preventDefault();
        setFocus(id, true);
        rose.focusEl(id);
        return;
      }
      if (isConfirm(e)) {
        // odak bir düğmedeyse (ör. İstatistik) tarayıcı varsayılanı çalışsın
        if (tag === 'BUTTON') return;
        e.preventDefault();
        start(rose.current());
      }
    },
    roseEl: function () { return rose && (rose.canvas || rose.el); },
    events: {
      'menu:show': function (d) {
        d = d || {};
        data = { dailyProgress: d.dailyProgress || {}, daily: d.daily || null, best: d.best, streak: d.streak || 0 };
        renderLog();
        if (rose) renderInfo(rose.current() || 'rota');
        ui.show('menu');
      },
      'menu:focus': function (d) {
        var id = d && d.modeId;
        if (!id || !rose) return;
        if (id !== rose.current()) setFocus(id, false);
      }
    }
  };

  function brandGlyph() {
    var wrap = h('span', { class: 'glyph', 'aria-hidden': 'true' });
    wrap.innerHTML = '<svg viewBox="-12 -12 24 24"><path d="M0,-11 L2.4,-2.4 L11,0 L2.4,2.4 L0,11 L-2.4,2.4 L-11,0 L-2.4,-2.4Z" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M0,-11 L2.4,-2.4 L0,0Z M11,0 L2.4,2.4 L0,0Z M0,11 L-2.4,2.4 L0,0Z M-11,0 L-2.4,-2.4 L0,0Z" fill="currentColor"/></svg>';
    return wrap;
  }
  ui.util.brandGlyph = brandGlyph;
})(typeof window !== 'undefined' ? window : globalThis);
