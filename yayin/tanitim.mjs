// Arama motorları için tanıtım sayfaları (TR + EN), sitemap.xml, robots.txt ve oyun sayfasının yapısal verisi. paketle.mjs çağırır, yalnız web paketi.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const KARE = [['menu', 390, 844], ['soru', 390, 844], ['sonuc', 390, 844]];
export const YOL = { tr: 'nasil-oynanir/', en: 'en/how-to-play/' };
const METIN = {
  tr: {
    title: 'Pusulla nasıl oynanır? Ücretsiz günlük Türkçe bilgi oyunu', desc: 'Pusulla her gün yenilenen ücretsiz bir Türkçe bilgi oyunu. Pusulanın 8 yönünden 24 soru, her soruya 30 saniyede tek cevap. Üyelik ve reklam yok.',
    h1: 'Pusulla nasıl oynanır?', giris: 'Pusulla, herkese her gün aynı 24 soruyu soran ücretsiz bir Türkçe bilgi oyunu. “Bir tane İstanbul ilçesi söyle” gibi sorularda doğru cevap çoktur; puanı, pusulanın gösterdiği yöne en uygun cevap getirir.',
    oyna: 'Şimdi oyna', alt: ['Pusulla ana menüsü: sekiz yönlü pusula ve Oyna düğmesi', 'Pusulla soru ekranı: soru kartı, süre çubuğu ve cevap kutusu', 'Pusulla gün sonucu: sekiz modun puanları ve toplam'],
    b1: 'Üç adımda oyun', adim: ['Oyna düğmesine bas. Pusula seni sırayla 8 yöne götürür, her yönde 3 soru var.', 'Soruyu oku, yönün ne istediğini düşün ve 30 saniye içinde tek bir cevap yaz.', 'Puanını gör, gün sonunda sonucunu cevapları belli etmeden paylaş.'],
    b2: 'Sekiz yön, sekiz mod', mod: [['Yaygın', 'En çok yazılan cevabı söyle.'], ['Nadir', 'En az yazılan ama geçerli cevabı söyle.'], ['En eski', 'En erken tarihli cevabı söyle.'], ['En yeni', 'En geç tarihli cevabı söyle.'], ['Klasik', 'Hem eski hem yaygın cevabı söyle.'], ['Gündem', 'Hem yeni hem yaygın cevabı söyle.'], ['Antika', 'Hem eski hem nadir cevabı söyle.'], ['Keşif', 'Hem yeni hem nadir cevabı söyle.']],
    b3: 'Puanlar', puan: 'Tam isabet 100, çok yakın 70, yakın 50, uzak 30, zayıf 10 puan. Geçersiz ya da boş cevap puan getirmez. Bir günde en çok 2400 puan toplanır.',
    b4: 'Sık sorulanlar', sss: [['Pusulla ücretsiz mi?', 'Evet. Tarayıcıda ücretsiz oynanır; üyelik ve reklam yoktur.'], ['Yeni sorular ne zaman gelir?', 'Her gece Türkiye saatiyle 00.00’da.'], ['Yarıda bırakırsam ne olur?', 'İlerlemen cihazında saklanır, aynı gün içinde kaldığın yerden devam edersin.'], ['Telefonda oynanır mı?', 'Evet, telefon ve bilgisayar tarayıcısında çalışır. Android ve iPhone uygulamaları hazırlanıyor.'], ['Verilerim toplanıyor mu?', 'Hayır. İlerlemen ve cevapların yalnız kendi cihazında durur.']],
    diger: 'English', giz: 'Gizlilik politikası', ana: 'Pusulla' },
  en: {
    title: 'Pusulla: a free daily trivia game with a compass', desc: 'Pusulla is a free daily trivia game. 24 questions from 8 compass directions, one answer in 30 seconds. Playable in Turkish now, English edition in development.',
    h1: 'How to play Pusulla', giris: 'Pusulla is a free daily trivia game that asks everyone the same 24 questions each day. A question such as “Name a country” has many correct answers. The compass decides which one scores: the most common, the rarest, the oldest or the newest.',
    not: 'The game is in Turkish today. An English edition with its own questions is in development.',
    oyna: 'Play in Turkish', alt: ['Pusulla main menu with an eight-point compass and a play button', 'Pusulla question screen with the question card, timer and answer box', 'Pusulla daily result with the score of all eight modes'],
    b1: 'Three steps', adim: ['Press play. The compass takes you through 8 directions with 3 questions each.', 'Read the question, think about what the direction asks for, and type one answer within 30 seconds.', 'See your score, then share your result at the end of the day without giving the answers away.'],
    b2: 'Eight directions, eight modes', mod: [['Common', 'Name the answer most people give.'], ['Rare', 'Name a valid answer that few people give.'], ['Oldest', 'Name the answer with the earliest date.'], ['Newest', 'Name the answer with the latest date.'], ['Classic', 'Name an answer that is both old and common.'], ['Trending', 'Name an answer that is both new and common.'], ['Antique', 'Name an answer that is both old and rare.'], ['Discovery', 'Name an answer that is both new and rare.']],
    b3: 'Scoring', puan: 'Bullseye 100, very close 70, close 50, far 30, weak 10 points. An invalid or empty answer scores nothing. The most you can score in a day is 2,400.',
    b4: 'Questions and answers', sss: [['Is Pusulla free?', 'Yes. It is free in the browser, with no sign-up and no ads.'], ['When do new questions arrive?', 'Every night at midnight, by the clock on your device.'], ['Can I stop and continue later?', 'Yes. Your progress is kept on your device and you can continue the same day.'], ['Can I play in English?', 'Not yet. An English edition is in development.'], ['Do you collect my data?', 'No. Your progress and answers stay on your own device.']],
    diger: 'Türkçe', giz: 'Privacy policy (Turkish)', ana: 'Pusulla' } };

