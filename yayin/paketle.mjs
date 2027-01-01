// Yayın paketi: v3/ içinden yalnız oyunun çalışırken okuduğu dosyaları alır.
//   node yayin/paketle.mjs            -> yayin/dist/web (tarayıcı) ve mobil/www (telefon uygulaması)
// Ayarlar yayin/ayar.json içinde. Eksik dosya varsa hata verip durur.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { tanitim, oyunVerisi, sitemap, robots, YOL } from './tanitim.mjs';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const Y = path.join(KOK, 'yayin'), V3 = path.join(KOK, 'v3'), WEB = path.join(Y, 'dist/web'), APP = path.join(KOK, 'mobil/www');
const esbuild = createRequire(path.join(KOK, 'mobil/package.json'))('esbuild');
const ayar = JSON.parse(fs.readFileSync(path.join(Y, 'ayar.json'), 'utf8'));
const oku = (p) => fs.readFileSync(p, 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// --- dosya listesi
const index = oku(path.join(V3, 'index.html'));
const liste = new Set();
for (const m of index.matchAll(/(?:src|href)="([^"?#]+)[^"]*"/g)) liste.add(m[1]);
const klasor = (d, re) => { for (const f of fs.readdirSync(path.join(V3, d), { recursive: true })) { const r = d + '/' + String(f).replaceAll('\\', '/'); if (re.test(r)) liste.add(r); } };
klasor('fonts', /\.(woff2|txt)$/);
klasor('sound', /\.mp3$/);
klasor('assets/paper', /\.webp$/);
// oyundan çıkarılan soruların arka planları (kaynakta durur, pakete girmez)
const KULLANILMAYAN = ['abd_eyaleti', 'abd_baskani', 'kanada_eyalet', 'alman_eyaleti', 'italya_bolgesi', 'firavun', 'satranc_sampiyon', 'nobel_edebiyat'];
for (const k of KULLANILMAYAN) liste.delete(`assets/paper/bg_${k}.webp`);
klasor('ui', /\.svg$/);
klasor('data/pool', /\.js$/);
for (const m of oku(path.join(V3, 'pool_registry.js')).matchAll(/"(data\/[^"]+\.js)"/g)) liste.add(m[1]);

// --- denetim: kodun istediği her şey listede mi
const eksik = [...liste].filter((f) => !fs.existsSync(path.join(V3, f)));
const kayit = JSON.parse(oku(path.join(V3, 'pool_registry.js')).match(/var reg = (\{.*\});/)[1]);
for (const [id, p] of Object.entries(kayit.pools)) if (!p.src && !liste.has(`data/pool/${id}.js`)) eksik.push(`data/pool/${id}.js`);
for (const m of oku(path.join(V3, 'sound.js')).match(/var SFX = \[[\s\S]*?var MUSIC = [^\]]*\]/)[0].matchAll(/'([a-z_]+)'/g)) if (!liste.has(`sound/${m[1]}.mp3`)) eksik.push(`sound/${m[1]}.mp3`);
for (const f of [...liste].filter((f) => f.endsWith('.css'))) for (const m of oku(path.join(V3, f)).matchAll(/url\(["']?(?!data:)([^"')]+)/g)) if (!/^(#|%23)/.test(m[1]) && !fs.existsSync(path.join(V3, m[1]))) eksik.push(`${f} -> ${m[1]}`);
if (eksik.length) { console.error('EKSİK DOSYA:\n' + eksik.join('\n')); process.exit(1); }

// --- sayfa
const bas = `  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">`;
const webBas = `
  <meta name="description" content="${esc(ayar.aciklama)}">
  <meta name="theme-color" content="#3a2140">
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="icon" href="simge/192.png" type="image/png">
  <link rel="apple-touch-icon" href="simge/180.png">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="tr_TR">
  <meta property="og:title" content="${esc(ayar.ad)}">
  <meta property="og:description" content="${esc(ayar.aciklama)}">${ayar.site ? `
  <link rel="canonical" href="https://${ayar.site}/">
  <meta property="og:url" content="https://${ayar.site}/">
  <meta property="og:image" content="https://${ayar.site}/simge/og.png">
  <meta name="twitter:card" content="summary_large_image">
  ${oyunVerisi(ayar)}` : ''}`;
function degis(s, a, b) { if (s.split(a).length !== 2) throw new Error('index.html beklenen yerde değil: ' + a); return s.replace(a, () => b); }
function sayfa(web) {
  let s = index.replaceAll('\r\n', '\n');
  s = degis(s, '  <meta name="viewport" content="width=device-width, initial-scale=1">', bas + (web ? webBas : '') + '\n  <script src="surum.js"></script>');
  if (web) {
    s = degis(s, '<title>PUSULLA</title>', '<title>Pusulla: günlük Türkçe bilgi oyunu</title>');
    s = degis(s, '<body data-phase="menu" data-mode="" data-era="simdi">', `<body data-phase="menu" data-mode="" data-era="simdi">\n  <noscript><h1>Pusulla</h1><p>${esc(ayar.aciklama)} Oynamak için tarayıcında JavaScript açık olmalı.</p><p><a href="${YOL.tr}">Nasıl oynanır?</a> <a href="${YOL.en}" lang="en">How to play</a></p></noscript>`);
  }
  s = degis(s, '  <!-- GORSEL:BITIR -->', '  <link rel="stylesheet" href="yayin.css">\n  <!-- GORSEL:BITIR -->');
  s = degis(s, '  <script src="bus.js"></script>', '  <script src="kopru.js"></script>\n  <script src="bus.js"></script>');
  return degis(s, '  <script src="store.js"></script>', '  <script>PUSULLA.config.SITE = PUSULLA_SITE;</script>\n  <script src="store.js"></script>');
}
const kopru = (await esbuild.build({ entryPoints: [path.join(Y, 'kopru.js')], bundle: true, minify: true, write: false, format: 'iife', target: ['es2020'], absWorkingDir: path.join(KOK, 'mobil'), nodePaths: [path.join(KOK, 'mobil/node_modules')], logLevel: 'error' })).outputFiles[0].text;
const siralama = Boolean(ayar.site && (ayar.siralama || process.env.SIRALAMA === '1')); // sunucu kurulunca ayar.json'da açılır (sunucu/KURULUM.md)
const surum = `window.PUSULLA_RELEASE = true;\nwindow.PUSULLA_SITE = ${JSON.stringify(ayar.site)};\nwindow.PUSULLA_SIRALAMA = ${siralama};\nwindow.PUSULLA = window.PUSULLA || {};\nwindow.PUSULLA.version = ${JSON.stringify(ayar.surum)};\n`;
const iletisim = ayar.iletisim ? `<a href="mailto:${esc(ayar.iletisim)}">${esc(ayar.iletisim)}</a>` : 'uygulama mağazasındaki Pusulla sayfasında yazan geliştirici e-posta adresi.';

// --- yaz
for (const [hedef, web] of [[WEB, true], [APP, false]]) {
  fs.rmSync(hedef, { recursive: true, force: true });
  const yaz = (f, v) => { const p = path.join(hedef, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, v); };
  for (const f of liste) { const p = path.join(hedef, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.copyFileSync(path.join(V3, f), p); }
  yaz('index.html', sayfa(web)); yaz('kopru.js', kopru); yaz('surum.js', surum);
  yaz('yayin.css', oku(path.join(Y, 'yayin.css')));
  yaz('gizlilik.html', oku(path.join(Y, 'gizlilik.html')).replace('__ILETISIM__', () => iletisim));
  if (!web) continue;
  for (const f of ['180.png', '192.png', '512.png', 'maskeli.png', 'og.png']) yaz('simge/' + f, fs.readFileSync(path.join(Y, 'simge', f)));
  yaz('.nojekyll', '');
  if (ayar.site) {
    yaz('CNAME', ayar.site + '\n'); yaz('robots.txt', robots(ayar.site)); yaz('sitemap.xml', sitemap(ayar.site, new Date().toISOString().slice(0, 10)));
    for (const dil of ['tr', 'en']) yaz(YOL[dil] + 'index.html', tanitim(dil, ayar.site));
    for (const f of ['menu', 'soru', 'sonuc']) yaz(`tanitim/${f}.webp`, fs.readFileSync(path.join(Y, 'tanitim', f + '.webp')));
  }
  yaz('manifest.webmanifest', JSON.stringify({ name: ayar.ad, short_name: ayar.ad, description: ayar.aciklama, lang: 'tr', start_url: './', scope: './', display: 'standalone', background_color: '#3a2140', theme_color: '#3a2140', categories: ['games', 'trivia'],
    icons: [{ src: 'simge/192.png', sizes: '192x192', type: 'image/png' }, { src: 'simge/512.png', sizes: '512x512', type: 'image/png' }, { src: 'simge/maskeli.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 1));
  const kabuk = ['./', 'kopru.js', 'surum.js', 'yayin.css', 'gizlilik.html', 'manifest.webmanifest', 'simge/192.png', ...[...liste].filter((f) => !f.startsWith('sound/') && !f.endsWith('.txt') && !/assets\/paper\/bg_(?!bogaz\.)/.test(f))];
  const oz = crypto.createHash('sha256');
  for (const f of kabuk) oz.update(f).update(fs.readFileSync(path.join(hedef, f === './' ? 'index.html' : f)));
  const rz = crypto.createHash('sha256');
  for (const f of [...liste].filter((f) => f.endsWith('.webp')).sort()) rz.update(f).update(fs.readFileSync(path.join(hedef, f)));
  yaz('sw.js', oku(path.join(Y, 'sw.js')).replace('__RESIM__', rz.digest('hex').slice(0, 12)).replace('__SURUM__', oz.digest('hex').slice(0, 12)).replace('__DOSYALAR__', () => JSON.stringify(kabuk)));
}
const boy = [...liste].reduce((t, f) => t + fs.statSync(path.join(V3, f)).size, 0);
console.log(`Paket hazır: ${liste.size} oyun dosyası, ${(boy / 1048576).toFixed(1)} MB. Sürüm ${ayar.surum}.`);
if (!ayar.site) console.log('NOT: ayar.json "site" boş; paylaşım görselinde adres yazmaz.');
if (!siralama) console.log('NOT: ayar.json "siralama" kapalı; sıralama düğmesi pakette görünmez (sunucu/KURULUM.md).');
if (!ayar.iletisim) console.log('NOT: ayar.json "iletisim" boş; gizlilik sayfası mağazadaki adrese yönlendirir.');
