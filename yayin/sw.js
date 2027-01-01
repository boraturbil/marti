/* Çevrimdışı oynama. Kabuk (kod, veri, yazı tipi) kurulurken alınır; arka planlar ilk görüldüğünde saklanır. Ses dosyaları (Range isteği) doğrudan ağdan gelir. */
const SURUM = '__SURUM__';
const KABUK = 'pusulla-kabuk-' + SURUM, RESIM = 'pusulla-resim-__RESIM__';
const DOSYALAR = __DOSYALAR__;
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(KABUK).then((c) => c.addAll(DOSYALAR.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pusulla-') && k !== KABUK && k !== RESIM).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/sound/')) return;
  const resim = /\/assets\/.*\.webp$/.test(u.pathname);
  e.respondWith((async () => {
    const sakli = await caches.match(e.request, { ignoreSearch: true });
    if (sakli) return sakli;
    const y = await fetch(e.request);
    if (resim && y.ok) { const k = y.clone(); caches.open(RESIM).then((c) => c.put(e.request, k)).catch(() => {}); }
    return y;
  })());
});
