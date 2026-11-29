// C7a: completeness pass for super_lig, avrupa_kulubu, nba_takimi, dk_sampiyon, turk_muzik_grubu.
// Deterministic and idempotent. Re-running yields identical files. No share values are written.
// Run: node v3/tools/fix/C7a.js
'use strict';
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const POOL_DIR = path.join(__dirname, '..', '..', 'data', 'pool');
const SOURCES_OUT = path.join(__dirname, '..', '..', 'rev', 'agy', 'C7a_sources.json');
const FLAG_OBSCURE = 16;
const trLower = (s) => s.toLocaleLowerCase('tr');

function loadPool(id) {
  const file = path.join(POOL_DIR, id + '.js');
  const sb = {};
  sb.globalThis = sb;
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(file, 'utf8'), sb);
  const pool = sb.PUSULLA_POOLS[id];
  if (!pool) throw new Error('pool not found: ' + id);
  return pool;
}

function emitPool(id, pool) {
  const out = [];
  out.push(`(function(r){ (r.PUSULLA_POOLS = r.PUSULLA_POOLS || {})[${JSON.stringify(id)}] = {`);
  for (const k of Object.keys(pool)) {
    if (k === 'rows') continue;
    out.push(`  ${k}: ${JSON.stringify(pool[k])},`);
  }
  out.push('  rows: [');
  pool.rows.forEach((row, i) => {
    out.push('    ' + JSON.stringify(row) + (i < pool.rows.length - 1 ? ',' : ''));
  });
  out.push('  ]');
  out.push("}; })(typeof window!=='undefined'?window:globalThis);");
  return out.join('\n') + '\n';
}

function allNames(pool) {
  const s = new Set();
  for (const r of pool.rows) {
    s.add(trLower(r[0]));
    for (const a of r[1]) s.add(trLower(a));
  }
  return s;
}

// Add alias to an existing row (skip if already a label/alias in this pool or already present).
function addAliases(pool, label, aliases) {
  const row = pool.rows.find((r) => r[0] === label);
  if (!row) throw new Error('row not found: ' + label + ' in ' + pool.id);
  const names = allNames(pool);
  for (const a of aliases) {
    if (names.has(trLower(a))) continue;
    row[1].push(a);
    names.add(trLower(a));
  }
}

// Remove alias that collides with a row in another pool (check.js invalid-alias).
function removeAlias(pool, label, alias) {
  const row = pool.rows.find((r) => r[0] === label);
  if (!row) throw new Error('row not found: ' + label + ' in ' + pool.id);
  row[1] = row[1].filter((a) => a !== alias);
}

// Add a new row unless its label already exists.
function addRow(pool, row) {
  if (pool.rows.some((r) => r[0] === row[0])) return;
  const names = allNames(pool);
  if (names.has(trLower(row[0]))) throw new Error('label collides in ' + pool.id + ': ' + row[0]);
  row[1] = row[1].filter((a) => !names.has(trLower(a)) && trLower(a) !== trLower(row[0]));
  pool.rows.push(row);
}

// Set flag bit 16 (obscure, not ranked/shown as example). Idempotent via OR.
function flagObscure(pool, label) {
  const row = pool.rows.find((r) => r[0] === label);
  if (!row) throw new Error('row not found: ' + label + ' in ' + pool.id);
  row[5] = (row[5] | FLAG_OBSCURE);
}

function addSource(pool, url) {
  if (!pool.sources.includes(url)) pool.sources.push(url);
}

const SOURCES = {};
function record(id, label, url) {
  SOURCES[id] = SOURCES[id] || [];
  SOURCES[id].push({ label, url });
}

