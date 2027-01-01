// Yayın paketi: v3/ içinden yalnız oyunun çalışırken okuduğu dosyaları alır.
//   node yayin/paketle.mjs            -> yayin/dist/web (tarayıcı) ve mobil/www (telefon uygulaması)
// Ayarlar yayin/ayar.json içinde. Eksik dosya varsa hata verip durur.
// İngilizce sürüm (/en/, uygulamada ikinci dil) yalnız v3/config.js içinde EN_READY: true ise pakete girer.
//   Deneme: PUSULLA_EN_VERI=v3/tools/fixtures/en PUSULLA_CIKTI=<klasör> node yayin/paketle.mjs
//   (İngilizceyi açık sayar, data/en yerine o klasörü kullanır, çıktıyı <klasör>/web ve <klasör>/www içine yazar)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { tanitim, oyunVerisi, sitemap, robots, dilBaglari, YOL } from './tanitim.mjs';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const Y = path.join(KOK, 'yayin'), V3 = path.join(KOK, 'v3'), CIKTI = process.env.PUSULLA_CIKTI && path.resolve(process.env.PUSULLA_CIKTI);
if (process.env.PUSULLA_EN_VERI && !CIKTI) { console.error('PUSULLA_EN_VERI deneme verisidir; PUSULLA_CIKTI ile ayrı bir klasör ver.'); process.exit(1); }
const WEB = CIKTI ? path.join(CIKTI, 'web') : path.join(Y, 'dist/web'), APP = CIKTI ? path.join(CIKTI, 'www') : path.join(KOK, 'mobil/www');
const esbuild = createRequire(path.join(KOK, 'mobil/package.json'))('esbuild');
const ayar = JSON.parse(fs.readFileSync(path.join(Y, 'ayar.json'), 'utf8'));
const oku = (p) => fs.readFileSync(p, 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const EN_VERI = process.env.PUSULLA_EN_VERI ? path.resolve(KOK, process.env.PUSULLA_EN_VERI) : path.join(V3, 'data/en');
const EN = Boolean(process.env.PUSULLA_EN_VERI) || /\bEN_READY:\s*true\b/.test(oku(path.join(V3, 'config.js')));
const kaynak = (f) => f.startsWith('data/en/') ? path.join(EN_VERI, f.slice(8)) : path.join(V3, f);
const enMi = (f) => f === 'lang/en.js' || f.startsWith('data/en/'), trMi = (f) => f === 'lang/tr.js' || f === 'pool_registry.js' || (f.startsWith('data/') && !enMi(f) && !/^data\/(_meta|sibling_map)\.js$/.test(f));

// --- dosya listesi
const index = oku(path.join(V3, 'index.html'));
const liste = new Set();
for (const m of index.matchAll(/(?:src|href)="([^"?#]+)[^"]*"/g)) if (EN || !enMi(m[1])) liste.add(m[1]);
const klasor = (d, re) => { for (const f of fs.readdirSync(path.join(V3, d), { recursive: true })) { const r = d + '/' + String(f).replaceAll('\\', '/'); if (re.test(r)) liste.add(r); } };
klasor('fonts', /\.(woff2|txt)$/);
klasor('sound', /\.mp3$/);
klasor('assets/paper', /\.webp$/);
// oyundan çıkarılan soruların arka planları (kaynakta durur, pakete girmez)
const KULLANILMAYAN = ['abd_eyaleti', 'abd_baskani', 'kanada_eyalet', 'alman_eyaleti', 'italya_bolgesi', 'firavun', 'satranc_sampiyon', 'nobel_edebiyat'];
if (!EN) for (const k of KULLANILMAYAN) liste.delete(`assets/paper/bg_${k}.webp`);
klasor('ui', /\.svg$/);
klasor('data/pool', /\.js$/);
const kayitlar = ['pool_registry.js', ...(EN ? ['data/en/pool_registry.js'] : [])];
for (const k of kayitlar) { if (!fs.existsSync(kaynak(k))) { console.error('EKSİK DOSYA: ' + k); process.exit(1); } for (const m of oku(kaynak(k)).matchAll(/"(data\/[^"]+\.js)"/g)) liste.add(m[1]); }

// --- denetim: kodun istediği her şey listede mi
const eksik = [...liste].filter((f) => !fs.existsSync(kaynak(f)));
for (const k of kayitlar) {
  const g = { }; new Function('window', oku(kaynak(k)))(g);
  const kayit = g.PUSULLA.poolRegistry, d = k.startsWith('data/en/') ? 'data/en/pool/' : 'data/pool/';
  for (const [id, p] of Object.entries(kayit.pools)) { const f = p.src || d + id + '.js'; if (!liste.has(f)) { if (fs.existsSync(kaynak(f))) liste.add(f); else eksik.push(f); } if (d === 'data/en/pool/' && !f.startsWith('data/en/')) eksik.push(k + ': ' + id + ' havuzu data/en/ altında değil'); }
}
for (const m of oku(path.join(V3, 'sound.js')).match(/var SFX = \[[\s\S]*?var MUSIC = [^\]]*\]/)[0].matchAll(/'([a-z_]+)'/g)) if (!liste.has(`sound/${m[1]}.mp3`)) eksik.push(`sound/${m[1]}.mp3`);
for (const k of EN ? ['tr', 'en'] : ['tr']) if (!liste.has(`lang/${k}.js`)) eksik.push(`lang/${k}.js`);
for (const f of [...liste].filter((f) => f.endsWith('.css'))) for (const m of oku(path.join(V3, f)).matchAll(/url\(["']?(?!data:)([^"')]+)/g)) if (!/^(#|%23)/.test(m[1]) && !fs.existsSync(path.join(V3, m[1]))) eksik.push(`${f} -> ${m[1]}`);
if (eksik.length) { console.error('EKSİK DOSYA:\n' + eksik.join('\n')); process.exit(1); }

// --- sayfa
const bas = `  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">`;
const KOKENLER = { tr: '', en: 'en/' }; // web adresleri: / ve /en/
const ACIKLAMA = { tr: ayar.aciklama, en: ayar.aciklama_en }, BASLIK = { tr: 'Pusulla: günlük Türkçe bilgi oyunu', en: 'Pusulla: free daily trivia game with a compass' };
if (EN && !ACIKLAMA.en) { console.error('ayar.json "aciklama_en" boş'); process.exit(1); }
const webBas = (dil) => `
  <meta name="description" content="${esc(ACIKLAMA[dil])}">
  <meta name="theme-color" content="#3a2140">
  <link rel="manifest" href="${KOKENLER[dil]}manifest.webmanifest">
  <link rel="icon" href="simge/192.png" type="image/png">
  <link rel="apple-touch-icon" href="simge/180.png">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="${dil === 'tr' ? 'tr_TR' : 'en_US'}">
  <meta property="og:title" content="${esc(ayar.ad)}">
  <meta property="og:description" content="${esc(ACIKLAMA[dil])}">${ayar.site ? `
  <link rel="canonical" href="https://${ayar.site}/${KOKENLER[dil]}">${EN ? '\n  ' + dilBaglari(ayar.site, KOKENLER).replaceAll('\n', '\n  ') : ''}
  <meta property="og:url" content="https://${ayar.site}/${KOKENLER[dil]}">
  <meta property="og:image" content="https://${ayar.site}/simge/og${dil === 'en' ? '-en' : ''}.png">
  <meta name="twitter:card" content="summary_large_image">
  ${oyunVerisi(ayar, dil, ACIKLAMA[dil])}` : ''}`;
function degis(s, a, b) { if (s.split(a).length !== 2) throw new Error('index.html beklenen yerde değil: ' + a); return s.replace(a, () => b); }
// web sayfasında dil bellidir: index.html'deki document.write blokları o dilin sabit etiketlerine çevrilir
function sabitle(s, dil) {
  return s.replace(/  <!-- DIL:[\s\S]*?<!-- \/DIL:\w+ -->\n/g, (blok) => [...blok.matchAll(/<script src="([^"]+)">/g)].filter((m) => enMi(m[1].split('?')[0]) === (dil === 'en')).map((m) => `  <script src="${m[1]}"></script>\n`).join(''));
}
function sayfa(web, dil = 'tr') {
  let s = index.replaceAll('\r\n', '\n');
  s = degis(s, '  <meta name="viewport" content="width=device-width, initial-scale=1">', (dil === 'en' ? '  <base href="../">\n' : '') + bas + (web ? webBas(dil) : '') + (dil === 'en' ? '\n  <script>window.PUSULLA_LANG = \'en\';</script>' : '') + '\n  <script src="surum.js"></script>');
  if (web) {
    s = sabitle(s, dil);
    if (dil === 'en') s = degis(s, '<html lang="tr">', '<html lang="en">');
    s = degis(s, '<title>PUSULLA</title>', `<title>${BASLIK[dil]}</title>`);
    s = degis(s, '<body data-phase="menu" data-mode="" data-era="simdi">', `<body data-phase="menu" data-mode="" data-era="simdi">\n  <noscript><h1>Pusulla</h1><p>${esc(ACIKLAMA[dil])} ${dil === 'tr' ? 'Oynamak için tarayıcında JavaScript açık olmalı.' : 'JavaScript must be on in your browser to play.'}</p><p><a href="${YOL.tr}"${dil === 'en' ? ' lang="tr"' : ''}>Nasıl oynanır?</a> <a href="${YOL.en}" lang="en">How to play</a></p></noscript>`);
  }
  s = degis(s, '  <!-- GORSEL:BITIR -->', '  <link rel="stylesheet" href="yayin.css">\n  <!-- GORSEL:BITIR -->');
  s = degis(s, '  <script src="bus.js"></script>', '  <script src="kopru.js"></script>\n  <script src="bus.js"></script>');
  return degis(s, '  <script src="store.js"></script>', '  <script>PUSULLA.config.SITE = PUSULLA_SITE;</script>\n  <script src="store.js"></script>');
}
const kopru = (await esbuild.build({ entryPoints: [path.join(Y, 'kopru.js')], bundle: true, minify: true, write: false, format: 'iife', target: ['es2020'], absWorkingDir: path.join(KOK, 'mobil'), nodePaths: [path.join(KOK, 'mobil/node_modules')], logLevel: 'error' })).outputFiles[0].text;
const siralama = Boolean(ayar.site && (ayar.siralama || process.env.SIRALAMA === '1')); // sunucu kurulunca ayar.json'da açılır (sunucu/KURULUM.md)
const surum = (web) => `window.PUSULLA_RELEASE = true;\n${web ? '' : 'window.PUSULLA_APP = true;\n'}${EN ? 'window.PUSULLA_EN_READY = true;\n' : ''}window.PUSULLA_SITE = ${JSON.stringify(ayar.site)};\nwindow.PUSULLA_SIRALAMA = ${siralama};\nwindow.PUSULLA = window.PUSULLA || {};\nwindow.PUSULLA.version = ${JSON.stringify(ayar.surum)};\n`;
const iletisim = (yok) => ayar.iletisim ? `<a href="mailto:${esc(ayar.iletisim)}">${esc(ayar.iletisim)}</a>` : yok;

// --- yaz
for (const [hedef, web] of [[WEB, true], [APP, false]]) {
  fs.rmSync(hedef, { recursive: true, force: true });
  const yaz = (f, v) => { const p = path.join(hedef, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, v); };
  for (const f of liste) { const p = path.join(hedef, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.copyFileSync(kaynak(f), p); }
  // deneme paketi (PUSULLA_EN_VERI): dil düğmesi de görünsün
  if (EN) yaz('config.js', oku(path.join(V3, 'config.js')).replace(/\bEN_READY:\s*false\b/, 'EN_READY: true'));
  yaz('index.html', sayfa(web)); yaz('kopru.js', kopru); yaz('surum.js', surum(web));
  yaz('yayin.css', oku(path.join(Y, 'yayin.css')));
  yaz('gizlilik.html', oku(path.join(Y, 'gizlilik.html')).replace('__ILETISIM__', () => iletisim('uygulama mağazasındaki Pusulla sayfasında yazan geliştirici e-posta adresi.')));
  if (EN) yaz('privacy.html', oku(path.join(Y, 'gizlilik.en.html')).replace('__GERI__', web ? 'en/' : 'index.html').replace('__ILETISIM__', () => iletisim('the developer email address shown on the Pusulla page in the app store.')));
  if (!web) continue;
  for (const f of ['180.png', '192.png', '512.png', 'maskeli.png', 'og.png', 'og-en.png']) yaz('simge/' + f, fs.readFileSync(path.join(Y, 'simge', f)));
  yaz('.nojekyll', '');
  if (ayar.site) {
    yaz('CNAME', ayar.site + '\n'); yaz('robots.txt', robots(ayar.site)); yaz('sitemap.xml', sitemap(ayar.site, new Date().toISOString().slice(0, 10), EN));
    for (const dil of ['tr', 'en']) yaz(YOL[dil] + 'index.html', tanitim(dil, ayar.site, EN));
    for (const f of ['menu', 'soru', 'sonuc', ...(EN ? ['en-menu', 'en-soru', 'en-sonuc'] : [])]) yaz(`tanitim/${f}.webp`, fs.readFileSync(path.join(Y, 'tanitim', f + '.webp')));
  }
  if (EN) yaz('en/index.html', sayfa(true, 'en'));
  for (const dil of EN ? ['tr', 'en'] : ['tr']) yaz(KOKENLER[dil] + 'manifest.webmanifest', JSON.stringify({ name: ayar.ad, short_name: ayar.ad, description: ACIKLAMA[dil], lang: dil, start_url: './', scope: './', display: 'standalone', background_color: '#3a2140', theme_color: '#3a2140', categories: ['games', 'trivia'],
    icons: ['192', '512', 'maskeli'].map((i) => ({ src: (dil === 'en' ? '../' : '') + `simge/${i}.png`, sizes: i === '192' ? '192x192' : '512x512', type: 'image/png', ...(i === 'maskeli' ? { purpose: 'maskable' } : {}) })) }, null, 1));
  // ortak dosyalar her zaman, dile ait olanlar yalnız o dilin sayfası açılınca saklanır (ilk indirme ikiye katlanmasın)
  const hepsi = [...[...liste].filter((f) => !f.startsWith('sound/') && !f.endsWith('.txt') && !/assets\/paper\/bg_(?!bogaz\.)/.test(f))];
  const ortak = ['kopru.js', 'surum.js', 'yayin.css', 'simge/192.png', ...hepsi.filter((f) => !enMi(f) && !trMi(f))];
  const diller = { tr: ['./', 'gizlilik.html', 'manifest.webmanifest', ...hepsi.filter(trMi)], ...(EN ? { en: ['en/', 'privacy.html', 'en/manifest.webmanifest', ...hepsi.filter(enMi)] } : {}) };
  const kabuk = [...ortak, ...Object.values(diller).flat()];
  const oz = crypto.createHash('sha256');
  for (const f of kabuk) oz.update(f).update(fs.readFileSync(path.join(hedef, f === './' || f.endsWith('/') ? f + 'index.html' : f)));
  const rz = crypto.createHash('sha256');
  for (const f of [...liste].filter((f) => f.endsWith('.webp')).sort()) rz.update(f).update(fs.readFileSync(path.join(hedef, f)));
  yaz('sw.js', oku(path.join(Y, 'sw.js')).replace('__RESIM__', rz.digest('hex').slice(0, 12)).replace('__SURUM__', oz.digest('hex').slice(0, 12)).replace('__DOSYALAR__', () => JSON.stringify(ortak)).replace('__DILLER__', () => JSON.stringify(diller)));
}
const boy = [...liste].reduce((t, f) => t + fs.statSync(kaynak(f)).size, 0);
console.log(`Paket hazır: ${liste.size} oyun dosyası, ${(boy / 1048576).toFixed(1)} MB. Sürüm ${ayar.surum}. ${EN ? 'Türkçe + İngilizce' : 'Yalnız Türkçe (EN_READY: false)'}.`);
if (!ayar.site) console.log('NOT: ayar.json "site" boş; paylaşım görselinde adres yazmaz.');
if (!siralama) console.log('NOT: ayar.json "siralama" kapalı; sıralama düğmesi pakette görünmez (sunucu/KURULUM.md).');
if (!ayar.iletisim) console.log('NOT: ayar.json "iletisim" boş; gizlilik sayfası mağazadaki adrese yönlendirir.');
