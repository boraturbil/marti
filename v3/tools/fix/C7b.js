// C7b: completeness pass for osmanli_padisahi, sinan_yapisi, antik_uygarlik, icat, havayolu, hayvan.
// Deterministic and idempotent: run twice, identical files. No share values are written.
// Run: node v3/tools/fix/C7b.js
'use strict';
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const POOL_DIR = path.join(ROOT, 'data', 'pool');
const SOURCES = path.join(ROOT, 'rev', 'agy', 'C7b_sources.json');
const FLAG_OBSCURE = 16;
const low = (s) => s.normalize('NFC').toLocaleLowerCase('tr');

function loadPool(id) {
  const sb = {};
  sb.globalThis = sb;
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(POOL_DIR, id + '.js'), 'utf8'), sb);
  const pool = sb.PUSULLA_POOLS[id];
  if (!pool) throw new Error('pool not found: ' + id);
  return pool;
}

function emitPool(id, pool) {
  const out = [];
  out.push(`(function(r){ (r.PUSULLA_POOLS = r.PUSULLA_POOLS || {})[${JSON.stringify(id)}] = {`);
  for (const k of Object.keys(pool)) {
    if (k === 'rows' || k === 'id') continue;
    out.push(`  ${k}: ${JSON.stringify(pool[k])},`);
  }
  out.splice(1, 0, `  id: ${JSON.stringify(id)},`);
  out.push('  rows: [');
  pool.rows.forEach((row, i) => out.push('    ' + JSON.stringify(row) + (i < pool.rows.length - 1 ? ',' : '')));
  out.push('  ]');
  out.push("}; })(typeof window!=='undefined'?window:globalThis);");
  return out.join('\n') + '\n';
}

function writeIfChanged(id, pool) {
  const file = path.join(POOL_DIR, id + '.js');
  const next = emitPool(id, pool);
  const prev = fs.readFileSync(file, 'utf8');
  if (prev !== next) { fs.writeFileSync(file, next); return true; }
  return false;
}

function names(pool) {
  const s = new Set();
  for (const r of pool.rows) { s.add(low(r[0])); for (const a of r[1]) s.add(low(a)); }
  return s;
}

const log = {};
function note(id, entry) { (log[id] = log[id] || []).push(entry); }

// Add aliases to an existing row (skips anything already present in the pool).
function addAliases(pool, label, aliases) {
  const row = pool.rows.find((r) => r[0] === label);
  if (!row) throw new Error(`[${pool.id}] row not found: ${label}`);
  const s = names(pool);
  let added = 0;
  for (const a of aliases) {
    const n = a.normalize('NFC');
    if (s.has(low(n))) continue;
    row[1].push(n); s.add(low(n)); added++;
  }
  if (added) note(pool.id, { action: 'aliases', label, added });
}

// Remove a row; its label and aliases are kept as aliases of `into` (merge) when given.
function removeRow(pool, label, reason, into) {
  const i = pool.rows.findIndex((r) => r[0] === label);
  if (i < 0) return;
  const row = pool.rows[i];
  pool.rows.splice(i, 1);
  if (into) addAliases(pool, into, [label, ...row[1]]);
  note(pool.id, { action: 'remove', label, into: into || null, reason });
}

function addRow(pool, row, src) {
  if (names(pool).has(low(row[0]))) return;
  pool.rows.push(row);
  note(pool.id, { action: 'add', label: row[0], year: row[2], src });
}

function setYear(pool, label, year, url) {
  const row = pool.rows.find((r) => r[0] === label);
  if (!row || row[2] === year) return;
  note(pool.id, { action: 'year', label, from: row[2], to: year, url });
  row[2] = year;
}

function flag16(pool, label, reason) {
  const row = pool.rows.find((r) => r[0] === label);
  if (!row || (row[5] & FLAG_OBSCURE)) return;
  row[5] = row[5] | FLAG_OBSCURE;
  note(pool.id, { action: 'flag16', label, reason });
}

const SRC = {
  sinan: 'https://tr.wikipedia.org/wiki/Mimar_Sinan%27%C4%B1n_eserleri',
  sultan: 'https://tr.wikipedia.org/wiki/Osmanl%C4%B1_padi%C5%9Fahlar%C4%B1_listesi',
  antik: 'https://en.wikipedia.org/wiki/List_of_largest_empires',
};

