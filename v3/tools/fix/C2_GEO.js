#!/usr/bin/env node
'use strict';

/**
 * Deterministic, idempotent completeness pass for C2_GEO pools:
 *   ulke, baskent, dunya_sehri, ada, dag, nehir, deniz_okyanus, dunya_harikasi, takimyildiz
 * Also writes v3/rev/agy/C2_GEO_sources.json.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const POOL_DIR = path.join(ROOT, 'v3', 'data', 'pool');
const SOURCES_PATH = path.join(ROOT, 'v3', 'rev', 'agy', 'C2_GEO_sources.json');
const matcher = require(path.join(ROOT, 'v3', 'matcher.js'));

const nf = (s) => matcher.normFold(s || '');
const comp = (s) => nf(s).replace(/\s+/g, '');
const GENERIC = new Set([
  'sehir', 'sarki', 'film', 'dizi', 'oyun', 'dil', 'ulke', 'adam',
  'kral', 'sultan', 'bey', 'pasa', 'han', 'sah', 'gunes', 'avrupa', 'turk'
]);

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
  const keys = Object.keys(data).filter((k) => k !== 'rows');
  if (compact) {
    const headerParts = keys.map((k) => `${k}:${JSON.stringify(data[k])}`);
    const head = `(function(r){(r.PUSULLA_POOLS=r.PUSULLA_POOLS||{})[${JSON.stringify(poolId)}]={${headerParts.join(',')},rows:[`;
    const rowLines = data.rows.map((r) => JSON.stringify(r));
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

function buildIndex(rows) {
  const keyOwner = new Map();
  const tokenCount = new Map();
  rows.forEach((r, idx) => {
    const lk = nf(r[0]);
    new Set(lk.split(' ')).forEach((t) => {
      if (t) tokenCount.set(t, (tokenCount.get(t) || 0) + 1);
    });
    const all = [r[0], ...(r[1] || [])];
    for (const s of all) {
      const k = nf(s);
      if (!k) continue;
      for (const kk of new Set([k, k.replace(/\s+/g, '')])) {
        if (!keyOwner.has(kk)) keyOwner.set(kk, idx);
      }
    }
  });
  return { keyOwner, tokenCount };
}

function isSafeAlias(alias, rowIdx, label, idx) {
  const k = nf(alias);
  if (!k || k.replace(/\s+/g, '').length < 2) return false;
  const c = k.replace(/\s+/g, '');
  if (idx.keyOwner.has(k) || idx.keyOwner.has(c)) return false;
  const toks = k.split(' ');
  const labelToks = nf(label).split(' ');
  if (toks.length === 1 && labelToks.length > 1) {
    const n = (idx.tokenCount.get(k) || 0) - (labelToks.includes(k) ? 1 : 0);
    if (GENERIC.has(k) || k.length <= 2 || n >= 2) return false;
  }
  return true;
}

function registerAlias(alias, rowIdx, idx) {
  const k = nf(alias);
  for (const kk of new Set([k, k.replace(/\s+/g, '')])) {
    idx.keyOwner.set(kk, rowIdx);
  }
}

function applyPoolEdits(poolId, { aliasMap = {}, newRows = [], setClosed = null, setExpect = null }) {
  const { filePath, raw, eol, compact, data } = loadPool(poolId);
  const rowsBefore = data.rows.length;
  let aliasesAdded = 0;
  let rowsAdded = 0;

  if (setClosed !== null) data.closed = setClosed;
  if (setExpect !== null) data.expect = setExpect;

  // Build index first
  const idx = buildIndex(data.rows);

  // Add new rows first so tokenCount & keyOwner include all labels before adding aliases
  const pendingNew = [];
  for (const item of newRows) {
    const [label, aliases, src] = item;
    const lk = nf(label);
    const lc = comp(label);
    if (!lk || lk.replace(/\s+/g, '').length < 2) continue;
    if (idx.keyOwner.has(lk) || idx.keyOwner.has(lc)) {
      // Already exists: merge any safe aliases onto existing owner row
      const ownerIdx = idx.keyOwner.has(lk) ? idx.keyOwner.get(lk) : idx.keyOwner.get(lc);
      if (aliases && aliases.length) {
        const ownerLabel = data.rows[ownerIdx][0];
        if (!aliasMap[ownerLabel]) aliasMap[ownerLabel] = [];
        for (const a of aliases) aliasMap[ownerLabel].push(a);
      }
      continue;
    }
    const rowIdx = data.rows.length;
    data.rows.push([label, [], null, src || 'm', 0, 0]);
    rowsAdded++;
    for (const kk of new Set([lk, lc])) idx.keyOwner.set(kk, rowIdx);
    new Set(lk.split(' ')).forEach((t) => {
      if (t) idx.tokenCount.set(t, (idx.tokenCount.get(t) || 0) + 1);
    });
    if (aliases && aliases.length) pendingNew.push([rowIdx, label, aliases]);
  }

  // Add aliases for newly added rows
  for (const [rowIdx, label, aliases] of pendingNew) {
    for (const a of aliases) {
      if (isSafeAlias(a, rowIdx, label, idx)) {
        data.rows[rowIdx][1].push(a);
        registerAlias(a, rowIdx, idx);
        aliasesAdded++;
      }
    }
  }

  // Add aliases for existing rows (keyed by exact label)
  const labelToIdx = new Map();
  data.rows.forEach((r, i) => labelToIdx.set(r[0], i));
  for (const [label, aliases] of Object.entries(aliasMap)) {
    const rowIdx = labelToIdx.get(label);
    if (rowIdx === undefined) continue;
    for (const a of aliases) {
      if (isSafeAlias(a, rowIdx, label, idx)) {
        data.rows[rowIdx][1].push(a);
        registerAlias(a, rowIdx, idx);
        aliasesAdded++;
      }
    }
  }

  const next = serializePool(poolId, data, eol, compact);
  const changed = next !== raw;
  if (changed) fs.writeFileSync(filePath, next, 'utf8');
  const size = fs.statSync(filePath).size;
  return { poolId, rowsBefore, rowsAfter: data.rows.length, rowsAdded, aliasesAdded, size, changed };
}

// ============================================================================
// 1. ULKE (195 closed) — Turkish + English/common aliases
// ============================================================================
const ULKE_ALIASES = {
  'Amerika Birleşik Devletleri': ['USA', 'United States', 'US'],
  'Birleşik Krallık': ['İngiltere', 'UK', 'United Kingdom', 'Büyük Britanya', 'Britanya', 'England'],
  'Türkiye': ['Turkey', 'TC'],
  'Fildişi Sahili': ["Côte d'Ivoire", "Cote d'Ivoire", 'Ivory Coast'],
  'Cabo Verde': ['Yeşil Burun', 'Cape Verde'],
  'Myanmar': ['Burma', 'Birmanya'],
  'Esvatini': ['Swaziland', 'Eswatini'],
  'Doğu Timor': ['Timor-Leste', 'East Timor'],
  'Çekya': ['Czechia', 'Czech Republic'],
  'Bosna Hersek': ['Bosna-Hersek', 'Bosnia', 'Bosnia and Herzegovina'],
  'Birleşik Arap Emirlikleri': ['UAE', 'United Arab Emirates'],
  'Hollanda Krallığı': ['Netherlands', 'Holland'],
  'Güney Kore': ['South Korea'],
  'Kuzey Kore': ['North Korea'],
  'Kuzey Makedonya': ['North Macedonia'],
  'Kongo Demokratik Cumhuriyeti': ['DRC', 'DR Congo', 'Demokratik Kongo'],
  'Kongo': ['Congo', 'Republic of the Congo'],
  'Orta Afrika Cumhuriyeti': ['OAC', 'Central African Republic'],
  'São Tomé ve Príncipe': ['Sao Tome ve Principe', 'Sao Tome'],
  'Saint Kitts ve Nevis': ['St. Kitts ve Nevis', 'St Kitts and Nevis'],
  'Saint Lucia': ['St. Lucia', 'St Lucia'],
  'Saint Vincent ve Grenadinler': ['St. Vincent ve Grenadinler', 'Saint Vincent'],
  'Trinidad ve Tobago': ['Trinidad', 'Trinidad and Tobago'],
  'Antigua ve Barbuda': ['Antigua', 'Antigua and Barbuda'],
  'Vatikan': ['Vatikan Şehir Devleti', 'Vatican', 'Vatican City'],
  'Almanya': ['Germany', 'Deutschland'],
  'Fransa': ['France'],
  'İtalya': ['Italy'],
  'İspanya': ['Spain', 'Espana'],
  'Rusya': ['Russia'],
  'Çin Halk Cumhuriyeti': ['China'],
  'Japonya': ['Japan'],
  'Brezilya': ['Brazil'],
  'Mısır': ['Egypt'],
  'Yunanistan': ['Greece'],
  'İsveç': ['Sweden'],
  'İsviçre': ['Switzerland'],
  'Norveç': ['Norway'],
  'Danimarka': ['Denmark'],
  'Finlandiya': ['Finland'],
  'Polonya': ['Poland'],
  'Avusturya': ['Austria'],
  'Avustralya': ['Australia'],
  'Belçika': ['Belgium'],
  'Portekiz': ['Portugal'],
  'Macaristan': ['Hungary'],
  'Romanya': ['Romania'],
  'Bulgaristan': ['Bulgaria'],
  'Hırvatistan': ['Croatia'],
  'Sırbistan': ['Serbia'],
  'Karadağ': ['Montenegro'],
  'Arnavutluk': ['Albania'],
  'Gürcistan': ['Georgia'],
  'Ermenistan': ['Armenia'],
  'Azerbaycan': ['Azerbaijan'],
  'Hindistan': ['India'],
  'Endonezya': ['Indonesia'],
  'Suudi Arabistan': ['Saudi Arabia'],
  'Güney Afrika': ['South Africa'],
  'Cezayir': ['Algeria'],
  'Fas': ['Morocco'],
  'Tunus': ['Tunisia'],
  'Ürdün': ['Jordan'],
  'Lübnan': ['Lebanon'],
  'Suriye': ['Syria'],
  'Irak': ['Iraq'],
  'İsrail': ['Israel'],
  'Filistin': ['Palestine'],
  'Kıbrıs': ['Cyprus'],
  'İrlanda': ['Ireland'],
  'İzlanda': ['Iceland'],
  'Yeni Zelanda': ['New Zealand'],
  'Kanada': ['Canada'],
  'Meksika': ['Mexico'],
  'Arjantin': ['Argentina'],
  'Şili': ['Chile'],
  'Kolombiya': ['Colombia'],
  'Küba': ['Cuba'],
  'Kamboçya': ['Cambodia'],
  'Tayland': ['Thailand'],
  'Filipinler': ['Philippines'],
  'Malezya': ['Malaysia'],
  'Singapur': ['Singapore'],
  'Moğolistan': ['Mongolia'],
  'Özbekistan': ['Uzbekistan'],
  'Kazakistan': ['Kazakhstan'],
  'Kırgızistan': ['Kyrgyzstan'],
  'Türkmenistan': ['Turkmenistan'],
  'Tacikistan': ['Tajikistan'],
  'Afganistan': ['Afghanistan'],
  'Bangladeş': ['Bangladesh'],
  'Umman': ['Oman'],
  'Katar': ['Qatar'],
  'Kuveyt': ['Kuwait'],
  'Bahreyn': ['Bahrain'],
  'Etiyopya': ['Ethiopia'],
  'Nijerya': ['Nigeria'],
  'Kamerun': ['Cameroon'],
  'Gana': ['Ghana'],
  'Ukrayna': ['Ukraine'],
  'Litvanya': ['Lithuania'],
  'Letonya': ['Latvia'],
  'Estonya': ['Estonia'],
  'Slovakya': ['Slovakia'],
  'Slovenya': ['Slovenia'],
  'Lüksemburg': ['Luxembourg'],
  'Lihtenştayn': ['Liechtenstein'],
  'Monako': ['Monaco'],
  'Kosta Rika': ['Costa Rica'],
  'Nikaragua': ['Nicaragua'],
  'Ekvador': ['Ecuador'],
  'Bolivya': ['Bolivia'],
  'Jamaika': ['Jamaica'],
  'Bahamalar': ['Bahamas'],
  'Dominik Cumhuriyeti': ['Dominican Republic'],
  'Maldivler': ['Maldives'],
  'Seyşeller': ['Seychelles'],
  'Komorlar': ['Comoros'],
  'Cibuti': ['Djibouti'],
  'Eritre': ['Eritrea'],
  'Moritanya': ['Mauritania'],
  'Mozambik': ['Mozambique'],
  'Madagaskar': ['Madagascar'],
  'Tanzanya': ['Tanzania'],
  'Zambiya': ['Zambia'],
  'Zimbabve': ['Zimbabwe'],
  'Namibya': ['Namibia'],
  'Botsvana': ['Botswana'],
  'Gambiya': ['Gambia'],
  'Gine': ['Guinea'],
  'Gine-Bissau': ['Guinea-Bissau'],
  'Ekvator Ginesi': ['Equatorial Guinea'],
  'Liberya': ['Liberia'],
  'Ruanda': ['Rwanda'],
  'Somali': ['Somalia'],
  'Güney Sudan': ['South Sudan'],
  'Çad': ['Chad'],
  'Nijer': ['Niger'],
  'Malavi': ['Malawi'],
  'Papua Yeni Gine': ['Papua New Guinea'],
  'Solomon Adaları': ['Solomon Islands'],
  'Marshall Adaları': ['Marshall Islands'],
  'Mikronezya': ['Micronesia']
};

// ============================================================================
// 2. BASKENT (195 closed, verified current to 2026-11)
// ============================================================================
const BASKENT_ALIASES = {
  'Cakarta': ['Jakarta'],
  'Ciudad de la Paz': ['Djibloho', 'Malabo'],
  'Sri Jayawardenapura-Kotte': ['Kolombo', 'Colombo'],
  'Mbabane': ['Lobamba'],
  'Yamoussoukro': ['Yamusukro', 'Abidjan'],
  'Pekin': ['Beijing'],
  'Moskova': ['Moscow'],
  'Londra': ['London'],
  'Roma': ['Rome'],
  'Atina': ['Athens'],
  'Viyana': ['Vienna'],
  'Kahire': ['Cairo'],
  'Varşova': ['Warsaw'],
  'Lizbon': ['Lisbon'],
  'Prag': ['Prague'],
  'Budapeşte': ['Budapest'],
  'Kiev': ['Kyiv', 'Kıyiv'],
  'Bükreş': ['Bucharest'],
  'Üsküp': ['Skopje'],
  'Sofya': ['Sofia'],
  'Kopenhag': ['Copenhagen'],
  'Saraybosna': ['Sarajevo'],
  'Brüksel Şehri': ['Brussels'],
  'Lefkoşa': ['Nicosia'],
  'Bakü': ['Baku'],
  'Tiflis': ['Tbilisi'],
  'Erivan': ['Yerevan'],
  'Meksiko': ['Mexico City', 'Meksiko City'],
  'Yeni Delhi': ['New Delhi', 'Delhi'],
  'Kudüs': ['Jerusalem'],
  'Bağdat': ['Baghdad'],
  'Tahran': ['Tehran'],
  'Şam': ['Damascus'],
  'Beyrut': ['Beirut'],
  'Riyad': ['Riyadh'],
  'Abu Dabi': ['Abu Dhabi'],
  'Maskat': ['Muscat'],
  'Seul': ['Seoul'],
  'Dakka': ['Dhaka'],
  'Katmandu': ['Kathmandu'],
  'Kabil': ['Kabul'],
  'Taşkent': ['Tashkent'],
  'Bişkek': ['Bishkek'],
  'Duşanbe': ['Dushanbe'],
  'Aşkabat': ['Ashgabat'],
  'Ulan Batur': ['Ulaanbaatar'],
  'Belgrad': ['Belgrade'],
  'Cezayir': ['Algiers'],
  'Tunus': ['Tunis'],
  'Trablus': ['Tripoli'],
  'Hartum': ['Khartoum'],
  'Mogadişu': ['Mogadishu'],
  'Nuakşot': ['Nouakchott'],
  'Akra': ['Accra'],
  'Kinşasa': ['Kinshasa'],
  'Güney Tarava': ['Tarava', 'South Tarawa', 'Tarawa'],
  'Singapur': ['Singapore'],
  'Kuveyt': ['Kuwait City'],
  'Cibuti': ['Djibouti'],
  'Tiran': ['Tirana'],
  'Monako': ['Monaco'],
  'Vatikan': ['Vatican City', 'Vatikan Şehri'],
  'Podgorica': ['Podgoritsa'],
  'Ljubljana': ['Lübliyana'],
  'Bandar Seri Begavan': ['Bandar Seri Begawan'],
  'Panama': ['Panama City'],
  'Guatemala': ['Guatemala City', 'Guatemala Şehri'],
  'Encemine': ["N'Djamena", 'Ndjamena'],
  "Sana'a": ['Sana', 'Sanaa'],
  'Brasília': ['Brasilia'],
  'Asunción': ['Asuncion'],
  'San José': ['San Jose'],
  'São Tomé': ['Sao Tome'],
  'Lomé': ['Lome'],
  'Malé': ['Male'],
  'Yaoundé': ['Yaunde'],
  'Gietaga': ['Bujumbura']
};

// ============================================================================
// 3. DUNYA_SEHRI (open, < 245 KB) — ensure top 500+ world cities + Turkish & global tourist cities
// ============================================================================
const SEHRI_ALIASES = {
  'Prag': ['Prague'],
  'Belgrad': ['Belgrade'],
  'Lahor': ['Lahore'],
  'Brasília': ['Brasilia'],
  'Asunción': ['Asuncion'],
  'San José': ['San Jose'],
  'São Tomé': ['Sao Tome'],
  'Lomé': ['Lome'],
  'Malé': ['Male'],
  'Mogadişu': ['Mogadishu'],
  'Nuakşot': ['Nouakchott'],
  'Encemine': ["N'Djamena", 'Ndjamena'],
  "Sana'a": ['Sana', 'Sanaa'],
  'Panama': ['Panama City'],
  'Guatemala': ['Guatemala City'],
  'Marakeş': ['Marrakesh', 'Marrakech'],
  'Musul': ['Mosul'],
  'Gize': ['Giza'],
  'Cartagena de Indias': ['Cartagena'],
  'Pretoria': ['Tshwane'],
  'Durban': ['eThekwini'],
  'Ho Chi Minh': ['Saygon'],
  'Quebec City': ['Quebec', 'Kebek'],
  'São Paulo': ['Sao Paulo'],
  'Montréal': ['Montreal'],
  'Kraków': ['Krakow', 'Krakov'],
  'Gdańsk': ['Gdansk'],
  'Málaga': ['Malaga'],
  'Medellín': ['Medellin'],
  'Cancún': ['Cancun']
};

const SEHRI_NEW = [
  // Missing million-plus cities from Wikipedia List of cities with over 1 million inhabitants
  ['Surabaya', [], 'm'],
  ['Bandung', [], 'm'],
  ['Medan', [], 'm'],
  ['Bekasi', [], 'm'],
  ['Tangerang', [], 'm'],
  ['Depok', [], 'm'],
  ['Semarang', [], 'm'],
  ['Palembang', [], 'm'],
  ['Makassar', [], 'm'],
  ['South Tangerang', ['Güney Tangerang'], 'm'],
  ['Batam', [], 'm'],
  ['Bandar Lampung', [], 'm'],
  ['Bogor', [], 'm'],
  ['İnçon', ['Incheon'], 'm'],
  ['Yongin', [], 'm'],
  ['Hwaseong', [], 'm'],
  ['Meşhed', ['Mashhad'], 'm'],
  ['Şiraz', ['Shiraz'], 'm'],
  ['Tebriz', ['Tabriz'], 'm'],
  ['Kerec', ['Karaj'], 'm'],
  ['Kum', ['Qom'], 'm'],
  ['Zhengzhou', [], 'm'],
  ['Changsha', [], 'm'],
  ['Changchun', [], 'm'],
  ['Urumçi', ['Ürümqi', 'Urumqi'], 'm'],
  ['Linyi', [], 'm'],
  ['Hohhot', [], 'm'],
  ['Handan', [], 'm'],
  ["Huai'an", ['Huaian'], 'm'],
  ['Kunshan', [], 'm'],
  ['Yiwu', [], 'm'],
  ['Xingtai', [], 'm'],
  ['Cixi', [], 'm'],
  ['Jinjiang', [], 'm'],
  ['Shangrao', [], 'm'],
  ['Jiangyin', [], 'm'],
  ['Heze', [], 'm'],
  ['Changshu', [], 'm'],
  ['Qingyuan', [], 'm'],
  ['Luzhou', [], 'm'],
  ['Suqian', [], 'm'],
  ['Wanzhou', [], 'm'],
  ['Zhangjiagang', [], 'm'],
  ['Yuyao', [], 'm'],
  ["Rui'an", ['Ruian'], 'm'],
  ['Yeni Taipei', ['New Taipei City', 'New Taipei'], 'm'],
  ['Kaohsiung', [], 'm'],
  ['Faysalabad', ['Faisalabad'], 'm'],
  ['Peşaver', ['Peshawar'], 'm'],
  ['Çitagong', ['Chittagong', 'Chattogram'], 'm'],
  ['Gazipur', [], 'm'],
  ['Indore', [], 'm'],
  ['Visakhapatnam', [], 'm'],
  ['Ludhiana', [], 'm'],
  ['Pimpri-Chinchwad', [], 'm'],
  ['Amritsar', [], 'm'],
  ['Hubli-Dharwad', [], 'm'],
  ['Kalyan-Dombivli', [], 'm'],
  ['Vasai-Virar', [], 'm'],
  ['Mysore', ['Mysuru'], 'm'],
  ['Aurangabad', [], 'm'],
  ['Howrah', [], 'm'],
  ['Quezon City', [], 'm'],
  ['Davao City', ['Davao'], 'm'],
  ['Caloocan', [], 'm'],
  ['Zamboanga City', [], 'm'],
  ['Can Tho', [], 'm'],
  ['Fortaleza', [], 'm'],
  ['Salvador', ['Salvador da Bahia'], 'm'],
  ['Rosario', [], 'm'],
  ['San Antonio', [], 'm'],
  ['Jacksonville', [], 'm'],
  ['Puebla', [], 'm'],
  ['Ecatepec de Morelos', ['Ecatepec'], 'm'],
  ['Nezahualcóyotl', ['Nezahualcoyotl'], 'm'],
  ['Şarika', ['Sharjah'], 'm'],
  ['Kawasaki', [], 'm'],
  ['Sendai', [], 'm'],
  ['Harkiv', ['Kharkiv', 'Harkov'], 'm'],
  ['Odessa', ['Odesa'], 'm'],
  ['Nijni Novgorod', ['Nizhny Novgorod'], 'm'],
  ['Çelyabinsk', ['Chelyabinsk'], 'm'],
  ['Ufa', [], 'm'],
  ['Voronej', ['Voronezh'], 'm'],
  ['Çimkent', ['Shymkent'], 'm'],
  ['Fes', ['Fès', 'Fez'], 'm'],
  ['Mbuji-Mayi', [], 'm'],
  ['Bukavu', [], 'm'],
  ['Tshikapa', [], 'm'],
  ['Touba', [], 'm'],
  ['Ekurhuleni', [], 'm'],
  ['Nelson Mandela Bay', ['Port Elizabeth', 'Gqeberha'], 'm'],
  ['Khartoum Bahri', [], 'm'],
  ['Shubra El Kheima', [], 'm'],
  ['Santo Domingo Este', [], 'm'],
  ['Barquisimeto', ['Iribarren'], 'm'],
  // Major European / global / Turkish tourist & cultural cities
  ['Bologna', ['Bolonya'], 'm'],
  ['Bilbao', [], 'm'],
  ['Granada', [], 'm'],
  ['Málaga', ['Malaga'], 'm'],
  ['Utrecht', [], 'm'],
  ['Dubrovnik', [], 'm'],
  ['Soçi', ['Sochi'], 'm'],
  ['Medellín', ['Medellin'], 'm'],
  ['Verona', [], 'm'],
  ['Pisa', [], 'm'],
  ['Palma de Mallorca', ['Palma'], 'm'],
  ['Cannes', [], 'm'],
  ['Brugge', ['Bruges'], 'm'],
  ['Gent', ['Ghent'], 'm'],
  ['Anvers', ['Antwerp', 'Antwerpen'], 'm'],
  ['Strazburg', ['Strasbourg'], 'm'],
  ['Nürnberg', ['Nuremberg'], 'm'],
  ['Heidelberg', [], 'm'],
  ['Innsbruck', [], 'm'],
  ['Lozan', ['Lausanne'], 'm'],
  ['Lviv', [], 'm'],
  ['Batum', ['Batumi'], 'm'],
  ['Gence', ['Ganja'], 'm'],
  ['Semerkant', ['Samarkand'], 'm'],
  ['Buhara', ['Bukhara'], 'm'],
  ['Şarm el-Şeyh', ['Sharm El Sheikh', 'Şarm El Şeyh'], 'm'],
  ['Hurghada', ['Hurgada'], 'm'],
  ['Luksor', ['Luxor'], 'm'],
  ['Mekke', ['Mecca'], 'm'],
  ['Medine', ['Medina'], 'm'],
  ['Kerbela', ['Karbala'], 'm'],
  ['Necef', ['Najaf'], 'm'],
  ['Erbil', ['Hewler'], 'm'],
  ['Honolulu', [], 'm'],
  ['Cancún', ['Cancun'], 'm'],
  ['Cusco', ['Cuzco'], 'm'],
  ['Valparaíso', ['Valparaiso'], 'm'],
  ['Acapulco', [], 'm'],
  ['Nara', [], 'm'],
  ['Hiroşima', ['Hiroshima'], 'm'],
  ['Nagasaki', [], 'm'],
  ['Phuket', [], 'm'],
  ['Chiang Mai', [], 'm'],
  ['Denpasar', [], 'm'],
  ['Cebu', ['Cebu City'], 'm'],
  ['Gold Coast', [], 'm'],
  ['Queenstown', [], 'm'],
  // Major Turkish resort / district cities players often type
  ['Bodrum', [], 'm'],
  ['Marmaris', [], 'm'],
  ['Fethiye', [], 'm'],
  ['Alanya', [], 'm'],
  ['Kuşadası', [], 'm'],
  ['Çeşme', [], 'm'],
  ['Kaş', [], 'm'],
  ['Ayvalık', [], 'm'],
  ['Datça', [], 'm'],
  ['Ürgüp', [], 'm'],
  ['Safranbolu', [], 'm'],
  ['İskenderun', [], 'm'],
  ['Tarsus', [], 'm'],
  ['Bandırma', [], 'm'],
  ['Gebze', [], 'm'],
  ['Çorlu', [], 'm'],
  ['Didim', [], 'm']
];

// ============================================================================
// 4. ADA (open) — Turkish + Aegean/Mediterranean + major world islands
// ============================================================================
const ADA_NEW = [
  // Turkish islands
  ['Marmara Adası', [], 'm'],
  ['Avşa Adası', ['Avşa', 'Türkeli Adası'], 'm'],
  ['Paşalimanı Adası', ['Paşalimanı'], 'm'],
  ['Ekinlik Adası', ['Ekinlik'], 'm'],
  ['Sedef Adası', ['Sedefadası'], 'm'],
  ['Yassıada', ['Demokrasi ve Özgürlükler Adası'], 'm'],
  ['Sivriada', [], 'm'],
  ['Kaşık Adası', ['Kaşıkadası'], 'm'],
  ['Tavşan Adası', [], 'm'],
  ['Cunda Adası', ['Cunda', 'Alibey Adası'], 'm'],
  ['Uzunada', [], 'm'],
  ['Akdamar Adası', ['Akdamar'], 'm'],
  ['Kekova', ['Kekova Adası'], 'm'],
  ['Giresun Adası', [], 'm'],
  ['Kefken Adası', [], 'm'],
  ['Çarpanak Adası', ['Çarpanak'], 'm'],
  ['Adır Adası', [], 'm'],
  ['Sedir Adası', ['Kleopatra Adası'], 'm'],
  ['Karaada', [], 'm'],
  ['Orak Adası', [], 'm'],
  ['Gemiler Adası', [], 'm'],
  ['Şövalye Adası', [], 'm'],
  // Aegean & Mediterranean
  ['Midilli', ['Midilli Adası', 'Lesbos', 'Lesvos'], 'm'],
  ['Sakız Adası', ['Sakız', 'Chios'], 'm'],
  ['Sisam', ['Sisam Adası', 'Samos'], 'm'],
  ['İstanköy', ['Kos', 'Kos Adası'], 'm'],
  ['Meis', ['Meis Adası', 'Kastellorizo'], 'm'],
  ['Santorini', ['Thira'], 'm'],
  ['Mikonos', ['Mykonos'], 'm'],
  ['Korfu', ['Corfu', 'Kerkyra'], 'm'],
  ['Eğriboz', ['Eğriboz Adası', 'Euboea'], 'm'],
  ['Taşoz', ['Taşoz Adası', 'Thasos'], 'm'],
  ['Semadirek', ['Samothrace'], 'm'],
  ['Limni', ['Limni Adası', 'Lemnos'], 'm'],
  ['Naksos', ['Naxos'], 'm'],
  ['Paros', [], 'm'],
  ['Zakintos', ['Zakynthos'], 'm'],
  ['Kefalonya', ['Kefalonia'], 'm'],
  ['Patmos', ['Batnoz'], 'm'],
  ['Simi', ['Sömbeki'], 'm'],
  ['Malta', ['Malta Adası'], 'm'],
  ['Gozo', [], 'm'],
  ['Mayorka', ['Mallorca'], 'm'],
  ['Minorka', ['Menorca'], 'm'],
  ['İbiza', ['Ibiza'], 'm'],
  ['Kapri', ['Capri'], 'm'],
  ['Elba', ['Elba Adası'], 'm'],
  ['Cerbe', ['Cerbe Adası', 'Djerba'], 'm'],
  // Major world islands
  ['Yeni Gine', ['New Guinea'], 'm'],
  ['Borneo', ['Borneo Adası'], 'm'],
  ['Sumatra', ['Sumatra Adası'], 'm'],
  ['Java', ['Cava', 'Cava Adası'], 'm'],
  ['Sulawesi', ['Celebes'], 'm'],
  ['Honşu', ['Honshu'], 'm'],
  ['Hokkaido', [], 'm'],
  ['Kyushu', ['Kyuşu'], 'm'],
  ['Shikoku', ['Şikoku'], 'm'],
  ['Okinawa', [], 'm'],
  ['Baffin Adası', ['Baffin'], 'm'],
  ['Victoria Adası', [], 'm'],
  ['Ellesmere Adası', [], 'm'],
  ['Newfoundland', [], 'm'],
  ['Vancouver Adası', [], 'm'],
  ['İrlanda', ['İrlanda Adası', 'Ireland'], 'm'],
  ['Tazmanya', ['Tazmanya Adası', 'Tasmania'], 'm'],
  ['Kuzey Adası', ['North Island'], 'm'],
  ['Güney Adası', ['South Island'], 'm'],
  ['Sri Lanka', ['Seylan', 'Seylan Adası'], 'm'],
  ['Tayvan', ['Taiwan', 'Formoza'], 'm'],
  ['Luzon', [], 'm'],
  ['Mindanao', [], 'm'],
  ['Hainan', [], 'm'],
  ['Sahalin', ['Sakhalin'], 'm'],
  ['Hispanyola', ['Hispaniola'], 'm'],
  ['Jamaika', ['Jamaica'], 'm'],
  ['Porto Riko', ['Puerto Rico'], 'm'],
  ['Trinidad', [], 'm'],
  ['Barbados', [], 'm'],
  ['Aruba', [], 'm'],
  ['Curaçao', ['Curacao'], 'm'],
  ['Hawaii', ['Hawaii Adası'], 'm'],
  ['Oahu', [], 'm'],
  ['Maui', [], 'm'],
  ['Tahiti', [], 'm'],
  ['Bora Bora', [], 'm'],
  ['Viti Levu', ['Fiji'], 'm'],
  ['Paskalya Adası', ['Easter Island', 'Rapa Nui'], 'm'],
  ['Galapagos Adaları', ['Galapagos', 'Galápagos'], 'm'],
  ['Tenerife', [], 'm'],
  ['Gran Canaria', [], 'm'],
  ['Lanzarote', [], 'm'],
  ['Madeira', [], 'm'],
  ['Zanzibar', ['Unguja'], 'm'],
  ['Mauritius', [], 'm'],
  ['Réunion', ['Reunion'], 'm'],
  ['Sokotra', ['Socotra'], 'm'],
  ['Phuket', ['Phuket Adası'], 'm'],
  ['Manhattan', [], 'm'],
  ['Long Island', [], 'm'],
  ['Alcatraz', ['Alcatraz Adası'], 'm'],
  ['Robben Adası', [], 'm'],
  ['Saint Helena', ['St. Helena'], 'm'],
  ['Falkland Adaları', ['Malvinas'], 'm'],
  ['Tierra del Fuego', ['Ateş Toprakları'], 'm'],
  ['Svalbard', ['Spitsbergen'], 'm'],
  ['Faroe Adaları', [], 'm'],
  ['Gotland', [], 'm'],
  ['Man Adası', ['Isle of Man'], 'm'],
  ['Wight Adası', ['Isle of Wight'], 'm'],
  ['Skye Adası', ['Isle of Skye'], 'm'],
  ['Maldivler', [], 'm'],
  ['Seyşeller', [], 'm'],
  ['Bahamalar', [], 'm'],
  ['Singapur Adası', [], 'm']
];

// ============================================================================
// 5. DAG (open) — Turkish + World famous peaks, volcanoes, ranges
// ============================================================================
const DAG_NEW = [
  // Turkish mountains & ranges
  ['Tendürek Dağı', ['Tendürek'], 'm'],
  ['Küçük Ağrı Dağı', ['Küçük Ağrı'], 'm'],
  ['Aladağlar', ['Aladağ'], 'm'],
  ['Bolkar Dağları', ['Bolkar'], 'm'],
  ['Demirkazık Dağı', ['Demirkazık'], 'm'],
  ['Medetsiz', [], 'm'],
  ['Kızlarsivrisi', ['Kızlar Sivrisi'], 'm'],
  ['Beydağları', ['Bey Dağları'], 'm'],
  ['Tahtalı Dağı', ['Tahtalı'], 'm'],
  ['Babadağ', [], 'm'],
  ['Spil Dağı', ['Spil'], 'm'],
  ['Bozdağ', ['Bozdağlar'], 'm'],
  ['Murat Dağı', [], 'm'],
  ['Honaz Dağı', ['Honaz'], 'm'],
  ['Sandras Dağı', ['Sandras'], 'm'],
  ['Davraz Dağı', ['Davraz'], 'm'],
  ['Dedegöl Dağı', ['Dedegöl'], 'm'],
  ['Sultan Dağları', [], 'm'],
  ['Elmadağ', [], 'm'],
  ['Köroğlu Dağları', ['Köroğlu'], 'm'],
  ['Küre Dağları', ['Küre'], 'm'],
  ['Canik Dağları', ['Canik'], 'm'],
  ['Zigana Dağı', ['Zigana'], 'm'],
  ['Kop Dağı', [], 'm'],
  ['Yalnızçam Dağları', ['Yalnızçam'], 'm'],
  ['Mescit Dağı', [], 'm'],
  ['Allahuekber Dağları', ['Allahuekber'], 'm'],
  ['Munzur Dağları', ['Munzur'], 'm'],
  ['Mercan Dağları', [], 'm'],
  ['Bingöl Dağları', [], 'm'],
  ['Karacadağ', ['Karaca Dağ'], 'm'],
  ['Nur Dağları', ['Amanos Dağları', 'Amanoslar'], 'm'],
  ['Yıldız Dağları', ['Istranca Dağları', 'Istrancalar'], 'm'],
  ['Ganos Dağı', ['Ganos'], 'm'],
  ['Samanlı Dağları', ['Samanlı'], 'm'],
  ['Kartepe', [], 'm'],
  ['Bolu Dağı', [], 'm'],
  ['Yamanlar Dağı', ['Yamanlar'], 'm'],
  ['Beşparmak Dağları', ['Latmos'], 'm'],
  ['Melendiz Dağı', ['Melendiz'], 'm'],
  ['Karadağ', [], 'm'],
  ['Emir Dağı', ['Emirdağ'], 'm'],
  // World 8000ers, Seven Summits, famous volcanoes, major ranges
  ['Kangchenjunga', ['Kançencunga'], 'm'],
  ['Lhotse', [], 'm'],
  ['Makalu', [], 'm'],
  ['Cho Oyu', ['Ço Oyu'], 'm'],
  ['Dhaulagiri', [], 'm'],
  ['Manaslu', [], 'm'],
  ['Nanga Parbat', [], 'm'],
  ['Annapurna', [], 'm'],
  ['Gasherbrum', ['Gasherbrum I'], 'm'],
  ['Broad Peak', [], 'm'],
  ['Shishapangma', [], 'm'],
  ['Aconcagua', ['Akonkagua'], 'm'],
  ['Denali', ['McKinley Dağı', 'Mount McKinley'], 'm'],
  ['Elbrus Dağı', ['Elbrus', 'Elbruz', 'Elbruz Dağı'], 'm'],
  ['Vinson Dağı', ['Vinson Masifi', 'Mount Vinson'], 'm'],
  ['Puncak Jaya', ['Carstensz Piramidi'], 'm'],
  ['Kosciuszko Dağı', ['Kosciuszko'], 'm'],
  ['Matterhorn', [], 'm'],
  ['Jungfrau', [], 'm'],
  ['Eiger', [], 'm'],
  ['Monte Rosa', [], 'm'],
  ['Grossglockner', [], 'm'],
  ['Zugspitze', [], 'm'],
  ['Etna Yanardağı', ['Etna', 'Etna Dağı'], 'm'],
  ['Vezüv Yanardağı', ['Vezüv', 'Vesuvius', 'Vezüv Dağı'], 'm'],
  ['Stromboli', [], 'm'],
  ['Teide', ['Teide Dağı'], 'm'],
  ['Ben Nevis', [], 'm'],
  ['Snowdon', ['Yr Wyddfa'], 'm'],
  ['Kenya Dağı', ['Mount Kenya'], 'm'],
  ['Toubkal', ['Tubkal'], 'm'],
  ['Sina Dağı', ['Tur Dağı', 'Mount Sinai'], 'm'],
  ['Demavend Dağı', ['Demavend', 'Damavand'], 'm'],
  ['Kazbek Dağı', ['Kazbek'], 'm'],
  ['Rainier Dağı', ['Mount Rainier'], 'm'],
  ['St. Helens Dağı', ['Mount St. Helens'], 'm'],
  ['Whitney Dağı', ['Mount Whitney'], 'm'],
  ['Mauna Kea', [], 'm'],
  ['Mauna Loa', [], 'm'],
  ['Kilauea', [], 'm'],
  ['Krakatau', ['Krakatoa'], 'm'],
  ['Pinatubo', ['Pinatubo Dağı'], 'm'],
  ['Bromo Dağı', ['Bromo'], 'm'],
  ['Merapi', ['Merapi Dağı'], 'm'],
  ['Kinabalu Dağı', ['Kinabalu'], 'm'],
  ['Cook Dağı', ['Mount Cook', 'Aoraki'], 'm'],
  ['Cotopaxi', ['Kotopaksi'], 'm'],
  ['Chimborazo', ['Çimborazo'], 'm'],
  ['Popocatepetl', ['Popocatépetl'], 'm'],
  ['Orizaba', ['Pico de Orizaba'], 'm'],
  ['Huascarán', ['Huascaran'], 'm'],
  ['Fitz Roy', [], 'm'],
  ['Roraima Dağı', ['Roraima'], 'm'],
  ['Masa Dağı', ['Table Mountain'], 'm'],
  ['Kailash Dağı', ['Kailash'], 'm'],
  ['Himalayalar', ['Himalaya Dağları'], 'm'],
  ['Alpler', ['Alp Dağları'], 'm'],
  ['And Dağları', ['Andes'], 'm'],
  ['Kayalık Dağlar', ['Rocky Mountains'], 'm'],
  ['Kafkas Dağları', ['Kafkaslar'], 'm'],
  ['Ural Dağları', ['Urallar'], 'm'],
  ['Pireneler', ['Pirene Dağları'], 'm'],
  ['Karpatlar', ['Karpat Dağları'], 'm'],
  ['Apeninler', ['Apenin Dağları'], 'm'],
  ['Balkan Dağları', [], 'm'],
  ['Apalaş Dağları', ['Appalachian Dağları'], 'm'],
  ['Atlas Dağları', [], 'm'],
  ['Zagros Dağları', ['Zagros'], 'm'],
  ['Hindukuş', ['Hindukuş Dağları'], 'm'],
  ['Pamir Dağları', ['Pamir'], 'm'],
  ['Tanrı Dağları', ['Tien Şan'], 'm'],
  ['Altay Dağları', ['Altaylar'], 'm'],
  ['Karakurum', ['Karakurum Dağları'], 'm']
];

// ============================================================================
// 6. NEHIR (open) — Turkish + World major rivers
// ============================================================================
const NEHIR_NEW = [
  // Turkish rivers
  ['Küçük Menderes', ['Küçük Menderes Nehri'], 'm'],
  ['Bakırçay', ['Bakırçay Nehri'], 'm'],
  ['Susurluk Çayı', ['Susurluk Nehri'], 'm'],
  ['Gönen Çayı', [], 'm'],
  ['Ergene Nehri', ['Ergene'], 'm'],
  ['Filyos Çayı', ['Filyos', 'Yenice Irmağı'], 'm'],
  ['Bartın Çayı', [], 'm'],
  ['Harşit Çayı', ['Harşit'], 'm'],
  ['Melet Irmağı', ['Melet'], 'm'],
  ['Kelkit Çayı', ['Kelkit'], 'm'],
  ['Aras Nehri', ['Aras'], 'm'],
  ['Kura Nehri', ['Kura'], 'm'],
  ['Zap Suyu', ['Büyük Zap', 'Zap Nehri'], 'm'],
  ['Botan Çayı', ['Botan'], 'm'],
  ['Batman Çayı', [], 'm'],
  ['Murat Nehri', [], 'm'],
  ['Karasu Nehri', [], 'm'],
  ['Göksu Nehri', ['Göksu'], 'm'],
  ['Asi Nehri', ['Asi', 'Orontes'], 'm'],
  ['Manavgat Çayı', ['Manavgat Nehri'], 'm'],
  ['Köprüçay', [], 'm'],
  ['Aksu Çayı', [], 'm'],
  ['Dalaman Çayı', ['Dalaman Nehri'], 'm'],
  ['Eşen Çayı', [], 'm'],
  ['Porsuk Çayı', ['Porsuk'], 'm'],
  ['Ankara Çayı', [], 'm'],
  ['Delice Irmağı', [], 'm'],
  ['Tunca Nehri', ['Tunca'], 'm'],
  ['Arda Nehri', ['Arda'], 'm'],
  ['Zamantı Irmağı', ['Zamantı'], 'm'],
  ['Munzur Çayı', ['Munzur Suyu'], 'm'],
  ['Dim Çayı', [], 'm'],
  // Major world rivers
  ['Yangtze', ['Yangçe', 'Yangtze Nehri', 'Gök Irmak'], 'm'],
  ['Sarı Irmak', ['Huang He', 'Yellow River'], 'm'],
  ['Mekong', ['Mekong Nehri'], 'm'],
  ['İndus', ['İndus Nehri', 'Indus'], 'm'],
  ['Brahmaputra', ['Brahmaputra Nehri'], 'm'],
  ['İravadi', ['Irrawaddy'], 'm'],
  ['Salween', [], 'm'],
  ['Amur', ['Amur Nehri'], 'm'],
  ['Obi', ['Obi Nehri', 'Ob Nehri'], 'm'],
  ['Yenisey', ['Yenisey Nehri'], 'm'],
  ['Lena', ['Lena Nehri'], 'm'],
  ['Amuderya', ['Ceyhun', 'Ceyhun Nehri'], 'm'],
  ['Siriderya', ['Seyhun', 'Seyhun Nehri'], 'm'],
  ['Ural Nehri', ['Ural'], 'm'],
  ['Kongo Nehri', ['Kongo', 'Zaire Nehri'], 'm'],
  ['Nijer Nehri', ['Nijer', 'Niger'], 'm'],
  ['Zambezi', ['Zambezi Nehri'], 'm'],
  ['Limpopo', ['Limpopo Nehri'], 'm'],
  ['Orange Nehri', [], 'm'],
  ['Senegal Nehri', [], 'm'],
  ['Missouri', ['Missouri Nehri'], 'm'],
  ['Colorado Nehri', ['Kolorado', 'Kolorado Nehri', 'Colorado'], 'm'],
  ['Rio Grande', [], 'm'],
  ['Yukon', ['Yukon Nehri'], 'm'],
  ['Mackenzie', ['Mackenzie Nehri'], 'm'],
  ['St. Lawrence', ['Saint Lawrence'], 'm'],
  ['Ohio Nehri', ['Ohio'], 'm'],
  ['Hudson Nehri', ['Hudson'], 'm'],
  ['Potomac', ['Potomac Nehri'], 'm'],
  ['Columbia Nehri', ['Columbia'], 'm'],
  ['Paraná', ['Parana', 'Parana Nehri'], 'm'],
  ['Orinoco', ['Orinoko'], 'm'],
  ['São Francisco', ['Sao Francisco'], 'm'],
  ['Uruguay Nehri', [], 'm'],
  ['Paraguay Nehri', [], 'm'],
  ['Sen Nehri', ['Seine', 'Seine Nehri'], 'm'],
  ['Loire', ['Loire Nehri'], 'm'],
  ['Rhône', ['Ron Nehri', 'Rhone'], 'm'],
  ['Garonne', [], 'm'],
  ['Thames', ['Thames Nehri', 'Tems', 'Tems Nehri'], 'm'],
  ['Elbe', ['Elbe Nehri'], 'm'],
  ['Oder', ['Oder Nehri'], 'm'],
  ['Vistül', ['Vistula', 'Vistül Nehri'], 'm'],
  ['Po Nehri', ['Po'], 'm'],
  ['Tiber', ['Tiber Nehri'], 'm'],
  ['Arno', ['Arno Nehri'], 'm'],
  ['Tajo', ['Tagus', 'Tejo'], 'm'],
  ['Ebro', ['Ebro Nehri'], 'm'],
  ['Duero', ['Douro'], 'm'],
  ['Guadalquivir', [], 'm'],
  ['Dinyeper', ['Dnieper', 'Dinyeper Nehri'], 'm'],
  ['Dinyester', ['Dniester', 'Dinyester Nehri'], 'm'],
  ['Don Nehri', ['Don'], 'm'],
  ['Sava', ['Sava Nehri'], 'm'],
  ['Drava', ['Drava Nehri'], 'm'],
  ['Vardar', ['Vardar Nehri'], 'm'],
  ['Drina', ['Drina Nehri'], 'm'],
  ['Neretva', ['Neretva Nehri'], 'm'],
  ['Şeria Nehri', ['Ürdün Nehri', 'Jordan River'], 'm'],
  ['Murray Nehri', ['Murray'], 'm'],
  ['Darling Nehri', [], 'm'],
  ['Waikato', [], 'm']
];

// ============================================================================
// 7. DENIZ_OKYANUS (open) — Major world seas, oceans, gulfs
// ============================================================================
const DENIZ_NEW = [
  ['İyon Denizi', ['Ionian Sea', 'Yunan Denizi'], 'm'],
  ['Tiren Denizi', ['Tyrrhenian Sea'], 'm'],
  ['Ligurya Denizi', ['Ligurian Sea'], 'm'],
  ['Balear Denizi', [], 'm'],
  ['Alboran Denizi', [], 'm'],
  ['Girit Denizi', [], 'm'],
  ['Kelt Denizi', ['Celtic Sea'], 'm'],
  ['İrlanda Denizi', ['Irish Sea'], 'm'],
  ['Norveç Denizi', ['Norwegian Sea'], 'm'],
  ['Barents Denizi', ['Barents Sea'], 'm'],
  ['Beyaz Deniz', ['White Sea'], 'm'],
  ['Laptev Denizi', [], 'm'],
  ['Doğu Sibirya Denizi', [], 'm'],
  ['Çukçi Denizi', ['Chukchi Sea'], 'm'],
  ['Beaufort Denizi', ['Beaufort Sea'], 'm'],
  ['Grönland Denizi', ['Greenland Sea'], 'm'],
  ['Azak Denizi', ['Azov Denizi', 'Sea of Azov'], 'm'],
  ['Ölü Deniz', ['Lut Gölü', 'Dead Sea'], 'm'],
  ['Aral Denizi', ['Aral Gölü', 'Aral Sea'], 'm'],
  ['Basra Körfezi', ['Fars Körfezi', 'Persian Gulf'], 'm'],
  ['Aden Körfezi', ['Gulf of Aden'], 'm'],
  ['Bengal Körfezi', ['Bay of Bengal'], 'm'],
  ['Meksika Körfezi', ['Gulf of Mexico'], 'm'],
  ['Andaman Denizi', ['Andaman Sea'], 'm'],
  ['Güney Çin Denizi', ['South China Sea'], 'm'],
  ['Doğu Çin Denizi', ['East China Sea'], 'm'],
  ['Sarı Deniz', ['Yellow Sea'], 'm'],
  ['Filipin Denizi', ['Philippine Sea'], 'm'],
  ['Sulu Denizi', [], 'm'],
  ['Celebes Denizi', ['Sulawesi Denizi'], 'm'],
  ['Cava Denizi', ['Java Denizi', 'Java Sea'], 'm'],
  ['Banda Denizi', [], 'm'],
  ['Flores Denizi', [], 'm'],
  ['Timor Denizi', [], 'm'],
  ['Arafura Denizi', [], 'm'],
  ['Mercan Denizi', ['Coral Sea'], 'm'],
  ['Tazman Denizi', ['Tasman Denizi', 'Tasman Sea'], 'm'],
  ['Bering Denizi', ['Bering Sea'], 'm'],
  ['Ohotsk Denizi', ['Okhotsk Denizi', 'Sea of Okhotsk'], 'm'],
  ['Sargasso Denizi', ['Sargasso Sea'], 'm'],
  ['Labrador Denizi', ['Labrador Sea'], 'm'],
  ['Hudson Körfezi', ['Hudson Bay'], 'm'],
  ['Baffin Körfezi', ['Baffin Bay'], 'm'],
  ['Kaliforniya Körfezi', ['Cortez Denizi'], 'm'],
  ['Scotia Denizi', [], 'm'],
  ['Weddell Denizi', [], 'm'],
  ['Ross Denizi', [], 'm'],
  ['Amundsen Denizi', [], 'm'],
  ['Bellingshausen Denizi', [], 'm'],
  ['Bismarck Denizi', [], 'm'],
  ['Solomon Denizi', [], 'm'],
  ['Biskay Körfezi', ['Bay of Biscay'], 'm'],
  ['Wadden Denizi', [], 'm'],
  ['Botniya Körfezi', [], 'm'],
  ['Levanten Denizi', ['Doğu Akdeniz'], 'm'],
  ['Trakya Denizi', [], 'm'],
  ['Umman Körfezi', ['Gulf of Oman'], 'm'],
  ['Akabe Körfezi', [], 'm']
];

// ============================================================================
// 8. DUNYA_HARIKASI (open) — 7 Ancient + 7 New Wonders (all present) + world/TR monuments
// ============================================================================
const HARIKA_NEW = [
  // World wonders & iconic monuments
  ['Stonehenge', [], 'm'],
  ['Pisa Kulesi', ['Pisa Eğik Kulesi'], 'm'],
  ['Big Ben', ['Elizabeth Kulesi'], 'm'],
  ['Sagrada Familia', ['La Sagrada Familia'], 'm'],
  ['El Hamra Sarayı', ['El Hamra', 'Alhambra'], 'm'],
  ['Akropolis', ['Parthenon', 'Atina Akropolisi'], 'm'],
  ['Angkor Wat', ['Angkor Vat'], 'm'],
  ['Büyük Sfenks', ['Gize Sfenksi', 'Sfenks'], 'm'],
  ['Abu Simbel', ['Ebu Simbel Tapınağı'], 'm'],
  ['Karnak Tapınağı', ['Karnak'], 'm'],
  ['Luksor Tapınağı', [], 'm'],
  ['Burj Khalifa', ['Burç Halife'], 'm'],
  ['Sidney Opera Binası', ['Sydney Opera House'], 'm'],
  ['Golden Gate Köprüsü', ['Golden Gate'], 'm'],
  ['Rushmore Dağı', ['Mount Rushmore'], 'm'],
  ['Lincoln Anıtı', ['Lincoln Memorial'], 'm'],
  ['Washington Anıtı', ['Washington Monument'], 'm'],
  ['Empire State Binası', ['Empire State'], 'm'],
  ['Kremlin', ['Moskova Kremlini', 'Kremlin Sarayı'], 'm'],
  ['Aziz Vasil Katedrali', ['St. Basil Katedrali'], 'm'],
  ['Notre Dame Katedrali', ['Notre Dame'], 'm'],
  ['Zafer Takı', ['Arc de Triomphe'], 'm'],
  ['Versay Sarayı', ['Versailles'], 'm'],
  ['Louvre Müzesi', ['Louvre Sarayı', 'Louvre Piramidi'], 'm'],
  ['Brandenburg Kapısı', ['Brandenburger Tor'], 'm'],
  ['Neuschwanstein Şatosu', ['Neuschwanstein'], 'm'],
  ['Köln Katedrali', [], 'm'],
  ['Trevi Çeşmesi', ['Aşk Çeşmesi'], 'm'],
  ['Panteon', ['Pantheon'], 'm'],
  ['Aziz Petrus Bazilikası', ['St. Peter Bazilikası'], 'm'],
  ['San Marco Bazilikası', [], 'm'],
  ['Yasak Şehir', ['Forbidden City'], 'm'],
  ['Toprak Askerler', ['Terracotta Ordusu', 'Terakota Ordusu'], 'm'],
  ['Potala Sarayı', ['Potala'], 'm'],
  ['Borobudur', ['Borobudur Tapınağı'], 'm'],
  ['Moai Heykelleri', ['Paskalya Adası Heykelleri'], 'm'],
  ['Teotihuacan', ['Güneş Piramidi'], 'm'],
  ['Tikal', [], 'm'],
  ['Kabe', ['Mescid-i Haram'], 'm'],
  ['Mescid-i Nebevi', [], 'm'],
  ['Mescid-i Aksa', ['El-Aksa Camii'], 'm'],
  ['Kubbetü\'s-Sahra', ['Kubbetüs Sahra'], 'm'],
  ['Kızıl Kale', ['Red Fort'], 'm'],
  ['Hawa Mahal', [], 'm'],
  ['Atomium', [], 'm'],
  ['CN Kulesi', ['CN Tower'], 'm'],
  ['Petronas İkiz Kuleleri', ['Petronas Kuleleri'], 'm'],
  ['Taipei 101', [], 'm'],
  ['Tower Bridge', ['Londra Kulesi Köprüsü'], 'm'],
  ['Buckingham Sarayı', [], 'm'],
  ['Westminster Sarayı', [], 'm'],
  ['Mostar Köprüsü', [], 'm'],
  // Turkish iconic monuments & wonders
  ['Sultanahmet Camii', ['Mavi Cami', 'Blue Mosque'], 'm'],
  ['Süleymaniye Camii', [], 'm'],
  ['Selimiye Camii', [], 'm'],
  ['Topkapı Sarayı', [], 'm'],
  ['Dolmabahçe Sarayı', [], 'm'],
  ['Galata Kulesi', [], 'm'],
  ['Kız Kulesi', [], 'm'],
  ['Yerebatan Sarnıcı', [], 'm'],
  ['Göbeklitepe', ['Göbekli Tepe'], 'm'],
  ['Efes Antik Kenti', ['Efes', 'Celsus Kütüphanesi'], 'm'],
  ['Nemrut Dağı Anıtları', ['Nemrut Heykelleri', 'Nemrut'], 'm'],
  ['Sümela Manastırı', ['Sümela'], 'm'],
  ['İshak Paşa Sarayı', [], 'm'],
  ['Çanakkale Şehitler Abidesi', ['Şehitler Abidesi'], 'm'],
  ['Truva Atı', ['Troya', 'Truva'], 'm'],
  ['Aspendos Tiyatrosu', ['Aspendos'], 'm'],
  ['Divriği Ulu Camii', [], 'm'],
  ['Mevlana Türbesi', ['Mevlana Müzesi'], 'm'],
  ['Malabadi Köprüsü', [], 'm'],
  ['Hattuşa', [], 'm'],
  ['Diyarbakır Surları', [], 'm']
];

// ============================================================================
// 9. TAKIMYILDIZ (88 IAU constellations, closed: true, expect: 88)
// Source: https://tr.wikipedia.org/wiki/Modern_tak%C4%B1my%C4%B1ld%C4%B1zlar_listesi
// ============================================================================
const TAKIMYILDIZ_ALIASES = {
  'Kanatlı At': ['Kanatlıat'],
  'Akrep': ['Scorpio'],
  'Oğlak': ['Capricorn'],
  'Kraliçe': ['Kasiyopya']
};

const TAKIMYILDIZ_NEW = [
  ['Pompa', ['Antlia'], 'tr:Antlia (takımyıldız)'],
  ['Cennetkuşu', ['Cennet Kuşu', 'Apus'], 'tr:Apus (takımyıldız)'],
  ['Kartal', ['Aquila'], 'tr:Aquila (takımyıldız)'],
  ['Sunak', ['Ara'], 'tr:Ara (takımyıldız)'],
  ['Arabacı', ['Auriga'], 'tr:Auriga (takımyıldız)'],
  ['Çoban', ['Boötes', 'Bootes'], 'tr:Boötes (takımyıldız)'],
  ['Çelikkalem', ['Çelik Kalem', 'Caelum'], 'tr:Caelum (takımyıldız)'],
  ['Zürafa', ['Camelopardalis'], 'tr:Camelopardalis (takımyıldız)'],
  ['Av Köpekleri', ['Canes Venatici'], 'tr:Canes Venatici (takımyıldız)'],
  ['Büyük Köpek', ['Canis Major'], 'tr:Canis Major'],
  ['Küçük Köpek', ['Canis Minor'], 'tr:Canis Minor'],
  ['Karina', ['Carina'], 'tr:Carina (takımyıldız)'],
  ['Erboğa', ['Centaurus', 'Sentor'], 'tr:Centaurus (takımyıldız)'],
  ['Kral', ['Cepheus', 'Sefeus'], 'tr:Cepheus (takımyıldız)'],
  ['Balina', ['Cetus'], 'tr:Cetus (takımyıldız)'],
  ['Bukalemun', ['Chamaeleon'], 'tr:Chamaeleon (takımyıldız)'],
  ['Pergel', ['Circinus'], 'tr:Circinus (takımyıldız)'],
  ['Güvercin', ['Columba'], 'tr:Columba (takımyıldız)'],
  ["Berenis'in Saçı", ['Berenisin Saçı', 'Coma Berenices'], 'tr:Coma Berenices (takımyıldız)'],
  ['Güneytacı', ['Güney Tacı', 'Corona Australis'], 'tr:Corona Australis (takımyıldız)'],
  ['Kuzeytacı', ['Kuzey Tacı', 'Corona Borealis'], 'tr:Corona Borealis (takımyıldız)'],
  ['Karga', ['Corvus'], 'tr:Corvus (takımyıldız)'],
  ['Kupa', ['Crater'], 'tr:Crater (takımyıldız)'],
  ['Güneyhaçı', ['Güney Haçı', 'Crux'], 'tr:Crux (takımyıldız)'],
  ['Kuğu', ['Cygnus'], 'tr:Cygnus (takımyıldız)'],
  ['Yunus', ['Delphinus'], 'tr:Delphinus (takımyıldız)'],
  ['Kılıçbalığı', ['Kılıç Balığı', 'Dorado'], 'tr:Dorado (takımyıldız)'],
  ['Ejderha', ['Draco'], 'tr:Draco (takımyıldız)'],
  ['Tay', ['Equuleus'], 'tr:Equuleus (takımyıldız)'],
  ['Irmak', ['Eridanus'], 'tr:Eridanus (takımyıldız)'],
  ['Ocak', ['Fornax'], 'tr:Fornax (takımyıldız)'],
  ['Turna', ['Grus'], 'tr:Grus (takımyıldız)'],
  ['Herkül', ['Hercules'], 'tr:Hercules (takımyıldız)'],
  ['Saat', ['Horologium'], 'tr:Horologium (takımyıldız)'],
  ['Suyılanı', ['Su Yılanı', 'Hydra'], 'tr:Hydra (takımyıldız)'],
  ['Küçüksuyılanı', ['Küçük Su Yılanı', 'Hydrus'], 'tr:Hydrus (takımyıldız)'],
  ['Indus', ['Hintli'], 'tr:Indus (takımyıldız)'],
  ['Kertenkele', ['Lacerta'], 'tr:Lacerta (takımyıldız)'],
  ['Küçük Aslan', ['Leo Minor'], 'tr:Leo Minor (takımyıldız)'],
  ['Tavşan', ['Lepus'], 'tr:Lepus (takımyıldız)'],
  ['Kurt', ['Lupus'], 'tr:Lupus (takımyıldız)'],
  ['Vaşak', ['Lynx'], 'tr:Lynx (takımyıldız)'],
  ['Çalgı', ['Lir', 'Lyra'], 'tr:Lyra (takımyıldız)'],
  ['Masa', ['Mensa'], 'tr:Mensa (takımyıldız)'],
  ['Mikroskop', ['Microscopium'], 'tr:Microscopium (takımyıldız)'],
  ['Tekboynuz', ['Tek Boynuz', 'Monoceros'], 'tr:Monoceros (takımyıldız)'],
  ['Sinek', ['Musca'], 'tr:Musca (takımyıldız)'],
  ['Cetvel', ['Norma'], 'tr:Norma (takımyıldız)'],
  ['Sekizlik', ['Octans'], 'tr:Octans (takımyıldız)'],
  ['Yılancı', ['Ophiuchus'], 'tr:Ophiuchus (takımyıldız)'],
  ['Tavus', ['Pavo'], 'tr:Pavo (takımyıldız)'],
  ['Kahraman', ['Perseus'], 'tr:Perseus (takımyıldız)'],
  ['Anka', ['Phoenix'], 'tr:Phoenix (takımyıldız)'],
  ['Ressam', ['Pictor'], 'tr:Pictor (takımyıldız)'],
  ['Güneybalığı', ['Güney Balığı', 'Piscis Austrinus'], 'tr:Piscis Austrinus (takımyıldız)'],
  ['Pupa', ['Puppis'], 'tr:Puppis (takımyıldız)'],
  ['Kumpas', ['Pyxis'], 'tr:Pyxis (takımyıldız)'],
  ['Ağcık', ['Reticulum'], 'tr:Reticulum (takımyıldız)'],
  ['Okçuk', ['Sagitta'], 'tr:Sagitta (takımyıldız)'],
  ['Heykeltıraş', ['Sculptor'], 'tr:Sculptor (takımyıldız)'],
  ['Kalkan', ['Scutum'], 'tr:Scutum (takımyıldız)'],
  ['Yılan', ['Serpens'], 'tr:Serpens (takımyıldız)'],
  ['Altılık', ['Sextans'], 'tr:Sextans (takımyıldız)'],
  ['Dürbün', ['Telescopium'], 'tr:Telescopium (takımyıldız)'],
  ['Üçgen', ['Triangulum'], 'tr:Triangulum (takımyıldız)'],
  ['Güney Üçgeni', ['Triangulum Australe'], 'tr:Triangulum Australe (takımyıldız)'],
  ['Tukan', ['Tucana'], 'tr:Tucana (takımyıldız)'],
  ['Yelken', ['Vela'], 'tr:Vela (takımyıldız)'],
  ['Uçanbalık', ['Uçan Balık', 'Volans'], 'tr:Volans (takımyıldız)'],
  ['Tilkicik', ['Vulpecula'], 'tr:Vulpecula (takımyıldız)']
];

const results = [
  applyPoolEdits('ulke', { aliasMap: ULKE_ALIASES }),
  applyPoolEdits('baskent', { aliasMap: BASKENT_ALIASES }),
  applyPoolEdits('dunya_sehri', { aliasMap: SEHRI_ALIASES, newRows: SEHRI_NEW }),
  applyPoolEdits('ada', { newRows: ADA_NEW }),
  applyPoolEdits('dag', { newRows: DAG_NEW }),
  applyPoolEdits('nehir', { newRows: NEHIR_NEW }),
  applyPoolEdits('deniz_okyanus', { newRows: DENIZ_NEW }),
  applyPoolEdits('dunya_harikasi', { newRows: HARIKA_NEW }),
  applyPoolEdits('takimyildiz', {
    aliasMap: TAKIMYILDIZ_ALIASES,
    newRows: TAKIMYILDIZ_NEW,
    setClosed: true,
    setExpect: 88
  })
];

for (const r of results) {
  console.log(
    `${r.poolId}: ${r.rowsBefore} -> ${r.rowsAfter} (+${r.rowsAdded} rows, +${r.aliasesAdded} aliases), ${(r.size / 1024).toFixed(1)} KB, changed=${r.changed}`
  );
  if (r.poolId === 'dunya_sehri' && r.size >= 245 * 1024) {
    throw new Error('dunya_sehri exceeded 245 KB cap!');
  }
}

const sources = {
  worker: 'C2_GEO',
  verifiedAt: '2026-11-29',
  pools: {
    ulke: {
      status: 'complete_195',
      sources: [
        'https://www.un.org/en/about-us/member-states',
        'https://en.wikipedia.org/wiki/Member_states_of_the_United_Nations'
      ],
      notes: '193 UN member states + 2 UN observer states (Palestine, Vatican City) = 195. Broadened Turkish/English/ASCII aliases.'
    },
    baskent: {
      status: 'complete_195_verified_2026',
      sources: [
        'https://en.wikipedia.org/wiki/List_of_national_capitals',
        'https://en.wikipedia.org/wiki/Ciudad_de_la_Paz',
        'https://jakartaglobe.id/'
      ],
      notes: '195 sovereign capitals verified current to 2026-11: Indonesia remains Jakarta (Cakarta) pending Presidential Decree for Nusantara; Equatorial Guinea moved to Ciudad de la Paz on 2026-01-02 (Malabo/Djibloho/Oyala kept as aliases). Broadened English/ASCII aliases.'
    },
    dunya_sehri: {
      status: 'broadened_top_500_plus',
      sources: [
        'https://en.wikipedia.org/wiki/List_of_largest_cities',
        'https://en.wikipedia.org/wiki/List_of_cities_with_over_one_million_inhabitants'
      ],
      notes: 'All 195 capitals and 81 Turkish provincial capitals verified present; added missing million-plus cities and major Turkish/world tourist cities + ASCII/English aliases.'
    },
    takimyildiz: {
      status: 'complete_88_IAU',
      sources: [
        'https://www.iau.org/public/themes/constellations/',
        'https://tr.wikipedia.org/wiki/Modern_tak%C4%B1my%C4%B1ld%C4%B1zlar_listesi'
      ],
      notes: 'All 88 official IAU modern constellations with Turkish Wikipedia names, spaced variants, and Latin names; set closed=true, expect=88.'
    },
    ada: {
      status: 'broadened_common_head',
      sources: [
        'https://en.wikipedia.org/wiki/List_of_islands_by_area',
        'https://tr.wikipedia.org/wiki/T%C3%BCrkiye%27deki_adalar_listesi'
      ]
    },
    dag: {
      status: 'broadened_common_head',
      sources: [
        'https://en.wikipedia.org/wiki/List_of_mountains_by_elevation',
        'https://tr.wikipedia.org/wiki/T%C3%BCrkiye%27deki_da%C4%9Flar_listesi'
      ]
    },
    nehir: {
      status: 'broadened_common_head',
      sources: [
        'https://en.wikipedia.org/wiki/List_of_river_systems_by_length',
        'https://tr.wikipedia.org/wiki/T%C3%BCrkiye%27deki_akarsular_listesi'
      ]
    },
    deniz_okyanus: {
      status: 'broadened_common_head',
      sources: [
        'https://en.wikipedia.org/wiki/List_of_seas_on_Earth',
        'https://tr.wikipedia.org/wiki/Denizler_listesi'
      ]
    },
    dunya_harikasi: {
      status: 'broadened_common_head',
      sources: [
        'https://en.wikipedia.org/wiki/Seven_Wonders_of_the_Ancient_World',
        'https://en.wikipedia.org/wiki/New_7_Wonders_of_the_World',
        'https://whc.unesco.org/en/list/'
      ],
      notes: 'All 7 Ancient Wonders + all 7 New7Wonders verified present; broadened with iconic world and Turkish monuments.'
    }
  }
};

const sourcesJson = JSON.stringify(sources, null, 2) + '\n';
if (!fs.existsSync(SOURCES_PATH) || fs.readFileSync(SOURCES_PATH, 'utf8') !== sourcesJson) {
  fs.writeFileSync(SOURCES_PATH, sourcesJson, 'utf8');
}
