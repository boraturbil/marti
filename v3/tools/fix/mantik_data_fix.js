#!/usr/bin/env node
'use strict';

/**
 * Deterministic, idempotent data fix script for M2_DATA (MANTIK_DENETIM).
 * Edits ONLY the 20 pool files owned by M2_DATA and writes v3/rev/mantik_kaynak.json.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const POOL_DIR = path.join(ROOT, 'v3', 'data', 'pool');
const KAYNAK_PATH = path.join(ROOT, 'v3', 'rev', 'mantik_kaynak.json');

const kaynakLog = [];
function logKaynak(pool, label, change, url) {
  kaynakLog.push({ pool, label, change, url });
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
  } else {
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
}

/**
 * For modesOff-only files, insert or replace ONLY the modesOff property in-place
 * so the rest of the file stays byte-for-byte identical.
 */
function setModesOffInPlace(poolId, modesOff) {
  const filePath = path.join(POOL_DIR, poolId + '.js');
  const raw = fs.readFileSync(filePath, 'utf8');
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  const compact = !raw.includes('\n  id:');
  const valStr = JSON.stringify(modesOff);
  let next;

  if (compact) {
    if (/modesOff:\[[^\]]*\],/.test(raw)) {
      next = raw.replace(/modesOff:\[[^\]]*\],/, `modesOff:${valStr},`);
    } else {
      next = raw.replace(/,rows:\[/, `,modesOff:${valStr},rows:[`);
    }
  } else {
    if (/^  modesOff: \[[^\]]*\],$/m.test(raw)) {
      next = raw.replace(/^  modesOff: \[[^\]]*\],$/m, `  modesOff: ${valStr},`);
    } else {
      next = raw.replace(new RegExp(`(${eol})  rows: \\[`), `$1  modesOff: ${valStr},$1  rows: [`);
    }
  }

  if (next === raw) return false;
  fs.writeFileSync(filePath, next, 'utf8');
  return true;
}

function writeIfChanged(poolId, data, eol, compact, raw) {
  const next = serializePool(poolId, data, eol, compact);
  if (next === raw) return false;
  fs.writeFileSync(path.join(POOL_DIR, poolId + '.js'), next, 'utf8');
  return true;
}

const stats = [];

// 1. dk_sampiyon
{
  const p = loadPool('dk_sampiyon');
  const d = p.data;
  if (!d.cols.includes('years')) d.cols.push('years');
  const yearsMap = {
    'Uruguay':   [1930, 1950],
    'İtalya':    [1934, 1938, 1982, 2006],
    'Almanya':   [1954, 1974, 1990, 2014],
    'Brezilya':  [1958, 1962, 1970, 1994, 2002],
    'İngiltere': [1966],
    'Arjantin':  [1978, 1986, 2022],
    'Fransa':    [1998, 2018],
    'İspanya':   [2010, 2026],
  };
  for (const row of d.rows) {
    const ys = yearsMap[row[0]];
    if (ys) {
      row[2] = ys[0];
      row[6] = ys;
      const url = row[0] === 'İspanya'
        ? 'https://en.wikipedia.org/wiki/2026_FIFA_World_Cup'
        : 'https://en.wikipedia.org/wiki/FIFA_World_Cup';
      logKaynak('dk_sampiyon', row[0], `set years=${JSON.stringify(ys)}`, url);
    }
  }
  const changed = writeIfChanged('dk_sampiyon', d, p.eol, p.compact, p.raw);
  stats.push({ pool: 'dk_sampiyon', changed });
}