// ---------- osmanli_padisahi: 36 closed rows, keep the 7th years column ----------
function fixOsmanli() {
  const p = loadPool('osmanli_padisahi');
  if (p.rows.length !== 36) throw new Error('osmanli row count changed: ' + p.rows.length);
  const A = {
    'Osman Gazi': ['Osman I'],
    'I. Murad': ['Murad I', 'Murat I', 'Birinci Murat', 'Birinci Murad', 'Hüdavendigar', 'Murat Hüdavendigar', 'I. Murat'],
    'I. Ahmed': ['Ahmed I', 'Ahmet I', 'Birinci Ahmed', 'Birinci Ahmet', 'I. Ahmet', 'Sultan I. Ahmet'],
    'I. Bayezid': ['Bayazid I', 'Birinci Bayezid', 'Sultan Yıldırım Bayezid'],
    'II. Murat': ['İkinci Murat', 'İkinci Murad', 'Murad II.', 'Sultan II. Murad'],
    'Orhan': ['Orhan Gazi', 'Gazi Orhan', 'Orhan I'],
    'II. Abdülhamid': ['Abdulhamid II', 'Abdülhamid II', 'Abdülhamit II', 'Sultan II. Abdülhamid', 'Kızıl Sultan', 'Ulu Hakan'],
    'V. Mehmed': ['Mehmed V', 'Mehmet V', 'Beşinci Mehmed', 'Sultan V. Mehmed'],
    'Abdülaziz': ['Abdülaziz I', 'Abdulaziz I', 'Abdulaziz', 'Sultan Aziz'],
    'III. Murad': ['III. Murat', 'Murad III', 'Murat III', 'Sultan III. Murad', 'Sultan III. Murat'],
    'II. Selim': ['Selim II', 'II. Selim Han'],
    'VI. Mehmed': ['Mehmed VI', 'Mehmet VI', 'Altıncı Mehmed', 'Son Osmanlı Padişahı'],
    'II. Bayezid': ['Bayazid II', 'II. Bayazid', 'Bayezid II'],
    'I. Mehmed': ['Mehmed I', 'Mehmet I', 'Birinci Mehmed', 'Birinci Mehmet'],
    'I. İbrahim': ['İbrahim I', 'Ibrahim I', 'I. Ibrahim', 'Birinci İbrahim'],
    'IV. Mehmed': ['Mehmed IV', 'Mehmet IV', 'Avcı Mehmed', 'Dördüncü Mehmed'],
    'III. Mehmed': ['Mehmed III', 'Mehmet III', 'Üçüncü Mehmed'],
    'II. Osman': ['Osman II', 'II Osman'],
    'II. Süleyman': ['Süleyman II', 'Suleyman II', 'Sultan II. Süleyman'],
    'IV. Murad': ['Murat IV', 'Bağdat Fatihi'],
    'Abdülmecid': ['Abdulmecid', 'Abdulmecid I', 'Abdülmecid I', 'Abdülmecit I'],
    'II. Mahmud': ['Mahmud II', 'Mahmud II.', 'II Mahmud'],
    'I. Mustafa': ['Mustafa I', 'Mustafa I.'],
    'III. Ahmed': ['Ahmet III', 'Ahmed III Han', 'Lale Devri Padişahı'],
    'I. Mahmud': ['Mahmud I', 'Mahmut I'],
    'III. Mustafa': ['Mustafa III', 'Mustafa III.'],
    'III. Selim': ['Selim III', 'Nizam-ı Cedid Padişahı'],
    'II. Mustafa': ['Mustafa II', 'Mustafa II.'],
    'II. Ahmed': ['Ahmed II', 'Ahmet II'],
    'V. Murad': ['Murat V', 'Murad V'],
    'III. Osman': ['Osman III'],
    'IV. Mustafa': ['Mustafa IV', 'Mustafa IV.'],
    'I. Selim': ['Selim I', 'Selim I.'],
    'Kanuni Sultan Süleyman': ['Süleyman I', 'Süleyman the Magnificent', 'Suleyman the Magnificent', 'Muhteşem Süleyman', 'Muhteşem Sultan Süleyman', 'Kanunî Sultan Süleyman', 'Kanuni Süleyman'],
    'II. Mehmed': ['Mehmed the Conqueror', 'Mehmet the Conqueror', 'Fatih Mehmet'],
  };
  for (const [label, al] of Object.entries(A)) addAliases(p, label, al);
  return p;
}

