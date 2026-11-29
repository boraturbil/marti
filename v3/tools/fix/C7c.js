// C7c: completeness pass for element, gezegen, ist_ilce, ankara_ilce, para_birimi, pixar.
// Deterministic + idempotent. Usage: node v3/tools/fix/C7c.js  (run twice = same output)
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..', '..');
const POOL_DIR = path.join(ROOT, 'data', 'pool');
const F16 = 16;
const lc = s => s.toLocaleLowerCase('tr-TR');

function load(id) {
  const file = path.join(POOL_DIR, id + '.js');
  const src = fs.readFileSync(file, 'utf8');
  const ctx = {};
  vm.runInNewContext(src, ctx);
  return { file, pool: ctx.PUSULLA_POOLS[id] };
}

// engine folds diacritics (ı/i, ş/s ...): an alias that folds to the label or to an existing alias is a duplicate
function fold(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/İ/g, 'I').toLocaleLowerCase('en');
}
function addAlias(row, alias) {
  if (fold(alias) === fold(row[0])) return false;
  if (row[1].some(a => fold(a) === fold(alias))) return false;
  row[1].push(alias);
  return true;
}
function findRow(pool, label) {
  const r = pool.rows.find(x => x[0] === label);
  if (!r) throw new Error(pool.id + ': row not found: ' + label);
  return r;
}
function setFlag(row) { row[5] = (row[5] | F16); }
function addRow(pool, row) {
  if (pool.rows.some(x => lc(x[0]) === lc(row[0]))) return false;
  pool.rows.push(row);
  return true;
}
function addAliasesMap(pool, map) {
  for (const label of Object.keys(map)) {
    const r = findRow(pool, label);
    for (const a of map[label]) addAlias(r, a);
  }
}

// drop aliases that fold to the label or to an earlier alias (no-op for the engine, audit "tekrar")
function dedupe(pool) {
  for (const row of pool.rows) {
    const seen = new Set([fold(row[0])]);
    row[1] = row[1].filter(a => { const f = fold(a); if (seen.has(f)) return false; seen.add(f); return true; });
  }
}

function save(id, file, pool) {
  dedupe(pool);
  const header = Object.keys(pool).filter(k => k !== 'rows').map(k => '  ' + k + ': ' + JSON.stringify(pool[k]) + ',');
  const rows = pool.rows.map(r => '    ' + JSON.stringify(r));
  const out =
    '(function(r){ (r.PUSULLA_POOLS = r.PUSULLA_POOLS || {})["' + id + '"] = {\n' +
    header.join('\n') + '\n' +
    '  rows: [\n' + rows.join(',\n') + '\n  ]\n' +
    '}; })(typeof window!==\'undefined\'?window:globalThis);\n';
  fs.writeFileSync(file, out, 'utf8');
}

