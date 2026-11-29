'use strict';
// C1b completeness pass (tr_il, ist_muze, antik_kent_tr, milli_park_tr).
// Deterministic, idempotent. Re-reads each pool from disk, patches only `rows`
// (and the closed/expect header of milli_park_tr). Layout of the file is kept.
// Run: node v3/tools/fix/C1b.js

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const V3_DIR = path.resolve(__dirname, '../..');
const POOL_DIR = path.join(V3_DIR, 'data', 'pool');
const SOURCES_OUT = path.join(V3_DIR, 'rev', 'agy', 'C1b_sources.json');
const matcher = require(path.join(V3_DIR, 'matcher.js'));

const nf = (s) => matcher.normFold(String(s || ''));

const SRC_TR_IL = 'https://tr.wikipedia.org/wiki/T%C3%BCrkiye%27nin_illeri';
const SRC_MUZE = "https://tr.wikipedia.org/wiki/%C4%B0stanbul%27daki_m%C3%BCzeler_listesi";
const SRC_ANTIK_TR = "https://tr.wikipedia.org/wiki/T%C3%BCrkiye%27deki_antik_kentler_listesi";
const SRC_ANTIK_EN = 'https://en.wikipedia.org/wiki/List_of_archaeological_sites_in_Turkey';
const SRC_DKMP = 'https://www.tarimorman.gov.tr/DKMP/Menu/27/Milli-Parklar';

// ---------- 1. alias additions (existing label -> aliases) ----------
const ALIAS_ADD = {
  tr_il: {
    'Kahramanmaraş': ['Maraş'],
    'Sakarya': ['Adapazarı'],
    'Hatay': ['Antakya']
  },
  ist_muze: {
    'PTT İstanbul Müzesi': ['PTT Müzesi'],
    'Kont Szechenyi İtfaiye Müzesi': ['İstanbul İtfaiye Müzesi'],
    'Atatürk Müzesi': ['İstanbul Atatürk Müzesi'],
    'İsmet İnönü Evi Müzesi': ['İnönü Evi Müzesi'],
    'Galata Mevlevihanesi': ['Galata Mevlevihanesi Müzesi'],
    'İstanbul Lale Müzesi': ['İstanbul Lale Vakfı Müzesi'],
    'İstanbul Demiryolu Müzesi': ['TCDD Sirkeci Garı Demiryolu Müzesi'],
    'Yıldız Porselen Fabrikası': ['Yıldız Çini ve Porselen Fabrikası'],
    'Bakırköy Ruh Sağlığı ve Sinir Hastalıkları Müzesi': ['Bakırköy Ruh ve Sinir Hastalıkları Hastanesi Müzesi'],
    'İstanbul Arkeoloji Müzeleri': ['İstanbul Arkeoloji Müzesi'],
    'Müze Gazhane': ['Hasanpaşa Gazhanesi']
  },
  antik_kent_tr: {},
  milli_park_tr: {}
};

// ---------- 2. year / field fixes on existing rows ----------
// label -> { year, src } ; only when DKMP or wiki says otherwise
const YEAR_FIX = {
  milli_park_tr: {
    'Kazdağı Milli Parkı': { year: 1993, src: 'm' }
  }
};

