/* PUSULLA görsel katman — tur özeti, günlük özet + paylaş, istatistik. */
(function (global) {
  'use strict';
  var P = global.PUSULLA;
  var ui = P && P.ui;
  if (!ui) return;
  var U = ui.util, h = U.h;
  var els = {};
  var cur = { modeId: null, daily: false, idx: 0, timeout: false, era: null, eraYear: null, scene: null };
  var intro = { timer: 0, active: false, node: null, raf: 0 };
  var day = { legs: {}, rows: [] };
  var LEGS = ['yaygin', 'nadir', 'eski', 'yeni'];
  var ARROW = { yaygin: '↑', nadir: '↓', eski: '←', yeni: '→', karma: '✦' };

  function cfgLegs() { var c = U.cfg(); return (c && c.DAILY_LEGS) || LEGS; }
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
          h('div', { class: 'over', style: 'color:var(--mode-' + id + ')', text: (ARROW[id] ? ARROW[id] + ' ' : '') + U.upper(U.modeInfo(id).name || '') + ' · tur bitti' }),
          h('div', { class: 'big-score' }, [String(d.score || 0), h('small', { text: ' / ' + (d.max || 500) })])
        ]),
        squares(tiers, Math.max(5, rows.length))
      ])
    ]);
    var table = h('div', { class: 'rows', role: 'table', 'aria-label': 'Tur özeti' });
    rows.forEach(function (r, i) {
      var t = r.tierId || 'zayif';
      table.appendChild(h('div', { class: 'row', role: 'row', style: '--i:' + i }, [
        h('span', { class: 'tier', role: 'cell', title: U.tierLabel(t) }, [h('i', { style: 'background:var(--tier-' + t + ')' }), h('span', { class: 'sr', text: U.tierLabel(t) })]),
        h('span', { class: 'subj', role: 'cell', text: r.subject || '' }),
        h('span', { class: 'ans' + (isRealAnswer(r.answer) ? '' : ' ans--none'), role: 'cell', text: r.answer || '—' }),
        h('span', { class: 'p', role: 'cell', text: '+' + (r.points || 0) })
      ]));
    });
    if (rows.length) box.appendChild(table);
    var acts;
    if (cur.daily && d.nextLeg) {
      // günlük rota: sıradaki bacak kullanıcı onayıyla başlar (DAILY_AUTOCHAIN=false)
      var nl = d.nextLeg;
      box.appendChild(h('p', { class: 'sub next-leg' }, ['Sıradaki bacak: ', h('b', { style: 'color:var(--mode-' + nl + ')', text: (ARROW[nl] ? ARROW[nl] + ' ' : '') + (U.modeInfo(nl).name || nl) })]));
      acts = [
        btn('btn-primary', U.upper('Sonraki bacak'), '↵', function () { U.act('startDailyLeg', nl); }),
        btn('btn-ghost', 'MENÜ', 'Esc', function () { U.act('toMenu'); })
      ];
    } else {
      acts = [btn('btn-primary', 'MENÜ', '↵', function () { U.act('toMenu'); })];
      if (!cur.daily && id && id !== 'rota') acts.push(btn('btn-ghost', 'TEKRAR OYNA', null, function () { U.act('selectMode', id); }));
    }
    box.appendChild(h('div', { class: 'acts' }, acts));
    startIntro(eraTitle() || U.upper(U.modeInfo(id).name || ''), d.score || 0, d.max || 500);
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

  /* ---------- günlük özet ---------- */
  function renderDay(d) {
    endIntro();
    var box = U.clear(els.sumBody);
    box.classList.remove('is-in');
    ui.root.style.setProperty('--accent', 'var(--mode-rota)');
    var status = h('span', { class: 'note', role: 'status', 'aria-live': 'polite' });
    var pre = null;
    var grid = h('div', { class: 'day-grid' });
    cfgLegs().forEach(function (id) {
      var tiers = day.legs[id] || [];
      var pl = d.legs && d.legs[id];
      if (pl && pl.rows) tiers = pl.rows.map(function (r) { return r.tierId || 'zayif'; });
      grid.appendChild(h('div', { class: 'day-leg' }, [
        h('span', { class: 'ar', style: 'color:var(--mode-' + id + ')', text: ARROW[id] || '' }),
        h('span', { class: 'nm', text: U.modeInfo(id).name || id }),
        squares(tiers, 5)
      ]));
    });
    var allRows = (d.rows && d.rows.length) ? d.rows : day.rows;
    var best = allRows.filter(function (r) { return isRealAnswer(r.answer); })
      .sort(function (a, b) { return (b.points || 0) - (a.points || 0); }).slice(0, 3);
    U.append(box, [
      h('div', { class: 'sum-head' }, [
        h('div', null, [
          h('div', { class: 'over', text: 'Günün rotası tamam' }),
          h('div', { class: 'big-score' }, [String(d.score || 0), h('small', { text: ' / ' + (d.max || 2000) })]),
          h('span', { class: 'streak', text: 'Seri ' + (d.streak || 0) + ' gün' })
        ]),
        grid
      ])
    ]);
    if (best.length) {
      box.appendChild(h('div', { class: 'over over--dim', text: 'Bugünün en iyi cevapların' }));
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
      box.appendChild(list);
    }
    if (d.shareText) {
      box.appendChild(h('div', { class: 'over over--dim', text: 'Paylaşım (cevaplar gizli)' }));
      pre = h('pre', { class: 'share', tabindex: '0', text: String(d.shareText) });
      box.appendChild(pre);
    }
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
      box.appendChild(h('div', { class: 'acts acts--menu' }, [btn('btn-ghost', 'MENÜ', 'Esc', function () { U.act('toMenu'); }), status]));
    } else {
      box.appendChild(h('div', { class: 'acts' }, [btn('btn-primary', 'MENÜ', '↵', function () { U.act('toMenu'); }), status]));
    }
    startIntro('GÜNÜN ROTASI TAMAM', d.score || 0, d.max || 2000);
    day = { legs: {}, rows: [] };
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
    var modes = cfgLegs().concat(['karma']).filter(function (m) { return counts[m]; });
    if (modes.length) {
      box.appendChild(h('div', { class: 'over over--dim', text: 'Mod ortalaması (soru başı, /100)' }));
      var mlist = h('div', { class: 'mbars' });
      modes.forEach(function (m) {
        var avg = Math.round((totals[m] || 0) / counts[m]);
        mlist.appendChild(h('div', { class: 'mbar' }, [
          h('span', { class: 'nm', style: 'color:var(--mode-' + m + ')', text: (ARROW[m] || '') + ' ' + (U.modeInfo(m).name || m) }),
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
        cur.modeId = d.modeId; cur.daily = !!d.daily; cur.idx = 0; cur.timeout = false;
        if (cur.daily && d.modeId) day.legs[d.modeId] = [];
      },
      'question:show': function (d) { cur.idx = (d && d.index) || 0; cur.timeout = false; cur.pass = false; },
      'answer:pass': function () { cur.pass = true; if (cur.daily && day.legs[cur.modeId]) day.legs[cur.modeId][cur.idx] = 'pas'; },
      'answer:timeout': function () { cur.timeout = true; },
      'result:show': function (d) {
        if (!cur.daily || !day.legs[cur.modeId]) return;
        day.legs[cur.modeId][cur.idx] = cur.pass ? 'pas' : (cur.timeout ? 'sure' : ((d && d.tierId) || 'zayif'));
      },
      'round:end': function (d) {
        d = d || {};
        if (cur.daily) (d.rows || []).forEach(function (r) { day.rows.push(r); });
        renderRound(d); ui.show('summary');
      },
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