// İngilizce oyun yayındayken (v3/config.js EN_READY: true) İngilizce sayfanın değişen metinleri
const EN_HAZIR = { ...METIN.en, desc: 'Pusulla is a free daily trivia game. 24 questions from 8 compass directions, one answer in 30 seconds. No sign-up, no ads.', not: '', oyna: 'Play now', alt: [METIN.en.alt[0], METIN.en.alt[1], 'Pusulla result card: the score and one example answer from each tier'], giz: 'Privacy policy',
  giris: 'Pusulla is a free daily trivia game that asks everyone the same 24 questions each day. A question such as “Name a country” has many correct answers. The compass decides which one scores: the most popular, the rarest, the oldest or the newest.',
  mod: [['Common', 'Name the most popular answer.'], ['Rare', 'Name a valid answer that few people look up.'], ['Oldest', 'Name the answer with the earliest date.'], ['Newest', 'Name the answer with the latest date.'], ['Classic', 'Name an answer that is both old and popular.'], ['Trending', 'Name an answer that is both new and popular.'], ['Antique', 'Name an answer that is both old and rare.'], ['Discovery', 'Name an answer that is both new and rare.']],
  sss: METIN.en.sss.map(([s, c]) => s === 'Can I play in English?' ? [s, 'Yes. The English edition has its own questions and its own daily game. A Turkish edition is available too.'] : [s, c]).concat([['How is popularity measured?', 'By how often each answer is looked up on English Wikipedia, not by what other players type.']]) };

