/* Yayın katmanı: telefon uygulaması (Capacitor) ile tarayıcı sürümünün ortak ek kodu. paketle.mjs bunu kopru.js olarak paketler. */
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Keyboard } from '@capacitor/keyboard';
import { SplashScreen } from '@capacitor/splash-screen';

const yerel = Capacitor.isNativePlatform();
const kok = document.documentElement;
kok.classList.add('yayin', yerel ? 'yerel' : 'tarayici', 'p-' + Capacitor.getPlatform());

// Klavye açılınca görünen alan küçülür: soru ekranı o yüksekliğe sığar.
const vv = window.visualViewport;
function boyut() {
  if (!vv || vv.scale > 1.05) return;
  const acik = window.innerHeight - vv.height > 120 || vv.height < Math.min(460, screen.height * 0.62);
  kok.style.setProperty('--gorunen', Math.round(vv.height) + 'px');
  kok.classList.toggle('klavye', acik && document.activeElement?.tagName === 'INPUT');
  if (acik && window.scrollY && document.body.dataset.phase !== 'menu') window.scrollTo(0, 0);
}
if (vv) { vv.addEventListener('resize', boyut); vv.addEventListener('scroll', boyut); }
document.addEventListener('focusin', () => setTimeout(boyut, 60));
document.addEventListener('focusout', () => setTimeout(boyut, 60));
boyut();

if (yerel) {
  const b64 = (blob) => new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(',')[1]);
    r.onerror = no;
    r.readAsDataURL(blob);
  });
  window.PUSULLA_NATIVE = {
    async shareImage(blob, ad, metin) {
      const { uri } = await Filesystem.writeFile({ path: ad, data: await b64(blob), directory: Directory.Cache });
      try { await Share.share({ text: metin, files: [uri] }); }
      catch (e) { if (!/cancel/i.test(String(e && e.message))) throw e; }
    }
  };
  // Android geri tuşu = oyundaki Esc; menüde, açık pencere yoksa uygulamayı arkaya alır.
  App.addListener('backButton', () => {
    if (location.pathname.endsWith('gizlilik.html')) { location.replace('index.html'); return; }
    const pencere = document.querySelector('.story-ov, .ov-back:not([hidden])');
    if (document.body.dataset.phase === 'menu' && !pencere) { App.minimizeApp(); return; }
    (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
  });
  if (Capacitor.getPlatform() === 'ios') Keyboard.setAccessoryBarVisible({ isVisible: false }).catch(() => {});
  const kapat = () => SplashScreen.hide({ fadeOutDuration: 250 }).catch(() => {});
  if (document.readyState === 'complete') setTimeout(kapat, 150); else window.addEventListener('load', () => setTimeout(kapat, 150));
} else if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
