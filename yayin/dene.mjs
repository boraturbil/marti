// Paketi gerçek tarayıcı motorunda telefon boyutunda oynatır: node yayin/dene.mjs <web|app> <en>x<boy> <çıktı klasörü> <ölçek> <tr|en>
// en yalnız İngilizceli pakette çalışır (EN_READY: true ya da PUSULLA_EN_VERI ile yapılmış deneme paketi; o paketin klasörü PUSULLA_CIKTI ile verilir)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pup = createRequire(path.join(KOK, 'mobil/package.json'))('puppeteer-core');
const [tur = 'app', boyut = '390x844', cikti = path.join(KOK, 'yayin/dist/kare'), olcek = '2', dil = 'tr'] = process.argv.slice(2);
const [w, h] = boyut.split('x').map(Number), dir = process.env.PUSULLA_CIKTI ? path.join(path.resolve(process.env.PUSULLA_CIKTI), tur === 'web' ? 'web' : 'www') : path.join(KOK, tur === 'web' ? 'yayin/dist/web' : 'mobil/www');
fs.mkdirSync(cikti, { recursive: true });
const tip = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
const sun = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(dir, p); if (!f.startsWith(dir) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': tip[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((o) => sun.listen(0, '127.0.0.1', o));
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(fs.existsSync);
const b = await pup.launch({ executablePath: exe, headless: true, args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
const s = await b.newPage(), hata = [];
await s.setViewport({ width: w, height: h, deviceScaleFactor: +olcek, isMobile: w < 1100, hasTouch: w < 1100 });
s.on('pageerror', (e) => hata.push('JS: ' + e.message)); s.on('response', (r) => { if (r.status() >= 400) hata.push(r.status() + ' ' + r.url()); });
s.on('request', (r) => { if (!r.url().startsWith('https://pusulla.com/api/') && !r.url().startsWith(process.env.PUSULLA_ADRES || 'http://127.0.0.1') && !/^(data|blob):/.test(r.url())) hata.push('DIŞ İSTEK ' + r.url()); });
// sıralama açıksa: istekler PUSULLA_API'ye (yerel sunucu) gider, verilmezse "ulaşılamadı" hali denenir
const API = 'https://pusulla.com/api/'; let apiSay = 0;
await s.setRequestInterception(true);
s.on('request', async (r) => {
  if (!r.url().startsWith(API)) return r.continue();
  apiSay++; if (process.env.PUSULLA_ADRES) return r.continue(); // gerçek site: gerçek sunucu
  const kok = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type' };
  if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: kok });
  try { const y = await fetch(process.env.PUSULLA_API + r.url().slice(API.length), { method: r.method(), body: r.postData(), headers: { 'content-type': 'application/json' } }); await r.respond({ status: y.status, headers: kok, contentType: 'application/json', body: await y.text() }); } catch { await r.abort(); }
});
const bekle = (ms) => new Promise((o) => setTimeout(o, ms));
let n = 0; const kare = async (ad) => { await s.screenshot({ path: path.join(cikti, `${boyut}_${String(++n).padStart(2, '0')}_${ad}.png`) }); const t = await s.evaluate(() => { const W = innerWidth, k = []; for (const e of document.querySelectorAll('button,input,.pane,h1,h2,p,.ds-row .pt,.ds-total b,.story-win')) { const r = e.getBoundingClientRect(); if (r.width && r.height && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && (r.right > W + 1 || r.left < -1)) k.push((e.className || e.tagName) + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); } return { yatay: document.documentElement.scrollWidth > W + 1, tasan: k.slice(0, 5) }; }); if (t.yatay || t.tasan.length) console.log('TAŞMA', ad, JSON.stringify(t)); };
const faz = () => s.evaluate(() => document.body.dataset.phase);
const ADRES = process.env.PUSULLA_ADRES || `http://127.0.0.1:${sun.address().port}`; // gerçek siteyi denemek için: PUSULLA_ADRES=https://pusulla.com
if (tur === 'app') await s.evaluateOnNewDocument((d) => localStorage.setItem('pusulla.lang', d), dil);
await s.goto(`${ADRES}/${tur === 'web' && dil === 'en' ? 'en/' : ''}index.html`, { waitUntil: 'load' }); await bekle(2500);
if (await s.evaluate(() => PUSULLA.lang) !== dil) { console.error(`Paket ${dil} dilinde açılmadı`); await b.close(); process.exit(1); }
console.log('sürüm', await s.evaluate(() => JSON.stringify([PUSULLA_RELEASE, document.documentElement.className, document.body.dataset.phase])));
await kare('menu');
await s.evaluate(() => PUSULLA.ui.parts.overlay.open('help')); await bekle(500); await kare('yardim');
await s.evaluate(() => PUSULLA.ui.parts.overlay.open('about')); await bekle(300); await kare('hakkinda'); await s.evaluate(() => PUSULLA.ui.parts.overlay.close());
await s.evaluate(() => PUSULLA.actions.startDaily()); await bekle(900); await kare('mod');
let soru = 0, gorulen = { q: 0, r: 0, m: 0 };
const son = Date.now() + 75000;
while (Date.now() < son) {
  const f = await faz();
  if (f === 'question' && await s.evaluate(() => { const i = document.querySelector('.answer input, .scr--question input, input'); return !!i && !i.disabled && i.offsetParent !== null; })) {
    if (!gorulen.q++) { await bekle(900); await kare('soru'); await s.setViewport({ width: w, height: Math.round(h * .58), deviceScaleFactor: +olcek, isMobile: w < 1100, hasTouch: w < 1100 }); await bekle(700); await kare('klavye'); await s.setViewport({ width: w, height: h, deviceScaleFactor: +olcek, isMobile: w < 1100, hasTouch: w < 1100 }); await bekle(300); }
    const c = await s.evaluate(() => { const st = PUSULLA.state.get(), q = (PUSULLA.questions || PUSULLA_QUESTIONS || []).find?.((x) => x.id === st.question.id) || {}; const p = (window.PUSULLA_POOLS || {})[q.pool] || (PUSULLA.data && PUSULLA.data.pools || {})[q.pool]; const r = p && (p.rows || p); const x = r && r[Math.floor(Math.random() * Math.min(r.length, 12))]; return x ? (x.label || x.t || x.a || x[0] || x.n || '') : ''; });
    await s.evaluate((c) => { if (c && typeof c === 'string') PUSULLA.actions.submit(c); else PUSULLA.actions.pass(); }, c); soru++; await bekle(250);
    if (await faz() === 'question') { await s.evaluate(() => PUSULLA.actions.pass()); await bekle(150); }
  } else if (f === 'result') { if (gorulen.r++ < 2) { await bekle(1600); await kare('sonuc'); } await s.evaluate(() => PUSULLA.actions.next()); await bekle(120); }
  else if (/summary|round|mode/i.test(f)) { if (!gorulen.m++) { await bekle(1500); await kare('mod-sonucu'); } if (await s.evaluate(() => !!document.querySelector('.ds-title') && document.querySelector('.ds-title').offsetParent !== null)) break; await s.evaluate(() => { const x = [...document.querySelectorAll('.btn-primary')].filter((e) => e.offsetParent)[0]; x && x.click(); }); await bekle(250); }
  else if (/day/i.test(f)) break; else await bekle(150);
}
await bekle(1500); await kare('gun-sonu'); console.log('soru', soru, 'faz', await faz());
if (await s.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => e.offsetParent && /PAYLAŞ|SHARE/.test(e.textContent)); x && x.click(); return !!x; })) { await bekle(2500); await kare('paylas'); await s.keyboard.press('Escape'); }
if (await s.evaluate(() => !!window.PUSULLA_SIRALAMA && PUSULLA.lang === 'tr')) { // sıralama yalnız Türkçe sürümde
  if (apiSay) hata.push('SIRALAMA: katılmadan istek gitti');
  await s.evaluate(() => PUSULLA.ui.parts.overlay.open('leader')); await bekle(1200); await kare('siralama');
  await s.evaluate(() => document.querySelector('.ov-acts .btn-primary').click()); await bekle(2000); await kare('siralama-katildi');
  const t = await s.evaluate(() => [!!document.querySelector('.ld-me'), (document.querySelector('.ld-row.is-me') || {}).innerText || '', document.querySelector('.ld-list').innerText.slice(0, 80)]); console.log('sıralama', JSON.stringify(t));
  if ((process.env.PUSULLA_API || process.env.PUSULLA_ADRES) && !t[1]) hata.push('SIRALAMA: puan tabloya düşmedi');
  // deneme oyuncusu tabloda kalmasın: gerçek düğmeyle (iki basış) çık, silindiğini gör
  if (t[0]) {
    const cik = () => s.evaluate(() => { const x = [...document.querySelectorAll('.ov-acts button')].find((e) => /Sıralamadan çık|Emin misin/.test(e.textContent)); if (x) x.click(); });
    await cik(); await bekle(200); await cik(); await bekle(2000);
    const c = await s.evaluate(() => [localStorage.getItem('pusulla.v3.siralama'), !!document.querySelector('.ld-me, .ld-row.is-me')]); console.log('sıralamadan çıkış', JSON.stringify(c));
    if (c[0] || c[1]) hata.push('SIRALAMA: deneme oyuncusu silinemedi');
  }
  await s.evaluate(() => PUSULLA.ui.parts.overlay.close());
} else if (apiSay || await s.evaluate(() => [...document.querySelectorAll('button')].some((e) => e.textContent === 'Sıralama'))) hata.push('SIRALAMA kapalı ama düğme görünüyor');
await s.evaluate(() => PUSULLA.actions.showStats()); await bekle(800); await kare('istatistik');
if (tur === 'web') { const c = await s.evaluate(async () => { await navigator.serviceWorker.ready; return (await caches.keys()).join(); }); console.log('önbellek', c); await s.setOfflineMode(true); await s.reload(); await bekle(1500); console.log('çevrimdışı açılış', await faz()); await s.setOfflineMode(false); }
await s.goto(`${ADRES}/${dil === 'en' ? 'privacy' : 'gizlilik'}.html`); await kare('gizlilik');
console.log(hata.length ? 'HATALAR\n' + [...new Set(hata)].join('\n') : 'hata yok'); await b.close(); sun.close();