// 2. super_lig
{
  const p = loadPool('super_lig');
  const d = p.data;
  const drop = new Set(['Antalyaspor', 'Kayserispor', 'Fatih Karagümrük']);
  const rosterUrl = 'https://en.wikipedia.org/wiki/2026%E2%80%9327_S%C3%BCper_Lig';
  d.rows = d.rows.filter(r => !drop.has(r[0]));
  for (const dropped of drop) {
    logKaynak('super_lig', dropped, 'removed relegated club (2025-26 -> 2026-27)', rosterUrl);
  }

  for (const row of d.rows) {
    if (row[0] === 'İstanbul Başakşehir') {
      row[2] = 1990;
      logKaynak(
        'super_lig',
        'İstanbul Başakşehir',
        'fixed founding year 2014 -> 1990 (founded as İstanbul BB Spor)',
        'https://en.wikipedia.org/wiki/%C4%B0stanbul_Ba%C5%9Fak%C5%9Fehir_F.K.'
      );
    }
  }

  const promoted = [
    {
      row: ['Erzurumspor', ['Erzurum FK', 'BB Erzurumspor'], 2005, 'm', 0, 0],
      url: 'https://en.wikipedia.org/wiki/Erzurumspor_F.K.'
    },
    {
      row: ['Amedspor', ['Amed SFK', 'Amed Sportif', 'Amed'], 1972, 'm', 0, 0],
      url: 'https://en.wikipedia.org/wiki/Amed_S.K.'
    },
    {
      row: ['Çorum FK', ['Çorumspor', 'Çorum'], 1997, 'm', 0, 0],
      url: 'https://en.wikipedia.org/wiki/%C3%87orum_F.K.'
    }
  ];
  for (const item of promoted) {
    const idx = d.rows.findIndex(r => r[0] === item.row[0]);
    if (idx >= 0) d.rows[idx] = item.row;
    else d.rows.push(item.row);
    logKaynak('super_lig', item.row[0], `added 2026-27 promoted club (year ${item.row[2]})`, item.url);
  }
  d.expect = 18;
  d.modesOff = ['eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'];
  logKaynak('super_lig', '*', 'added modesOff=["eski","yeni","klasik","gundem","antika","kesif"]', rosterUrl);

  const changed = writeIfChanged('super_lig', d, p.eol, p.compact, p.raw);
  stats.push({ pool: 'super_lig', changed });
}

// 3. osmanli_padisahi
{
  const p = loadPool('osmanli_padisahi');
  const d = p.data;
  if (!d.cols.includes('years')) d.cols.push('years');
  const multiReign = {
    'II. Mehmed': { years: [1444, 1451], url: 'https://en.wikipedia.org/wiki/Mehmed_II' },
    'II. Murat':  { years: [1421, 1446], url: 'https://en.wikipedia.org/wiki/Murad_II' },
    'I. Mustafa': { years: [1617, 1622], url: 'https://en.wikipedia.org/wiki/Mustafa_I' },
  };
  for (const row of d.rows) {
    const mr = multiReign[row[0]];
    if (mr) {
      row[2] = mr.years[0];
      row[6] = mr.years;
      logKaynak('osmanli_padisahi', row[0], `set years=${JSON.stringify(mr.years)}`, mr.url);
    } else if (row.length > 6) {
      row.length = 6;
    }
  }
  const changed = writeIfChanged('osmanli_padisahi', d, p.eol, p.compact, p.raw);
  stats.push({ pool: 'osmanli_padisahi', changed });
}

// 4. pixar
{
  const p = loadPool('pixar');
  const d = p.data;
  const ts5 = ['Oyuncak Hikâyesi 5', ['Toy Story 5'], 2026, 'm', 0, 0];
  const idx = d.rows.findIndex(r => r[0] === ts5[0]);
  if (idx >= 0) d.rows[idx] = ts5;
  else d.rows.push(ts5);
  d.expect = 31;
  logKaynak(
    'pixar',
    'Oyuncak Hikâyesi 5',
    'added Toy Story 5 (2026-06-19 release); expect 30 -> 31',
    'https://au.variety.com/2026/film/box-office/toy-story-5-box-office-opening-weekend-record-franchise-37852/'
  );
  const changed = writeIfChanged('pixar', d, p.eol, p.compact, p.raw);
  stats.push({ pool: 'pixar', changed });
}

// 5. para_birimi
{
  const p = loadPool('para_birimi');
  const d = p.data;
  d.rows = d.rows.filter(r => r[0] !== 'Yatırım olarak gümüş');
  d.expect = 157;
  logKaynak(
    'para_birimi',
    'Yatırım olarak gümüş',
    'deleted non-currency commodity row (-3000 placeholder); expect 158 -> 157',
    'https://en.wikipedia.org/wiki/Silver_as_an_investment'
  );
  const changed = writeIfChanged('para_birimi', d, p.eol, p.compact, p.raw);
  stats.push({ pool: 'para_birimi', changed });
}

