/* PUSULLA görsel katman — soru ekranı: süre cetveli, ilerleme kutuları, cevap, geri bildirim, sonuç paneli. */
(function (global) {
  'use strict';
  var P = global.PUSULLA;
  var ui = P && P.ui;
  if (!ui) return;
  var U = ui.util, tx = P.t, h = U.h;

  var els = {}, badge = null;
  var st = {
    modeId: null, daily: false, index: 0, total: 5, tiers: [], closed: false,
    sub: 'input', exitAsk: false, passOpen: false, routeIndex: 0, routeTotal: 8, lastValid: null, flyTimer: null, asOf: null, lastScore: 0
  };

  function ico(name, cls) {
    var NS = 'http://www.w3.org/2000/svg', d = global.document;
    var svg = d.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'ico' + (cls ? ' ' + cls : ''));
    svg.setAttribute('aria-hidden', 'true');
    var use = d.createElementNS(NS, 'use');
    use.setAttribute('href', 'ui/icons.svg#' + name);
    svg.appendChild(use);
    return svg;
  }
  function tierText(t) { return (t === 'pas' || t === 'sure') ? 'var(--dim-strong)' : 'var(--tier-' + t + ')'; }
  function cfgNum(k, d) { var c = U.cfg(); return (c && typeof c[k] === 'number') ? c[k] : d; }

  /* ---------- başlık ---------- */
  function renderHead() {
    var id = st.modeId || 'rota';
    var info = U.modeInfo(id);
    ui.root.style.setProperty('--accent', 'var(--mode-' + id + ')');
    els.modeName.textContent = U.upper(info.name || id);
    els.modeGoal.textContent = info.hint || '';
    els.modeGoal.hidden = !info.hint;
    els.modeChip.title = info.hint || '';
    els.dailyTag.hidden = !st.daily;
    els.dailyTag.textContent = tx('q.daily') + ' · ' + ((st.routeIndex || 0) + 1) + '/' + (st.routeTotal || 8);
    if (badge) badge.setMode(id);
  }

  // katman sembolleri (üst şerit kareleri)
  var PIP_SYM = { tam: '★', cokyakin: '◆', yakin: '●', uzak: '▲', zayif: '▼', pas: '–', sure: '–' };
  function renderPips() {
    U.clear(els.pips);
    for (var i = 0; i < st.total; i++) {
      var t = st.tiers[i];
      var cls = 'pip' + (t ? ' done' : '') + (!t && i === st.index ? ' now' : '');
      els.pips.appendChild(h('span', {
        class: cls, role: 'listitem', style: t ? 'background:var(--tier-' + t + ')' : null, text: t ? (PIP_SYM[t] || '') : '',
        'aria-label': tx('q.pip', { n: i + 1 }) + (t ? ': ' + U.tierLabel(t) : (i === st.index ? tx('q.now') : ''))
      }));
    }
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
    if (!eraId || eraId === 'simdi') { els.eraTag.textContent = tx('q.here'); return; }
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
    bits.push(d.closed ? tx('q.closed') : tx('q.open'));
    if (d.scope) bits.push(String(d.scope));
    U.clear(els.scope);
    bits.forEach(function (b, i) { if (i) els.scope.appendChild(h('i', { class: 'sep', text: '·' })); els.scope.appendChild(h('span', { text: b })); });
    setInfo(false);
  }

  function setInfo(on) {
    els.info.setAttribute('aria-expanded', on ? 'true' : 'false');
    els.scope.classList.toggle('open', !!on);
  }

  // konu: ekran yazısı (display font)
  function subjectNode(str) {
    return h('span', { class: 'subj' }, [h('span', { class: 'subj-txt', text: str })]);
  }

  /* ---------- geri bildirim ---------- */
  function addFb(node) {
    els.fbs.insertBefore(node, els.fbs.firstChild);
    while (els.fbs.children.length > 2) els.fbs.removeChild(els.fbs.lastChild);
  }
  function dropConfirm() {
    var c = els.fbs.querySelector('.fb--confirm');
    if (c) c.parentNode.removeChild(c);
  }
  function q(s) { return h('q', { text: s }); }

  function setSub(sub) {
    st.sub = sub;
    // öneri ekrandayken kutu kilitli DEĞİL: oyuncu silip yeniden yazabilir (input olayı öneriyi kapatır)
    if (els.input) els.input.readOnly = false;
    els.main.setAttribute('data-sub', sub);
    renderKeys();
  }

  // soru sürerken Esc: menüye dönmeden önce onay iste (ilerleme motor tarafından kaydedilir)
  function setExitAsk(on) {
    st.exitAsk = !!on;
    U.clear(els.exitBox);
    els.exitBox.hidden = !on;
    if (on) {
      els.exitBox.appendChild(h('span', { class: 'tx', text: tx('q.exit') }));
      els.exitBox.appendChild(h('span', { class: 'acts' }, [
        h('button', { class: 'btn btn-ok', type: 'button', onclick: function () { setExitAsk(false); U.act('toMenu'); } }, [tx('q.toMenu'), U.kbd('↵')]),
        h('button', { class: 'btn btn-no', type: 'button', onclick: function () { setExitAsk(false); focusInput(); } }, [tx('q.goOn'), U.kbd('Esc')])
      ]));
      var b = els.exitBox.querySelector('.btn-ok');
      if (b) { try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
    }
    renderKeys();
  }

  function openPass() {
    if (st.passOpen) return;
    st.passOpen = true;
    els.pass.hidden = false;
  }

  function renderKeys() {
    U.clear(els.keys);
    els.keys.classList.remove('keys--tl', 'tl-v-a');
    var items;
    if (st.exitAsk) items = [[['↵'], tx('q.key.toMenu')], [['Esc'], tx('q.key.goOn')]];
    else if (st.sub === 'confirm') items = [[['↵'], tx('q.key.yes')], [['Esc'], tx('q.key.fix')]];
    else if (st.sub === 'result') items = [[['↵'], st.index + 1 >= st.total ? tx(st.daily ? 'q.key.modeResult' : 'q.key.endRound') : tx('q.key.next')], [['Esc'], tx('key.menu')]];
    else items = []; // soru sırasında alt tuş etiketleri gösterilmez
    items.forEach(function (it) {
      els.keys.appendChild(h('span', null, it[0].map(U.kbd).concat([it[1]])));
    });
  }

  /* ---------- sonuç ---------- */
  // sahne adları scenes/core.js'te; çeviri anahtarı yoksa oradaki ad kalır
  function sceneName(sc, id) { var k = 'scene.' + id, s = tx(k); return s === k ? sc.labels[id] : s; }
  function eraName(id, year, scene) {
    var sc = global.PUSULLA.scene;
    if (sc && sc.labels) {
      if (scene && sc.labels[scene]) return sceneName(sc, scene);
      if (sc.pick) { var th = sc.pick(id, year); if (sc.labels[th]) return sceneName(sc, th); }
    }
    var list = U.cfg().ERAS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return U.upper(list[i].name);
    return U.upper(String(id).replace(/_/g, ' '));
  }
  function fy(y, approx) {
    var c = ui.parts.charts;
    return c && c._fmtYear ? c._fmtYear(y, approx) : String(y);
  }
  var TIER_ORDER = ['tam', 'cokyakin', 'yakin', 'uzak', 'zayif'];
  var NEEDLE_DEG = { tam: 0, cokyakin: 28, yakin: 62, uzak: 105, zayif: 150 };
  // küçük pusula: sabit halka + ibre; ibre -80°'den hedefe fırlar, aşar ve oturur (520ms)
  function needle(tier) {
    var NS = 'http://www.w3.org/2000/svg', d = global.document;
    var wrap = d.createElement('span');
    wrap.className = 'res-compass';
    wrap.setAttribute('aria-hidden', 'true');
    var svg = d.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 14 14');
    svg.setAttribute('class', 'res-needle');
    svg.style.setProperty('--a', (tier ? NEEDLE_DEG[tier] : 180) + 'deg');
    var p = d.createElementNS(NS, 'path');
    p.setAttribute('d', 'M6 1h2v1h1v1h1v4H4V3h1V2h1z');
    p.setAttribute('fill', 'currentColor');
    var p2 = d.createElementNS(NS, 'path');
    p2.setAttribute('d', 'M4 8h6v3H9v1H8v1H6v-1H5v-1H4z');
    p2.setAttribute('fill', 'currentColor');
    p2.setAttribute('opacity', '.45');
    p2.setAttribute('shape-rendering', 'crispEdges');
    svg.appendChild(p2);
    p.setAttribute('shape-rendering', 'crispEdges');
    svg.appendChild(p);
    wrap.appendChild(svg);
    return wrap;
  }
  function stopCount() { if (st.cuRaf) { global.cancelAnimationFrame(st.cuRaf); st.cuRaf = 0; } }

  /* ---------- sarkaç fiziği (raptiye etrafında sönümlü salınım) ---------- */
  var pend = { raf: 0, theta: 0, omega: 0, idleT: 0, lastTs: 0 };
  var PEND_G_L = 4.2;   // omega0^2 ≈ 4.2 => T ≈ 3.07 s
  var PEND_DAMP = 1.05; // sönümleme katsayısı
  var PEND_MAX = 0.052; // ~3.0 derece (radyan)

  function stopPendulum() {
    if (pend.raf) { global.cancelAnimationFrame(pend.raf); pend.raf = 0; }
    pend.lastTs = 0;
  }

  function resetPendulum() {
    stopPendulum();
    pend.theta = 0; pend.omega = 0; pend.idleT = 0;
    if (els.body) els.body.style.transform = '';
  }

  function stepPendulum(ts) {
    pend.raf = 0;
    if (!els.body || !global.PUSULLA.paper || U.reducedMotion() || global.document.hidden || ui.screen !== 'question') {
      if (U.reducedMotion() && els.body) els.body.style.transform = '';
      return;
    }
    if (!pend.lastTs) pend.lastTs = ts;
    var dt = Math.min(0.05, Math.max(0.001, (ts - pend.lastTs) / 1000));
    pend.lastTs = ts;
    // theta'' = -(g/L)*sin(theta) - c*theta'
    var acc = -PEND_G_L * Math.sin(pend.theta) - PEND_DAMP * pend.omega;
    pend.omega += acc * dt;
    pend.theta += pend.omega * dt;
    if (pend.theta > PEND_MAX) pend.theta = PEND_MAX;
    else if (pend.theta < -PEND_MAX) pend.theta = -PEND_MAX;
    pend.idleT += dt;
    var idleDeg = 0.28 * Math.sin(pend.idleT * 1.9);
    var deg = (pend.theta * 180 / Math.PI) + idleDeg;
    els.body.style.transform = 'rotate(' + deg.toFixed(3) + 'deg)';
    pend.raf = global.requestAnimationFrame(stepPendulum);
  }

  function startPendulum() {
    if (!els.body || !global.PUSULLA.paper || U.reducedMotion() || global.document.hidden || ui.screen !== 'question') return;
    if (!pend.raf) { pend.lastTs = 0; pend.raf = global.requestAnimationFrame(stepPendulum); }
  }

  function kickPendulum(deg) {
    if (!global.PUSULLA.paper || U.reducedMotion()) {
      if (els.body) els.body.style.transform = '';
      return;
    }
    var rad = (deg || 2.4) * Math.PI / 180;
    pend.theta = rad;
    pend.omega = rad * 0.6;
    startPendulum();
  }
  // puan sayacı: 600ms, 12 adım (steps(12)); hareket azaltmada doğrudan son değer
  function countUp(node, target) {
    stopCount();
    node.textContent = '+' + target;
    if (U.reducedMotion() || !(target > 0)) return;
    node.textContent = '+0';
    var delay = 240, dur = 600, t0 = null;
    function frame(ts) {
      if (t0 === null) t0 = ts;
      var el = ts - t0 - delay;
      if (el < 0) { st.cuRaf = global.requestAnimationFrame(frame); return; }
      var p = Math.min(1, el / dur);
      node.textContent = '+' + Math.round(target * Math.floor(p * 12) / 12);
      if (p < 1) st.cuRaf = global.requestAnimationFrame(frame);
      else { st.cuRaf = 0; node.textContent = '+' + target; }
    }
    st.cuRaf = global.requestAnimationFrame(frame);
  }
  function renderResult(d) {
    var R = U.clear(els.result);
    var tier = d.tierId || 'zayif';
    var pts = +d.points || 0;
    var player = d.player || {};
    var timedOut = st.lastTimeout, passed = st.lastPass;
    var skipped = timedOut || passed;
    var shownTier = timedOut ? 'sure' : (passed ? 'pas' : tier);
    var isTam = tier === 'tam' && !skipped;
    var labelText = timedOut ? tx('tier.sure') : (passed ? tx('r.passed') : U.tierLabel(tier));
    var lit = skipped ? 0 : Math.max(0, TIER_ORDER.length - Math.max(0, TIER_ORDER.indexOf(tier)));
    // (a) katman şeridi yanar
    var strip = h('div', { class: 'res-strip', 'aria-hidden': 'true', style: '--c:var(--tier-' + shownTier + ')' });
    for (var si = 0; si < TIER_ORDER.length; si++) {
      strip.appendChild(h('i', { class: si < lit ? 'on' : '', style: '--i:' + si }));
    }
    R.appendChild(strip);
    // (b) etiket pop + pusula ibresi + puan sayacı
    var labelNode = h('span', { class: 'res-label' });
    if (isTam) {
      labelText.split('').forEach(function (ch, i) {
        labelNode.appendChild(h('span', { class: 'hop', style: '--i:' + i, text: ch === ' ' ? ' ' : ch }));
      });
    } else labelNode.textContent = labelText;
    var ptsNum = h('span', { class: 'res-num', text: '+' + pts });
    var head = h('div', { class: 'res-head' }, [
      h('div', { class: 'res-tier' + (isTam ? ' res-tier-tam' : ''), style: 'color:' + tierText(shownTier) }, [
        needle(skipped ? null : tier),
        labelNode
      ]),
      h('div', { class: 'res-pts' }, [ptsNum, h('small', { text: tx('r.pts') })])
    ]);
    R.appendChild(head);
    countUp(ptsNum, pts);
    var body = h('div', { class: 'res-body' });
    var topR = R;
    R = body;

    var line = h('p', { class: 'res-line' });
    if (timedOut || passed || !player.label || player.label === '—') {
      var hasDots = d.dots && d.dots.length;
      line.appendChild(h('span', { text: tx(passed ? 'r.youPassed' : (timedOut ? 'r.timeUp' : 'r.noAnswer')) + (hasDots ? tx('r.examples') : '.') }));
    } else {
      line.appendChild(h('span', { class: 'res-ans', text: player.label }));
      var meta = [];
      if (player.year !== null && player.year !== undefined) meta.push(fy(player.year, player.approx));
      if (player.share !== null && player.share !== undefined) meta.push(U.fmtShare(player.share));
      if (meta.length) line.appendChild(h('span', { class: 'res-meta', text: meta.join(' · ') }));
    }
    R.appendChild(line);
    var lv = st.lastValid;
    if (lv && lv.fuzzy && lv.raw) {
      R.appendChild(h('p', { class: 'res-note' }, [q(lv.raw), ' → ', h('b', { text: lv.label }), tx('r.countedAs')]));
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
      R.appendChild(h('p', { class: 'res-note' }, [tx('r.target'), h('b', { text: best.label }), best.year !== null && best.year !== undefined ? ' (' + fy(best.year, best.approx) + ')' : '']));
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
    var nextBtn = h('button', { class: 'btn btn-primary', type: 'button', onclick: function () { U.act('next'); } }, [global.PUSULLA.paper ? tx(last ? (st.daily ? 'r.modeResult' : 'r.endRound') : 'r.next') : tx(last ? (st.daily ? 'r.modeResultUp' : 'r.endRoundUp') : 'r.nextUp'), U.kbd('↵')]);
    // havuz boyutu yalnız grafik/katman başlığındaki alt yazıda geçer (burada tekrar yok)
    R.appendChild(h('div', { class: 'res-acts' }, [nextBtn]));
    topR.appendChild(body);
    els.main.classList.remove('enter');
    els.main.classList.remove('res-in');
    void els.main.offsetWidth;
    els.main.classList.add('res-in');
    setSub('result');
    if (tlist) ui.parts.tiers.timeline(els.keys, d, tlist, st.era, st.eraYear);
    try { nextBtn.focus({ preventScroll: true }); } catch (e) { nextBtn.focus(); }
  }

  /* ---------- menüden rozete uçuş ---------- */
  function fly() {
    var menu = ui.parts.menu && ui.parts.menu.roseEl && ui.parts.menu.roseEl();
    if (!menu || U.reducedMotion() || global.PUSULLA.paper) return; // kagit stilde gecisi kagit top yapar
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

  function shake() {
    if (U.reducedMotion()) return;
    els.input.classList.remove('shake');
    void els.input.offsetWidth;
    els.input.classList.add('shake');
  }

  function focusInput() {
    try { els.input.focus({ preventScroll: true }); } catch (e) { els.input.focus(); }
  }

  ui.parts.question = {
    init: function (sec) {
      els.badgeWrap = h('div', { class: 'mini', 'aria-hidden': 'true' });
      els.modeName = h('b');
      els.dailyTag = h('em', { class: 'daily-tag', text: tx('q.daily'), hidden: true });
      els.modeGoal = h('span', { class: 'mode-goal' });
      els.modeChip = h('div', { class: 'modechip' }, [
        els.badgeWrap,
        h('div', { class: 'mode-meta' }, [
          h('div', { class: 'mode-head' }, [els.modeName, els.dailyTag]),
          els.modeGoal
        ])
      ]);
      els.pips = h('div', { class: 'pips', role: 'list', 'aria-label': tx('q.progress') });
      els.score = h('b', { text: '0' });
      var top = h('header', { class: 'qtop top' }, [
        h('div', { class: 'qchips' }, [els.modeChip]),
        els.pips,
        h('div', { class: 'qstats' }, [h('span', { class: 'over', text: tx('q.score') }), els.score])
      ]);

      els.fill = h('div', { class: 'fill' });
      els.secs = h('span', { text: '30' });
      els.timer = h('div', { class: 'timer', role: 'timer', 'aria-label': tx('q.timeLeft') }, [
        h('div', { class: 'track' }, [els.fill]),
        h('div', { class: 'secs' }, [els.secs, h('small', { text: tx('q.sec') })])
      ]);

      els.qline = h('div', { class: 'q-line' });
      els.scope = h('div', { class: 'scope', id: 'q-scope', role: 'tooltip' });
      els.info = h('button', { class: 'qinfo', type: 'button', 'aria-label': tx('q.info'), 'aria-describedby': 'q-scope', 'aria-expanded': 'false',
        onclick: function () { setInfo(els.info.getAttribute('aria-expanded') !== 'true'); } }, [ico('info')]);
      els.info.addEventListener('blur', function () { setInfo(false); });
      els.input = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'go', maxlength: '80', 'aria-label': tx('q.answer'), placeholder: tx('q.placeholder') });
      els.input.addEventListener('input', function () {
        // öneri açıkken tek karakter bile değişirse öneri kalkar, yazmaya devam edilir
        if (st.sub === 'confirm') { dropConfirm(); U.act('cancelConfirm'); setSub('input'); }
      });
      var send = h('button', { class: 'btn btn-primary btn-sq', type: 'button', 'aria-label': tx('q.send'), title: tx('q.sendTitle'), onclick: function () { submit(); } }, [ico('enter')]);
      els.answer = h('div', { class: 'answer' }, [els.input, send]);
      els.pass = h('button', { class: 'btn-text', type: 'button', hidden: true, onclick: function () { U.act('pass'); } }, [ico('skip', 'ico--sm'), tx('q.pass')]);
      els.aux = h('div', { class: 'aux' }, [els.pass]);
      els.exitBox = h('div', { class: 'fb fb--exit', role: 'alertdialog', 'aria-live': 'assertive', hidden: true });
      els.fbs = h('div', { class: 'fbs', 'aria-live': 'polite' });
      els.result = h('div', { class: 'result', 'aria-live': 'polite' });
      els.pin = h('span', { class: 'qpin', 'aria-hidden': 'true' });
      // mod tanıtımı (2026-12-05): günün rotasında modun ilk sorusundan önce aynı kartta ~3,5 sn mod adı + kuralı
      els.intro = h('div', { class: 'qintro', role: 'status', 'aria-live': 'polite', hidden: true });
      els.body = h('div', { class: 'qbody' }, [
        els.pin,
        els.intro,
        h('div', { class: 'q' }, [h('div', { class: 'qrow' }, [els.qline, els.info]), els.scope]),
        els.timer,
        els.result
      ]);
      els.main = h('main', { class: 'qmain', 'data-sub': 'input' }, [els.body]);
      els.dock = h('div', { class: 'qdock pane qinput' }, [els.exitBox, els.fbs, els.answer, els.aux]);
      els.keys = h('footer', { class: 'keys' });
      els.sec = sec;
      U.append(sec, [top, els.main, els.dock, els.keys]);
      global.document.addEventListener('visibilitychange', function () {
        ui.root.classList.toggle('pu-hidden', global.document.hidden);
        if (global.document.hidden) stopPendulum();
        else if (ui.screen === 'question') startPendulum();
      });
      badge = ui.parts.rose.create(els.badgeWrap, { badge: true });
      renderKeys();
    },
    onShow: function (prev) {
      if (prev === 'menu') fly();
      els.main.classList.remove('enter');
      void els.main.offsetWidth;
      els.main.classList.add('enter');
      kickPendulum(2.5);
      if (st.sub === 'input') focusInput();
    },
    onHide: function () { endFly(); stopCount(); resetPendulum(); },
    eraLabel: function (id, year, scene) { return eraName(id, year, scene); },
    onKey: function (e) {
      // mod tanıtımı kendiliğinden geçer: tuşlar yutulur (Enter soruya sızmasın), Esc menüye döner
      if (els.sec.classList.contains('q-intro')) { e.preventDefault(); if (e.key === 'Escape') U.act('toMenu'); return; }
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
        st.tiers = (d.tiers || []).slice();
        st.index = d.daily ? st.tiers.length : 0;
        st.lastScore = d.score || 0;
        st.routeIndex = d.routeIndex || 0;
        st.routeTotal = d.routeTotal || 8;
        updateEraTag('simdi', null);
        renderHead();
        renderPips();
        renderScore();
      },
      'mode:intro': function (d) {
        d = d || {};
        var id = d.modeId || st.modeId, info = U.modeInfo(id);
        U.clear(els.intro);
        els.intro.style.setProperty('--qi-c', 'var(--mode-' + id + ', var(--ink))');
        els.intro.appendChild(h('div', { class: 'qi-name' }, [info.arrow ? h('span', { class: 'qi-ar', text: info.arrow }) : null, U.upper(info.name || id || '')]));
        if (info.hint) els.intro.appendChild(h('div', { class: 'qi-rule', text: info.hint }));
        els.intro.hidden = false;
        els.sec.classList.add('q-intro');
        if (st.exitAsk) setExitAsk(false);
        stopCount();
        U.clear(els.fbs); U.clear(els.result);
        els.pass.hidden = true;
        els.input.value = '';
        els.input.disabled = true;
        setSub('input');
        els.main.classList.remove('res-in', 'enter');
        void els.main.offsetWidth;
        els.main.classList.add('enter');
        if (ui.screen !== 'question') ui.show('question');
      },
      'question:show': function (d) {
        d = d || {};
        els.sec.classList.remove('q-intro');
        els.intro.hidden = true;
        if (d.modeId && d.modeId !== st.modeId) { st.modeId = d.modeId; renderHead(); }
        st.index = d.index || 0;
        st.total = d.total || st.total;
        st.closed = !!d.closed;
        st.passOpen = false;
        if (st.exitAsk) setExitAsk(false);
        stopCount();
        els.main.classList.remove('res-in');
        els.main.classList.remove('enter');
        void els.main.offsetWidth;
        els.main.classList.add('enter');
        st.lastValid = null;
        st.lastTimeout = false;
        st.lastPass = false;
        st.era = null;
        st.scene = null;
        els.pass.hidden = true;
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
        kickPendulum(2.5);
        if (ui.screen !== 'question') ui.show('question'); else focusInput();
      },
      'timer:tick': function (d) {
        if (!d || !d.total) return;
        var left = Math.max(0, +d.left || 0);
        els.fill.style.transform = 'scaleX(' + (left / d.total).toFixed(4) + ')';
        els.secs.textContent = String(Math.ceil(left));
        els.timer.classList.toggle('warn', left <= cfgNum('WARN', 5));
        if (d.total - left >= cfgNum('SKIP_AFTER', 5)) openPass();
      },
      'answer:invalid': function (d) {
        d = d || {};
        if (st.sub === 'confirm') { dropConfirm(); setSub('input'); }
        addFb(h('div', { class: 'fb fb--bad' }, [h('span', { class: 'mk', text: '×' }), h('span', { class: 'tx' }, [d.raw ? q(d.raw) : null, d.raw ? ' — ' : '', String(d.reason || tx('q.invalid'))])]));
        shake();
        focusInput(); els.input.select();
      },
      'answer:none': function (d) {
        d = d || {};
        var msg = st.closed ? tx('q.noneClosed') : tx('q.none', { asof: st.asOf ? tx('q.noneAsof', { d: st.asOf }) : '' });
        if (d.newerThanAsOf) msg = tx('q.newer');
        var kids = [h('span', { class: 'mk', text: '?' }), h('span', { class: 'tx' }, [q(d.raw || ''), ' ' + msg])];
        if (d.canReport !== false) {
          kids.push(h('span', { class: 'acts' }, [h('button', { class: 'btn btn-no', type: 'button', onclick: function () { U.act('report'); } }, [tx('q.report')])]));
        }
        addFb(h('div', { class: 'fb fb--none' }, kids));
        openPass();
        focusInput(); els.input.select();
      },
      'answer:confirm': function (d) {
        d = d || {};
        dropConfirm();
        addFb(h('div', { class: 'fb fb--confirm' }, [
          h('span', { class: 'tx' }, [h('small', { text: tx('q.typed', { s: d.raw || '' }) }), tx('q.didYouMean'), h('b', { text: d.label || d.suggestion || '' }), '?']),
          h('span', { class: 'acts' }, [
            h('button', { class: 'btn btn-ok', type: 'button', onclick: function () { U.act('confirmSuggestion', true); } }, [tx('q.yes'), U.kbd('↵')]),
            h('button', { class: 'btn btn-no', type: 'button', onclick: function () { U.act('confirmSuggestion', false); } }, [tx('q.no'), U.kbd('Esc')])
          ])
        ]));
        setSub('confirm');
      },
      'report:saved': function (d) {
        var n = (d && d.count) || 0;
        var btn = els.fbs.querySelector('.fb--none .acts');
        if (btn) { U.clear(btn); btn.appendChild(h('span', { class: 'reported', text: tx('q.reported') + (n ? tx('q.reportedN', { n: n }) : '') })); }
      },
      'answer:valid': function (d) { st.lastValid = d || null; },
      // süre dolarken motor kutudaki yazıyı ister (Enter'a basılmamış cevap)
      'answer:draft': function (d) { if (d && els.input && st.sub !== 'result') d.raw = els.input.value || ''; },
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
    kickPendulum(-2.1);
    U.act('submit', v);
  }
})(typeof window !== 'undefined' ? window : globalThis);
