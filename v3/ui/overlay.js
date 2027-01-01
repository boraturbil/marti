/* PUSULLA görsel katman — üst pencereler: Nasıl oynanır, Hakkında, Bildirimlerim.
 * Odak pencere içinde tutulur; Esc kapatır ve odağı açan öğeye geri verir. */
(function (global) {
  'use strict';
  var P = global.PUSULLA;
  var ui = P && P.ui;
  if (!ui) return;
  var U = ui.util, tx = P.t, h = U.h, doc = global.document;

  var back = null, win = null, openName = null, returnTo = null, asOf = null, sessionReports = 0;
  var KIND = { none: tx('rep.k.none'), fuzzy: tx('rep.k.fuzzy'), wrong: tx('rep.k.wrong') };

  function metaAttribution() {
    if (P.lang !== 'tr') return { text: tx('o.attr'), fromMeta: false }; // data/_meta.js metni Türkçe
    var cands = [P.meta, P.data && P.data.meta, global.PUSULLA_META];
    for (var i = 0; i < cands.length; i++) {
      var m = cands[i];
      if (m && typeof m === 'object') {
        var t = m.attribution || m.ATTRIBUTION || m.atif || m.ATIF;
        if (typeof t === 'string' && t.trim()) return { text: t, fromMeta: true };
      }
    }
    return { text: tx('o.attr'), fromMeta: false };
  }
  function readReports() {
    try { if (P.store && typeof P.store.readReports === 'function') return P.store.readReports() || []; } catch (e) { /* yok say */ }
    return [];
  }

  function close() {
    if (!back) return;
    back.hidden = true;
    openName = null;
    if (returnTo && typeof returnTo.focus === 'function' && returnTo.isConnected) { try { returnTo.focus({ preventScroll: true }); } catch (e) { returnTo.focus(); } }
    returnTo = null;
  }
  function frame(title, body, acts) {
    U.clear(win);
    var tid = 'ov-title';
    win.setAttribute('aria-labelledby', tid);
    U.append(win, [
      h('div', { class: 'ov-head' }, [
        h('h2', { id: tid, class: 'ov-title', text: title }),
        h('button', { class: 'btn btn-no ov-x', type: 'button', 'aria-label': tx('o.close'), onclick: close }, [tx('o.close'), U.kbd('Esc')])
      ]),
      h('div', { class: 'ov-body' }, body),
      acts && acts.length ? h('div', { class: 'ov-acts' }, acts) : null
    ]);
  }

  /* ---------- Nasıl oynanır ---------- */
  function help() {
    var tiers = U.cfg().TIERS || [];
    var cm = U.cfg().MODES || {};
    var dirs = ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'].map(function (id) {
      return [cm[id].arrow, id, U.cap(cm[id].name), cm[id].hint];
    });
    frame(tx('o.help'), [
      h('p', { class: 'ov-lead' }, [tx('o.lead1'), h('b', { text: tx('o.lead2') }), tx('o.lead3')]),
      h('div', { class: 'ov-dirs' }, dirs.map(function (d) {
        return h('div', { class: 'ov-dir' }, [
          h('span', { class: 'ar', style: 'color:var(--mode-' + d[1] + ')', text: d[0] }),
          h('b', { style: 'color:var(--mode-' + d[1] + ')', text: d[2] }),
          h('span', { text: d[3] })
        ]);
      })),
      h('div', { class: 'ov-cols' }, [
        h('div', null, [
          h('div', { class: 'over', text: tx('o.play') }),
          h('p', { text: tx('o.playText') }),
          h('div', { class: 'over', text: tx('o.time') }),
          h('p', { text: tx('o.timeText') })
        ]),
        h('div', null, [
          h('div', { class: 'over', text: tx('o.points') }),
          h('div', { class: 'ov-tiers' }, tiers.map(function (t) {
            return h('div', null, [h('i', { style: 'background:var(--tier-' + t.id + ')' }), h('span', { text: t.label }), h('b', { text: String(t.points) })]);
          })),
          h('p', { class: 'ov-small', text: tx('o.pointsText') })
        ])
      ]),
      h('div', { class: 'over', text: tx('o.keys') }),
      h('div', { class: 'ov-keys' }, [
        h('span', null, [U.kbd('↑'), U.kbd('↓'), U.kbd('←'), U.kbd('→'), tx('o.kDir')]),
        h('span', null, [U.kbd('Q'), U.kbd('W'), U.kbd('E'), U.kbd('A'), U.kbd('D'), U.kbd('Z'), U.kbd('X'), U.kbd('C'), tx('o.kDir2')]),
        h('span', null, [U.kbd('S'), tx('o.kOr'), U.kbd('5'), tx('o.kPlay')]),
        h('span', null, [U.kbd('↵'), tx('o.kStart')]),
        h('span', null, [U.kbd('Esc'), tx('key.menu')])
      ])
    ], [h('button', { class: 'btn btn-primary', type: 'button', onclick: close }, [tx('o.gotIt'), U.kbd('↵')])]);
  }

  /* ---------- Hakkında ---------- */
  function about() {
    var a = metaAttribution();
    var n = readReports().length || sessionReports;
    frame(tx('o.about'), [
      h('p', { class: 'ov-lead' }, [h('b', { text: 'PUSULLA' }), tx('o.aboutLead')]),
      h('div', { class: 'over', text: tx('o.data') }),
      h('p', { class: 'ov-attr', text: a.text }),
      asOf ? h('p', { class: 'ov-small', text: tx('o.asof', { d: asOf }) }) : null,
      h('div', { class: 'over', text: tx('o.privacy') }),
      h('p', { class: 'ov-small', text: tx('o.privacyText') }),
      P.version ? h('p', { class: 'ov-small', text: tx('o.version', { v: P.version }) }) : null
    ], [
      h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () { open('reports'); } }, [tx('o.reportsN', { n: n })]),
      global.PUSULLA_RELEASE ? h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () { global.location.href = tx('url.privacy'); } }, [tx('o.policy')]) : null,
      global.PUSULLA_RELEASE && !global.PUSULLA_NATIVE && global.PUSULLA_SITE ? h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () { global.location.href = tx('url.landing'); } }, [tx('o.landing')]) : null,
      U.cfg().EN_READY ? h('button', { class: 'btn btn-ghost', type: 'button', lang: P.lang === 'en' ? 'tr' : 'en', onclick: function () { P.switchLang(); } }, [tx('o.lang')]) : null,
      h('button', { class: 'btn btn-primary', type: 'button', onclick: close }, [tx('o.ok'), U.kbd('↵')])
    ]);
  }

  /* ---------- Bildirimlerim ---------- */
  function reports() {
    var list = readReports();
    var status = h('span', { class: 'note', 'aria-live': 'polite' });
    var body = [];
    if (!list.length) {
      body.push(h('p', { class: 'ov-lead', text: sessionReports ? tx('rep.session', { n: sessionReports }) : tx('rep.none') }));
    } else {
      body.push(h('p', { class: 'ov-small', text: tx('rep.count', { n: list.length }) }));
      var tbl = h('div', { class: 'rep-list', role: 'table', 'aria-label': tx('rep.title') });
      tbl.appendChild(h('div', { class: 'rep rep--head', role: 'row' }, [tx('rep.date'), tx('rep.q'), tx('rep.typed'), tx('rep.kind')].map(function (t) { return h('span', { role: 'columnheader', text: t }); })));
      list.slice().reverse().forEach(function (r) {
        r = r || {};
        tbl.appendChild(h('div', { class: 'rep', role: 'row' }, [
          h('span', { text: String(r.d || '') }),
          h('span', { class: 'rep-q', text: String(r.q || '') }),
          h('b', { text: String(r.t || '') }),
          h('span', { text: KIND[r.k] || String(r.k || '') })
        ]));
      });
      body.push(tbl);
    }
    var canClear = !!(P.store && typeof P.store.clearReports === 'function') && list.length > 0;
    var armed = false, timer = null;
    var clearBtn = h('button', { class: 'btn btn-no', type: 'button', disabled: !canClear }, [tx('rep.clear')]);
    clearBtn.addEventListener('click', function () {
      if (!armed) {
        armed = true; clearBtn.firstChild.textContent = tx('rep.sure'); clearBtn.classList.add('btn-danger');
        timer = global.setTimeout(function () { armed = false; clearBtn.firstChild.textContent = tx('rep.clear'); clearBtn.classList.remove('btn-danger'); }, 3500);
        return;
      }
      if (timer) global.clearTimeout(timer);
      try { P.store.clearReports(); } catch (e) { /* yok say */ }
      sessionReports = 0;
      reports();
      var s = win.querySelector('.note'); if (s) s.textContent = tx('rep.cleared');
    });
    frame(tx('rep.title'), body, [
      h('button', { class: 'btn btn-primary', type: 'button', disabled: !list.length, onclick: function () { copyJSON(list, status); } }, [tx('rep.copy')]),
      clearBtn,
      status
    ]);
  }
  function copyJSON(list, status) {
    var txt = JSON.stringify(list, null, 2);
    function fallback() {
      var ta = h('textarea', { class: 'sr', 'aria-hidden': 'true' });
      ta.value = txt; win.appendChild(ta); ta.select();
      var ok = false;
      try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
      win.removeChild(ta);
      status.textContent = ok ? tx('rep.copied') : tx('rep.copyFail');
    }
    if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
      global.navigator.clipboard.writeText(txt).then(function () { status.textContent = tx('rep.copied'); }, fallback);
    } else fallback();
  }

  function open(name) {
    if (!back) return;
    if (!openName) returnTo = doc.activeElement;
    openName = name;
    win.setAttribute('data-name', name);
    if (ui.parts.overlay.pages[name]) ui.parts.overlay.pages[name](frame, close); else if (name === 'help') help(); else if (name === 'about') about(); else reports();
    back.hidden = false;
    var first = win.querySelector('.ov-acts .btn-primary:not([disabled])') || win.querySelector('.btn');
    if (first) { try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); } }
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab') {
      var f = Array.prototype.filter.call(win.querySelectorAll('button:not([disabled]), [tabindex="0"]'), function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var i = f.indexOf(doc.activeElement);
      if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); }
    }
  }

  ui.parts.overlay = {
    init: function (root) {
      back = h('div', { class: 'ov-back', hidden: true });
      win = h('div', { class: 'ov-win', role: 'dialog', 'aria-modal': 'true' });
      back.appendChild(win);
      back.addEventListener('mousedown', function (e) { if (e.target === back) close(); });
      root.appendChild(back);
    },
    open: open, close: close, onKey: onKey,
    pages: {}, // ek pencereler (ör. leader.js): pages.ad = function (frame, close)
    isOpen: function () { return !!openName; },
    events: {
      'app:ready': function (d) { asOf = d && d.asOf; },
      'report:saved': function (d) { sessionReports = (d && d.count) || sessionReports + 1; },
      'mode:start': function () { close(); }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
