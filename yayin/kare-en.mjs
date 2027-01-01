// İngilizce tanıtım sayfasının görüntüleri: node yayin/kare-en.mjs  (önce: node yayin/paketle.mjs)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), req = createRequire(path.join(KOK, 'mobil/package.json')), pup = req('puppeteer-core'), sharp = req('sharp'), dir = path.join(KOK, 'yayin/dist/web');
const tip = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const sun = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(dir, p); if (!f.startsWith(dir) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': tip[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
await new Promise((o) => sun.listen(0, '127.0.0.1', o)); const bekle = (ms) => new Promise((o) => setTimeout(o, ms));
const b = await pup.launch({ executablePath: ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome'].find(fs.existsSync), headless: true, args: ['--mute-audio', '--hide-scrollbars'] });
const s = await b.newPage(); await s.setViewport({ width: 390, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const { width, height } = await sharp(path.join(KOK, 'yayin/tanitim/menu.webp')).metadata();
await s.setViewport({ width: 390, height: Math.round(390 * height / width), deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const al = async (ad) => { await sharp(await s.screenshot({ type: 'png' })).resize(width, height).webp({ quality: 82 }).toFile(path.join(KOK, `yayin/tanitim/en-${ad}.webp`)); };
await s.goto(`http://127.0.0.1:${sun.address().port}/en/`, { waitUntil: 'load' }); await bekle(2500); await al('menu');
await s.evaluate(() => PUSULLA.actions.startDaily()); await s.waitForFunction(() => document.body.dataset.phase === 'question' && document.querySelector('.scr:not([hidden]) input')?.offsetParent, { timeout: 30000 }); await bekle(4000); await al('soru');
await s.evaluate(() => PUSULLA.actions.submit(PUSULLA_QUESTIONS.find((x) => x.id === PUSULLA.state.get().question.id).share.list[0][0])); await s.waitForFunction(() => document.body.dataset.phase === 'result'); await bekle(6500); await al('sonuc');
await b.close(); sun.close(); console.log('tamam');