const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
export const dilBaglari = (site, yol = YOL) => Object.entries(yol).map(([d, y]) => `<link rel="alternate" hreflang="${d}" href="https://${site}/${y}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="https://${site}/${yol.en}">`;
export const oyunVerisi = (ayar, dil = 'tr', aciklama = ayar.aciklama) => ld({ '@context': 'https://schema.org', '@type': 'VideoGame', name: ayar.ad, url: `https://${ayar.site}/${dil === 'en' ? 'en/' : ''}`, description: aciklama, image: `https://${ayar.site}/simge/og.png`, inLanguage: dil, genre: dil === 'en' ? ['Trivia', 'Quiz'] : ['Trivia', 'Bilgi yarışması'], gamePlatform: 'Web browser', applicationCategory: 'GameApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: dil === 'en' ? 'USD' : 'TRY' } });
export function tanitim(dil, site, enHazir = false) {
  const ing = dil === 'en' && enHazir, m = ing ? EN_HAZIR : METIN[dil], kok = dil === 'tr' ? '../' : '../../', url = `https://${site}/${YOL[dil]}`, oteki = dil === 'tr' ? 'en' : 'tr', oyun = ing ? '../' : kok;
  return `<!DOCTYPE html>
<html lang="${dil}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(m.title)}</title>
<meta name="description" content="${esc(m.desc)}">
<meta name="theme-color" content="#3a2140">
<link rel="canonical" href="${url}">
${dilBaglari(site)}
<link rel="icon" href="${kok}simge/192.png" type="image/png">
<link rel="apple-touch-icon" href="${kok}simge/180.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Pusulla">
<meta property="og:locale" content="${dil === 'tr' ? 'tr_TR' : 'en_US'}">
<meta property="og:title" content="${esc(m.title)}">
<meta property="og:description" content="${esc(m.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="https://${site}/simge/og${dil === 'en' ? '-en' : ''}.png">
<meta name="twitter:card" content="summary_large_image">
${ld({ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: dil, mainEntity: m.sss.map(([s, c]) => ({ '@type': 'Question', name: s, acceptedAnswer: { '@type': 'Answer', text: c } })) })}
<style>
@font-face { font-family: Baloo; src: url(${kok}fonts/baloo2-latin.woff2) format("woff2"); font-weight: 400 800; font-display: swap; }
@font-face { font-family: Baloo; src: url(${kok}fonts/baloo2-latin-ext.woff2) format("woff2"); font-weight: 400 800; font-display: swap; unicode-range: U+0100-02BA, U+1E00-1E9F; }
* { box-sizing: border-box; }
body { margin: 0; background: #f6ead2; color: #2c1d38; font: 18px/1.6 system-ui, sans-serif; }
a { color: #2448a0; }
header { background: #3a2140; color: #f6ead2; padding: calc(16px + env(safe-area-inset-top, 0px)) 20px 44px; }
.ic { max-width: 960px; margin: 0 auto; }
nav { display: flex; justify-content: space-between; align-items: center; }
nav a { color: #f6ead2; display: inline-block; padding: 10px 0; }
nav a:first-child { font: 700 24px/1 Baloo, sans-serif; text-decoration: none; }
h1, h2, h3 { font-family: Baloo, sans-serif; line-height: 1.15; text-wrap: balance; }
h1 { font-size: clamp(34px, 7vw, 54px); margin: 28px 0 12px; } h2 { font-size: 28px; margin: 48px 0 12px; } h3 { font-size: 20px; margin: 0 0 2px; }
header p { max-width: 62ch; margin: 0 0 16px; }
.oyna { display: inline-block; background: #ffc845; color: #2c1d38; font: 700 21px/1 Baloo, sans-serif; padding: 18px 30px 15px; border-radius: 12px; text-decoration: none; margin-top: 8px; }
.oyna:hover { background: #ffd670; } a:focus-visible { outline: 3px solid #c8352f; outline-offset: 3px; }
main { padding: 0 20px 40px; }
.kare { display: flex; gap: 16px; overflow-x: auto; margin: 32px 0 0; padding-bottom: 8px; }
.kare img { width: min(62vw, 280px); height: auto; border-radius: 16px; flex: none; }
ol, .ic > p { max-width: 65ch; } li { margin: 6px 0; }
dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px 32px; margin: 0; }
dt { font: 700 20px/1.3 Baloo, sans-serif; color: #a5281f; } dd { margin: 0; }
.sss p { margin: 0 0 20px; max-width: 65ch; }
footer { padding: 20px 20px calc(32px + env(safe-area-inset-bottom, 0px)); border-top: 1px solid #d9c6a0; } footer a { display: inline-block; padding: 10px 20px 10px 0; }
@media (min-width: 900px) { .kare img { width: calc((100% - 32px) / 3); } }
</style>
</head>
<body>
<header><div class="ic">
<nav><a href="${oyun}">${m.ana}</a><a href="${kok}${YOL[oteki]}" hreflang="${oteki}" lang="${oteki}">${m.diger}</a></nav>
<h1>${m.h1}</h1>
<p>${m.giris}</p>${m.not ? `\n<p>${m.not}</p>` : ''}
<a class="oyna" href="${oyun}">${m.oyna}</a>
</div></header>
<main><div class="ic">
<div class="kare">${KARE.map(([f, w, h], i) => `<img src="${kok}tanitim/${ing ? 'en-' : ''}${f}.webp" width="${w}" height="${h}" alt="${esc(m.alt[i])}"${i ? ' loading="lazy"' : ''}>`).join('')}</div>
<h2>${m.b1}</h2>
<ol>${m.adim.map((x) => `<li>${x}</li>`).join('')}</ol>
<h2>${m.b2}</h2>
<dl>${m.mod.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
<h2>${m.b3}</h2>
<p>${m.puan}</p>
<h2>${m.b4}</h2>
<div class="sss">${m.sss.map(([a, b]) => `<h3>${a}</h3><p>${b}</p>`).join('')}</div>
<a class="oyna" href="${oyun}">${m.oyna}</a>
</div></main>
<footer><div class="ic"><a href="${oyun}">Pusulla</a><a href="${kok}${ing ? 'privacy.html' : 'gizlilik.html'}">${m.giz}</a></div></footer>
</body>
</html>
`;
}
const ikili = (site, yol) => Object.entries(yol).map(([d, z]) => `<xhtml:link rel="alternate" hreflang="${d}" href="https://${site}/${z}"/>`).join('');
export const sitemap = (site, gun, enHazir = false) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${(enHazir ? ['', 'en/'] : ['']).map((y) => `<url><loc>https://${site}/${y}</loc><lastmod>${gun}</lastmod>${enHazir ? ikili(site, { tr: '', en: 'en/' }) : ''}</url>`).join('\n')}
${Object.values(YOL).map((y) => `<url><loc>https://${site}/${y}</loc><lastmod>${gun}</lastmod>${ikili(site, YOL)}</url>`).join('\n')}
<url><loc>https://${site}/gizlilik.html</loc><lastmod>${gun}</lastmod></url>${enHazir ? `\n<url><loc>https://${site}/privacy.html</loc><lastmod>${gun}</lastmod></url>` : ''}
</urlset>
`;
export const robots = (site) => `User-agent: *\nAllow: /\nSitemap: https://${site}/sitemap.xml\n`;
