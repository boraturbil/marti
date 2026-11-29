#!/usr/bin/env node
'use strict';

/**
 * Deterministic, idempotent media currency & hygiene script for M3_MEDIA.
 * Edits ONLY:
 *   v3/data/pool/video_oyunu.js
 *   v3/data/pool/film.js
 *   v3/data/pool/turk_filmi.js
 *   v3/data/pool/turk_dizisi.js
 *   v3/data/pool/sarki.js
 * Writes:
 *   v3/rev/mantik_kaynak_media.json
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const POOL_DIR = path.join(ROOT, 'v3', 'data', 'pool');
const KAYNAK_PATH = path.join(ROOT, 'v3', 'rev', 'mantik_kaynak_media.json');
const ENGINE = require(path.join(ROOT, 'v3', 'engine.js'));

const OWNED_POOLS = ['video_oyunu', 'film', 'turk_filmi', 'turk_dizisi', 'sarki'];
const SIZE_CAP_BYTES = 245 * 1024; // 245 KB (250,880 bytes)

function norm(s) {
  return String(s || '').toLocaleLowerCase('tr-TR').trim();
}

function loadPool(poolId) {
  const filePath = path.join(POOL_DIR, poolId + '.js');
  const raw = fs.readFileSync(filePath, 'utf8');
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  const compact = !raw.includes('\n  id:');
  const sandbox = { PUSULLA_POOLS: {} };
  const fn = new Function('window', 'globalThis', raw);
  fn(sandbox, sandbox);
  const data = sandbox.PUSULLA_POOLS[poolId];
  if (!data) throw new Error('Failed to load pool: ' + poolId);
  return { filePath, raw, eol, compact, data };
}

function serializePool(poolId, data, eol, compact) {
  const keys = Object.keys(data).filter(k => k !== 'rows');
  if (compact) {
    const headerParts = keys.map(k => `${k}:${JSON.stringify(data[k])}`);
    const head = `(function(r){(r.PUSULLA_POOLS=r.PUSULLA_POOLS||{})[${JSON.stringify(poolId)}]={${headerParts.join(',')},rows:[`;
    const rowLines = data.rows.map(r => JSON.stringify(r));
    const tail = `]};})(typeof window!=='undefined'?window:globalThis);`;
    return [head, rowLines.join(',' + eol), tail].join(eol) + eol;
  }
  const lines = [];
  lines.push(`(function(r){ (r.PUSULLA_POOLS = r.PUSULLA_POOLS || {})[${JSON.stringify(poolId)}] = {`);
  for (const k of keys) {
    lines.push(`  ${k}: ${JSON.stringify(data[k])},`);
  }
  lines.push(`  rows: [`);
  for (let i = 0; i < data.rows.length; i++) {
    const comma = i < data.rows.length - 1 ? ',' : '';
    lines.push(`    ${JSON.stringify(data.rows[i])}${comma}`);
  }
  lines.push(`  ]`);
  lines.push(`}; })(typeof window!=='undefined'?window:globalThis);`);
  return lines.join(eol) + eol;
}

function loadQuestions() {
  const ctx = { window: {}, console };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  for (const rel of ['v3/config.js', 'v3/data/q_demo.js', 'v3/data/q_demo2.js']) {
    const f = path.join(ROOT, rel);
    vm.runInNewContext(fs.readFileSync(f, 'utf8'), ctx, { filename: rel });
  }
  return ctx.PUSULLA_QUESTIONS || [];
}

function collectProtectedLabels() {
  const protectedSet = new Set();
  const filesToScan = [
    path.join(ROOT, 'v3', 'data', 'q_demo.js'),
    path.join(ROOT, 'v3', 'data', 'q_demo2.js')
  ];
  const shareDir = path.join(ROOT, 'v3', 'data', 'share');
  if (fs.existsSync(shareDir)) {
    for (const f of fs.readdirSync(shareDir)) {
      filesToScan.push(path.join(shareDir, f));
    }
  }
  const dataDir = path.join(ROOT, 'v3', 'data');
  for (const f of fs.readdirSync(dataDir)) {
    if (f.startsWith('invalid') && f.endsWith('.js')) {
      filesToScan.push(path.join(dataDir, f));
    }
  }
  const strRe = /"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'/g;
  for (const f of filesToScan) {
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) continue;
    const text = fs.readFileSync(f, 'utf8');
    let m;
    while ((m = strRe.exec(text)) !== null) {
      const val = m[1] !== undefined ? m[1] : m[2];
      if (val && val.length >= 2) protectedSet.add(norm(val));
    }
  }
  return protectedSet;
}

// Verified 2024-2026 additions per pool (checked as of 2026-11-29)
const ADDITIONS = {
  video_oyunu: [
    { label: 'Helldivers 2', aliases: [], year: 2024, url: 'https://thegameawards.com/nominees' },
    { label: 'Black Myth: Wukong', aliases: ['Wukong'], year: 2024, url: 'https://thegameawards.com/nominees' },
    { label: 'Astro Bot', aliases: [], year: 2024, url: 'https://thegameawards.com/nominees' },
    { label: 'Warhammer 40,000: Space Marine 2', aliases: ['Space Marine 2'], year: 2024, url: 'https://thegameawards.com/nominees' },
    { label: 'Call of Duty: Black Ops 6', aliases: ['Black Ops 6', 'BO6'], year: 2024, url: 'https://en.wikipedia.org/wiki/Call_of_Duty:_Black_Ops_6' },
    { label: 'EA Sports FC 25', aliases: ['FC 25', 'FIFA 25'], year: 2024, url: 'https://en.wikipedia.org/wiki/EA_Sports_FC_25' },
    { label: 'Clair Obscur: Expedition 33', aliases: ['Expedition 33'], year: 2025, url: 'https://en.wikipedia.org/wiki/Clair_Obscur:_Expedition_33' },
    { label: 'Hollow Knight: Silksong', aliases: ['Silksong'], year: 2025, url: 'https://www.theguardian.com/games' },
    { label: 'Kingdom Come: Deliverance II', aliases: ['Kingdom Come: Deliverance 2', 'KCD 2', 'KCD2'], year: 2025, url: 'https://www.theguardian.com/games' },
    { label: 'Death Stranding 2: On the Beach', aliases: ['Death Stranding 2'], year: 2025, url: 'https://en.wikipedia.org/wiki/Death_Stranding_2:_On_the_Beach' },
    { label: 'Ghost of Yōtei', aliases: ['Ghost of Yotei'], year: 2025, url: 'https://en.wikipedia.org/wiki/Ghost_of_Y%C5%8Dtei' },
    { label: "Assassin's Creed Shadows", aliases: ['AC Shadows'], year: 2025, url: 'https://en.wikipedia.org/wiki/Assassin%27s_Creed_Shadows' },
    { label: 'EA Sports FC 26', aliases: ['FC 26', 'FIFA 26'], year: 2025, url: 'https://en.wikipedia.org/wiki/EA_Sports_FC_26' },
    { label: 'Battlefield 6', aliases: ['BF6'], year: 2025, url: 'https://www.hurriyet.com.tr/teknoloji' },
    { label: 'Silent Hill f', aliases: [], year: 2025, url: 'https://en.wikipedia.org/wiki/Silent_Hill_f' },
    { label: 'Metal Gear Solid Delta: Snake Eater', aliases: ['MGS Delta', 'Metal Gear Solid Delta'], year: 2025, url: 'https://store.steampowered.com/app/2417610/METAL_GEAR_SOLID_DELTA_SNAKE_EATER/' },
    { label: 'Dying Light: The Beast', aliases: [], year: 2025, url: 'https://store.steampowered.com/app/3008130/Dying_Light_The_Beast/' },
    { label: 'Mafia: The Old Country', aliases: [], year: 2025, url: 'https://en.wikipedia.org/wiki/Mafia:_The_Old_Country' },
    { label: 'Schedule I', aliases: ['Schedule 1'], year: 2025, url: 'https://store.steampowered.com/app/3164500/Schedule_I/' },
    { label: 'R.E.P.O.', aliases: ['REPO'], year: 2025, url: 'https://store.steampowered.com/app/3241660/REPO/' },
    { label: 'ARC Raiders', aliases: [], year: 2025, url: 'https://en.wikipedia.org/wiki/ARC_Raiders' },
    { label: 'Resident Evil Requiem', aliases: ['Resident Evil 9', 'RE9'], year: 2026, url: 'https://en.wikipedia.org/wiki/Resident_Evil_Requiem' },
    { label: 'Crimson Desert', aliases: [], year: 2026, url: 'https://en.wikipedia.org/wiki/Crimson_Desert' },
    { label: 'EA Sports FC 27', aliases: ['FC 27', 'FIFA 27'], year: 2026, url: 'https://en.wikipedia.org/wiki/EA_Sports_FC_27' },
    { label: '007 First Light', aliases: [], year: 2026, url: 'https://en.wikipedia.org/wiki/007_First_Light' },
    { label: 'Pragmata', aliases: [], year: 2026, url: 'https://en.wikipedia.org/wiki/Pragmata' }
  ],
  film: [
    { label: 'Dune: Çöl Gezegeni Bölüm İki', aliases: ['Dune: Part Two', 'Dune 2'], year: 2024, url: 'https://boxofficeturkiye.com/film/dune-col-gezegeni-bolum-iki' },
    { label: 'Ters Yüz 2', aliases: ['Inside Out 2'], year: 2024, url: 'https://www.aa.com.tr/tr/kultur/2024-yilinda-en-cok-izlenen-filmler' },
    { label: 'Anora', aliases: [], year: 2024, url: 'https://www.oscars.org/oscars/ceremonies/2025' },
    { label: 'Moana 2', aliases: [], year: 2024, url: 'https://en.wikipedia.org/wiki/Moana_2' },
    { label: 'Vahşi Robot', aliases: ['The Wild Robot'], year: 2024, url: 'https://en.wikipedia.org/wiki/The_Wild_Robot' },
    { label: 'Çılgın Hırsız 4', aliases: ['Despicable Me 4'], year: 2024, url: 'https://en.wikipedia.org/wiki/Despicable_Me_4' },
    { label: 'Kung Fu Panda 4', aliases: [], year: 2024, url: 'https://en.wikipedia.org/wiki/Kung_Fu_Panda_4' },
    { label: 'Alien: Romulus', aliases: [], year: 2024, url: 'https://en.wikipedia.org/wiki/Alien:_Romulus' },
    { label: 'Mufasa: Aslan Kral', aliases: ['Mufasa: The Lion King'], year: 2024, url: 'https://en.wikipedia.org/wiki/Mufasa:_The_Lion_King' },
    { label: 'Flow: Bir Kedinin Yolculuğu', aliases: ['Flow'], year: 2024, url: 'https://www.oscars.org/oscars/ceremonies/2025' },
    { label: 'Zootropolis 2', aliases: ['Zootopia 2'], year: 2025, url: 'https://en.wikipedia.org/wiki/Zootopia_2' },
    { label: 'KPop Demon Hunters', aliases: [], year: 2025, url: 'https://en.wikipedia.org/wiki/KPop_Demon_Hunters' },
    { label: 'Ne Zha 2', aliases: [], year: 2025, url: 'https://en.wikipedia.org/wiki/Ne_Zha_2' },
    { label: 'Elio', aliases: [], year: 2025, url: 'https://en.wikipedia.org/wiki/Elio_(film)' },
    { label: 'Tron: Ares', aliases: [], year: 2025, url: 'https://en.wikipedia.org/wiki/Tron:_Ares' },
    { label: 'Odyssey', aliases: ['The Odyssey'], year: 2026, url: 'https://boxofficeturkiye.com/yillik/2026' },
    { label: 'Oyuncak Hikâyesi 5', aliases: ['Toy Story 5'], year: 2026, url: 'https://boxofficeturkiye.com/yillik/2026' },
    { label: 'Süper Mario Galaksi Filmi', aliases: ['The Super Mario Galaxy Movie'], year: 2026, url: 'https://en.wikipedia.org/wiki/The_Super_Mario_Galaxy_Movie' },
    { label: 'Hoppers', aliases: [], year: 2026, url: 'https://en.wikipedia.org/wiki/Hoppers_(film)' },
    { label: 'Michael', aliases: [], year: 2026, url: 'https://en.wikipedia.org/wiki/Michael_(2026_film)' }
  ],
  turk_filmi: [
    { label: 'Lohusa', aliases: [], year: 2024, url: 'https://www.aa.com.tr/tr/kultur/2024-yilinda-en-cok-izlenen-filmler' },
    { label: "Kolpaçino 4 4'lük", aliases: ['Kolpaçino 4'], year: 2024, url: 'https://www.aa.com.tr/tr/kultur/2024-yilinda-en-cok-izlenen-filmler' },
    { label: 'Rafadan Tayfa 4: Hayrimatör', aliases: ['Hayrimatör'], year: 2024, url: 'https://www.aa.com.tr/tr/kultur/2024-yilinda-en-cok-izlenen-filmler' },
    { label: '3391 Kilometre', aliases: [], year: 2024, url: 'https://boxofficeturkiye.com/yillik/2024' },
    { label: '0000 Kilometre', aliases: [], year: 2024, url: 'https://boxofficeturkiye.com/yillik/2024' },
    { label: 'Gelin Takımı', aliases: [], year: 2024, url: 'https://boxofficeturkiye.com/yillik/2024' },
    { label: 'Kardeş Takımı', aliases: [], year: 2024, url: 'https://boxofficeturkiye.com/yillik/2024' },
    { label: 'Çakallarla Dans 7', aliases: [], year: 2024, url: 'https://boxofficeturkiye.com/yillik/2024' },
    { label: 'Erdal ile Ece', aliases: [], year: 2024, url: 'https://boxofficeturkiye.com/yillik/2024' },
    { label: 'Kral Şakir: Devler Uyandı', aliases: [], year: 2024, url: 'https://boxofficeturkiye.com/yillik/2024' },
    { label: 'C Takımı', aliases: [], year: 2024, url: 'https://boxofficeturkiye.com/yillik/2024' },
    { label: 'Bir Cumhuriyet Şarkısı', aliases: [], year: 2024, url: 'https://boxofficeturkiye.com/yillik/2024' },
    { label: 'Mukadderat', aliases: [], year: 2024, url: 'https://boxofficeturkiye.com/yillik/2024' },
    { label: 'Atatürk 1881 - 1919 2. Film', aliases: ['Atatürk 2'], year: 2024, url: 'https://boxofficeturkiye.com/yillik/2024' },
    { label: 'Yan Yana', aliases: ['Soyut Dışavurumcu Bir Dostluğun Anatomisi Veyahut Yan Yana'], year: 2025, url: 'https://boxofficeturkiye.com/yillik/2025' },
    { label: 'Rafadan Tayfa: Kapadokya', aliases: [], year: 2025, url: 'https://boxofficeturkiye.com/yillik/2025' },
    { label: 'Sihirli Annem: Hepimiz Biriz', aliases: [], year: 2025, url: 'https://boxofficeturkiye.com/yillik/2025' },
    { label: 'Uykucu', aliases: [], year: 2025, url: 'https://boxofficeturkiye.com/yillik/2025' },
    { label: 'Kardeş Takımı 2', aliases: [], year: 2025, url: 'https://boxofficeturkiye.com/film/kardes-takimi-2' },
    { label: 'ŞamPİYONlar', aliases: [], year: 2025, url: 'https://boxofficeturkiye.com/film/sampiyonlar' },
    { label: 'Gelin Takımı 2', aliases: [], year: 2025, url: 'https://boxofficeturkiye.com/film/gelin-takimi-2' },
    { label: 'Gupi ve Gülmeyen Kral', aliases: [], year: 2025, url: 'https://boxofficeturkiye.com/yillik/2026' },
    { label: 'D.I.S.C.O.', aliases: ['DISCO'], year: 2026, url: 'https://boxofficeturkiye.com/yillik/2026' },
    { label: 'Kardeş Takımı 3', aliases: [], year: 2026, url: 'https://boxofficeturkiye.com/film/kardes-takimi-3' },
    { label: "Efes'in Sırrı", aliases: [], year: 2026, url: 'https://boxofficeturkiye.com/yillik/2026' }
  ],
  turk_dizisi: [
    { label: 'İnci Taneleri', aliases: [], year: 2024, url: 'https://tr.wikipedia.org/wiki/%C4%B0nci_Taneleri' },
    { label: 'Leyla: Hayat... Aşk... Adalet...', aliases: [], year: 2024, url: 'https://www.diken.com.tr/' },
    { label: 'Şakir Paşa Ailesi: Mucizeler ve Skandallar', aliases: ['Şakir Paşa Ailesi'], year: 2024, url: 'https://tr.wikipedia.org/wiki/%C5%9Eakir_Pa%C5%9Fa_Ailesi:_Mucizeler_ve_Skandallar' },
    { label: 'Annem Ankara', aliases: [], year: 2024, url: 'https://tr.wikipedia.org/wiki/Annem_Ankara' },
    { label: 'Bir Gece Masalı', aliases: [], year: 2024, url: 'https://tr.wikipedia.org/wiki/Bir_Gece_Masal%C4%B1' },
    { label: 'Taş Kağıt Makas', aliases: [], year: 2024, url: 'https://tr.wikipedia.org/wiki/Ta%C5%9F_Ka%C4%9F%C4%B1t_Makas_(dizi)' },
    { label: 'Yalan', aliases: [], year: 2024, url: 'https://tr.wikipedia.org/wiki/Yalan_(dizi)' },
    { label: 'Can Borcu', aliases: [], year: 2024, url: 'https://tr.wikipedia.org/wiki/Can_Borcu' },
    { label: 'Sorgu', aliases: [], year: 2024, url: 'https://tr.wikipedia.org/wiki/Sorgu_(dizi)' },
    { label: 'Kral Kaybederse', aliases: [], year: 2025, url: 'https://tr.wikipedia.org/wiki/Kral_Kaybederse' },
    { label: 'Piyasa', aliases: [], year: 2025, url: 'https://tr.wikipedia.org/wiki/Piyasa_(dizi)' },
    { label: 'Adsız Aşıklar', aliases: [], year: 2025, url: 'https://tr.wikipedia.org/wiki/Ads%C4%B1z_A%C5%9F%C4%B1klar' },
    { label: 'Platonik', aliases: [], year: 2025, url: 'https://tr.wikipedia.org/wiki/Platonik_(dizi)' },
    { label: 'Kardelenler', aliases: [], year: 2025, url: 'https://tr.wikipedia.org/wiki/Kardelenler' },
    { label: 'Zembilli', aliases: [], year: 2025, url: 'https://tr.wikipedia.org/wiki/Zembilli' },
    { label: 'Ayrılık da Sevdaya Dahil', aliases: [], year: 2026, url: 'https://tr.wikipedia.org/wiki/Ayr%C4%B1l%C4%B1k_da_Sevdaya_Dahil' }
  ],
  sarki: [
    { label: 'Lan', aliases: [], year: 2024, url: 'https://www.patronlardunyasi.com/' },
    { label: 'Sana El Pençe Durmam', aliases: [], year: 2024, url: 'https://newsroom.spotify.com/' },
    { label: 'Cıstak', aliases: [], year: 2024, url: 'https://www.log.com.tr/' },
    { label: 'Doğuştan Beri Haklıyım', aliases: [], year: 2024, url: 'https://gazeteoksijen.com/' },
    { label: 'Sevmeyi Denemedin', aliases: [], year: 2025, url: 'https://www.log.com.tr/' },
    { label: 'Sen Kaldın', aliases: [], year: 2025, url: 'https://newsroom.spotify.com/' },
    { label: 'Havhavhav', aliases: [], year: 2025, url: 'https://www.nigdeanadoluhaber.com.tr/' },
    { label: 'Keşke', aliases: [], year: 2025, url: 'https://music.apple.com/' },
    { label: 'Kusura Bakma', aliases: [], year: 2025, url: 'https://music.apple.com/' },
    { label: 'Sonbahar', aliases: [], year: 2025, url: 'https://music.apple.com/' },
    { label: 'Snap', aliases: [], year: 2025, url: 'https://www.webtekno.com/' },
    { label: 'Arıyo', aliases: [], year: 2025, url: 'https://www.webtekno.com/' },
    { label: 'Die With A Smile', aliases: [], year: 2024, url: 'https://newsroom.spotify.com/' },
    { label: 'APT.', aliases: [], year: 2024, url: 'https://newsroom.spotify.com/' },
    { label: 'Birds of a Feather', aliases: [], year: 2024, url: 'https://newsroom.spotify.com/' },
    { label: 'Espresso', aliases: [], year: 2024, url: 'https://newsroom.spotify.com/' },
    { label: 'Not Like Us', aliases: [], year: 2024, url: 'https://newsroom.spotify.com/' },
    { label: 'Luther', aliases: [], year: 2024, url: 'https://newsroom.spotify.com/' },
    { label: 'Abracadabra', aliases: [], year: 2025, url: 'https://en.wikipedia.org/wiki/Abracadabra_(Lady_Gaga_song)' },
    { label: 'Ordinary', aliases: [], year: 2025, url: 'https://en.wikipedia.org/wiki/Ordinary_(Alex_Warren_song)' },
    { label: 'Golden', aliases: [], year: 2025, url: 'https://en.wikipedia.org/wiki/Golden_(Huntr/x_song)' },
    { label: 'The Fate of Ophelia', aliases: [], year: 2025, url: 'https://en.wikipedia.org/wiki/The_Fate_of_Ophelia' },
    { label: 'Manchild', aliases: [], year: 2025, url: 'https://en.wikipedia.org/wiki/Manchild_(Sabrina_Carpenter_song)' },
    { label: 'DtMF', aliases: [], year: 2025, url: 'https://en.wikipedia.org/wiki/DtMF' },
    { label: 'Opalite', aliases: [], year: 2026, url: 'https://en.wikipedia.org/wiki/Opalite_(song)' },
    { label: 'I Just Might', aliases: [], year: 2026, url: 'https://en.wikipedia.org/wiki/I_Just_Might' },
    { label: 'Be By You', aliases: [], year: 2026, url: 'https://en.wikipedia.org/wiki/Be_By_You' }
  ]
};

// Over-broad single-word Turkish/place/generic aliases to remove from film.js (keep labels)
const FILM_ALIAS_REMOVALS = [
  { label: 'Ölümsüz Aşk', alias: 'Karga', reason: 'common Turkish word (crow); collides with hayvan:Karga' },
  { label: 'Sürüş', alias: 'Sürücü', reason: 'common Turkish word (driver); keep Drive' },
  { label: 'Uyumsuz Serisi: Yandaş Bölüm 1', alias: 'Yandaş', reason: 'common Turkish word (supporter)' },
  { label: 'Haydutlar', alias: 'Haydut', reason: 'common Turkish word (bandit)' },
  { label: 'Yaratık 2', alias: 'Yaratıklar', reason: 'common Turkish word (creatures)' },
  { label: 'Kolombiyalı: İntikam Meleği', alias: 'Kolombiyalı', reason: 'common Turkish demonym' },
  { label: 'Avustralya', alias: 'Australia', reason: 'single-word place name (country)' },
  { label: 'Yanık Kalpler', alias: 'Morocco', reason: 'single-word place name (country)' },
  { label: 'Greenland: Son Sığınak', alias: 'Greenland', reason: 'single-word place name (territory)' },
  { label: 'Hartum', alias: 'Khartoum', reason: 'single-word place name (city)' },
  { label: 'Aşk', alias: 'Her', reason: 'common Turkish word (her=every) and wrong film (2012 Amour vs 2013 Her)' },
  { label: 'Rambo 4', alias: 'Rambo', reason: 'over-broad franchise alias stealing earlier Rambo films (alias_audit generic)' },
  { label: 'The Gentlemen', alias: 'Gentlemen', reason: 'over-broad single word (alias_audit generic)' },
  { label: 'Eğer, 1968 filmi', alias: 'If....', reason: 'over-broad single word (alias_audit generic)' },
  { label: 'Das Boot', alias: 'Boot', reason: 'over-broad single word; label is Das Boot' },
  { label: 'Suikastçı', alias: 'War', reason: 'over-broad single word' },
  { label: 'Pink Floyd Duvar', alias: 'Wall', reason: 'over-broad single word' }
];

function main() {
  const questions = loadQuestions();
  const protectedSet = collectProtectedLabels();
  const kaynakLog = [];
  const summary = {};

  for (const poolId of OWNED_POOLS) {
    const loaded = loadPool(poolId);
    const data = loaded.data;
    const q = questions.find(x => x.pool === poolId);
    const modesBefore = q ? ENGINE.axesOf(q, data).modes : [];
    const bytesBefore = Buffer.byteLength(loaded.raw, 'utf8');
    const rowsBefore = data.rows.length;

    // Build case-insensitive (tr-TR) lookup of existing labels + aliases
    const existing = new Set();
    for (const r of data.rows) {
      existing.add(norm(r[0]));
      for (const a of (r[1] || [])) existing.add(norm(a));
    }

    // Special verified update: GTA VI aliases (released 2026-11-19)
    let gtaAction = null;
    if (poolId === 'video_oyunu') {
      const gtaRow = data.rows.find(r => norm(r[0]) === norm('Grand Theft Auto VI'));
      if (gtaRow) {
        const wanted = ['GTA 6', 'GTA VI', 'GTA6'];
        const addedAliases = [];
        for (const al of wanted) {
          if (!gtaRow[1].some(x => norm(x) === norm(al))) {
            gtaRow[1].push(al);
            existing.add(norm(al));
            addedAliases.push(al);
          }
        }
        gtaAction = { status: 'existing_row_aliases_updated', addedAliases };
        kaynakLog.push({
          pool: 'video_oyunu',
          label: 'Grand Theft Auto VI',
          year: 2026,
          url: 'https://www.theguardian.com/games'
        });
      }
    }

    // Special Turkish aliases for English-titled Wikidata rows in turk_dizisi
    const aliasUpdates = [];
    if (poolId === 'turk_dizisi') {
      const trMap = [
        { label: 'Valley of Hearts', alias: 'Siyah Kalp', year: 2024, url: 'https://tr.wikipedia.org/wiki/Siyah_Kalp' },
        { label: 'Thank You, Next', alias: 'Kimler Geldi Kimler Geçti', year: 2024, url: 'https://tr.wikipedia.org/wiki/Kimler_Geldi,_Kimler_Ge%C3%A7ti' }
      ];
      for (const item of trMap) {
        const row = data.rows.find(r => norm(r[0]) === norm(item.label));
        if (row && !existing.has(norm(item.alias))) {
          row[1].push(item.alias);
          existing.add(norm(item.alias));
          aliasUpdates.push(`${item.label} += ${item.alias}`);
          kaynakLog.push({ pool: poolId, label: item.alias, year: item.year, url: item.url });
        }
      }
    }

    // Remove over-broad aliases in film.js
    const removedAliases = [];
    if (poolId === 'film') {
      for (const rem of FILM_ALIAS_REMOVALS) {
        const row = data.rows.find(r => norm(r[0]) === norm(rem.label));
        if (!row || !Array.isArray(row[1])) continue;
        const idx = row[1].findIndex(a => norm(a) === norm(rem.alias));
        if (idx !== -1) {
          const removed = row[1].splice(idx, 1)[0];
          removedAliases.push({ label: row[0], alias: removed, reason: rem.reason });
        }
      }
    }

    // Add missing 2024-2026 rows
    const added = [];
    const skipped = [];
    for (const item of (ADDITIONS[poolId] || [])) {
      const candidates = [item.label, ...(item.aliases || [])];
      if (candidates.some(c => existing.has(norm(c)))) {
        skipped.push(item.label);
        continue;
      }
      data.rows.push([item.label, item.aliases || [], item.year, 'm', 0, 0]);
      for (const c of candidates) existing.add(norm(c));
      added.push(item.label);
      kaynakLog.push({
        pool: poolId,
        label: item.label,
        year: item.year,
        url: item.url
      });
    }

    // Size cap trimming (under 245 KB) for open pools that exceed SIZE_CAP_BYTES
    let trimmedCount = 0;
    let p20Threshold = null;
    let serialized = serializePool(poolId, data, loaded.eol, loaded.compact);
    if (Buffer.byteLength(serialized, 'utf8') > SIZE_CAP_BYTES) {
      // Compute 20th percentile sl over non-manual positive-sl rows
      const posSls = data.rows.filter(r => r[3] !== 'm' && r[4] > 0).map(r => r[4]).sort((a, b) => a - b);
      p20Threshold = posSls[Math.floor(posSls.length * 0.20)];

      // Build trim candidates: non-manual, sl > 0, sl <= p20Threshold, not in protectedSet
      const candidates = [];
      for (let i = 0; i < data.rows.length; i++) {
        const r = data.rows[i];
        if (r[3] === 'm') continue;
        if (!(r[4] > 0 && r[4] <= p20Threshold)) continue;
        if (protectedSet.has(norm(r[0]))) continue;
        candidates.push({ idx: i, sl: r[4] });
      }
      // Sort lowest sl first, then highest index (tail of pool) first
      candidates.sort((a, b) => (a.sl - b.sl) || (b.idx - a.idx));

      // Remove in small batches until strictly under SIZE_CAP_BYTES
      const toDrop = new Set();
      let curBytes = Buffer.byteLength(serialized, 'utf8');
      for (const c of candidates) {
        if (curBytes < SIZE_CAP_BYTES - 2048) break; // target ~243 KB safety margin
        toDrop.add(c.idx);
        const rowBytes = Buffer.byteLength(JSON.stringify(data.rows[c.idx]) + ',' + loaded.eol, 'utf8') + (loaded.compact ? 0 : 4);
        curBytes -= rowBytes;
      }
      if (toDrop.size > 0) {
        data.rows = data.rows.filter((_, idx) => !toDrop.has(idx));
        trimmedCount = toDrop.size;
        serialized = serializePool(poolId, data, loaded.eol, loaded.compact);
      }
    }

    fs.writeFileSync(loaded.filePath, serialized, 'utf8');
    const bytesAfter = Buffer.byteLength(serialized, 'utf8');
    const modesAfter = q ? ENGINE.axesOf(q, data).modes : [];

    summary[poolId] = {
      rowsBefore,
      rowsAfter: data.rows.length,
      addedCount: added.length,
      skippedCount: skipped.length,
      trimmedCount,
      p20Threshold,
      kbBefore: +(bytesBefore / 1024).toFixed(2),
      kbAfter: +(bytesAfter / 1024).toFixed(2),
      modesBefore,
      modesAfter,
      modesChanged: JSON.stringify(modesBefore) !== JSON.stringify(modesAfter),
      removedAliasesCount: removedAliases.length,
      removedAliases,
      gtaAction,
      aliasUpdates
    };
  }

  // Write source log (always full list of managed entries for idempotency)
  const fullLog = [];
  fullLog.push({
    pool: 'video_oyunu',
    label: 'Grand Theft Auto VI',
    year: 2026,
    url: 'https://www.theguardian.com/games'
  });
  for (const poolId of OWNED_POOLS) {
    for (const item of (ADDITIONS[poolId] || [])) {
      fullLog.push({ pool: poolId, label: item.label, year: item.year, url: item.url });
    }
  }
  fullLog.push(
    { pool: 'turk_dizisi', label: 'Siyah Kalp', year: 2024, url: 'https://tr.wikipedia.org/wiki/Siyah_Kalp' },
    { pool: 'turk_dizisi', label: 'Kimler Geldi Kimler Geçti', year: 2024, url: 'https://tr.wikipedia.org/wiki/Kimler_Geldi,_Kimler_Ge%C3%A7ti' }
  );
  fs.writeFileSync(KAYNAK_PATH, JSON.stringify(fullLog, null, 2) + '\n', 'utf8');

  console.log(JSON.stringify(summary, null, 2));
}

main();