// ---------- 3. new rows ----------
// [label, aliases, year, src, sl, f]   f: 16 = hidden (obscure), 4 = year verified, 2 = sourced row
const NEW_ROWS = {
  tr_il: [],

  ist_muze: [
    ['Aynalıkavak Kasrı', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Beykoz Kasrı', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Ihlamur Kasrı', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Küçüksu Kasrı', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Tekfur Sarayı', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Yedikule Zindanları', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Dolmabahçe Saat Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Florya Atatürk Deniz Köşkü', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Florence Nightingale Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Haluk Perk Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Hilmi Nakipoğlu Fotoğraf Makineleri Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Hilye-i Şerife ve Tesbih Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Hisart Canlı Tarih ve Diaroma Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Hüseyin Rahmi Gürpınar Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Cerrahpaşa Tıp Fakültesi Tıp Tarihi Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Cumhuriyet Eğitim Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Çağlar Boyu Aydınlatma ve Isıtma Koleksiyonları Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Denizcilik ve Su Ürünleri Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Beşiktaş Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Barış Manço Evi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Karikatür ve Mizah Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Kandilli Deprem Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Kâzım Karabekir Paşa Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Madame Tussauds İstanbul', ['Madame Tussauds'], null, `tr:${SRC_MUZE}`, 0, 0],
    ['Mehmet Akif Ersoy Şiir Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Milli Saraylar Resim Müzesi', [], 2014, `tr:${SRC_MUZE}`, 0, 20],
    ['Osmanlı Bankası Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['SALT', ['SALT Galata', 'SALT Beyoğlu'], null, `tr:${SRC_MUZE}`, 0, 0],
    ['Sağlık Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['TURGVAK Sinema ve Tiyatro Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Türk Vakıf Hat Sanatları Müzesi', [], 1984, `tr:${SRC_MUZE}`, 0, 20],
    ['Türkiye Yazarlar Sendikası Edebiyat Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Ural Ataman Klasik Otomobil Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['Zofia Rizi Anı Evi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['İstanbul Resim ve Heykel Müzesi', [], 1937, `tr:${SRC_MUZE}`, 0, 20],
    ['İstanbul Saray Koleksiyonları Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['İstanbul Su Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['İTÜ Bilim Merkezi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['İstanbul Üniversitesi Beyazıt Kulesi Anıt Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['İstanbul Üniversitesi Jeoloji Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['İstanbul Üniversitesi Zooloji Müzesi', [], null, `tr:${SRC_MUZE}`, 0, 16],
    ['SAD.istanbul', [], null, `tr:${SRC_MUZE}`, 0, 16]
  ],

  antik_kent_tr: [
    ['Karahantepe', ['Karahan Tepe'], null, `en:${SRC_ANTIK_EN}`, 0, 0],
    ['Ksanthos', ['Xanthos', 'Xanthos Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 0],
    ['Letoon', ['Letoon Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 0],
    ['Termessos', ['Termessos Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 0],
    ['Myra', ['Demre', 'Myra Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 0],
    ['Phaselis', ['Phaselis Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 0],
    ['Didyma', ['Didim', 'Didyma Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 0],
    ['Priene', ['Priene Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 0],
    ['Sardes', ['Sardis', 'Sardes Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 0],
    ['Laodikeia', ['Laodicea', 'Laodicea on the Lycus', 'Laodikeia Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 0],
    ['Aizanoi', ['Aizanoi Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 0],
    ['Gordion', ['Gordium', 'Gordion Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 0],
    ['Ani', ['Ani Antik Kenti', 'Ani Harabeleri'], null, `en:${SRC_ANTIK_EN}`, 0, 0],
    ['Anavarza', ['Anazarbus', 'Anazarva'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Telmessos', ['Telmessos Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Kaunos', ['Kaunos Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Kibyra', ['Kibira', 'Cibyra'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Tlos', ['Tlos Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Pinara', ['Pinara Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Limyra', ['Limyra Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Arykanda', ['Arycanda', 'Arykanda Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Oenoanda', ['Oinoanda'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Magnesia', ['Magnesia on the Maeander', 'Magnesia ad Maeandrum'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Nysa', ['Nysa Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Iasos', ['Iasos Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Alinda', ['Alinda Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Labraunda', ['Labraynda'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Stratonikeia', ['Stratonicea', 'Stratonikeia Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Euromos', ['Euromus'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Teos', ['Teos Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Kremna', ['Kremna Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Selge', ['Selge Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Sillyon', ['Sillyon Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Anemurium', ['Anemurion', 'Anemurium Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Elaiussa Sebaste', ['Elaiussa', 'Elaiussa Sebaste Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Tyana', ['Tyana Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Olba', ['Olba Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Alacahöyük', ['Alaca Höyük'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Aigai', ['Aigai Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Blaundos', ['Blaundos Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Balboura', ['Balbura', 'Balboura Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Lagina', ['Lagina Antik Kenti', 'Hekate Tapınağı'], null, `en:${SRC_ANTIK_EN}`, 0, 16],
    ['Myndus', ['Myndos', 'Myndus Antik Kenti'], null, `en:${SRC_ANTIK_EN}`, 0, 16]
  ],

  // 54 DKMP entries; 18 already in the pool are kept, these 36 are added.
  // Year = DKMP "İlan Tarihi" year (declaration). f = 6 (2 + 4 year verified), +16 when hidden.
  milli_park_tr: [
    ['Akdağ Milli Parkı', [], 2024, SRC_DKMP, 0, 22],
    ['Başkomutan Tarihi Milli Parkı', ['Başkomutan TMP', 'Başkomutan'], 1981, SRC_DKMP, 0, 22],
    ['Ağrı Dağı Milli Parkı', ['Ağrı Dağı'], 2004, SRC_DKMP, 0, 6],
    ['Soğuksu Milli Parkı', ['Soğuksu'], 1959, SRC_DKMP, 0, 6],
    ['Sakarya Meydan Muharebesi Tarihi Milli Parkı', ['Sakarya Meydan Muharebesi TMP', 'Sakarya Meydan Muharebesi'], 2015, SRC_DKMP, 0, 22],
    ['Sarıçalı Dağı Milli Parkı', ['Sarıçalı Dağı', 'Sarıçalı'], 2021, SRC_DKMP, 0, 22],
    ['Güllük Dağı-Termessos Milli Parkı', ['Güllük Dağı', 'Güllük Dağı Termessos'], 1970, SRC_DKMP, 0, 22],
    ['Altınbeşik Mağarası Milli Parkı', ['Altınbeşik Mağarası', 'Altınbeşik'], 1994, SRC_DKMP, 0, 22],
    ['Hatila Vadisi Milli Parkı', ['Hatila Vadisi', 'Hatila'], 1994, SRC_DKMP, 0, 22],
    ['Kop Dağı Müdafaası Tarihi Milli Parkı', ['Kop Dağı Müdafaası TMP', 'Kop Dağı'], 2016, SRC_DKMP, 0, 22],
    ['Troya Tarihi Milli Parkı', ['Troya TMP', 'Truva TMP'], 1996, SRC_DKMP, 0, 22],
    ['Boğazköy-Alacahöyük Milli Parkı', ['Boğazköy Alacahöyük', 'Boğazköy'], 1988, SRC_DKMP, 0, 22],
    ['Honaz Dağı Milli Parkı', ['Honaz Dağı', 'Honaz'], 1998, SRC_DKMP, 0, 6],
    ['Gala Gölü Milli Parkı', ['Gala Gölü'], 2005, SRC_DKMP, 0, 22],
    ['Nene Hatun Tarihi Milli Parkı', ['Nene Hatun TMP', 'Nene Hatun'], 2009, SRC_DKMP, 0, 22],
    ['Hakkari Cilo ve Sat Dağları Milli Parkı', ['Cilo ve Sat Dağları', 'Cilo Dağı', 'Sat Dağları'], 2020, SRC_DKMP, 0, 22],
    ['Kızıldağ Milli Parkı', ['Kızıldağ'], 1969, SRC_DKMP, 0, 22],
    ['Kovada Gölü Milli Parkı', ['Kovada Gölü', 'Kovada'], 1970, SRC_DKMP, 0, 22],
    ['Geben Vadisi Milli Parkı', ['Geben Vadisi', 'Geben'], 2025, SRC_DKMP, 0, 22],
    ['Sarıkamış-Allahuekber Dağları Milli Parkı', ['Sarıkamış Allahuekber Dağları', 'Allahuekber Dağları', 'Allahuekber'], 2004, SRC_DKMP, 0, 22],
    ['İstiklal Yolu Tarihi Milli Parkı', ['İstiklal Yolu TMP', 'İstiklal Yolu'], 2018, SRC_DKMP, 0, 22],
    ['Sultan Sazlığı Milli Parkı', ['Sultan Sazlığı'], 2006, SRC_DKMP, 0, 22],
    ['Beyşehir Gölü Milli Parkı', ['Beyşehir Gölü', 'Beyşehir'], 1993, SRC_DKMP, 0, 22],
    ['Derebucak Çamlık Mağaraları Milli Parkı', ['Derebucak Çamlık Mağaraları', 'Derebucak'], 2022, SRC_DKMP, 0, 22],
    ['Marmaris Milli Parkı', ['Marmaris'], 1996, SRC_DKMP, 0, 6],
    ['Malazgirt Meydan Muharebesi Tarihi Milli Parkı', ['Malazgirt Meydan Muharebesi TMP', 'Malazgirt TMP', 'Malazgirt Meydan Muharebesi'], 2018, SRC_DKMP, 0, 22],
    ['Aladağlar Milli Parkı', ['Aladağlar'], 1995, SRC_DKMP, 0, 22],
    ['Karatepe-Aslantaş Milli Parkı', ['Karatepe Aslantaş', 'Karatepe', 'Aslantaş'], 1958, SRC_DKMP, 0, 22],
    ['Karagöl-Sahara Milli Parkı', ['Karagöl Sahara', 'Karagöl'], 1994, SRC_DKMP, 0, 22],
    ['Botan Vadisi Milli Parkı', ['Botan Vadisi', 'Botan'], 2019, SRC_DKMP, 0, 22],
    ['Divriği Milli Parkı', ['Divriği'], 2024, SRC_DKMP, 0, 22],
    ['Tek Tek Dağları Milli Parkı', ['Tek Tek Dağları', 'Tek Tek'], 2007, SRC_DKMP, 0, 22],
    ['Fethiye-Kaş Deniz Milli Parkı', ['Fethiye Kaş Deniz Milli Parkı', 'Fethiye Kaş Deniz'], 2026, SRC_DKMP, 0, 22],
    ['Kuzey Ege Deniz Milli Parkı', ['Kuzey Ege Deniz'], 2026, SRC_DKMP, 0, 22],
    ['Nemrut Kalderası Milli Parkı', ['Nemrut Kalderası', 'Nemrut Kaldera'], 2026, SRC_DKMP, 0, 22],
    ['Van Gölü Deveboynu Yarımadası Milli Parkı', ['Deveboynu Yarımadası', 'Van Gölü Deveboynu'], 2026, SRC_DKMP, 0, 22]
  ]
};

// Header edits: milli_park_tr is a closed 54-entry official list.
const HEADER_EDIT = {
  milli_park_tr: { from: /closed:\s*false/, to: 'closed:true', expectFrom: /expect:\s*null/, expectTo: 'expect:54' }
};

const POOLS = ['tr_il', 'ist_muze', 'antik_kent_tr', 'milli_park_tr'];
const report = { pools: {}, log: [] };

function loadPool(text) {
  const ctx = { console };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(text, ctx);
  return ctx.PUSULLA_POOLS;
}

// Serialize a row the way the files already store them: ["label",["a"],year,"src",sl,f]
function serRow(r) {
  return JSON.stringify(r);
}

function patchPool(id) {
  const file = path.join(POOL_DIR, id + '.js');
  const text = fs.readFileSync(file, 'utf8');
  const obj = loadPool(text)[id];
  if (!obj) throw new Error('pool not found: ' + id);
  const rows = obj.rows.map((r) => [r[0], (r[1] || []).slice(), r[2], r[3], r[4], r[5]]);
  const log = [];
  const before = rows.length;

  // a) alias additions
  const adds = ALIAS_ADD[id] || {};
  for (const label of Object.keys(adds)) {
    const row = rows.find((r) => r[0] === label);
    if (!row) { log.push(`MISSING label for alias: ${label}`); continue; }
    for (const a of adds[label]) {
      // collision check against every label and alias in the pool
      const taken = new Set();
      rows.forEach((r) => { taken.add(nf(r[0])); (r[1] || []).forEach((x) => taken.add(nf(x))); });
      if (taken.has(nf(a))) { continue; } // already present (idempotent) or collides
      row[1].push(a);
      log.push(`alias +: ${label} <- ${a}`);
    }
  }

  // b) year fixes
  const yf = YEAR_FIX[id] || {};
  for (const label of Object.keys(yf)) {
    const row = rows.find((r) => r[0] === label);
    if (!row) { log.push(`MISSING label for year fix: ${label}`); continue; }
    if (row[2] !== yf[label].year) {
      log.push(`year fix: ${label} ${row[2]} -> ${yf[label].year} (DKMP ilan tarihi 17.04.1993)`);
      row[2] = yf[label].year;
      row[5] = (row[5] | 4);
    }
  }

  // c0) remove rows added by an earlier run of this script that lack a sourced year (open-set gate)
  if (obj.yearKind && !obj.closed) {
    const deferredLabels = new Set((NEW_ROWS[id] || []).filter((nr) => nr[2] === null).map((nr) => nf(nr[0])));
    for (let i = rows.length - 1; i >= 0; i--) {
      if (rows[i][2] === null && deferredLabels.has(nf(rows[i][0]))) {
        log.push(`removed earlier unsourced new row: ${rows[i][0]}`);
        rows.splice(i, 1);
      }
    }
  }

  // c) new rows (skip if label already present)
  for (const nr of NEW_ROWS[id] || []) {
    const exists = rows.some((r) => nf(r[0]) === nf(nr[0]));
    if (exists) { log.push(`skip existing label: ${nr[0]}`); continue; }
    // open pool with yearKind: check.js requires >=90% year coverage, so a row without a sourced year is deferred
    if (obj.yearKind && !obj.closed && (nr[2] === null || nr[2] === undefined)) {
      log.push(`DEFERRED (no sourced year, open-set year gate >=90%): ${nr[0]}`);
      continue;
    }
    // aliases must not collide with any label/alias already in the pool
    const taken = new Set();
    rows.forEach((r) => { taken.add(nf(r[0])); (r[1] || []).forEach((x) => taken.add(nf(x))); });
    const aliases = [];
    for (const a of nr[1]) {
      if (taken.has(nf(a)) || nf(a) === nf(nr[0])) { log.push(`alias dropped (collision): ${nr[0]} <- ${a}`); continue; }
      aliases.push(a); taken.add(nf(a));
    }
    rows.push([nr[0], aliases, nr[2], nr[3], nr[4], nr[5]]);
    log.push(`new row: ${nr[0]} f=${nr[5]}`);
  }

  // Serialize rows, keeping the file's own layout (one row per line, same indent).
  const startIdx = text.indexOf('rows:');
  if (startIdx < 0) throw new Error('rows: not found in ' + id);
  const open = text.indexOf('[', startIdx);
  const closeMatch = /\n[ \t]*\]/.exec(text.slice(open));
  if (!closeMatch) throw new Error('rows close not found in ' + id);
  const closeIdx = open + closeMatch.index; // position of the \n before the closing ]
  const firstRowMatch = /\n([ \t]*)\[/.exec(text.slice(open));
  const indent = firstRowMatch ? firstRowMatch[1] : '  ';
  const body = rows.map((r) => indent + serRow(r)).join(',\n');
  let out = text.slice(0, open + 1) + '\n' + body + text.slice(closeIdx);

  // header edits (milli only)
  const he = HEADER_EDIT[id];
  if (he) {
    if (he.from.test(out)) out = out.replace(he.from, he.to);
    if (he.expectFrom.test(out)) out = out.replace(he.expectFrom, he.expectTo);
  }

  if (out !== text) fs.writeFileSync(file, out, 'utf8');
  report.pools[id] = { rowsBefore: before, rowsAfter: rows.length, changed: out !== text };
  report.log.push(...log.map((l) => `${id}: ${l}`));
  return { rows, text: out };
}

function main() {
  for (const id of POOLS) patchPool(id);
  const sources = {
    id: 'C1b',
    asOf: '2026-11-29',
    pools: {
      tr_il: { urls: [SRC_TR_IL], note: 'Verified 81 provinces against the fetched list; aliases Maraş/Adapazarı/Antakya added.' },
      ist_muze: { urls: [SRC_MUZE], note: 'Museums from the fetched list; skipped Galerist, İstanbul Tarihi Yarımada Model Sergisi, Şehir Müzesi (ambiguous). Years only where the list gives them in parentheses.' },
      antik_kent_tr: { urls: [SRC_ANTIK_TR, SRC_ANTIK_EN], note: 'Names taken from the fetched lists; English list used for Ksanthos/Laodikeia/Sardes/Anavarza spelling. No years (yearKind null). Karahantepe added (Karahan Tepe per the English list).' },
      milli_park_tr: { urls: [SRC_DKMP], note: 'All 54 DKMP entries (page states 54 national parks). Declaration year used as kurulus. Kazdağı year fixed 1994 -> 1993 (DKMP 17.04.1993). Gelibolu Yarımadası NOT on the DKMP list, not added.' }
    },
    yearChanges: [{ pool: 'milli_park_tr', label: 'Kazdağı Milli Parkı', from: 1994, to: 1993, source: SRC_DKMP }],
    log: report.log
  };
  fs.writeFileSync(SOURCES_OUT, JSON.stringify(sources, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify(report.pools));
  console.log('log lines: ' + report.log.length);
}

main();