// ---------- element ----------
const SYM = {
  hidrojen:'H',Helyum:'He',lityum:'Li',berilyum:'Be',bor:'B',karbon:'C',azot:'N',oksijen:'O',flor:'F',Neon:'Ne',
  sodyum:'Na',alüminyum:'Al',magnezyum:'Mg',silisyum:'Si',fransiyum:'Fr',fosfor:'P',demir:'Fe',kükürt:'S',klor:'Cl',Argon:'Ar',
  potasyum:'K',Kalsiyum:'Ca',skandiyum:'Sc',titanyum:'Ti',vanadyum:'V',krom:'Cr',mangan:'Mn',renyum:'Re',Tungsten:'W',Kobalt:'Co',
  nikel:'Ni',Osmiyum:'Os',bakır:'Cu',Çinko:'Zn',galyum:'Ga',Germanyum:'Ge',arsenik:'As',Brom:'Br',Selenyum:'Se',İridyum:'Ir',
  Platin:'Pt',Kripton:'Kr',rubidyum:'Rb',altın:'Au',cıva:'Hg',talyum:'Tl',stronsiyum:'Sr',Bizmut:'Bi',itriyum:'Y',polonyum:'Po',
  astatin:'At',zirkonyum:'Zr',niobyum:'Nb',Teknesyum:'Tc',Molibden:'Mo',Rutenyum:'Ru',Rodyum:'Rh',gümüş:'Ag',Kadmiyum:'Cd',
  Paladyum:'Pd',indiyum:'In',kurşun:'Pb',uranyum:'U',antimon:'Sb',kalay:'Sn',plütonyum:'Pu',iyot:'I',Tellür:'Te',Ksenon:'Xe',neptünyum:'Np',
  Sezyum:'Cs',protaktinyum:'Pa',toryum:'Th',baryum:'Ba',hafniyum:'Hf',tantal:'Ta',aktinyum:'Ac',radyum:'Ra',radon:'Rn',
  rutherfordiyum:'Rf',seaborgiyum:'Sg',dubniyum:'Db',bohriyum:'Bh',hassiyum:'Hs',meitneriyum:'Mt',darmstadtiyum:'Ds',
  Röntgenyum:'Rg',kopernikyum:'Cn',flerovyum:'Fl',moskovyum:'Mc',nihonyum:'Nh',tennesin:'Ts',oganesson:'Og',livermoryum:'Lv',
  Praseodim:'Pr',Seryum:'Ce',Neodimyum:'Nd',Evropiyum:'Eu',Lantan:'La',Prometyum:'Pm',Samaryum:'Sm',gadolinyum:'Gd',Terbiyum:'Tb',
  Disprozyum:'Dy',Holmiyum:'Ho',Erbiyum:'Er',İterbiyum:'Yb',Tulyum:'Tm',lutesyum:'Lu',amerikyum:'Am',küriyum:'Cm',berkelyum:'Bk',
  kaliforniyum:'Cf',aynştaynyum:'Es',mendelevyum:'Md',fermiyum:'Fm',nobelyum:'No',lavrensiyum:'Lr'
};
// Symbols that are ordinary Turkish words: not added as aliases (would steal words).
const SYM_SKIP = new Set(['At', 'Ne', 'No', 'In', 'Am', 'Es', 'Be', 'Re', 'Bi', 'Os']);
const ELEMENT_EXTRA = {
  Tungsten: ['Volfram', 'Wolfram'],
  Helyum: ['Helium'],
  cıva: ['Civa'], kurşun: ['Kursun'], kükürt: ['Kukurt'], altın: ['Altin'], gümüş: ['Gumus'],
  bakır: ['Bakir'], alüminyum: ['Aluminyum'], Çinko: ['Cinko'], Tellür: ['Tellur'], aynştaynyum: ['Aynstaynyum'],
  potasyum: ['Kalium'], sodyum: ['Natriyum'], demir: ['Ferrum'], kalay: ['Stannum']
};
const ELEMENT_OBSCURE = new Set([
  // transuranics (Z>=93) and superheavy (Z>=104)
  'neptünyum','plütonyum','amerikyum','küriyum','berkelyum','kaliforniyum','aynştaynyum','fermiyum','mendelevyum','nobelyum','lavrensiyum',
  'rutherfordiyum','seaborgiyum','dubniyum','bohriyum','hassiyum','meitneriyum','darmstadtiyum','Röntgenyum','kopernikyum',
  'flerovyum','moskovyum','nihonyum','tennesin','oganesson','livermoryum',
  // radioactive / very rare
  'aktinyum','protaktinyum','teknesyum','fransiyum','astatin','Prometyum','Tulyum','Holmiyum','Disprozyum','Terbiyum',
  'Erbiyum','İterbiyum','lutesyum','Samaryum','Evropiyum','Seryum','gadolinyum','Praseodim'
]);

function fixElement() {
  const { file, pool } = load('element');
  findRow(pool, 'bor')[2] = 1808; // boron discovered 1808 (Gay-Lussac/Thenard; Davy isolated it same year)
  for (const row of pool.rows) {
    const sym = SYM[row[0]];
    if (!sym) throw new Error('element: no symbol for ' + row[0]);
    if (!SYM_SKIP.has(sym)) addAlias(row, sym);
    for (const a of (ELEMENT_EXTRA[row[0]] || [])) addAlias(row, a);
    if (ELEMENT_OBSCURE.has(row[0])) setFlag(row);
  }
  if (pool.rows.length !== 118) throw new Error('element: row count ' + pool.rows.length);
  if (new Set(pool.rows.map(r => SYM[r[0]])).size !== 118) throw new Error('element: symbols not unique');
  save('element', file, pool);
  return pool.rows.length;
}

