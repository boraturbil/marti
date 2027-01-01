/* PUSULLA görsel katman — Sıralama: bugün / bu hafta tablosu. Katılmak isteğe bağlı; katılmayanın hiçbir verisi gönderilmez.
 * Sunucu: sunucu/siralama.mjs. Ad serbest yazılmaz, sunucu verir (küfür ve kişisel bilgi girmesin diye). */
(function (global) {
  'use strict';
  var P = global.PUSULLA, ui = P && P.ui;
  if (!ui || !ui.parts.overlay) return;
  if (P.lang === 'en') return; // tablo Türkçe sürümün soruları içindir; İngilizce sürümün ayrı tablosu henüz yok
  if (global.PUSULLA_RELEASE && !global.PUSULLA_SIRALAMA) return; // sunucu kurulmadan yayın paketinde görünmez
  var U = ui.util, h = U.h, KEY = 'pusulla.v3.siralama', DAY = 86400000;
  var tab = 'gun', els = {}, asked = 0, syncing = null;

  function base() {
    if (global.PUSULLA_RELEASE) {
      var site = U.cfg().SITE;
      if (!site) return null;
      return global.location.hostname.replace(/^www\./, '') === site ? '/api/' : 'https://' + site + '/api/';
    }
    return 'http://localhost:5178/api/';
  }
  function load() { try { return JSON.parse(global.localStorage.getItem(KEY)) || null; } catch (e) { return null; } }
  function save(m) { try { if (m) global.localStorage.setItem(KEY, JSON.stringify(m)); else global.localStorage.removeItem(KEY); } catch (e) { /* depolama kapalı */ } }
  function call(path, body) {
    var b = base();
    if (!b || !global.fetch) return Promise.reject(new Error('kapali'));
    var ac = global.AbortController ? new global.AbortController() : null;
    var t = global.setTimeout(function () { if (ac) ac.abort(); }, 8000);
    return global.fetch(b + path, { method: body ? 'POST' : 'GET', headers: body ? { 'content-type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined, signal: ac ? ac.signal : undefined, credentials: 'omit', cache: 'no-store' })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) { var e = new Error(j.hata || r.status); e.status = r.status; throw e; } return j; }); })
      .then(function (j) { global.clearTimeout(t); return j; }, function (e) { global.clearTimeout(t); throw e; });
  }
  function today() { return P.daily.getTodayKey(); } // Türkiye günü
  function cred(m) { return { id: m.id, anahtar: m.anahtar }; }
  function num(n) { return Number(n || 0).toLocaleString('tr-TR'); }

  // Son iki günün biten ve henüz gönderilmemiş oyunları (bağlantı yokken biten gün sonradan gider).
  function pending(m) {
    var days = {}, out = [];
    try { days = P.store.read().days || {}; } catch (e) { return out; }
    [P.daily.getTodayKey(new Date(P.daily.nowMs() - DAY)), today()].forEach(function (k) {
      var rec = days[k];
      if (!rec || !rec.completed || rec.fmt !== 2 || (m.giden || []).indexOf(k) >= 0) return;
      var s = {}, full = true;
      (rec.route || []).forEach(function (id) { var rows = (rec.legs && rec.legs[id] && rec.legs[id].rows) || []; if (rows.length !== 3) full = false; s[id] = rows.map(function (r) { return r.tierId || 'pas'; }); });
      if (full) out.push({ gun: k, sonuc: s });
    });
    return out;
  }
  function sync() {
    if (syncing) return syncing;
    var m = load();
    if (!m) return Promise.resolve(null);
    var last = null;
    syncing = pending(m).reduce(function (p, d) {
      return p.then(function () {
        return call('puan', { id: m.id, anahtar: m.anahtar, gun: d.gun, sonuc: d.sonuc }).then(function (r) { last = r; }, function (e) {
          if (e.status === 401) { save(null); m = null; } // sunucuda artık yok
          if (e.status !== 400 && e.status !== 422) throw e;
        }).then(function () { if (m) { m.giden = (m.giden || []).concat(d.gun).slice(-7); save(m); } });
      });
    }, Promise.resolve()).then(function () { syncing = null; return last; }, function (e) { syncing = null; throw e; });
    return syncing;
  }

  /* ---------- pencere ---------- */
  function rowEl(r) {
    return h('div', { class: 'ld-row' + (r.ben ? ' is-me' : ''), role: 'row' }, [
      h('span', { class: 'ld-no', role: 'cell', text: num(r.sira) }),
      h('span', { class: 'ld-ad', role: 'cell' }, [r.ad, r.ben ? h('small', { text: 'sen' }) : null]),
      h('b', { class: 'ld-p', role: 'cell', text: num(r.puan) })
    ]);
  }
  function say(text, retry) {
    U.clear(els.list);
    els.list.appendChild(h('p', { class: 'ld-msg', text: text }));
    if (retry) els.list.appendChild(h('button', { class: 'btn btn-ghost', type: 'button', onclick: refresh }, ['Yeniden dene']));
  }
  function refresh() {
    var n = ++asked, m = load();
    els.tabs.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-t') === tab ? 'true' : 'false'); });
    els.count.textContent = '';
    say('Sıralama yükleniyor…');
    sync().catch(function () { /* tablo yine de denensin */ }).then(function () {
      return call('tablo?tur=' + tab + '&gun=' + today() + (m ? '&id=' + encodeURIComponent(m.id) : ''));
    }).then(function (d) {
      if (n !== asked) return;
      els.count.textContent = d.oyuncu ? num(d.oyuncu) + ' oyuncu' : '';
      if (!d.ilk.length) { say(tab === 'gun' ? 'Bugünü henüz kimse bitirmedi. İlk sen ol.' : 'Bu hafta henüz puan yok. İlk sen ol.'); return; }
      U.clear(els.list);
      var t = h('div', { class: 'ld-tbl', role: 'table', 'aria-label': tab === 'gun' ? 'Bugünün sıralaması' : 'Haftanın sıralaması' }, d.ilk.map(rowEl));
      if (d.ben && m && !d.ilk.some(function (r) { return r.ben; })) t.appendChild(rowEl({ sira: d.ben.sira, ad: m.ad, puan: d.ben.puan, ben: true }));
      els.list.appendChild(t);
    }).catch(function () { if (n === asked) say('Sıralamaya ulaşılamadı. İnternet bağlantını kontrol et.', true); });
  }
  function busy(btn, p, fail) {
    btn.disabled = true; els.note.textContent = '';
    p.then(function () { 
      page(els.frame, els.close);
      var old = els.day; // gün sonucu açıksa oradaki kutu da yenilensin
      if (old && old.parentNode) old.parentNode.replaceChild(dayLine(), old);
      var b = global.document.querySelector('.ov-win .ov-acts .btn-primary'); if (b) b.focus({ preventScroll: true });
    }, function () { btn.disabled = false; els.note.textContent = fail; });
  }
  function page(frame, close) {
    els.frame = frame; els.close = close;
    var m = load();
    els.note = h('span', { class: 'note', role: 'status', 'aria-live': 'polite' });
    els.count = h('span', { class: 'ld-count' });
    els.list = h('div', { class: 'ld-list' });
    els.tabs = [['gun', 'Bugün'], ['hafta', 'Bu hafta']].map(function (x) {
      return h('button', { class: 'btn btn-ghost ld-tab', type: 'button', 'data-t': x[0], onclick: function () { tab = x[0]; refresh(); } }, [x[1]]);
    });
    var acts;
    if (m) {
      var armed = false;
      acts = [
        h('button', { class: 'btn btn-primary', type: 'button', onclick: close }, ['Tamam', U.kbd('↵')]),
        h('button', { class: 'btn btn-no', type: 'button', onclick: function () {
          var b = this;
          if (!armed) { armed = true; b.textContent = 'Emin misin? Puanların silinir'; b.classList.add('btn-danger'); return; }
          busy(b, call('sil', cred(m)).catch(function (e) { if (e.status !== 401) throw e; }).then(function () { save(null); }), 'Silinemedi. Bağlantını kontrol edip yeniden dene.');
        } }, ['Sıralamadan çık']),
        els.note
      ];
    } else {
      acts = [
        h('button', { class: 'btn btn-primary', type: 'button', onclick: function () { busy(this, call('katil', {}).then(function (r) { save({ id: r.id, anahtar: r.anahtar, ad: r.ad, giden: [] }); }), 'Katılamadın. Bağlantını kontrol edip yeniden dene.'); } }, ['Sıralamaya katıl']),
        h('button', { class: 'btn btn-ghost', type: 'button', onclick: close }, ['Kapat']),
        els.note
      ];
    }
    frame('Sıralama', [
      m ? h('div', { class: 'ld-me' }, [h('span', { text: 'Adın' }), h('b', { text: m.ad }),
        h('button', { class: 'btn-text', type: 'button', onclick: function () { busy(this, call('ad', cred(m)).then(function (r) { m.ad = r.ad; save(m); }), 'Ad değişmedi. Birazdan yeniden dene.'); } }, ['Başka ad ver'])])
        : h('p', { class: 'ov-lead', text: 'Günün oyununu bitirince puanın sıralamaya girer. Adını oyun verir; senden ad, e-posta ya da hesap istemez. İstediğin an çıkabilirsin, puanların silinir.' }),
      h('div', { class: 'ld-tabs' }, els.tabs.concat(els.count)),
      els.list
    ], acts);
    refresh();
  }

  /* ---------- gün sonucundaki satır ---------- */
  function dayLine() {
    var m = load();
    var txt = h('span', { text: m ? 'Sıran hesaplanıyor…' : 'Puanını diğer oyuncularla karşılaştır.' });
    var box = h('div', { class: 'ds-next ds-rank' }, [
      h('div', { class: 'ds-next-txt' }, [h('b', { text: 'Sıralama' }), txt]),
      h('button', { class: 'btn btn-ghost', type: 'button', onclick: function () { tab = 'gun'; ui.parts.overlay.open('leader'); } }, [m ? 'SIRALAMAYI AÇ' : 'KATIL'])
    ]);
    els.day = box;
    if (m) sync().then(function (r) { return r || call('tablo?tur=gun&gun=' + today() + '&id=' + encodeURIComponent(m.id)); }).then(function (r) {
      txt.textContent = r && r.ben ? 'Bugün ' + num(r.oyuncu) + ' oyuncu içinde ' + num(r.ben.sira) + '. sıradasın.' : 'Bugünkü puanın henüz tabloda değil.';
    }).catch(function () { txt.textContent = 'Bağlantı yok. Puanın bağlanınca gönderilir.'; });
    return box;
  }

  ui.parts.leader = {
    dayLine: dayLine,
    events: { 'app:ready': function () { if (load()) sync().catch(function () { /* sonra yeniden denenir */ }); } }
  };
  ui.parts.overlay.pages.leader = page;
})(typeof window !== 'undefined' ? window : globalThis);
