// Simge, açılış ekranı ve mağaza afişi: oyunun kendi görsellerinden üretir. node yayin/simge.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sharp = createRequire(path.join(KOK, 'mobil/package.json'))('sharp');
const P = path.join(KOK, 'v3/assets/paper'), S = path.join(KOK, 'yayin/simge'), K = path.join(KOK, 'mobil/kaynak');
for (const d of [S, K]) fs.mkdirSync(d, { recursive: true });
const pusula = (n) => sharp(path.join(P, 'pusula.webp')).trim().resize(n, n, { fit: 'contain', background: '#0000' }).png().toBuffer();
// gün batımı gökyüzü + kağıt dokusu
const zemin = (w, h) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2766"/><stop offset=".55" stop-color="#b0457a"/><stop offset="1" stop-color="#f08a4b"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`)).png().toBuffer();
const golge = (n, r) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}"><defs><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${n * .025}"/></filter></defs><circle cx="${n / 2}" cy="${n * .53}" r="${r}" fill="#230c32" opacity=".5" filter="url(#b)"/></svg>`)).png().toBuffer();
async function simge(oran, n = 1024) { const d = Math.round(n * oran); return sharp(await zemin(n, n)).composite([{ input: await golge(n, d * .47) }, { input: await pusula(d) }]).flatten({ background: '#4a2766' }).png().toBuffer(); }
const tam = await simge(.84), mask = await simge(.64);
fs.writeFileSync(path.join(K, 'simge-1024.png'), tam);
for (const n of [180, 192, 512]) await sharp(tam).resize(n).png().toFile(path.join(S, n + '.png'));
await sharp(mask).resize(512).png().toFile(path.join(S, 'maskeli.png'));
// Android uyarlanır simge: ön 432 (güvenli alan 66/108), arka 432
await sharp({ create: { width: 432, height: 432, channels: 4, background: '#0000' } }).composite([{ input: await golge(432, 122) }, { input: await pusula(262) }]).png().toFile(path.join(K, 'on.png'));
await sharp(await zemin(432, 432)).toFile(path.join(K, 'arka.png'));
// açılış ekranı pusulası (şeffaf)
await sharp({ create: { width: 1152, height: 1152, channels: 4, background: '#0000' } }).composite([{ input: await pusula(700) }]).png().toFile(path.join(K, 'acilis-simge.png'));
await sharp({ create: { width: 2732, height: 2732, channels: 3, background: '#3a2140' } }).composite([{ input: await pusula(760) }]).png().toFile(path.join(K, 'acilis-2732.png'));
console.log('simgeler hazır');