// 6. sinan_yapisi
{
  const p = loadPool('sinan_yapisi');
  const d = p.data;
  d.rows = d.rows.filter(r => r[0] !== 'Aksungur Camii');
  logKaynak(
    'sinan_yapisi',
    'Aksungur Camii',
    'removed row (1347 Bahri Mamluk mosque in Cairo, not built by Mimar Sinan)',
    'https://en.wikipedia.org/wiki/Mosque_of_Aqsunqur'
  );
  const changed = writeIfChanged('sinan_yapisi', d, p.eol, p.compact, p.raw);
  stats.push({ pool: 'sinan_yapisi', changed });
}

// 7. hayvan (add missing common Turkish animals + remove over-broad aliases)
{
  const p = loadPool('hayvan');
  const d = p.data;

  const missingAnimals = [
    ['Martı',    'https://tr.wikipedia.org/wiki/Mart%C4%B1giller'],
    ['Horoz',    'https://tr.wikipedia.org/wiki/Horoz'],
    ['Ördek',    'https://tr.wikipedia.org/wiki/%C3%96rdek'],
    ['Kaz',      'https://tr.wikipedia.org/wiki/Kaz'],
    ['Güvercin', 'https://tr.wikipedia.org/wiki/G%C3%BCvercin'],
    ['Karga',    'https://tr.wikipedia.org/wiki/Karga'],
    ['Şahin',    'https://tr.wikipedia.org/wiki/%C5%9Eahin'],
    ['Baykuş',   'https://tr.wikipedia.org/wiki/Bayku%C5%9F'],
    ['Sincap',   'https://tr.wikipedia.org/wiki/Sincap'],
    ['Fare',     'https://tr.wikipedia.org/wiki/Fare'],
    ['Ahtapot',  'https://tr.wikipedia.org/wiki/Ahtapot'],
    ['Karınca',  'https://tr.wikipedia.org/wiki/Kar%C4%B1nca'],
    ['Sinek',    'https://tr.wikipedia.org/wiki/Sinek'],
  ];

  const existingLabels = new Set(d.rows.map(r => r[0].toLocaleLowerCase('tr-TR')));
  for (const [label, url] of missingAnimals) {
    if (!existingLabels.has(label.toLocaleLowerCase('tr-TR'))) {
      d.rows.push([label, [], null, 'm', 0, 0]);
      existingLabels.add(label.toLocaleLowerCase('tr-TR'));
    }
    logKaynak('hayvan', label, 'ensured common Turkish animal row exists', url);
  }

  // Over-broad single-word aliases to remove in hayvan.js (label -> Set of aliases to strip)
  const hayvanBadAliases = {
    'Ökse otu':            ['burç', 'Gökçe'],
    'Kızılcık':            ['Ergen'],
    'Festuca':             ['Yumak'],
    'Iberis':              ['İberya'],
    'Spiraea':             ['İspir'],
    'Işgın':               ['Aşkın'],
    'Polyphylla Fullo':    ['Manas'],
    'Epipactis helleborine': ['bindallı'],
    'Bromus':              ['Brom'],
    'Zantedeschia':        ['Kala'],
    'Karabaş otu':         ['Karabaş'],
    'Yıldız çiçeği':       ['Dalya'],
    'Çiğdem':              ['Sakarca'],
    'Çapak balığı':        ['Çapak'],
    'Çemen otu':           ['Çemen'],
    'Kafur ağacı':         ['Kafur'],
    'Orchis':              ['salep'],
    'Koka ağacı':          ['Koka'],
    'Sylvia':              ['Ötleğen'],
    'Chenopodium':         ['Kazayağı'],
    'İnsansılar':          ['Ape'],
    'Lolium':              ['Çim'],
  };

  for (const row of d.rows) {
    const bad = hayvanBadAliases[row[0]];
    if (!bad) continue;
    const badSet = new Set(bad);
    row[1] = (row[1] || []).filter(a => !badSet.has(a));
    for (const removed of bad) {
      logKaynak('hayvan', row[0], `removed over-broad alias "${removed}"`, 'internal:alias-hygiene');
    }
  }

  const changed = writeIfChanged('hayvan', d, p.eol, p.compact, p.raw);
  stats.push({ pool: 'hayvan', changed });
}