// ---------- sinan_yapisi ----------
function fixSinan() {
  const p = loadPool('sinan_yapisi');
  // Not in the tr.wiki works list, or completed after his death (1588): remove.
  removeRow(p, 'Kefe Ulu Camii', 'not a Sinan work in the tr.wiki list; 1520 predates his career', null);
  removeRow(p, 'Ali Paşa Medresesi', 'year 1600 is after Sinan death (1588); not in the list', null);
  removeRow(p, 'Hadım Camisi', 'year 1593 is after Sinan death; not in the list', null);
  // Duplicates: merge into the row that stays.
  removeRow(p, 'Mehmed Paşa Sokoloviç Köprüsü', 'duplicate of Sokollu Mehmed Paşa Köprüsü (Drina), same year 1577', 'Sokollu Mehmed Paşa Köprüsü');
  removeRow(p, 'Hürrem Sultan Hamamı', 'duplicate of Haseki Hürrem Sultan Hamamı, same year 1556', 'Haseki Hürrem Sultan Hamamı');
  // Eski Valide = Atik Valide Nurbanu Sultan Camii (1579 per tr.wiki list)
  addRow(p, ['Atik Valide Nurbanu Sultan Camii', ['Atik Valide Camii', 'Atik Valide', 'Validei Atik Camii'], 1579, 'm', 0, 0], SRC.sinan);
  removeRow(p, 'Eski Valide Camii', 'same building as Atik Valide Nurbanu Sultan Camii (1579); year 1586 wrong', 'Atik Valide Nurbanu Sultan Camii');
  setYear(p, 'Atik Valide Nurbanu Sultan Camii', 1579, SRC.sinan);
  // Edirnekapı Mihrimah is a different building from the Üsküdar one (1548) already present.
  addRow(p, ['Edirnekapı Mihrimah Sultan Camii', ['Mihrimah Sultan Camii Edirnekapı', 'Edirnekapı Mihrimah Camii'], 1565, 'm', 0, 0], SRC.sinan);
  addRow(p, ['Kadırga Sokollu Mehmed Paşa Külliyesi', ['Kadırga Sokollu Külliyesi'], 1571, 'm', 0, 0], SRC.sinan);
  addAliases(p, 'Süleymaniye Camii', ['Süleymaniye Külliyesi', 'Süleymaniye Camisi']);
  addAliases(p, 'Şehzade Camii', ['Şehzade Külliyesi']);
  addAliases(p, 'Haseki Külliyesi', ['Haseki Hürrem Sultan Camii', 'Haseki Hürrem Sultan Külliyesi']);
  addAliases(p, 'Mihrimah Sultan Camii', ['Mihrimah Sultan Camii Üsküdar', 'Üsküdar Mihrimah Camii']);
  addAliases(p, 'Selimiye Camii', ['Selimiye Külliyesi', 'Edirne Selimiye']);
  addAliases(p, 'Sokollu Mehmed Paşa Köprüsü', ['Mehmed Paşa Sokoloviç Köprüsü', 'Višegrad Köprüsü']);
  // Obscure for an average player (rule 10a): flag, keep accepted.
  const OBSCURE = [
    'Osman Şah Camii, Tırhala', 'Haydar Kadı Camii', 'Dökmeciler Hamamı', 'Adalet Kasrı',
    'Caferağa Medresesi', 'Hüsreviye Camii', 'Çavuşbaşı Camii', 'Defterdar Camii', 'Mağlova Kemeri',
    'Uzun Kemer', 'Kırkçeşme Su Yolları', 'Siyavuşpaşa Kasrı', 'Cenabi Ahmet Paşa Camii',
    'Hacı Ahmet Paşa Camii', 'Hacı Evhadüddin Camii', 'Semiz Ali Paşa Camii', 'Behram Paşa Camii',
    'Pertev Paşa Camii', 'Dukaginzâde Mehmet Paşa Camii', 'Tekirdağ Rüstem Paşa Camii',
    'Hacı Ahmed Dukat Camii', 'Zeyrek Çinili Hamam', 'Rüstem Paşa Medresesi', 'Kara Camii',
    'Hadım İbrahim Paşa Camii', 'II. Selim Türbesi', 'Hüsrev Paşa Türbesi',
  ];
  for (const l of OBSCURE) flag16(p, l, 'obscure building for average player (rule 10a)');
  return p;
}