// ---------- super_lig (2026-27 roster re-verified: 18 clubs) ----------
const WIKI_SL = 'https://en.wikipedia.org/wiki/2026%E2%80%9327_S%C3%BCper_Lig';
{
  const id = 'super_lig';
  const p = loadPool(id);
  addSource(p, 'wikipedia');
  const al = {
    'Trabzonspor': ['TS', 'Trabzon'],
    'Galatasaray': ['GS', 'Cimbom'],
    'Fenerbahçe': ['FB', 'Fener', 'Fenerbahce'],
    'Kocaelispor': ['Kocaeli'],
    'Konyaspor': ['Konya'],
    'Çaykur Rizespor': ['Rize'],
    'Samsunspor': ['Samsun'],
    'Gaziantep FK': ['GFK'],
    'Alanyaspor': ['Alanya'],
    'Kasımpaşa': ['Kasimpasa', 'Kasımpaşa SK'],
    'Göztepe': ['Goztepe'],
    'Gençlerbirliği': ['Genclerbirligi', 'GB'],
    'İstanbul Başakşehir': ['Basaksehir', 'IBFK'],
    'Erzurumspor': ['Erzurum'],
    'Eyüpspor': ['Eyup', 'Eyüp'],
  };
  for (const [label, aliases] of Object.entries(al)) addAliases(p, label, aliases);
  for (const label of ['Erzurumspor', 'Amedspor', 'Çorum FK', 'Eyüpspor', 'Kocaelispor']) flagObscure(p, label);
  record(id, 'Erzurumspor, Amedspor, Çorum FK (promoted 2026-27)', WIKI_SL);
  record(id, 'Antalyaspor, Kayserispor, Fatih Karagümrük relegated to 2026-27 TFF 1. Lig (not in pool; share.list stale)', WIKI_SL);
  fs.writeFileSync(path.join(POOL_DIR, id + '.js'), emitPool(id, p), 'utf8');
}

// ---------- avrupa_kulubu (open set; founding years sourced from en.wikipedia) ----------
{
  const id = 'avrupa_kulubu';
  const p = loadPool(id);
  addSource(p, 'wikipedia');
  addAliases(p, 'Galatasaray', ['GS']);
  addAliases(p, 'Fenerbahçe', ['FB']);
  addAliases(p, 'Arsenal', ['Gunners']);
  addAliases(p, 'Inter', ['Inter Milano', 'FC Internazionale Milano']);
  addAliases(p, 'Manchester United', ['Manchester Utd']);
  const newRows = [
    ['Tottenham', ['Tottenham Hotspur', 'Spurs'], 1882, 'm', 0, 0],
    ['Napoli', ['SSC Napoli'], 1926, 'm', 0, 0],
    ['Roma', ['AS Roma'], 1927, 'm', 0, 0],
    ['Sevilla', ['Sevilla FC'], 1890, 'm', 0, 0],
    ['Athletic Bilbao', ['Athletic Club', 'Bilbao'], 1898, 'm', 0, 0],
    ['Porto', ['FC Porto'], 1893, 'm', 0, 0],
    ['Benfica', ['SL Benfica', 'Sport Lisboa e Benfica'], 1904, 'm', 0, 0],
    ['Sporting CP', ['Sporting', 'Sporting Lizbon', 'Sporting Lisbon'], 1906, 'm', 0, 0],
    ['Celtic', ['Glasgow Celtic'], 1887, 'm', 0, 0],
    ['Olympiakos', ['Olympiacos', 'Olympiakos Piraeus'], 1924, 'm', 0, 0],
    ['RB Leipzig', ['Leipzig', 'RasenBallsport Leipzig'], 2009, 'm', 0, 0],
    ['Bayer Leverkusen', ['Leverkusen', 'Bayer 04 Leverkusen'], 1904, 'm', 0, 0],
  ];
  for (const r of newRows) addRow(p, r);
  record(id, 'Tottenham 1882, Napoli 1926, Roma 1927, Sevilla 1890, Athletic 1898, Porto 1893, Benfica 1904, Sporting CP 1906, Celtic 1887, Olympiakos 1924, RB Leipzig 2009, Leverkusen 1904', 'https://en.wikipedia.org/wiki/Tottenham_Hotspur_F.C. (and sister en.wikipedia club pages)');
  fs.writeFileSync(path.join(POOL_DIR, id + '.js'), emitPool(id, p), 'utf8');
}

