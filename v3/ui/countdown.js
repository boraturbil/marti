/* PUSULLA görsel katman — yeni güne geri sayım (sorular her gece yerel 00:00'da yenilenir).
 * Günün anahtarı cihaz saatinden (daily.getTodayKey: yerel tarih) üretildiği için sayaç yerel gece yarısına sayar.
 * Tek bir saniyelik sayaç tüm kayıtlı öğeleri günceller; öğe DOM'dan çıkınca kendiliğinden bırakılır.
 * Sıfıra inince menü ya da özet ekranındaysa yeni gün yüklenir (toMenu: günün kaydı yeniden okunur).
 *   ui.parts.countdown.tiles()  -> kağıt rakam taşları (SA : DK : SN)
 *   ui.parts.countdown.text(el) -> el.textContent = "05:59:12"
 *   ui.parts.countdown.watch(fn) -> fn(ms, parts) her saniye
 *   ui.parts.countdown.variant() -> ana ekran fikri: ?sayac=a|b|c (varsayılan b) */
(function (global) {
  'use strict';
  var P = global.PUSULLA, ui = P && P.ui;
  if (!ui) return;
  var U = ui.util, h = U.h;

  function msLeft(now) {
    now = now || new Date();
    var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0); // yaz saati geçişinde de doğru
    return Math.max(0, next.getTime() - now.getTime());
  }
  function parts(ms) {
    var s = Math.ceil(ms / 1000);
    return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60];
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(ms) { var p = parts(ms); return pad(p[0]) + ':' + pad(p[1]) + ':' + pad(p[2]); }
  // ekran okuyucu için: "5 saat 59 dakika" (saniyeyi okutmaz)
  function spoken(ms) { var p = parts(ms); return (p[0] ? p[0] + ' saat ' : '') + p[1] + ' dakika'; }

  var subs = [], timer = 0, dayKey = null;
  function today() { try { return P.daily && P.daily.getTodayKey ? P.daily.getTodayKey() : new Date().toDateString(); } catch (e) { return ''; } }
  function tick() {
    var ms = msLeft(), p = parts(ms);
    subs = subs.filter(function (s) { return !s.el || s.el.isConnected; });
    subs.forEach(function (s) { try { s.fn(ms, p); } catch (e) { /* tek öğe bozulsa da sayaç sürer */ } });
    var k = today();
    if (dayKey && k !== dayKey) rollover();
    dayKey = k;
    if (!subs.length && timer) { global.clearInterval(timer); timer = 0; }
  }
  function rollover() {
    // yeni gün: menüde ya da gün sonucundaysa taze kayıtla menüye dön (yarım bir sorunun ortasına dokunulmaz)
    if (ui.screen === 'menu' || ui.screen === 'summary') U.act('toMenu');
    if (P.events && P.events.emit) P.events.emit('day:rollover', { day: dayKey });
  }
  function watch(fn, el) {
    subs.push({ fn: fn, el: el || null });
    if (!timer) { dayKey = today(); timer = global.setInterval(tick, 1000); }
    var ms = msLeft(); fn(ms, parts(ms));
  }
  function text(el) {
    watch(function (ms) { el.textContent = fmt(ms); }, el);
    return el;
  }
  // kağıt rakam taşları: her birimin iki hanesi ayrı kartta, altında birim adı
  function tiles(opts) {
    opts = opts || {};
    var box = h('span', { class: 'cd-tiles' + (opts.cls ? ' ' + opts.cls : ''), role: 'timer', 'aria-live': 'off' });
    var cells = [], units = ['sa', 'dk', 'sn'];
    units.forEach(function (u, i) {
      var a = h('i', { text: '0' }), b = h('i', { text: '0' });
      cells.push([a, b]);
      box.appendChild(h('span', { class: 'cd-unit' }, [h('span', { class: 'cd-pair' }, [a, b]), h('small', { text: u })]));
      if (i < 2) box.appendChild(h('span', { class: 'cd-sep', 'aria-hidden': 'true', text: ':' }));
    });
    watch(function (ms, p) {
      for (var i = 0; i < 3; i++) {
        var s = pad(p[i]);
        if (cells[i][0].textContent !== s.charAt(0)) cells[i][0].textContent = s.charAt(0);
        if (cells[i][1].textContent !== s.charAt(1)) { cells[i][1].textContent = s.charAt(1); flip(cells[i][1]); }
      }
      box.setAttribute('aria-label', 'Yeni oyuna ' + spoken(ms));
    }, box);
    return box;
  }
  function flip(el) {
    if (U.reducedMotion && U.reducedMotion()) return;
    el.classList.remove('cd-flip'); void el.offsetWidth; el.classList.add('cd-flip');
  }
  function variant() {
    try { var m = /[?&]sayac=([abc])\b/.exec(global.location.search || ''); if (m) return m[1]; } catch (e) { /* yok */ }
    return 'b';
  }

  ui.parts.countdown = { msLeft: msLeft, fmt: fmt, parts: parts, watch: watch, text: text, tiles: tiles, variant: variant, spoken: spoken };
})(typeof window !== 'undefined' ? window : globalThis);
