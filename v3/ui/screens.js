/* PUSULLA görsel katman — tur özeti, günlük özet + paylaş, istatistik. */
(function (global) {
  'use strict';
  var P = global.PUSULLA;
  var ui = P && P.ui;
  if (!ui) return;
  var U = ui.util, h = U.h;
  var els = {};
  var cur = { modeId: null, daily: false, era: null, eraYear: null, scene: null };
  var intro = { timer: 0, active: false, node: null, raf: 0 };
  var ROUTE = ['yaygin', 'gundem', 'yeni', 'kesif', 'nadir', 'antika', 'eski', 'klasik'];

  function arrowOf(id) { var m = U.cfg().MODES; return (m && m[id] && m[id].arrow) || ''; }
  function modeLabel(id) { return U.upper(U.modeInfo(id).name || id || ''); }
  function header(title) {
    return h('header', { class: 'top' }, [
      h('div', { class: 'brand' }, [U.brandGlyph ? U.brandGlyph() : null, 'PUSULLA']),
      h('div', { class: 'date', text: title }),
      h('div')
    ]);
  }
  function ico(name) {
    var NS = 'http://www.w3.org/2000/svg', d = global.document;
    var svg = d.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'ico ico--sm');
    svg.setAttribute('aria-hidden', 'true');
    var use = d.createElementNS(NS, 'use');
    use.setAttribute('href', 'ui/icons.svg#' + name);
    svg.appendChild(use);
    return svg;
  }
  function foot(items) {
    return h('footer', { class: 'keys' }, items.map(function (it) { return h('span', null, [U.kbd(it[0]), it[1]]); }));
  }
  function btn(cls, label, key, fn) {
    return h('button', { class: 'btn ' + cls, type: 'button', onclick: fn }, key ? [label, U.kbd(key)] : [label]);
  }
  function focusFirst(box) {
    var b = box.querySelector('.btn');
    if (b) { try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
  }
  function squares(tiers, n) {
    var row = h('span', { class: 'tsq', 'aria-hidden': 'true' });
    for (var i = 0; i < (n || 5); i++) {
      var t = tiers[i];
      row.appendChild(h('i', t ? { style: 'background:var(--tier-' + t + ')', class: 'on' } : null));
    }
    return row;
  }
  // oyun sonu: karelerin üzerinde katman puanı (+100 … +10, geçilen 0)
  var TIER_PTS = { tam: 100, cokyakin: 70, yakin: 50, uzak: 30, zayif: 10, pas: 0, sure: 0 };
  function ptSquares(tiers, n) {
    var m = U.cfg().TIER_MAP || {};
    var row = h('span', { class: 'psq', 'aria-hidden': 'true' });
    for (var i = 0; i < (n || 3); i++) {
      var t = tiers[i], p = t ? ((m[t] && typeof m[t].points === 'number') ? m[t].points : (TIER_PTS[t] || 0)) : null;
      row.appendChild(h('i', t ? { class: 'on t-' + t, style: 'background:var(--tier-' + t + ')', text: p ? '+' + p : '0' } : null));
    }
    return row;
  }
  function tierText(t) { return (t === 'pas' || t === 'sure') ? 'var(--dim-strong)' : 'var(--tier-' + t + ')'; }
  function isRealAnswer(a) { return a && a.charAt(0) !== '(' && a !== '—'; }

  /* ---------- sinematik açılış: 1.2 sn dönem adı + toplam, sonra satırlar ---------- */
  function endIntro() {
    if (intro.timer) global.clearTimeout(intro.timer);
    if (intro.raf) global.cancelAnimationFrame(intro.raf);
    intro.timer = 0; intro.raf = 0;
    if (intro.node && intro.node.parentNode) intro.node.parentNode.removeChild(intro.node);
    intro.node = null;
    intro.active = false;
    if (els.sumBody) els.sumBody.classList.remove('is-intro');
    if (els.center) els.center.classList.remove('has-intro');
  }
  function eraTitle() {
    var q = ui.parts.question;
    try {
      if (q && q.eraLabel && cur.era) {
        var yr = (cur.eraYear !== null && cur.eraYear !== undefined && !isNaN(+cur.eraYear)) ? q.eraLabel(cur.era, cur.eraYear, cur.scene) : q.eraLabel(cur.era, null, cur.scene);
        if (yr) return String(yr);
      }
    } catch (e) { /* ad bulunamazsa mod adı */ }
    return '';
  }
  function startIntro(title, total, max) {
    endIntro();
    if (U.reducedMotion() || !els.center) return;
    intro.active = true;
    var num = h('b', { class: 'cine-num', text: '0' });
    intro.node = h('div', { class: 'cine', 'aria-hidden': 'true' }, [
      h('div', { class: 'cine-card pane' }, [
        h('div', { class: 'cine-era', text: title || 'TUR BİTTİ' }),
        h('div', { class: 'cine-total' }, [num, h('small', { text: ' / ' + max })])
      ])
    ]);
    els.center.classList.add('has-intro');
    els.center.appendChild(intro.node);
    els.sumBody.classList.add('is-intro');
    var t0 = null, dur = 700;
    function frame(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0 - 160) / dur);
      if (p > 0) num.textContent = String(Math.round(total * Math.floor(p * 12) / 12));
      if (p < 1) intro.raf = global.requestAnimationFrame(frame); else { intro.raf = 0; num.textContent = String(total); }
    }
    intro.raf = global.requestAnimationFrame(frame);
    intro.timer = global.setTimeout(function () {
      intro.timer = 0;
      intro.active = false;
      if (intro.node) intro.node.classList.add('out');
      if (els.sumBody) { els.sumBody.classList.remove('is-intro'); els.sumBody.classList.add('is-in'); }
      var node = intro.node;
      global.setTimeout(function () { if (node && node.parentNode && intro.node === node) endIntro(); }, 220);
    }, 1200);
  }

  function rowsTable(rows, label) {
    var table = h('div', { class: 'rows', role: 'table', 'aria-label': label });
    rows.forEach(function (r, i) {
      var t = r.tierId || 'zayif';
      table.appendChild(h('div', { class: 'row', role: 'row', style: '--i:' + i }, [
        h('span', { class: 'tier', role: 'cell', title: U.tierLabel(t) }, [h('i', { style: 'background:var(--tier-' + t + ')' }), h('span', { class: 'sr', text: U.tierLabel(t) })]),
        h('span', { class: 'subj', role: 'cell', text: r.subject || '' }),
        h('span', { class: 'ans' + (isRealAnswer(r.answer) ? '' : ' ans--none'), role: 'cell', text: r.answer || '—' }),
        h('span', { class: 'p', role: 'cell', text: '+' + (r.points || 0) })
      ]));
    });
    return table;
  }

  /* ---------- tur özeti ---------- */
  function renderRound(d) {
    endIntro();
    var box = U.clear(els.sumBody);
    box.classList.remove('is-in');
    var id = d.modeId || cur.modeId || 'rota';
    ui.root.style.setProperty('--accent', 'var(--mode-' + id + ')');
    var rows = d.rows || [];
    var tiers = rows.map(function (r) { return r.tierId || 'zayif'; });
    U.append(box, [
      h('div', { class: 'sum-head' }, [
        h('div', null, [
          h('div', { class: 'over', style: 'color:var(--mode-' + id + ')', text: (arrowOf(id) ? arrowOf(id) + ' ' : '') + modeLabel(id) + ' · tur bitti' }),
          h('div', { class: 'big-score' }, [String(d.score || 0), h('small', { text: ' / ' + (d.max || 500) })])
        ]),
        squares(tiers, Math.max(5, rows.length))
      ])
    ]);
    var table = rowsTable(rows, 'Tur özeti');
    if (rows.length) box.appendChild(table);
    var acts = [btn('btn-primary', 'MENÜ', '↵', function () { U.act('toMenu'); })];
    if (!cur.daily && id && id !== 'rota') acts.push(btn('btn-ghost', 'TEKRAR OYNA', null, function () { U.act('selectMode', id); }));
    box.appendChild(h('div', { class: 'acts' }, acts));
    startIntro(eraTitle() || modeLabel(id), d.score || 0, d.max || 500);
  }

  /* ---------- panoya kopyalama: yalnız gerçekten kopyalandıysa "kopyalandı" yaz ---------- */
  function selectNode(node) {
    try {
      var sel = global.getSelection && global.getSelection();
      if (!sel) return false;
      var r = global.document.createRange();
      r.selectNodeContents(node);
      sel.removeAllRanges(); sel.addRange(r);
      return true;
    } catch (e) { return false; }
  }
  function copyText(text, pre, status) {
    function ok() { status.textContent = 'Panoya kopyalandı.'; }
    function fail() { selectNode(pre); status.textContent = 'Kopyalanamadı — metni seçtim, Ctrl+C ile kopyala.'; }
    function legacy() {
      selectNode(pre);
      var done = false;
      try { done = !!global.document.execCommand('copy'); } catch (e) { done = false; }
      if (done) ok(); else fail();
    }
    var nav = global.navigator;
    if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function') {
      try { nav.clipboard.writeText(text).then(ok, legacy); } catch (e) { legacy(); }
    } else legacy();
  }

  /* ---------- mod sonuç tablosu (günün oyunu, her 3 sorudan sonra) ---------- */
  function renderBoard(d) {
    endIntro();
    var box = U.clear(els.sumBody);
    box.classList.remove('is-in', 'day-sum');
    box.classList.add('mode-board');
    var id = d.modeId || cur.modeId || 'rota';
    ui.root.style.setProperty('--accent', 'var(--mode-' + id + ')');
    var rows = d.rows || [];
    U.append(box, [
      h('div', { class: 'sum-head' }, [
        h('div', null, [
          h('div', { class: 'over', style: 'color:var(--mode-' + id + ')', text: (arrowOf(id) ? arrowOf(id) + ' ' : '') + modeLabel(id) + ' · ' + ((d.routeIndex || 0) + 1) + '/' + (d.routeTotal || 8) + ' tamam' }),
          h('div', { class: 'big-score' }, [String(d.score || 0), h('small', { text: ' / ' + (d.max || 300) })])
        ]),
        squares(rows.map(function (r) { return r.tierId || 'zayif'; }), 3)
      ])
    ]);
    if (rows.length) box.appendChild(rowsTable(rows, 'Mod sonucu'));
    box.appendChild(h('div', { class: 'mb-total' }, [
      h('div', null, [h('span', { class: 'over', text: 'Gün puanı' }), h('b', null, [String(d.dayScore || 0), h('small', { text: ' / ' + (d.dayMax || 2400) })])])
    ]));
    var label = 'SONRAKİ MOD' + (d.nextModeName ? ': ' + U.upper(d.nextModeName) : '');
    box.appendChild(h('div', { class: 'acts' }, [
      btn('btn-primary', label, '↵', function () { U.act('nextDailyMode'); }),
      btn('btn-ghost', 'MENÜ', 'Esc', function () { U.act('toMenu'); })
    ]));
    startIntro(modeLabel(id), d.score || 0, d.max || 300);
  }

  /* ---------- günün sonucu (8 mod x 3 soru) ---------- */
  function renderDay(d) {
    endIntro();
    var box = U.clear(els.sumBody);
    box.classList.remove('is-in', 'mode-board');
    box.classList.add('day-sum');
    ui.root.style.setProperty('--accent', 'var(--mode-rota)');
    var status = h('span', { class: 'note', role: 'status', 'aria-live': 'polite' });
    var pre = null;
    var legs = d.legs || [];
    var grid = h('div', { class: 'ds-grid', role: 'table', 'aria-label': 'Günün sonucu' });
    legs.forEach(function (L) {
      grid.appendChild(h('div', { class: 'ds-row', role: 'row' }, [
        h('span', { class: 'ar', style: 'color:var(--mode-' + L.modeId + ')', text: L.arrow || arrowOf(L.modeId) }),
        h('span', { class: 'nm', text: L.name || U.modeInfo(L.modeId).name }),
        ptSquares(L.tiers || [], 3),
        h('span', { class: 'pt' }, [String(L.score || 0), h('small', { text: '/' + (L.max || 300) })])
      ]));
    });
    grid.appendChild(h('div', { class: 'ds-total' }, [h('span', { class: 'over', text: 'Toplam' }), h('b', { text: String(d.score || 0) + ' / ' + (d.max || 2400) })]));
    var best = (d.rows || []).filter(function (r) { return isRealAnswer(r.answer); })
      .sort(function (a, b) { return (b.points || 0) - (a.points || 0); }).slice(0, 3);
    var left = [grid];
    if (best.length) {
      left.push(h('div', { class: 'over over--dim', text: 'Bugünün en iyi cevapların' }));
      var list = h('div', { class: 'best-list' });
      best.forEach(function (r) {
        var t = r.tierId || 'tam';
        list.appendChild(h('div', { class: 'best' }, [
          h('i', { style: 'background:var(--tier-' + t + ')' }),
          h('span', { class: 'b-subj', text: r.subject || '' }),
          h('b', { text: r.answer || '' }),
          h('span', { class: 'b-p', text: '+' + (r.points || 0) })
        ]));
      });
      left.push(list);
    }
    var right = [];
    if (d.shareText) {
      right.push(h('div', { class: 'over over--dim', text: 'Paylaşım (cevaplar gizli)' }));
      pre = h('pre', { class: 'share', tabindex: '0', text: String(d.shareText) });
      right.push(pre);
    }
    U.append(box, [
      h('div', { class: 'sum-head ds-gold' }, [
        h('i', { class: 'ds-spark', 'aria-hidden': 'true', text: '✦' }), h('i', { class: 'ds-spark ds-spark--2', 'aria-hidden': 'true', text: '✦' }),
        h('div', null, [
          h('div', { class: 'over', text: 'Günün oyunu tamam' + (d.dayNumber ? ' · #' + d.dayNumber : '') + ' · seri ' + (d.streak || 0) + ' gün' }),
          h('div', { class: 'ds-title', text: 'Günün sonucu' })
        ]),
        h('div', { class: 'ds-big' }, [h('b', { text: String(d.score || 0) }), h('small', { text: '/ ' + (d.max || 2400) + ' puan' })])
      ]),
      h('div', { class: 'ds-cols' }, [h('div', null, left), h('div', null, right)])
    ]);
    var devBtn = d.dev ? btn('btn-ghost', 'YENİ GÜN (dev)', null, function () { U.act('resetDaily'); }) : null;
    if (pre) {
      var nav0 = global.navigator;
      var copyBtn = h('button', { class: 'btn btn-primary', type: 'button', onclick: function () { copyText(String(d.shareText), pre, status); } }, [ico('copy'), 'KOPYALA', U.kbd('↵')]);
      var shareBtn = h('button', { class: 'btn btn-primary', type: 'button', onclick: function () {
        // Web Share varsa paylaşım sayfası; yoksa ya da hata olursa panoya kopyalama yedeği
        if (nav0 && typeof nav0.share === 'function') {
          try { nav0.share({ text: String(d.shareText) }).catch(function (e) { if (!e || e.name !== 'AbortError') copyText(String(d.shareText), pre, status); }); }
          catch (e) { copyText(String(d.shareText), pre, status); }
        } else copyText(String(d.shareText), pre, status);
      } }, [ico('share'), 'PAYLAŞ']);
      box.appendChild(h('div', { class: 'acts acts--two' }, [copyBtn, shareBtn]));
      box.appendChild(h('div', { class: 'acts acts--menu' }, [btn('btn-ghost', 'MENÜ', 'Esc', function () { U.act('toMenu'); }), devBtn, status]));
    } else {
      box.appendChild(h('div', { class: 'acts' }, [btn('btn-primary', 'MENÜ', '↵', function () { U.act('toMenu'); }), devBtn, status]));
    }
    startIntro('GÜNÜN OYUNU TAMAM', d.score || 0, d.max || 2400);
  }

  /* ---------- istatistik ---------- */
  function renderStats(d) {
    var box = U.clear(els.statBody);
    ui.root.style.setProperty('--accent', 'var(--mode-rota)');
    var s = d && d.stats ? d.stats : (d || {});
    function pick() { for (var i = 0; i < arguments.length; i++) if (s[arguments[i]] !== undefined && s[arguments[i]] !== null) return s[arguments[i]]; return null; }
    var tiles = [
      ['Oynanan gün', pick('playedDays', 'played')],
      ['Seri', pick('streak')],
      ['En uzun seri', pick('bestStreak')],
      ['En iyi gün', pick('bestDayScore', 'best')]
    ].filter(function (t) { return t[1] !== null; });
    box.appendChild(h('div', { class: 'over', text: 'İstatistik' }));
    box.appendChild(h('div', { class: 'stat-grid', style: 'grid-template-columns:repeat(' + Math.max(1, tiles.length) + ',1fr)' }, tiles.map(function (t) {
      return h('div', null, [h('span', { class: 'over', text: t[0] }), h('b', { text: String(t[1]) })]);
    })));

    // mod ortalamaları
    var totals = s.modeTotals || {}, counts = s.modeCounts || {};
    var modes = (U.cfg().MODE_ORDER || ROUTE).filter(function (m) { return m !== 'rota' && counts[m]; });
    if (modes.length) {
      box.appendChild(h('div', { class: 'over over--dim', text: 'Mod ortalaması (soru başı, /100)' }));
      var mlist = h('div', { class: 'mbars' });
      modes.forEach(function (m) {
        var avg = Math.round((totals[m] || 0) / counts[m]);
        mlist.appendChild(h('div', { class: 'mbar' }, [
          h('span', { class: 'nm', style: 'color:var(--mode-' + m + ')', text: arrowOf(m) + ' ' + (U.modeInfo(m).name || m) }),
          h('span', { class: 'pr-bar' }, [h('i', { style: 'width:' + Math.max(2, Math.min(100, avg)) + '%;background:var(--mode-' + m + ')' })]),
          h('span', { class: 'v', text: String(avg) })
        ]));
      });
      box.appendChild(mlist);
    }
    // katman dağılımı
    var tc = s.tierCounts;
    if (tc) {
      var sum = 0, order = ['tam', 'cokyakin', 'yakin', 'uzak', 'zayif'];
      order.forEach(function (t) { sum += +tc[t] || 0; });
      if (sum) {
        box.appendChild(h('div', { class: 'over over--dim', text: 'Katman dağılımı' }));
        var bar = h('div', { class: 'tierbar', role: 'img', 'aria-label': order.map(function (t) { return U.tierLabel(t) + ' ' + (tc[t] || 0); }).join(', ') });
        var legend = h('div', { class: 'tierleg' });
        order.forEach(function (t) {
          var n = +tc[t] || 0;
          if (n) bar.appendChild(h('i', { style: 'flex:' + n + ';background:var(--tier-' + t + ')' }));
          legend.appendChild(h('span', null, [h('i', { style: 'background:var(--tier-' + t + ')' }), U.tierLabel(t) + ' ' + n]));
        });
        box.appendChild(bar);
        box.appendChild(legend);
      }
    }
    if (!modes.length && !tc) box.appendChild(h('p', { class: 'sub', text: 'Mod ortalamaları ve katman dağılımı, birkaç tur oynadıktan sonra burada görünür.' }));
    var reps = (s.reports !== undefined && s.reports !== null) ? s.reports : null;
    box.appendChild(h('div', { class: 'acts' }, [
      btn('btn-primary', 'MENÜ', '↵', function () { U.act('toMenu'); }),
      ui.parts.overlay ? btn('btn-ghost', 'BİLDİRİMLERİM' + (reps !== null ? ' (' + reps + ')' : ''), null, function () { ui.parts.overlay.open('reports'); }) : null
    ]));
  }

  function keyToMenu(e) {
    var tag = e.target && e.target.tagName;
    if (e.key === 'Escape') { e.preventDefault(); U.act('toMenu'); return; }
    if ((e.key === 'Enter' || e.code === 'NumpadEnter') && tag !== 'BUTTON') { e.preventDefault(); var b = global.document.querySelector('.scr:not([hidden]) .acts .btn'); if (b) b.click(); }
  }

  ui.parts.summary = {
    init: function (sec) {
      els.sumBody = h('div', { class: 'sum' });
      els.sumTitle = h('div');
      els.center = h('main', { class: 'center' }, [els.sumBody]);
      U.append(sec, [header('ÖZET'), els.center, foot([['↵', 'seçili düğme'], ['Esc', 'menü']])]);
    },
    onShow: function () { focusFirst(els.sumBody); },
    onHide: function () { endIntro(); },
    onKey: function (e) {
      // açılış kartı sürerken tuş yalnız kartı atlar
      if (intro.active) { e.preventDefault(); endIntro(); els.sumBody.classList.add('is-in'); return; }
      keyToMenu(e);
    },
    events: {
      'era:change': function (d) { if (d) { cur.era = d.eraId || null; cur.eraYear = d.year; cur.scene = d.scene || null; } },
      'mode:start': function (d) {
        d = d || {};
        cur.era = null; cur.eraYear = null; cur.scene = null;
        cur.modeId = d.modeId; cur.daily = !!d.daily;
      },
      'round:end': function (d) {
        d = d || {};
        renderRound(d); ui.show('summary');
      },
      'daily:modeEnd': function (d) { d = d || {}; cur.modeId = d.modeId || cur.modeId; cur.daily = true; renderBoard(d); ui.show('summary'); },
      'day:complete': function (d) { renderDay(d || {}); ui.show('summary'); }
    }
  };

  ui.parts.stats = {
    init: function (sec) {
      els.statBody = h('div', { class: 'sum' });
      U.append(sec, [header('İSTATİSTİK'), h('main', { class: 'center' }, [els.statBody]), foot([['↵', 'seçili düğme'], ['Esc', 'menü']])]);
    },
    onShow: function () { focusFirst(els.statBody); },
    onKey: keyToMenu,
    events: {
      'stats:show': function (d) { renderStats(d || {}); ui.show('stats'); }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