// ---------- nba_takimi (closed, 30 teams; city and historic-name aliases) ----------
{
  const id = 'nba_takimi';
  const p = loadPool(id);
  addSource(p, 'wikipedia');
  const al = {
    'Los Angeles Lakers': ['Minneapolis Lakers'],
    'Golden State Warriors': ['GS Warriors', 'Golden State'],
    'Chicago Bulls': ['Chicago'],
    'Boston Celtics': ['Boston'],
    'Miami Heat': ['Miami'],
    'San Antonio Spurs': ['San Antonio'],
    'Houston Rockets': ['Houston'],
    'Dallas Mavericks': ['Dallas'],
    'New York Knicks': ['New York'],
    'Milwaukee Bucks': ['Milwaukee'],
    'Cleveland Cavaliers': ['Cleveland'],
    'Philadelphia 76ers': ['Philadelphia', 'Philly'],
    'Brooklyn Nets': ['Brooklyn'],
    'Denver Nuggets': ['Denver'],
    'Phoenix Suns': ['Phoenix'],
    'Toronto Raptors': ['Toronto'],
    'Detroit Pistons': ['Detroit'],
    'Utah Jazz': ['Utah'],
    'Indiana Pacers': ['Indiana'],
    'Atlanta Hawks': ['Atlanta'],
    'Orlando Magic': ['Orlando'],
    'Portland Trail Blazers': ['Portland'],
    'Sacramento Kings': ['Sacramento'],
    'Minnesota Timberwolves': ['Minnesota'],
    'Memphis Grizzlies': ['Memphis', 'Vancouver Grizzlies'],
    'New Orleans Pelicans': ['New Orleans', 'New Orleans Hornets'],
    'Charlotte Hornets': ['Charlotte', 'Charlotte Bobcats'],
    'Washington Wizards': ['Washington', 'Washington Bullets'],
    'Los Angeles Clippers': ['Buffalo Braves'],
  };
  for (const [label, aliases] of Object.entries(al)) addAliases(p, label, aliases);
  removeAlias(p, 'Oklahoma City Thunder', 'Seattle SuperSonics'); // collides with dunya_sehri "Seattle"-area alias check
  record(id, 'Franchise founding years re-checked: Spurs 1967 (ABA origin), Hornets 1988', 'https://en.wikipedia.org/wiki/San_Antonio_Spurs ; https://en.wikipedia.org/wiki/Charlotte_Hornets');
  fs.writeFileSync(path.join(POOL_DIR, id + '.js'), emitPool(id, p), 'utf8');
}

// ---------- dk_sampiyon (closed, 8 World Cup winners; 2026 Spain title re-verified) ----------
{
  const id = 'dk_sampiyon';
  const p = loadPool(id);
  addSource(p, 'wikipedia');
  const al = {
    'Uruguay': ['Urugvay'],
    'İtalya': ['Italy', 'Italya'],
    'Almanya': ['Germany', 'Alman', 'Almanya FR'],
    'Brezilya': ['Brazil', 'Brasil'],
    'İngiltere': ['England', 'Ingiltere'],
    'Arjantin': ['Argentina'],
    'Fransa': ['France'],
    'İspanya': ['Spain', 'Ispanya'],
  };
  for (const [label, aliases] of Object.entries(al)) addAliases(p, label, aliases);
  record(id, 'Spain 2026 champion (1-0 Argentina, 2026-07-19); 8 winners closed set', 'https://abcnews.com/culture/story/spain-argentina-win-2026-world-cup-134824556 ; https://www.npr.org/2026/07/19/nx-s1-5899071/2026-world-cup-fifa-argentina-spain-final-championship');
  fs.writeFileSync(path.join(POOL_DIR, id + '.js'), emitPool(id, p), 'utf8');
}

// ---------- turk_muzik_grubu (open set; founding years from tr.wikipedia) ----------
{
  const id = 'turk_muzik_grubu';
  const p = loadPool(id);
  addSource(p, 'wikipedia');
  const newRows = [
    ['Kurtalan Ekspres', ['Kurtalan', 'Barış Manço ve Kurtalan Ekspres'], 1972, 'tr:Kurtalan Ekspres', 0, 0],
    ['Replikas', ['Replika'], 1993, 'tr:Replikas', 0, 0],
    ['Grup Yorum', ['Yorum Grubu'], 1985, 'tr:Grup Yorum', 0, 0],
    ['Baba Zula', ['BabaZula'], 1996, 'tr:Baba Zula', 0, 0],
    ['Bulutsuzluk Özlemi', ['BÖ', 'Bulutsuzluk Ozlemi'], 1984, 'tr:Bulutsuzluk Özlemi', 0, 0],
    ['Kardeş Türküler', ['Kardes Turkuler', 'Kardeş Türkü'], 1993, 'tr:Kardeş Türküler', 0, 0],
  ];
  for (const r of newRows) addRow(p, r);
  record(id, 'Kurtalan Ekspres 1972, Replikas 1993, Grup Yorum 1985, Baba Zula 1996, Bulutsuzluk Özlemi 1984, Kardeş Türküler 1993', 'https://tr.wikipedia.org/wiki/Kurtalan_Ekspres ; /Replikas ; /Grup_Yorum ; /Baba_Zula ; /Bulutsuzluk_Özlemi ; /Kardeş_Türküler');
  fs.writeFileSync(path.join(POOL_DIR, id + '.js'), emitPool(id, p), 'utf8');
}

fs.writeFileSync(SOURCES_OUT, JSON.stringify(SOURCES, null, 2) + '\n', 'utf8');
console.log('C7a done:', Object.keys(SOURCES).join(', '));
