// Mağaza görselleri: oyunun gerçek ekran görüntüleri + başlık. node magaza/gorsel.mjs   (önce: node yayin/paketle.mjs)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), req = createRequire(path.join(KOK, 'mobil/package.json')), pup = req('puppeteer-core'), sharp = req('sharp');
const dir = path.join(KOK, 'mobil/www'), DIL = process.env.DIL === 'en' ? 'en' : 'tr', C = path.join(KOK, 'magaza/gorsel' + (DIL === 'en' ? '-en' : '')); // DIL=en: İngilizce görseller; GUN=3: üç gün sonrasının soruları
const tip = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const sun = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': tip[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((o) => sun.listen(0, '127.0.0.1', o)); const U = `http://127.0.0.1:${sun.address().port}/`;
const exe = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome'].find(fs.existsSync);
const bekle = (ms) => new Promise((o) => setTimeout(o, ms));
// [klasör, genişlik, yükseklik, oyunun css genişliği]
const HEDEF = { 'app-store/iphone-6.9': [1320, 2868, 400], 'app-store/iphone-6.3': [1206, 2622, 393], 'app-store/ipad-13': [2064, 2752, 900], 'play/telefon': [1080, 1920, 393], 'play/tablet-7': [1200, 1920, 720], 'play/tablet-10': [1600, 2560, 860] };
const BASLIK = DIL === 'en' ? { menu: 'Choose a direction', soru: 'One answer, 30 seconds', sonuc: 'How close are you?', sahne: 'A scene for every question', gun: '24 questions every day', paylas: 'Share your result' } : { menu: 'Bir yön seç', soru: '30 saniyede tek cevap', sonuc: 'Ne kadar yakınsın?', sahne: 'Her soruya ayrı sahne', gun: 'Her gün 24 soru', paylas: 'Sonucunu paylaş' };
const sec = process.argv[2];
const b = await pup.launch({ executablePath: exe, headless: true, protocolTimeout: 120000, args: ['--mute-audio', '--hide-scrollbars'] });
for (const [ad, [W, H, cw]] of Object.entries(HEDEF)) {
  if (sec && !ad.includes(sec)) continue;
  const out = path.join(C, ad); fs.mkdirSync(out, { recursive: true });
  const ust = Math.round(H * .135), ic = Math.round(W * .86), ich = H - ust - Math.round(H * .03), dpr = ic / cw, ch = Math.round(ich / dpr);
  const s = await b.newPage(); s.setDefaultTimeout(90000); await s.setViewport({ width: cw, height: ch, deviceScaleFactor: dpr, isMobile: true, hasTouch: true });
  await s.evaluateOnNewDocument(() => { window.PUSULLA_NATIVE = { shareImage: async () => {} }; // uygulamadaki düğmeler görünsün
    addEventListener('DOMContentLoaded', () => { const t = document.createElement('style'); t.textContent = '.btn:focus-visible{outline:none!important}'; document.head.append(t); }); });
  await s.evaluateOnNewDocument((dil, kay) => { localStorage.setItem('pusulla.lang', dil); if (kay) { const D = Date; window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + kay); } static now() { return D.now() + kay; } }; } }, DIL, (+process.env.GUN || 0) * 864e5);
  await s.goto(U + 'index.html', { waitUntil: 'load', timeout: 90000 }); await bekle(2500);
  const kare = {}; const al = async (n) => { kare[n] = await s.screenshot({ type: 'png' }); };
  await al('menu');
  await s.evaluate(() => PUSULLA.actions.startDaily());
  const git = async (f, ms = 60000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await s.evaluate((f) => document.body.dataset.phase === f && (f !== 'question' || (!!document.querySelector('.scr:not([hidden]) input')?.offsetParent && !document.querySelector('.q-intro'))), f)) return true; await bekle(150); } throw new Error(ad + ' faz gelmedi: ' + f + ' / ' + await s.evaluate(() => document.body.dataset.phase)); };
  const cevap = () => s.evaluate(() => { const id = PUSULLA.state.get().question.id, q = (PUSULLA.questions || PUSULLA_QUESTIONS).find((x) => x.id === id) || {}, p = (window.PUSULLA_POOLS || {})[q.pool] || ((PUSULLA.data || {}).pools || {})[q.pool] || [], r = p.rows || p; const e = (x) => x.label || x.t || x.a || x.n || x[0]; for (const x of r) { const y = e(x); if (typeof y === 'string') return y; } return ''; });
  await git('question'); await bekle(1500); await s.evaluate(() => { const i = document.querySelector('.scr:not([hidden]) input'); i.focus(); }); const ilk = await cevap(); if (!ilk) throw new Error('ilk sorunun cevabı bulunamadı'); await s.keyboard.type(ilk.slice(0, Math.ceil(ilk.length * .6)).trim()); // o günün sorusuna uyan, yarım yazılmış cevap
  await bekle(300); await al('soru');
  await s.evaluate(() => { document.querySelector('.scr:not([hidden]) input').value = ''; }); await s.evaluate((c) => PUSULLA.actions.submit(c), ilk); await bekle(300);
  if (await s.evaluate(() => document.body.dataset.phase) === 'question') await s.evaluate(() => PUSULLA.actions.pass());
  await git('result'); await bekle(600);
  await s.evaluate(() => PUSULLA.actions.next()); await git('question');
  // ATLA=1: ikinci soruda başkasının markası/karakteri varsa (mağaza görselinde olmasın) üçüncüye geç
  if (process.env.ATLA === '1') { await bekle(1500); await s.evaluate((c) => PUSULLA.actions.submit(c), await cevap()); await git('result'); await s.evaluate(() => PUSULLA.actions.next()); await git('question'); }
  await bekle(3500); await al('sahne');
  await s.evaluate((c) => c ? PUSULLA.actions.submit(c) : PUSULLA.actions.pass(), await cevap()); await git('result'); await bekle(4500); await al('sonuc');
  for (let i = 0; i < 400; i++) {
    const f = await s.evaluate(() => document.querySelector('.ds-title')?.offsetParent ? 'bitti' : document.body.dataset.phase);
    if (f === 'bitti') break;
    if (f === 'question') { if (await s.evaluate(() => !document.querySelector('.q-intro') && !!document.querySelector('.scr:not([hidden]) input')?.offsetParent)) { await s.evaluate((c) => c ? PUSULLA.actions.submit(c) : PUSULLA.actions.pass(), await cevap()); await bekle(200); if (await s.evaluate(() => document.body.dataset.phase) === 'question') await s.evaluate(() => PUSULLA.actions.pass()); } else { await bekle(300); } }
    else if (f === 'result') await s.evaluate(() => PUSULLA.actions.next());
    else await s.evaluate(() => [...document.querySelectorAll('.btn-primary')].find((e) => e.offsetParent)?.click());
    await bekle(200);
  }
  await bekle(6000); await al('gun');
  await s.evaluate(() => [...document.querySelectorAll('button')].find((e) => e.offsetParent && /PAYLAŞ|^SHARE/.test(e.textContent)).click()); await bekle(3500); await al('paylas');
  await s.close();
  const a = await b.newPage(); await a.setViewport({ width: W, height: H }); let n = 0;
  for (const [k, t] of Object.entries(BASLIK)) {
    await a.goto(U + 'gizlilik.html'); // aynı kökten yazı tipi ve görsel yüklensin
    await a.setContent(`<base href="${U}"><style>@font-face{font-family:B;src:url(fonts/baloo2-latin-ext.woff2);font-weight:400 800;unicode-range:U+0100-02FF}@font-face{font-family:B;src:url(fonts/baloo2-latin.woff2);font-weight:400 800;unicode-range:U+0000-00FF}
    body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:linear-gradient(#4a2766,#b0457a 60%,#f08a4b);text-align:center}
    h1{margin:0;height:${ust}px;display:grid;place-items:center;font:800 ${Math.round(Math.min(W * .083, ust * .36))}px/1.1 B;color:#fff6e0;text-shadow:0 ${W * .004}px 0 #2c1d38}
    img{width:${ic}px;height:${ich}px;border-radius:${W * .045}px;box-shadow:0 0 0 ${W * .009}px #f6ead2,0 ${W * .02}px ${W * .05}px #230c32aa}</style><h1>${t}</h1><img src="data:image/png;base64,${Buffer.from(kare[k]).toString('base64')}">`, { waitUntil: 'load' });
    await a.evaluate(() => document.fonts.ready); await bekle(200);
    await sharp(await a.screenshot({ type: 'png' })).flatten({ background: '#4a2766' }).jpeg({ quality: 93, chromaSubsampling: '4:4:4' }).toFile(path.join(out, `${++n}-${k}.jpg`));
  }
  await a.close(); console.log(ad, 'tamam');
}
if (!sec || sec === 'afis') {
  const a = await b.newPage();
  for (const [f, W, H] of [[path.join(C, 'play/afis-1024x500.png'), 1024, 500], [path.join(KOK, `yayin/simge/og${DIL === 'en' ? '-en' : ''}.png`), 1200, 630]]) {
    await a.setViewport({ width: W, height: H }); await a.goto(U + 'gizlilik.html');
    const harf = [...'Pusulla'].map((c, i) => `<i style="background:${i === 0 ? '#c8363c' : i === 4 ? '#e8a526' : '#f6ead2'};color:${i === 0 ? '#f6ead2' : i === 4 ? '#2c1d38' : '#2448a0'};transform:rotate(${[-4, 3, -2, 4, -3, 2, -4][i]}deg)">${c}</i>`).join('');
    await a.setContent(`<base href="${U}"><style>@font-face{font-family:B;src:url(fonts/baloo2-latin-ext.woff2);font-weight:400 800;unicode-range:U+0100-02FF}@font-face{font-family:B;src:url(fonts/baloo2-latin.woff2);font-weight:400 800;unicode-range:U+0000-00FF}
    body{margin:0;width:${W}px;height:${H}px;overflow:hidden;position:relative;background:url(assets/paper/bg_bogaz.webp) 50% 22%/118% auto}
    .l{position:absolute;left:${W * .06}px;top:${H * .26}px}.l i{display:inline-block;font:800 ${W * .075}px/1.15 B;padding:0 .2em;margin-right:.07em;border-radius:.14em;box-shadow:0 .07em 0 #bfa274,0 .16em .25em #230c3280}
    p{margin:${H * .05}px 0 0;display:inline-block;font:700 ${W * .031}px/1.3 B;color:#2c1d38;background:#f6ead2;padding:.25em .7em;border-radius:.4em;box-shadow:0 .12em 0 #bfa274}
    .p{position:absolute;right:${W * .05}px;top:${H * .1}px;height:${H * .8}px;filter:drop-shadow(0 12px 16px #230c3299)}</style><div class="l">${harf}<br><p>${DIL === 'en' ? 'Choose a direction, name one' : 'Bir yön seç, tek cevap söyle'}</p></div><img class="p" src="assets/paper/pusula.webp">`, { waitUntil: 'load' });
    await a.evaluate(() => document.fonts.ready); await bekle(300); fs.mkdirSync(path.dirname(f), { recursive: true });
    await sharp(await a.screenshot({ type: 'png' })).removeAlpha().png().toFile(f);
  }
  fs.mkdirSync(path.join(C, 'app-store'), { recursive: true });
  fs.copyFileSync(path.join(KOK, 'yayin/simge/512.png'), path.join(C, 'play/simge-512.png')); fs.copyFileSync(path.join(KOK, 'mobil/kaynak/simge-1024.png'), path.join(C, 'app-store/simge-1024.png')); console.log('afiş tamam');
}
await b.close(); sun.close();
