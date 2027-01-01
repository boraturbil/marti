/* PUSULLA görsel katman — çekirdek: kayıt, yardımcılar, ekran yönetimi, klavye yönlendirme.
 * Yalnız PUSULLA.ui ekler (alt parçalar PUSULLA.ui.parts altında). Motor dosyalarına dokunmaz. */
(function (global) {
  'use strict';

  var P = (global.PUSULLA = global.PUSULLA || {});
  var doc = global.document;

  /* ---------- yardımcılar ---------- */
  function h(tag, attrs, kids) {
    var el = doc.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k)) continue;
        var v = attrs[k];
        if (v === null || v === undefined || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k === 'style') el.setAttribute('style', v);
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    if (kids) append(el, kids);
    return el;
  }
  function append(el, kids) {
    if (!Array.isArray(kids)) kids = [kids];
    for (var i = 0; i < kids.length; i++) {
      var c = kids[i];
      if (c === null || c === undefined || c === false) continue;
      el.appendChild(typeof c === 'string' || typeof c === 'number' ? doc.createTextNode(String(c)) : c);
    }
    return el;
  }
  function clear(el) { while (el && el.firstChild) el.removeChild(el.firstChild); return el; }
  function upper(s) { return P.upper(s); }
  // baş harfi büyük, gerisi küçük: KEŞİF -> Keşif, DISCOVERY -> Discovery
  function cap(s) { s = String(s || ''); return P.upper(s.charAt(0)) + P.lower(s.slice(1)); }
  function kbd(label) { return h('kbd', { text: label }); }
  function cfg() { return P.config || {}; }
  function modeInfo(id) {
    var c = cfg();
    return (c.MODES && c.MODES[id]) || { id: id, name: upper(id || ''), hint: '' };
  }
  function act(name) {
    var a = P.actions || {};
    if (typeof a[name] !== 'function') return;
    var args = Array.prototype.slice.call(arguments, 1);
    a[name].apply(a, args);
  }
  function reducedMotion() {
    try { return global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function tierLabel(id) {
    var m = cfg().TIER_MAP;
    if (m && m[id] && m[id].label) return m[id].label;
    return P.strings[P.lang]['tier.' + id] || upper(id || '');
  }

  /* ---------- ekran yönetimi ---------- */
  var ui = {
    name: 'gorsel',
    parts: {},
    util: {
      h: h, append: append, clear: clear, upper: upper, cap: cap, kbd: kbd, cfg: cfg,
      modeInfo: modeInfo, act: act, reducedMotion: reducedMotion, tierLabel: tierLabel
    },
    root: null,
    screen: null,
    screens: {},
    keymap: null,
    show: show,
    mount: mount
  };

  function show(name) {
    if (!ui.root) return;
    var prev = ui.screen;
    if (prev && prev !== name && ui.parts[prev] && typeof ui.parts[prev].onHide === 'function') ui.parts[prev].onHide();
    ui.screen = name;
    ui.root.setAttribute('data-screen', name);
    for (var k in ui.screens) {
      if (!Object.prototype.hasOwnProperty.call(ui.screens, k)) continue;
      ui.screens[k].hidden = (k !== name);
    }
    var part = ui.parts[name];
    if (part && typeof part.onShow === 'function') part.onShow(prev);
  }

  function onKey(e) {
    if (e.defaultPrevented) return;
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code === 'KeyM') return; // M tuşu sesin
    var ov = ui.parts.overlay;
    if (ov && ov.isOpen && ov.isOpen()) { ov.onKey(e); return; }
    var part = ui.parts[ui.screen];
    if (part && typeof part.onKey === 'function') part.onKey(e);
  }

  function mount(rootEl) {
    if (ui.root) return;
    ui.root = rootEl;
    rootEl.classList.add('pu');
    ui.keymap = (cfg().KEYMAP) || null;

    if (P.scene && typeof P.scene.mount === 'function') P.scene.mount(rootEl);

    ['menu', 'question', 'summary', 'stats'].forEach(function (name) {
      var part = ui.parts[name];
      if (!part) return;
      var sec = h('section', { class: 'scr scr--' + name, hidden: true });
      ui.screens[name] = sec;
      rootEl.appendChild(sec);
      part.init(sec);
    });

    if (ui.parts.overlay) ui.parts.overlay.init(rootEl);

    var ev = P.events || P.bus;
    if (ev && typeof ev.on === 'function') {
      ev.on('app:ready', function (d) {
        if (d && d.keymap && d.keymap.arrows) ui.keymap = d.keymap;
      });
      for (var name in ui.parts) {
        if (!Object.prototype.hasOwnProperty.call(ui.parts, name)) continue;
        var p = ui.parts[name];
        if (p.events) {
          for (var evName in p.events) {
            if (Object.prototype.hasOwnProperty.call(p.events, evName)) ev.on(evName, p.events[evName]);
          }
        }
      }
    }
    doc.addEventListener('keydown', onKey);
    show('menu');
  }

  /* Pay biçimi (kullanıcı kuralı 2026-11-29, tüm oyun): yanındaki değerle aynı görünecekse
     ekstra basamak eklenir (en çok 3); sıfır olmayan değer asla "%0" görünmez. */
  function shareStr(n, d) { var s = d > 0 ? n.toFixed(d).replace(/.?0+$/, '') : String(Math.round(n)); return P.lang === 'en' ? s + '%' : '%' + s.replace('.', ','); }
  function shareDigits(n) {
    if (!(n > 0)) return 0;
    var d = n >= 10 ? 0 : 1;
    while (d < 3 && +n.toFixed(d) === 0) d++;
    return d;
  }
  ui.fmtShares = function (vals) {
    var nums = vals.map(function (v) { return (v === null || v === undefined || v === '' || isNaN(+v)) ? null : +v; });
    var dig = nums.map(function (n) { return n === null ? 0 : shareDigits(n); });
    var changed = true, guard = 0;
    while (changed && guard++ < 10) {
      changed = false;
      for (var i = 0; i < nums.length; i++) {
        if (nums[i] === null) continue;
        for (var j = 0; j < nums.length; j++) {
          if (j === i || nums[j] === null || nums[i] === nums[j]) continue;
          if (Math.abs(i - j) > 1 && nums.length > 2) {
            // yalnız sıralamada komşu değerler karşılaştırılır
            var lo = Math.min(nums[i], nums[j]), hi = Math.max(nums[i], nums[j]), between = false;
            for (var k = 0; k < nums.length; k++) if (k !== i && k !== j && nums[k] !== null && nums[k] > lo && nums[k] < hi) between = true;
            if (between) continue;
          }
          while (shareStr(nums[i], dig[i]) === shareStr(nums[j], dig[j]) && (dig[i] < 3 || dig[j] < 3)) {
            var nd = Math.min(3, Math.max(dig[i], dig[j]) + 1); dig[i] = nd; dig[j] = nd;
            changed = true;
          }
        }
      }
    }
    return nums.map(function (n, i) {
      if (n === null) return '';
      if (n > 0 && n < 0.001) return P.lang === 'en' ? '<0.001%' : '<%0,001';
      return shareStr(n, dig[i]);
    });
  };
  ui.fmtShare = function (v) { return ui.fmtShares([v])[0]; };
  if (ui.util) { ui.util.fmtShares = ui.fmtShares; ui.util.fmtShare = ui.fmtShare; }

  P.ui = ui;
})(typeof window !== 'undefined' ? window : globalThis);