// ---------- gezegen ----------
function fixGezegen() {
  const { file, pool } = load('gezegen');
  addAliasesMap(pool, {
    'Merkür': ['Merkur', 'Mercury'], 'Venüs': ['Venus'], 'Dünya': ['Dunya', 'Earth'],
    'Jüpiter': ['Jupiter'], 'Satürn': ['Saturn', 'Saturnus'], 'Uranüs': ['Uranus'],
    'Neptün': ['Neptune', 'Neptun'], 'Plüton': ['Pluto', 'Pluton']
  });
  for (const l of ['Haumea', 'Makemake', 'Eris']) setFlag(findRow(pool, l)); // obscure dwarf planets
  save('gezegen', file, pool);
  return pool.rows.length;
}

// ---------- ist_ilce (39 districts, verified vs en.wikipedia Districts_of_Istanbul) ----------
function fixIst() {
  const { file, pool } = load('ist_ilce');
  addAliasesMap(pool, {
    'Beyoğlu': ['Beyoglu'], 'Kağıthane': ['Kagithane'], 'Ümraniye': ['Umraniye'], 'Avcılar': ['Avcilar'],
    'Şişli': ['Sisli'], 'Beşiktaş': ['Besiktas'], 'Küçükçekmece': ['Kucukcekmece', 'Küçük Çekmece'],
    'Arnavutköy': ['Arnavutkoy'], 'Bakırköy': ['Bakirkoy'], 'Ataşehir': ['Atasehir'], 'Bahçelievler': ['Bahcelievler'],
    'Bayrampaşa': ['Bayrampasa'], 'Başakşehir': ['Basaksehir'], 'Büyükçekmece': ['Buyukcekmece', 'Büyük Çekmece'],
    'Sarıyer': ['Sariyer'], 'Güngören': ['Gungoren'], 'Kadıköy': ['Kadikoy'], 'Bağcılar': ['Bagcilar'],
    'Beylikdüzü': ['Beylikduzu'], 'Üsküdar': ['Uskudar'], 'Çatalca': ['Catalca'], 'Çekmeköy': ['Cekmekoy'],
    'Eyüpsultan': ['Eyupsultan'], 'Gaziosmanpaşa': ['Gaziosmanpasa'], 'Şile': ['Sile']
  });
  if (pool.rows.length !== 39) throw new Error('ist_ilce: ' + pool.rows.length);
  save('ist_ilce', file, pool);
  return pool.rows.length;
}

// ---------- ankara_ilce (25 districts, verified vs en.wikipedia Ankara_Province) ----------
function fixAnkara() {
  const { file, pool } = load('ankara_ilce');
  const kah = findRow(pool, 'Kahramankazan');
  kah[1] = kah[1].filter(a => a !== 'Kazan'); // "kazan" is an ordinary Turkish word: removed
  addAliasesMap(pool, {
    'Keçiören': ['Kecioren'], 'Çankaya': ['Cankaya'], 'Altındağ': ['Altindag'], 'Kızılcahamam': ['Kizilcahamam'],
    'Çubuk': ['Cubuk'], 'Gölbaşı': ['Golbasi'], 'Polatlı': ['Polatli'], 'Beypazarı': ['Beypazari'],
    'Elmadağ': ['Elmadag'], 'Şereflikoçhisar': ['Sereflikochisar'], 'Nallıhan': ['Nallihan'], 'Ayaş': ['Ayas'],
    'Çamlıdere': ['Camlidere'], 'Güdül': ['Gudul']
  });
  for (const l of ['Evren', 'Güdül', 'Ayaş', 'Kalecik', 'Nallıhan', 'Bala', 'Haymana', 'Şereflikoçhisar', 'Akyurt', 'Çamlıdere', 'Kahramankazan']) {
    setFlag(findRow(pool, l)); // obscure districts
  }
  if (pool.rows.length !== 25) throw new Error('ankara_ilce: ' + pool.rows.length);
  save('ankara_ilce', file, pool);
  return pool.rows.length;
}