// ---------- antik_uygarlik: question = "TARİHİ DEVLET veya UYGARLIK" ----------
function fixAntik() {
  const p = loadPool('antik_uygarlik');
  const NEW = [
    ['Maya Uygarlığı', ['Maya', 'Mayalar'], -2000],
    ['Aztek İmparatorluğu', ['Aztekler', 'Aztek', 'Azteca'], 1428],
    ['İnka İmparatorluğu', ['İnkalar', 'İnka', 'Tahuantinsuyu'], 1438],
    ['Kartaca', ['Kartacalılar', 'Kartaca İmparatorluğu'], -814],
    ['Çin İmparatorluğu', ['Çin', 'Çin Medeniyeti', 'Qin Hanedanı'], -221],
    ['Han Hanedanı', ['Han İmparatorluğu', 'Han Çini'], -202],
    ['Maurya İmparatorluğu', ['Maurya', 'Maurya Hanedanı'], -322],
    ['Akad İmparatorluğu', ['Akadlar', 'Akkad', 'Akad'], -2334],
    ['Selevkos İmparatorluğu', ['Selevkoslar', 'Seleukos İmparatorluğu'], -312],
    ['Ptolemaios Hanedanı', ['Ptolemaioslar', 'Ptolemaios'], -305],
    ['Part İmparatorluğu', ['Partlar', 'Parthia'], -247],
    ['Sasani İmparatorluğu', ['Sasaniler', 'Sasani'], 224],
    ['Emevi Halifeliği', ['Emeviler', 'Emevi Devleti'], 661],
    ['Abbasi Halifeliği', ['Abbasiler', 'Abbasi Devleti'], 750],
    ['Tang Hanedanı', ['Tang Çini', 'Tang Çin İmparatorluğu'], 618],
    ['Fatımi Devleti', ['Fatımiler', 'Fatimiler', 'Fatımi'], 909],
    ['Gazneliler', ['Gazne Devleti', 'Gazneli Devleti'], 977],
    ['Karahanlılar', ['Karahanlı Devleti'], 840],
    ['Timurlu İmparatorluğu', ['Timurlular', 'Timur İmparatorluğu', 'Timur Devleti'], 1370],
    ['Babür İmparatorluğu', ['Babürler', 'Babür', 'Büyük Moğol İmparatorluğu'], 1526],
    ['Safevi Devleti', ['Safeviler', 'Safevi İmparatorluğu'], 1501],
    ['Rus Çarlığı', ['Rusya Çarlığı', 'Çarlık Rusyası'], 1721],
  ];
  for (const [label, aliases, year] of NEW) addRow(p, [label, aliases, year, 'm', 0, 0], SRC.antik);
  flag16(p, 'Frigler', 'obscure for average player');
  flag16(p, 'Lidyalılar', 'obscure for average player');
  return p;
}

// ---------- havayolu ----------
// AnadoluJet was rebranded AJet (own AOC 2024-01-02, brand 2024-04-01; en.wiki AJet infobox).
// Turkish low-cost carrier alias handled here; obscure carriers flagged by sitelink proxy (sl < 12).
function fixHavayolu() {
  const p = loadPool('havayolu');
  removeRow(p, 'AnadoluJet', 'former name of AJet (rebranded 2024-04-01)', 'AJet');
  const aj = p.rows.find((r) => r[0] === 'AJet');
  if (aj) {
    addAliases(p, 'AJet', ['AJet Hava Yolları', 'Anadolu Jet', 'Ajet Havayolları']);
    setYear(p, 'AJet', 2024, 'https://en.wikipedia.org/wiki/AJet');
  }
  let n = 0;
  for (const r of p.rows) {
    if (r[4] < 12 && !(r[5] & FLAG_OBSCURE)) { flag16(p, r[0], 'sitelink proxy sl<12: not known to average Turkish player'); n++; }
  }
  note('havayolu', { action: 'flag16-sl-proxy', count: n });
  return p;
}

// ---------- Wikidata checks (cached in C7b_sources.json so re-runs are offline and identical) ----------
const WD_UA = 'PusullaDataCheck/1.0 (local data audit)';
async function wdAsk(query) {
  const url = 'https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(query);
  for (let t = 0; t < 4; t++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': WD_UA, Accept: 'application/sparql-results+json' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return (await r.json()).boolean === true;
    } catch (e) { if (t === 3) throw e; await new Promise((s) => setTimeout(s, 2000 * (t + 1))); }
  }
}
// Concurrency-limited map (4 parallel queries).
async function mapLimit(items, fn, limit = 4) {
  const out = new Array(items.length);
  let i = 0;
  await Promise.all(Array.from({ length: limit }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k]); }
  }));
  return out;
}
async function classify(cache, key, qids, query) {
  cache[key] = cache[key] || {};
  const todo = [...new Set(qids)].filter((q) => !(q in cache[key]));
  if (todo.length) {
    const res = await mapLimit(todo, (q) => wdAsk(query(q)));
    todo.forEach((q, j) => { cache[key][q] = res[j]; });
  }
  return cache[key];
}