// 8. havayolu (remove over-broad aliases)
{
  const p = loadPool('havayolu');
  const d = p.data;

  const havayoluBadAliases = {
    'Finnair':                    ['Aero'],
    'United Airlines':            ['United', 'Continental'],
    'Delta Air Lines':            ['Delta'],
    'Thai Airways International': ['THAI'],
    'VietJet Air':                ['VietJet'],
    'Air Serbia':                 ['ASL'],
    'TUI fly Deutschland':        ['TUI'],
    'LATAM Airlines Paraguay':    ['LATAM'],
    'Transporte Aéreo Militar':   ['TAM'],
    'DHL de Guatemala':           ['DHL'],
    'Dana Air':                   ['Dana'],
    'Aserca Airlines':            ['Ser'],
    'Arik Air':                   ['Arik'],
    'Daily Air':                  ['Daily'],
    'Peach Aviation':             ['Peach'],
    'Atlas Air':                  ['GIANT'],
    'Joy Air':                    ['JOY'],
    'EcoJet':                     ['ECO'],
    'Air France Hop':             ['HOP', 'HOPǃ'],
    'Air Algérie':                ['CAT'],
    'Icelandair':                 ['ICE'],
    'Tunisair':                   ['TAR'],
    'China Airlines':             ['Dynasty'],
    'Regent Airways':             ['REGENT'],
    'Austrian Airlines':          ['Austrian'],
    'Swiss International Air Lines': ['Swiss'],
    'Ethiopian Airlines':         ['Ethiopian'],
    'Southwest Airlines':         ['Southwest'],
    'Aegean Airlines':            ['Aegean'],
    'Ural Airlines':              ['Ural'],
    'Xiamen Air':                 ['Xiamen'],
    'Sichuan Airlines':           ['Sichuan'],
    'Shandong Airlines':          ['Shandong'],
    'Mandarin Airlines':          ['Mandarin'],
    'Rossiya Airlines':           ['Rossiya'],
    'Cubana de Aviación':         ['Cubana'],
    'Özbekistan Hava Yolları':    ['UZBEK'],
    'Qatar Airways':              ['QATARI'],
    'Caspian Airlines':           ['CASPIAN'],
    'Portugália Airlines':        ['Portugalia', 'Portugália'],
    'Middle East Airlines':       ['Middle East'],
    'Lufthansa CityLine':         ['CityLine'],
    'Hahn Air':                   ['Hahn'],
    'Lauda Europe Ltd':           ['Lauda', 'BEAUFORT'],
    'Kalitta Air':                ['CONNIE'],
    'Azul Brezilyalı Havayolları': ['AZUL'],
    'Copa Airlines':              ['Copa'],
  };

  for (const row of d.rows) {
    const bad = havayoluBadAliases[row[0]];
    if (!bad) continue;
    const badSet = new Set(bad);
    row[1] = (row[1] || []).filter(a => !badSet.has(a));
    for (const removed of bad) {
      logKaynak('havayolu', row[0], `removed over-broad alias "${removed}"`, 'internal:alias-hygiene');
    }
  }

  const changed = writeIfChanged('havayolu', d, p.eol, p.compact, p.raw);
  stats.push({ pool: 'havayolu', changed });
}

// 9. modesOff lines on the 12 additional pools
{
  const ALL_TIME = ['eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'];
  const ESKI_SIDE = ['eski', 'klasik', 'antika'];
  const YENI_SIDE = ['yeni', 'gundem', 'kesif'];

  const modesOffTargets = [
    ['ist_ilce', ALL_TIME],
    ['ankara_ilce', ALL_TIME],
    ['avrupa_kulubu', ALL_TIME],
    ['turk_universitesi', ALL_TIME],
    ['milli_park_tr', ALL_TIME],
    ['nba_takimi', ALL_TIME],
    ['turk_muzik_grubu', ALL_TIME],
    ['icat', ALL_TIME],
    ['ist_muze', ALL_TIME],
    ['element', ESKI_SIDE],
    ['gezegen', ESKI_SIDE],
    ['antik_uygarlik', YENI_SIDE],
  ];

  for (const [poolId, modesOff] of modesOffTargets) {
    const changed = setModesOffInPlace(poolId, modesOff);
    logKaynak(poolId, '*', `set modesOff=${JSON.stringify(modesOff)}`, 'internal:MANTIK_DENETIM-s3');
    stats.push({ pool: poolId, changed });
  }
}

fs.writeFileSync(KAYNAK_PATH, JSON.stringify(kaynakLog, null, 2) + '\n', 'utf8');

const changedCount = stats.filter(s => s.changed).length;
console.log(`mantik_data_fix complete: ${changedCount}/${stats.length} pools modified, ${kaynakLog.length} kaynak entries written.`);
for (const s of stats) {
  if (s.changed) console.log(`  MODIFIED: ${s.pool}`);
}
