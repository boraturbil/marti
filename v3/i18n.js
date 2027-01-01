/* PUSULLA v3 — sürüm dili (tr | en) ve arayüz metni. İlk yüklenen oyun betiğidir; sözleşme: notlar/en/PLAN_EN.md.
 *   PUSULLA.lang, PUSULLA.t('anahtar', {n: 3}), PUSULLA.switchLang()
 * Sözlükler lang/tr.js ve lang/en.js içinde; sayfada yalnız seçilen dilinki yüklenir. */
(function (root) {
  'use strict';
  var P = (root.PUSULLA = root.PUSULLA || {});
  var LANG_KEY = 'pusulla.lang'; // yalnız telefon uygulaması kaydeder

  function valid(l) { return l === 'tr' || l === 'en' ? l : null; }
  function pick() {
    var rel = Boolean(root.PUSULLA_RELEASE);
    // yayın paketi: İngilizce sürüm hazır değilse (config.js EN_READY) dil her koşulda Türkçedir
    if (rel && !root.PUSULLA_EN_READY) return 'tr';
    if (valid(root.PUSULLA_LANG)) return root.PUSULLA_LANG;
    if (!rel) {
      try { var m = /[?&]lang=(en|tr)(?:&|$)/.exec(String(root.location.search || '')); if (m) return m[1]; } catch (e) { /* tarayıcı değil */ }
    }
    if (rel && root.PUSULLA_APP) {
      try { var s = valid(root.localStorage.getItem(LANG_KEY)); if (s) return s; } catch (e) { /* kayıt kapalı */ }
      var n = (root.navigator && root.navigator.language) || 'tr';
      return /^tr\b/i.test(n) ? 'tr' : 'en';
    }
    return 'tr';
  }

  P.lang = pick();
  P.strings = P.strings || {};
  var EN = P.lang === 'en';
  P.locale = EN ? 'en-GB' : 'tr-TR';
  P.upper = function (s) { s = String(s == null ? '' : s); return EN ? s.toUpperCase() : s.toLocaleUpperCase('tr-TR'); };
  P.lower = function (s) { s = String(s == null ? '' : s); return EN ? s.toLowerCase() : s.toLocaleLowerCase('tr-TR'); };

  function dict() {
    var d = P.strings[P.lang];
    if (!d && typeof require === 'function' && typeof module !== 'undefined') d = P.strings[P.lang] = require('./lang/' + P.lang + '.js'); // node testleri
    return d || {};
  }
  P.t = function (key, vars) {
    var s = dict()[key];
    if (s === undefined) return key;
    return vars ? s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] === undefined || vars[k] === null ? m : String(vars[k]); }) : s;
  };

  // Dil değişimi: uygulamada seçim kaydedilir ve oyun yeniden açılır; sitede / ile /en/ arasında gidilir.
  P.switchLang = function () {
    var to = EN ? 'tr' : 'en';
    if (root.PUSULLA_APP) {
      try { root.localStorage.setItem(LANG_KEY, to); } catch (e) { /* kayıt kapalı */ }
      root.location.reload();
    } else if (root.PUSULLA_RELEASE) root.location.href = EN ? './' : 'en/'; // /en/ sayfasında <base href="../"> var
    else root.location.search = '?lang=' + to;
  };
  try { root.document.documentElement.lang = P.lang; } catch (e) { /* tarayıcı değil */ }

  if (typeof module !== 'undefined' && module.exports) module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