// ---------- hayvan: keep only Animalia (P171+ Q25241); drop plants/fungi/bacteria ----------
const ANIMAL_Q = (q) => `ASK { wd:${q} wdt:P171+ wd:Q25241 . }`;
async function fixHayvan(cache) {
  const p = loadPool('hayvan');
  const qRows = p.rows.filter((r) => /^Q\d+$/.test(r[3]));
  const verdict = await classify(cache, 'hayvan_is_animal', qRows.map((r) => r[3]), ANIMAL_Q);
  for (const r of qRows) {
    if (!verdict[r[3]]) removeRow(p, r[0], 'not Animalia by Wikidata P171+ chain (plant/fungus/bacterium/other)', null);
  }
  for (const r of p.rows) {
    if (/^Q\d+$/.test(r[3]) && r[4] < 12 && !(r[5] & FLAG_OBSCURE)) flag16(p, r[0], 'sitelink proxy sl<12: not known to average Turkish player');
  }
  // Common Turkish animals missing from the harvest (manual, src m)
  const ADD = [
    ['Eşek', ['Merkep'], 0], ['Deve', [], 0], ['Hindi', ['Hint tavuğu'], 0],
    ['Papağan', [], 0], ['Bülbül', [], 0], ['Leylek', [], 0], ['Sığırcık', [], 0],
    ['Kırlangıç', [], 0], ['Yarasa', ['Yarasalar'], 0], ['Kirpi', ['Kirpiler'], 0],
    ['Porsuk', [], 0], ['Sansar', [], 0], ['Geyik', [], 0], ['Ceylan', [], 0],
    ['Salyangoz', ['Kara salyangozu'], 0], ['Yengeç', [], 0], ['Istakoz', [], 0],
    ['Kertenkele', ['Kertenkeleler'], 0], ['Solucan', ['Yer solucanı'], 0],
    ['Yaban domuzu', [], 0], ['Kanguru', [], 0], ['Zürafa', [], 0],
    ['Gergedan', [], 0], ['Su aygırı', ['Hipopotam'], 0], ['Kunduz', [], 0],
    ['Vaşak', ['Lynx'], 0], ['Puma', [], 0], ['Jaguar', [], 0], ['Leopar', [], 0],
    ['Çita', [], 0], ['Goril', ['Gorilla'], 0], ['Şempanze', ['Şempanzeler'], 0],
    ['Orangutan', [], 0], ['Koala', [], 0], ['Lama', [], 0], ['Bizon', [], 0],
    ['Pelikan', [], 0], ['Kuğu', [], 0], ['Flamingo', [], 0], ['Kumru', [], 0],
    ['Serçe', [], 0], ['Sincap', [], 0], ['Kurt', [], 0], ['Çakal', [], 0],
    ['Tilki', [], 0], ['Ayı', [], 0], ['Kaplan', [], 0],
  ];
  for (const [label, al, yr] of ADD) addRow(p, [label, al, yr === 0 ? null : yr, 'm', 0, 0], 'manual common Turkish animal (C7b)');
  return p;
}

// ---------- havayolu: keep only airlines (P31/P279* airline Q46970) ----------
const AIRLINE_Q = (q) => `ASK { wd:${q} wdt:P31/wdt:P279* wd:Q46970 . }`;
async function fixHavayoluAirlines(cache) {
  const p = loadPool('havayolu');
  const qRows = p.rows.filter((r) => /^Q\d+$/.test(r[3]));
  const verdict = await classify(cache, 'havayolu_is_airline', qRows.map((r) => r[3]), AIRLINE_Q);
  for (const r of qRows) {
    if (!verdict[r[3]]) removeRow(p, r[0], 'not an airline by Wikidata P31/P279* (Q46970)', null);
  }
  return p;
}

async function run() {
  const cache = fs.existsSync(SOURCES) ? JSON.parse(fs.readFileSync(SOURCES, 'utf8')) : {};
  const pools = [fixOsmanli(), fixSinan(), fixAntik()];
  pools.push(await fixHavayoluAirlines(cache));
  pools.push(fixHavayolu());
  pools.push(await fixHayvan(cache));
  const changed = [];
  for (const p of pools) if (writeIfChanged(p.id, p)) changed.push(p.id);
  if (Object.keys(log).length) cache.log = log;
  fs.writeFileSync(SOURCES, JSON.stringify(cache, null, 2) + '\n');
  console.log('changed:', changed.join(', ') || 'none');
  for (const [id, es] of Object.entries(log)) console.log(id, es.length, 'changes');
}

run().catch((e) => { console.error('C7b failed:', e.message); process.exit(1); });
