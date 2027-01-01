/* Çevrimdışı oynama. Kabuk (kod, veri, yazı tipi) kurulurken alınır; soru verisi ve sözlük yalnız oynanan dil(ler) için saklanır; arka planlar ilk görüldüğünde saklanır. Ses dosyaları (Range isteği) doğrudan ağdan gelir. */
const SURUM = '__SURUM__';
const KABUK = 'pusulla-kabuk-' + SURUM, RESIM = 'pusulla-resim-__RESIM__';
const ORTAK = __DOSYALAR__, DILLER = __DILLER__;
const al = (liste) => caches.open(KABUK).then((c) => c.addAll(liste.map((u) => new Request(u, { cache: 'reload' }))));
// açık sayfaların dili + önceki sürümde saklanmış diller
async function kurulacak() {
  const d = new Set((await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })).map((c) => new URL(c.url).pathname.endsWith('/en/') ? 'en' : 'tr'));
  for (const k of Object.keys(DILLER)) if (await caches.match(DILLER[k][0])) d.add(k);
  const l = [...d].filter((k) => DILLER[k]);
  return l.length ? l : ['tr'];
}
self.addEventListener('install', (e) => {
  e.waitUntil(kurulacak().then((d) => al([...ORTAK, ...d.flatMap((k) => DILLER[k])])).then(() => self.skipWaiting()));
});
// sayfa her açılışta dilini bildirir (kopru.js): o dil saklı değilse şimdi alınır
self.addEventListener('message', (e) => {
  const l = DILLER[e.data && e.data.dil];
  if (l) e.waitUntil(caches.open(KABUK).then(async (c) => { if (!(await c.match(l[l.length - 1]))) await al(l); }).catch(() => {}));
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
    if (u.pathname.endsWith('/index.html')) { const d = await caches.match(u.origin + u.pathname.slice(0, -10)); if (d) return d; } // kabukta klasör adresiyle durur
    const y = await fetch(e.request);
    if (resim && y.ok) { const k = y.clone(); caches.open(RESIM).then((c) => c.put(e.request, k)).catch(() => {}); }
    return y;
  })());
});
