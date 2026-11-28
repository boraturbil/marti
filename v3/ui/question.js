/* PUSULLA görsel katman — soru ekranı: süre cetveli, ilerleme kutuları, cevap, geri bildirim, sonuç paneli. */
(function (global) {
  'use strict';
  var P = global.PUSULLA;
  var ui = P && P.ui;
  if (!ui) return;
  var U = ui.util, h = U.h;

  var els = {}, badge = null;
  var st = {
    modeId: null, daily: false, index: 0, total: 5, tiers: [], closed: false,
    sub: 'input', exitAsk: false, passOpen: false, lastValid: null, flyTimer: null, asOf: null, lastScore: 0
  };

  function tierText(t) { return (t === 'pas' || t === 'sure') ? 'var(--dim-strong)' : 'var(--tier-' + t + ')'; }
  function cfgNum(k, d) { var c = U.cfg(); return (c && typeof c[k] === 'number') ? c[k] : d; }

  /* ---------- başlık ---------- */
  function renderHead() {
    var id = st.modeId || 'rota';
    var info = U.modeInfo(id);
    ui.root.style.setProperty('--accent', 'var(--mode-' + id + ')');
    els.modeName.textContent = U.upper(info.name || id);
    els.modeHint.textContent = info.hint || '';
    els.dailyTag.hidden = !st.daily;
    if (badge) badge.setMode(id === 'karma' ? null : id);
    els.badgeWrap.setAttribute('data-karma', id === 'karma' ? '1' : '0');
  }

  function renderPips() {
    U.clear(els.pips);
    for (var i = 0; i < st.total; i++) {
      var t = st.tiers[i];
      var cls = 'pip' + (t ? ' done' : '') + (!t && i === st.index ? ' now' : '');
      els.pips.appendChild(h('span', {
        class: cls, style: t ? 'background:var(--tier-' + t + ')' : null,
        'aria-label': (i + 1) + '. soru' + (t ? ': ' + U.tierLabel(t) : (i === st.index ? ' (şimdi)' : '')),
        text: String(i + 1)
      }));
    }
    els.qNum.textContent = String(Math.min(st.index + 1, st.total));
    els.qTot.textContent = ' / ' + st.total;
  }

  function renderScore() {
    var s = 0;
    try { s = (P.state && P.state.get && P.state.get().score) || 0; } catch (e) { s = 0; }
    var grew = s > st.lastScore;
    st.lastScore = s;
    els.score.textContent = String(s);
    if (grew && !U.reducedMotion()) {
      els.score.classList.remove('score-pop');
      void els.score.offsetWidth;
      els.score.classList.add('score-pop');
    }
  }

  function updateEraTag(eraId, year, scene) {
    if (!els.eraTag) return;
    if (!eraId || eraId === 'simdi') { els.eraTag.textContent = 'BOĞAZ · ŞİMDİ'; return; }
    var lbl = eraName(eraId, year, scene);
    var hasYear = year !== null && year !== undefined && year !== '' && !isNaN(+year);
    els.eraTag.textContent = hasYear ? (fy(+year) + ' · ' + lbl) : lbl;
  }

  /* ---------- soru metni ---------- */
  function renderQuestion(d) {
    var text = String(d.text || ''), subj = String(d.subject || '');
    U.clear(els.qline);
    var at = subj ? text.indexOf(subj) : -1;
    var len = subj.length;
    els.qline.className = 'q-line' + (len > 22 ? ' q-xl' : len > 13 ? ' q-l' : '');
    if (at >= 0) {
      var pre = text.slice(0, at).trim(), post = text.slice(at + len).trim();
      if (pre) els.qline.appendChild(h('span', { class: 'q-pre', text: pre }));
      els.qline.appendChild(subjectNode(subj));
      if (post) els.qline.appendChild(h('span', { class: 'q-post', text: post }));
    } else {
      els.qline.appendChild(subjectNode(text || subj));
    }
    var bits = [];
    bits.push(d.closed ? 'Kapalı küme' : 'Açık küme');
    if (d.scope) bits.push(String(d.scope));
    U.clear(els.scope);
    bits.forEach(function (b, i) { if (i) els.scope.appendChild(h('i', { class: 'sep', text: '·' })); els.scope.appendChild(h('span', { text: b })); });
    if (d.poolSize) {
      els.scope.appendChild(h('i', { class: 'sep', text: '·' }));
      els.scope.appendChild(h('span', null, ['havuzda ', h('b', { text: String(d.poolSize) }), ' aday']));
    }
  }

  // konu: piksel yazı (canvas, aria-hidden) + ekran okuyucu için gizli metin; eksik glif varsa düz metin
  function subjectNode(str) {
    var pf = ui.parts.pixfont;
    var wrap = h('span', { class: 'subj' }, [h('span', { class: 'sr', text: str })]);
    if (!pf || pf.missing(str).length) { wrap.appendChild(h('span', { class: 'subj-txt', 'aria-hidden': 'true', text: str })); return wrap; }
    var MAXW = 760, words = String(str).split(/\s+/), lines = [str];
    var w1 = pf.measure(str, 1).w;
    if (w1 * 4 > MAXW && words.length > 1) {
      var best = null;
      for (var i = 1; i < words.length; i++) {
        var a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
        var m = Math.max(pf.measure(a, 1).w, pf.measure(b, 1).w);
        if (!best || m < best.m) best = { m: m, l: [a, b] };
      }
      lines = best.l;
    }
    var lw = 0;
    lines.forEach(function (l) { lw = Math.max(lw, pf.measure(l, 1).w); });
    var scale = Math.max(2, Math.min(6, Math.floor(MAXW / (lw + 2))));
    var cv = global.document.createElement('canvas');
    cv.width = lw + 3; cv.height = lines.length * 11 + 2;
    cv.className = 'subj-cv';
    cv.setAttribute('aria-hidden', 'true');
    var c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    lines.forEach(function (l, i) {
      var w = pf.measure(l, 1).w;
      pf.draw(c, l, 1 + Math.round((lw - w) / 2), i * 11, { color: '#fff1d6', outline: '#1a1128', shadow: '#5a2a5e' });
    });
    cv.setAttribute('data-scale', String(scale));
    cv.style.width = (cv.width * scale) + 'px';
    cv.style.height = (cv.height * scale) + 'px';
    wrap.appendChild(cv);
    return wrap;
  }

  /* ---------- geri bildirim ---------- */
  function addFb(node) {
    els.fbs.insertBefore(node, els.fbs.firstChild);
    while (els.fbs.children.length > 3) els.fbs.removeChild(els.fbs.lastChild);
  }
  function dropConfirm() {
    var c = els.fbs.querySelector('.fb--confirm');
    if (c) c.parentNode.removeChild(c);
  }
  function q(s) { return h('q', { text: s }); }

  function setSub(sub) {
    st.sub = sub;
    // öneri ekrandayken kutu kilitli: motor bekleyen öneri varken gönderimleri yok sayar, EVET/HAYIR ile cevaplanmalı
    if (els.input) els.input.readOnly = (sub === 'confirm');
    els.main.setAttribute('data-sub', sub);
    renderKeys();
  }

  // soru sürerken Esc: menüye dönmeden önce onay iste (ilerleme motor tarafından kaydedilir)
  function setExitAsk(on) {
    st.exitAsk = !!on;
    U.clear(els.exitBox);
    els.exitBox.hidden = !on;
    if (on) {
      els.exitBox.appendChild(h('span', { class: 'tx', text: 'Menüye dönülsün mü? İlerleme kaydedilir.' }));
      els.exitBox.appendChild(h('span', { class: 'acts' }, [
        h('button', { class: 'btn btn-ok', type: 'button', onclick: function () { setExitAsk(false); U.act('toMenu'); } }, ['MENÜYE DÖN', U.kbd('↵')]),
        h('button', { class: 'btn btn-no', type: 'button', onclick: function () { setExitAsk(false); focusInput(); } }, ['DEVAM ET', U.kbd('Esc')])
      ]));
      var b = els.exitBox.querySelector('.btn-ok');
      if (b) { try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
    }
    renderKeys();
  }

  function openPass() {
    if (st.passOpen) return;
    st.passOpen = true;
    els.pass.disabled = false;
    els.passNote.textContent = '';
  }

  function renderKeys() {
    U.clear(els.keys);
    els.keys.classList.remove('keys--tl');
    var items;
    if (st.exitAsk) items = [[['↵'], 'menüye dön'], [['Esc'], 'devam et']];
    else if (st.sub === 'confirm') items = [[['↵'], 'evet'], [['Esc'], 'hayır, düzelt']];
    else if (st.sub === 'result') items = [[['↵'], st.index + 1 >= st.total ? 'turu bitir' : 'sonraki soru'], [['Esc'], 'menü']];
    else items = [[['↵'], 'gönder'], [['Tab'], 'düğmelere geç'], [['Esc'], 'menü']];
    items.forEach(function (it) {
      els.keys.appendChild(h('span', null, it[0].map(U.kbd).concat([it[1]])));
    });
  }

  /* ---------- sonuç ---------- */
  function eraName(id, year, scene) {
    var sc = global.PUSULLA.scene;
    if (sc && sc.labels) {
      if (scene && sc.labels[scene]) return sc.labels[scene];
      if (sc.pick) { var th = sc.pick(id, year); if (sc.labels[th]) return sc.labels[th]; }
    }
    var list = U.cfg().ERAS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return U.upper(list[i].name);
    return U.upper(String(id).replace(/_/g, ' '));
  }
  function fy(y, approx) {
    var c = ui.parts.charts;
    return c && c._fmtYear ? c._fmtYear(y, approx) : String(y);
  }
  function renderResult(d) {
    var R = U.clear(els.result);
    var tier = d.tierId || 'zayif';
    var pts = +d.points || 0;
    var player = d.player || {};
    var timedOut = st.lastTimeout, passed = st.lastPass;
    var head = h('div', { class: 'res-head' }, [
      h('div', { class: 'res-tier' + (tier === 'tam' && !timedOut ? ' res-tier-tam' : ''), style: 'color:' + tierText(timedOut ? 'sure' : (passed ? 'pas' : tier)) }, [
        h('span', { class: 'res-dot', style: 'background:var(--tier-' + tier + ')' }),
        timedOut ? 'SÜRE DOLDU' : (passed ? 'GEÇİLDİ' : U.tierLabel(tier))
      ]),
      h('div', { class: 'res-pts' }, ['+' + pts, h('small', { text: ' puan' })])
    ]);
    R.appendChild(head);

    var line = h('p', { class: 'res-line' });
    if (timedOut || passed || !player.label || player.label === '—') {
      var hasDots = d.dots && d.dots.length;
      line.appendChild(h('span', { text: (passed ? 'Geçtin' : (timedOut ? 'Süre doldu' : 'Bu soruda cevap yok')) + (hasDots ? ' — örnek cevaplar aşağıda.' : '.') }));
    } else {
      line.appendChild(h('span', { class: 'res-ans', text: player.label }));
      var meta = [];
      if (player.year !== null && player.year !== undefined) meta.push(fy(player.year, player.approx));
      if (player.share !== null && player.share !== undefined) meta.push('%' + player.share + ' tahmini pay');
      else if (d.kind === 'pop' && d.modeId === 'nadir') meta.push('listede yok: çok nadir');
      if (meta.length) line.appendChild(h('span', { class: 'res-meta', text: meta.join(' · ') }));
    }
    R.appendChild(line);
    var lv = st.lastValid;
    if (lv && lv.fuzzy && lv.raw) {
      R.appendChild(h('p', { class: 'res-note' }, [q(lv.raw), ' → ', h('b', { text: lv.label }), ' olarak sayıldı.']));
    }
    var tlist = ui.parts.tiers ? ui.parts.tiers.pick(d) : null; // katman başına örnek (varsa)
    // oyuncunun cevabı tabloda "SEN" olarak duruyorsa üstteki tekrar satırını kaldır (panel kısalsın)
    if (tlist && tlist.some(function (it) { return it.ex && it.ex.isPlayer; }) && line.parentNode === R) R.removeChild(line);
    // GEÇ / süre: oyuncunun yılı yok → arka planı hedef cevabın dönemine getir (cetvel de onu vurgular)
    if (tlist && (timedOut || passed) && tlist[0].ex && tlist[0].ex.year !== null && tlist[0].ex.year !== undefined) {
      var ty = +tlist[0].ex.year, eng = global.PUSULLA.engine, sc = global.PUSULLA.scene;
      var tEra = eng && eng.eraOf ? eng.eraOf(ty) : null;
      if (tEra && !isNaN(ty)) {
        st.era = tEra; st.eraYear = ty; updateEraTag(tEra, ty);
        if (sc && sc.setScene) { try { sc.setScene(tEra, { year: ty, modeId: st.modeId }); } catch (e) { /* sahne hatası sonucu bozmaz */ } }
      }
    }
    var best = (d.best && d.best[0]) || null;
    if (!tlist && best && best.label && best.label !== player.label) {
      R.appendChild(h('p', { class: 'res-note' }, ['Hedefteki cevap: ', h('b', { text: best.label }), best.year !== null && best.year !== undefined ? ' (' + fy(best.year, best.approx) + ')' : '']));
    }
    // sonuçta arka plan görünsün: konu yazısını küçült (katman örneklerinde 2, grafikte 3 kat)
    var scv = els.qline.querySelector('.subj-cv');
    if (scv) {
      var k = Math.min(tlist ? 2 : 3, +scv.getAttribute('data-scale') || 3);
      scv.style.width = (scv.width * k) + 'px';
      scv.style.height = (scv.height * k) + 'px';
    }
    els.chart = h('div', { class: 'res-chart', 'data-kind': d.kind || '' });
    R.appendChild(els.chart);
    if (tlist) ui.parts.tiers.examples(els.chart, d, tlist);
    else if (ui.parts.charts && typeof ui.parts.charts.render === 'function') ui.parts.charts.render(els.chart, d);
    els.main.classList.toggle('res-compact', !!tlist);
    var last = st.index + 1 >= st.total;
    var nextBtn = h('button', { class: 'btn btn-primary', type: 'button', onclick: function () { U.act('next'); } }, [last ? 'TURU BİTİR' : 'SONRAKİ', U.kbd('↵')]);
    R.appendChild(h('div', { class: 'res-acts' }, [
      nextBtn,
      !tlist && d.poolSize ? h('span', { class: 'res-pool', text: 'havuzda ' + d.poolSize + ' aday' }) : null,
      tlist ? h('span', { class: 'res-pool' }, [U.kbd('Esc'), 'menü']) : null
    ]));
    setSub('result');
    if (tlist) ui.parts.tiers.timeline(els.keys, d, tlist, st.era, st.eraYear);
    try { nextBtn.focus({ preventScroll: true }); } catch (e) { nextBtn.focus(); }
  }

  /* ---------- menüden rozete uçuş ---------- */
  function fly() {
    var menu = ui.parts.menu && ui.parts.menu.roseEl && ui.parts.menu.roseEl();
    if (!menu || U.reducedMotion()) return;
    var from = menu.getBoundingClientRect(), to = els.badgeWrap.getBoundingClientRect();
    if (!from.width || !to.width) return;
    var clone;
    if (menu.tagName === 'CANVAS') {
      clone = global.document.createElement('canvas');
      clone.width = menu.width; clone.height = menu.height;
      var cc = clone.getContext('2d');
      cc.imageSmoothingEnabled = false;
      cc.drawImage(menu, 0, 0);
    } else {
      clone = menu.cloneNode(true);
    }
    clone.setAttribute('aria-hidden', 'true');
    clone.classList.add('rose-fly');
    clone.style.left = from.left + 'px'; clone.style.top = from.top + 'px';
    clone.style.width = from.width + 'px'; clone.style.height = from.height + 'px';
    ui.root.appendChild(clone);
    els.badgeWrap.style.opacity = '0';
    var s = menu.tagName === 'CANVAS' ? to.width / (from.width * 152 / menu.width) : (to.width / 500) / (from.width / 664);
    var dx = (to.left + to.width / 2) - (from.left + from.width / 2);
    var dy = (to.top + to.height / 2) - (from.top + from.height / 2);
    global.requestAnimationFrame(function () {
      global.requestAnimationFrame(function () {
        clone.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
        clone.style.opacity = '0.2';
      });
    });
    st.flyTimer = global.setTimeout(endFly, 420);
    st.flyClone = clone;
  }
  function endFly() {
    if (st.flyTimer) global.clearTimeout(st.flyTimer);
    st.flyTimer = null;
    if (st.flyClone && st.flyClone.parentNode) st.flyClone.parentNode.removeChild(st.flyClone);
    st.flyClone = null;
    if (els.badgeWrap) els.badgeWrap.style.opacity = '';
  }

  function focusInput() {
    try { els.input.focus({ preventScroll: true }); } catch (e) { els.input.focus(); }
  }

  ui.parts.question = {
    init: function (sec) {
      els.badgeWrap = h('div', { class: 'mini', 'aria-hidden': 'true' });
      els.modeName = h('b');
      els.modeHint = h('span');
      els.eraTag = h('div', { class: 'era-tag', text: 'BOĞAZ · ŞİMDİ' });
      els.dailyTag = h('em', { class: 'daily-tag', text: 'GÜNÜN ROTASI', hidden: true });
      els.pips = h('div', { class: 'pips', role: 'list', 'aria-label': 'Tur ilerlemesi' });
      els.qNum = h('span', { text: '1' });
      els.qTot = h('small', { text: ' / 5' });
      els.score = h('b', { text: '0' });
      var top = h('header', { class: 'qtop top' }, [
        h('div', { class: 'modebadge' }, [els.badgeWrap, h('div', null, [h('div', { class: 'mb-name' }, [els.modeName, els.dailyTag]), els.modeHint, els.eraTag])]),
        els.pips,
        h('div', { class: 'qstats' }, [
          h('div', null, [h('span', { class: 'over', text: 'SORU' }), h('b', null, [els.qNum, els.qTot])]),
          h('div', null, [h('span', { class: 'over', text: 'PUAN' }), els.score])
        ])
      ]);

      els.fill = h('div', { class: 'fill' });
      els.secs = h('span', { text: '30' });
      els.timer = h('div', { class: 'timer', role: 'timer', 'aria-label': 'Kalan süre' }, [
        h('div', { class: 'track' }, [els.fill]),
        h('div', { class: 'secs' }, [els.secs, h('small', { text: 'sn' })])
      ]);

      els.qline = h('div', { class: 'q-line' });
      els.scope = h('div', { class: 'scope' });
      els.input = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'go', maxlength: '80', 'aria-label': 'Cevabın', placeholder: 'Cevabını yaz…' });
      els.input.addEventListener('input', function () {
        if (st.sub === 'confirm') { dropConfirm(); setSub('input'); }
      });
      var send = h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () { submit(); } }, ['GÖNDER', U.kbd('↵')]);
      els.answer = h('div', { class: 'answer' }, [els.input, send]);
      els.pass = h('button', { class: 'btn-text', type: 'button', disabled: true, onclick: function () { U.act('pass'); } }, ['GEÇ']);
      els.passNote = h('span', { class: 'note' });
      els.aux = h('div', { class: 'aux' }, [
        h('span', null, [els.pass, els.passNote]),
        h('span', { text: 'Türkçe karakter şart değil' })
      ]);
      els.exitBox = h('div', { class: 'fb fb--exit', role: 'alertdialog', 'aria-live': 'assertive', hidden: true });
      els.fbs = h('div', { class: 'fbs', 'aria-live': 'polite' });
      els.result = h('div', { class: 'result', 'aria-live': 'polite' });
      els.body = h('div', { class: 'qbody' }, [
        h('div', { class: 'q' }, [els.qline, els.scope]),
        h('div', { class: 'qinput' }, [els.answer, els.aux, els.exitBox, els.fbs]),
        els.result
      ]);
      els.main = h('main', { class: 'qmain', 'data-sub': 'input' }, [els.timer, els.body]);
      els.keys = h('footer', { class: 'keys' });
      U.append(sec, [top, els.main, els.keys]);
      badge = ui.parts.rose.create(els.badgeWrap, { badge: true });
      renderKeys();
    },
    onShow: function (prev) {
      if (prev === 'menu') fly();
      els.main.classList.remove('enter');
      void els.main.offsetWidth;
      els.main.classList.add('enter');
      if (st.sub === 'input') focusInput();
    },
    onHide: function () { endFly(); },
    onKey: function (e) {
      var tag = e.target && e.target.tagName;
      var enter = e.key === 'Enter' || e.code === 'NumpadEnter';
      if (e.key === 'Escape') {
        e.preventDefault();
        if (st.exitAsk) { setExitAsk(false); focusInput(); return; }
        if (st.sub === 'confirm') { U.act('confirmSuggestion', false); return; }
        if (st.sub === 'input') { setExitAsk(true); return; }
        U.act('toMenu');
        return;
      }
      if (st.exitAsk) {
        if (enter && tag !== 'BUTTON') { e.preventDefault(); setExitAsk(false); U.act('toMenu'); }
        return;
      }
      if (st.sub === 'confirm' && enter) { e.preventDefault(); U.act('confirmSuggestion', true); return; }
      if (st.sub === 'result' && (enter || e.code === 'Space')) {
        if (tag === 'BUTTON' && e.target.closest && !e.target.closest('.res-acts')) return;
        e.preventDefault(); U.act('next'); return;
      }
      if (st.sub === 'input' && enter && !e.repeat && tag !== 'BUTTON') { e.preventDefault(); submit(); }
    },
    events: {
      'app:ready': function (d) { st.asOf = d && d.asOf; },
      'mode:start': function (d) {
        d = d || {};
        st.modeId = d.modeId || null;
        st.daily = !!d.daily;
        st.total = d.total || cfgNum('QUESTIONS_PER_ROUND', 5);
        st.tiers = [];
        st.index = 0;
        st.lastScore = 0;
        updateEraTag('simdi', null);
        renderHead();
        renderPips();
        renderScore();
      },
      'question:show': function (d) {
        d = d || {};
        if (d.modeId && d.modeId !== st.modeId) { st.modeId = d.modeId; renderHead(); }
        st.index = d.index || 0;
        st.total = d.total || st.total;
        st.closed = !!d.closed;
        st.passOpen = false;
        if (st.exitAsk) setExitAsk(false);
        st.lastValid = null;
        st.lastTimeout = false;
        st.lastPass = false;
        st.era = null;
        st.scene = null;
        els.pass.disabled = true;
        els.passNote.textContent = cfgNum('SKIP_AFTER', 10) + ' sn sonra açılır';
        U.clear(els.fbs);
        U.clear(els.result);
        els.input.value = '';
        els.input.disabled = false;
        els.timer.classList.remove('warn');
        els.fill.style.transform = 'scaleX(1)';
        renderQuestion(d);
        renderPips();
        renderScore();
        setSub('input');
        if (ui.screen !== 'question') ui.show('question'); else focusInput();
      },
      'timer:tick': function (d) {
        if (!d || !d.total) return;
        var left = Math.max(0, +d.left || 0);
        els.fill.style.transform = 'scaleX(' + (left / d.total).toFixed(4) + ')';
        els.secs.textContent = String(Math.ceil(left));
        els.timer.classList.toggle('warn', left <= cfgNum('WARN', 5));
        if (d.total - left >= cfgNum('SKIP_AFTER', 10)) openPass();
      },
      'answer:invalid': function (d) {
        d = d || {};
        if (st.sub === 'confirm') { dropConfirm(); setSub('input'); }
        addFb(h('div', { class: 'fb fb--bad' }, [h('span', { class: 'mk', text: '×' }), h('span', { class: 'tx' }, [d.raw ? q(d.raw) : null, d.raw ? ' — ' : '', String(d.reason || 'Geçersiz cevap.')])]));
        focusInput(); els.input.select();
      },
      'answer:none': function (d) {
        d = d || {};
        var msg = st.closed ? 'bu listede yok. Yazımı kontrol et.' : 'havuzumda yok' + (st.asOf ? ' (veri: ' + st.asOf + ')' : '') + '. Başka dene ya da bildir.';
        if (d.newerThanAsOf) msg = 'veri tarihimden daha yeni olabilir. Bildirirsen eklenebilir.';
        var kids = [h('span', { class: 'mk', text: '?' }), h('span', { class: 'tx' }, [q(d.raw || ''), ' ' + msg])];
        if (d.canReport !== false) {
          kids.push(h('span', { class: 'acts' }, [h('button', { class: 'btn btn-no', type: 'button', onclick: function () { U.act('report'); } }, ['BİLDİR'])]));
        }
        addFb(h('div', { class: 'fb fb--none' }, kids));
        openPass();
        focusInput(); els.input.select();
      },
      'answer:confirm': function (d) {
        d = d || {};
        dropConfirm();
        addFb(h('div', { class: 'fb fb--confirm' }, [
          h('span', { class: 'tx' }, [h('small', { text: '“' + (d.raw || '') + '” yazdın' }), 'Şunu mu demek istedin: ', h('b', { text: d.label || d.suggestion || '' }), '?']),
          h('span', { class: 'acts' }, [
            h('button', { class: 'btn btn-ok', type: 'button', onclick: function () { U.act('confirmSuggestion', true); } }, ['EVET', U.kbd('↵')]),
            h('button', { class: 'btn btn-no', type: 'button', onclick: function () { U.act('confirmSuggestion', false); } }, ['HAYIR', U.kbd('Esc')])
          ])
        ]));
        setSub('confirm');
      },
      'report:saved': function (d) {
        var n = (d && d.count) || 0;
        var btn = els.fbs.querySelector('.fb--none .acts');
        if (btn) { U.clear(btn); btn.appendChild(h('span', { class: 'reported', text: 'Bildirildi' + (n ? ' · toplam ' + n : '') })); }
      },
      'answer:valid': function (d) { st.lastValid = d || null; },
      'era:change': function (d) {
        st.era = (d && d.eraId) || null;
        st.eraYear = d ? d.year : null;
        st.scene = (d && d.scene) || null;
        updateEraTag(st.era, st.eraYear, st.scene);
      },
      'answer:pass': function () { st.lastPass = true; st.tiers[st.index] = 'pas'; renderPips(); },
      'answer:timeout': function () { st.lastTimeout = true; st.tiers[st.index] = 'sure'; renderPips(); },
      'result:show': function (d) {
        d = d || {};
        if (ui.screen !== 'question') return;
        if (!st.lastTimeout && !st.lastPass) st.tiers[st.index] = d.tierId || 'zayif';
        renderPips();
        renderScore();
        renderResult(d);
      }
    }
  };

  function submit() {
    if (st.sub !== 'input') return;
    var v = els.input.value;
    if (!String(v).trim()) { focusInput(); return; }
    U.act('submit', v);
  }
})(typeof window !== 'undefined' ? window : globalThis);