// ---------- para_birimi ----------
function fixPara() {
  const { file, pool } = load('para_birimi');
  findRow(pool, 'Türk lirası')[2] = 2005; // current TRY introduced 2005-01-01
  addAliasesMap(pool, {
    'Türk lirası': ['TL', 'TRY'],
    'Euro': ['EUR'], 'Japon yeni': ['JPY', 'Yen'], 'İsviçre frangı': ['CHF'], 'Avustralya doları': ['AUD'],
    'Renminbi': ['CNY'], 'Rus rublesi': ['RUB'], 'Hindistan rupisi': ['INR'], 'Güney Kore wonu': ['KRW'],
    'Suudi Arabistan riyali': ['SAR'], 'Birleşik Arap Emirlikleri dirhemi': ['AED'],
    'Azerbaycan manatı': ['AZN'], 'Brezilya reali': ['BRL'], 'Meksika pesosu': ['MXN'],
    'Güney Afrika randı': ['ZAR'], 'Mısır lirası': ['EGP'], 'Złoty': ['PLN'], 'Macar forinti': ['HUF', 'Forint'],
    'Çek korunası': ['CZK'], 'Yeni İsrail Şekeli': ['ILS'], 'Baht': ['THB'], 'Yeni Tayvan doları': ['TWD'],
    'Kanada doları': ['CAD'], 'Amerikan doları': ['USD']
  });
  // defunct / not ISO-active today: kept accepted, hidden via f|16
  const DEFUNCT = [
    'Hollanda Antilleri guldeni', // ANG ceased 2025-07-01
    'Yugoslav dinarı', 'Vatikan lirası', 'San Marino lirası', 'Alman markı', 'SUCRE',
    'Çevrilebilir Küba pesosu', 'Sudan sterlini', 'Bulgar levi' // BGN absent from ISO active list (euro from 2026)
  ];
  for (const l of DEFUNCT) setFlag(findRow(pool, l));
  // current currencies missing from pool (ISO 4217 active list, 2026-11)
  const NEW = [
    ['Kazakistan tengesi', ['Tenge', 'KZT'], 1993, 'm', 0, 0],               // tenge introduced 1993-11-15
    ['Salvador kolonu', ['El Salvador kolonu', 'SVC'], 1892, 'm', 0, F16],   // colon 1892; USD de facto 2001
    ['Samoa talası', ['Tala', 'WST'], 1967, 'm', 0, F16],                    // tala introduced 1967-07-10
    ['Venezuela egemen bolívarı', ['VES', 'Venezuela bolívarı'], 2018, 'm', 0, F16], // VES introduced 2018
    ['Dijital bolívar', ['VED'], 2021, 'm', 0, F16],                         // VED introduced 2021
    ['Karayip guldeni', ['XCG'], 2025, 'm', 0, F16]                          // XCG introduced 2025-03-31
  ];
  for (const r of NEW) addRow(pool, r);
  pool.expect = pool.rows.length;
  save('para_birimi', file, pool);
  return pool.rows.length;
}

// ---------- pixar (31 features verified vs en.wikipedia List_of_Pixar_films) ----------
function fixPixar() {
  const { file, pool } = load('pixar');
  addAliasesMap(pool, {
    'Oyuncak Hikâyesi': ['Oyuncak Hikayesi'],
    'Oyuncak Hikâyesi 2': ['Oyuncak Hikayesi 2'],
    'Oyuncak Hikâyesi 3': ['Oyuncak Hikayesi 3'],
    'Oyuncak Hikâyesi 4': ['Oyuncak Hikayesi 4'],
    'Oyuncak Hikâyesi 5': ['Oyuncak Hikayesi 5'],
    'Kayıp Balık Nemo': ['Kayip Balik Nemo'],
    'Bir Böceğin Yaşamı': ['Bir Bocegin Yasami'],
    'Ters Yüz': ['Ters Yuz'],
    'Ters Yüz 2': ['Ters Yuz 2'],
    'Yukarı Bak': ['Yukari Bak'],
    'Kırmızı': ['Kirmizi']
  });
  if (pool.rows.length !== 31) throw new Error('pixar: ' + pool.rows.length);
  pool.expect = 31;
  save('pixar', file, pool);
  return pool.rows.length;
}

const results = {
  element: fixElement(), gezegen: fixGezegen(), ist_ilce: fixIst(), ankara_ilce: fixAnkara(),
  para_birimi: fixPara(), pixar: fixPixar()
};
console.log(JSON.stringify(results));
