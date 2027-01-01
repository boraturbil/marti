'use strict';
// 92_trends_v2.js - Google Trends share layer v2 (user decision 2026-11-29: no AI-estimated shares).
// Rule per candidate answer: Turkish term (geo TR, 3y) -> English name (geo TR) -> English name (worldwide,
// bridged back to the TR scale through the anchor). Ambiguous pools use Trends topic entities resolved
// with an English type hint (e.g. Madrid -> "Capital of Spain", Elma -> "Apple [Fruit]").
// Writes ONLY tools/harvest/out/trends_v2.json (preview data). Cache: out/cache/trends (shared with 90_*).
// Usage (from v3/): node tools/harvest/92_trends_v2.js [--only id1,id2] [--offline]
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(__dirname, 'out');
const CACHE = path.join(OUT, 'cache', 'trends');
const OUTFILE = path.join(OUT, 'trends_v2.json');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const ONLY = arg('--only') ? new Set(arg('--only').split(',')) : null;
const OFFLINE = process.argv.includes('--offline');
const YEARS = 3, BATCH = 4, PROBE = 5;
const CAP_OPEN = 25, CAP_CLOSED = 30;
const WEAK = 0.5;        // raw batch mean below this (0-100 batch scale) = no measurable signal
const CHAIN = 1.5;       // raw below this against the main anchor -> re-measure against a weaker anchor
const SKIP = new Set(['tarayici_01', 'isletim_sistemi_01', 'sosyal_medya_01', 'telefon_markasi_01', 'yapay_zeka_01']); // real A/B sources kept

// Topic-mode pools: candidate -> Trends topic entity whose English type matches the hint.
const TOPIC = {
  baskent: /capital/i, meyve: /fruit|berry|nut|plant|food/i, sebze: /vegetable|legume|plant|food|herb|root/i,
  hayvan: /animal|species|mammal|bird|fish|insect|reptile|amphibian|breed|organism|genus|family|order|shark|whale|snake/i,
  meslek: /profession|occupation|job|position/i, element: /chemical element|element|metal/i, gezegen: /planet/i,
  dag: /peak|mountain|volcano|range|massif/i,
  icat: /invention|device|technology|machine|tool|equipment|instrument|vehicle|appliance|engine|computer|communication|medium|system|weapon|material/i,
  oyun_konsolu: /console|video game|hardware|device|handheld/i, turk_filmi: /film|movie/i,
  turk_dizisi: /series|drama|show|sitcom|soap|tv|television/i, pixar: /film|movie/i,
  turk_markasi: /company|brand|corporation|retail|manufacturer|airline|bank|business|conglomerate|operator|chain|telecom|store/i,
  muzik_turu: /genre|music|style/i, turk_muzik_grubu: /band|group|duo|musical|music/i,
  dunya_harikasi: /wonder|landmark|monument|site|statue|tower|palace|temple|structure|attraction|ruins|building|mausoleum|pyramid|wall|church|mosque|museum|bridge/i,
  antik_kent_tr: /ancient|archaeological|site|city|ruins|historical|town/i,
  osmanli_padisahi: /sultan|ottoman|emperor|caliph|ruler|monarch/i,
  dk_sampiyon: /national football team|soccer team|national team/i,
  nba_takimi: /basketball team/i, uzay_sondasi: /spacecraft|probe|space|telescope|satellite|mission|observatory|rover|lander/i,
  gunes_uydu: /moon|satellite/i, takimyildiz: /constellation/i, deniz_okyanus: /sea|ocean|gulf|bay|strait|body of water|lake/i,
  insan_organi: /organ|anatom|body|gland|tissue|muscle|bone/i, prog_dili: /programming|language|software/i,
  video_oyunu: /video game|game/i, bilgisayar_donanimi: /hardware|component|device|computer|memory|processor|unit|peripheral|card|drive|storage|board/i,
  dosya_uzantisi: /format|file|extension|codec|standard/i, para_birimi: /currency/i,
  bm_genel_sekreter: /secretary|diplomat|politician/i,
  // New 100 pools (Phase 2)
  market_zinciri: /supermarket|retail|chain|company|store|grocery|discount/i,
  makarna: /pasta|noodle|food|dish|italian/i,
  kahve_cesidi: /coffee|drink|beverage|espresso/i,
  ekmek_hamur: /bread|pastry|food|dish|baked|flatbread|dough/i,
  dunya_yemegi: /dish|food|cuisine|soup|stew|meal|noodle|rice|meat|dessert/i,
  kuruyemis: /nut|seed|fruit|food|snack|plant|legume|kernel/i,
  sos: /sauce|condiment|dip|dressing|spread|paste|food/i,
  meze: /dish|food|meze|dip|salad|appetizer|spread|cuisine/i,
  bakliyat: /legume|bean|lentil|pea|chickpea|pulse|seed|plant|food/i,
  tr_unesco: /site|city|mosque|ruins|park|palace|monument|heritage|fortress|church|cathedral|town|archaeological/i,
  cizgi_karakter: /character|cartoon|fictional|protagonist|mascot|comic/i,
  oyun_karakteri: /character|video game|fictional|protagonist/i,
  hp_karakter: /character|harry potter|fictional|wizard/i,
  masal: /fairy tale|folk tale|story|fable|tale|book|character/i,
  dans: /dance|music|genre|art|style/i,
  yabanci_sarkici: /singer|musician|rapper|songwriter|artist|band|group|vocalist/i,
  yonetmen: /director|filmmaker|producer|screenwriter/i,
  abd_eyaleti: /u\.s\. state|state|united states/i,
  alman_eyaleti: /state of germany|german state|state|city-state|city/i,
  italya_bolgesi: /region of italy|italian region|region|island/i,
  kanada_eyalet: /province of canada|canadian province|province|territory/i,
  burc: /astrological sign|zodiac|constellation|sign/i,
  izmir_ilce: /district|municipality|town|city|izmir|turkey/i,
  antalya_ilce: /district|municipality|town|city|antalya|turkey/i,
  bursa_ilce: /district|municipality|town|city|bursa|turkey/i,
  tr_basbakan: /prime minister|politician|statesman|president|turkey/i,
  col: /desert|arid|region|plain/i,
  yanardag: /volcano|mountain|peak|caldera|stratovolcano/i,
  gol: /lake|reservoir|sea|body of water|lagoon/i,
  selale: /waterfall|falls|cataract/i,
  dil: /language|dialect|tongue/i,
  kus: /bird|species|genus|family|animal|raptor|fowl|parrot|duck|owl|eagle/i,
  kopek_irki: /dog breed|breed|dog|canine|hound|terrier|shepherd/i,
  kedi_irki: /cat breed|breed|cat|feline/i,
  balik: /fish|species|genus|family|animal|shark|ray|eel|salmon|tuna|trout/i,
  bocek: /insect|arthropod|bug|beetle|butterfly|ant|bee|fly|spider|animal|species|order|family/i,
  cicek: /flower|plant|genus|species|blossom|herb|shrub|tree/i,
  agac: /tree|plant|genus|species|shrub|conifer|wood/i,
  olcu_birimi: /unit|measurement|metric|si unit|weight|length|mass|volume|time|temperature|energy|power|pressure|force/i,
  ulasim_araci: /vehicle|transport|aircraft|ship|train|boat|car|bus|bicycle|motorcycle|craft|rocket|spacecraft/i,
  ist_semti: /neighborhood|neighbourhood|quarter|district|istanbul|suburb|area|village|square/i,
  tr_golu: /lake|reservoir|lagoon|turkey/i,
  tr_sairi: /poet|writer|author|novelist|journalist/i,
  tr_sarkici: /singer|musician|rapper|songwriter|artist|composer|vocalist/i,
  tr_oyuncu: /actor|actress|comedian|performer|artist/i,
  tr_halk_oyunu: /dance|folk dance|turkish|music/i,
  abd_baskani: /president|politician|statesman|united states/i,
  nobel_edebiyat: /writer|author|novelist|poet|playwright|laureate|philosopher/i,
  ballon_dor: /footballer|soccer player|football player|manager|coach/i,
  dk_ev_sahibi: /country|nation|state|republic|kingdom/i,
  satranc_sampiyon: /chess|grandmaster|player/i,
  muharebe: /battle|war|siege|conflict|campaign|expedition/i,
  filozof: /philosopher|thinker|writer|scholar|theologian|mathematician/i,
  ressam: /painter|artist|sculptor|architect|printmaker/i,
  kasif: /explorer|navigator|conquistador|adventurer|seafarer|geographer|traveler/i,
  yunan_tanri: /deity|god|goddess|mythology|titan|figure|hero/i,
  dunya_yazari: /writer|author|novelist|poet|playwright|dramatist/i,
  firavun: /pharaoh|king|ruler|queen|monarch|egypt/i,
  tr_futbolcu: /footballer|soccer player|football player|manager|coach/i,
  tr_olimpiyat: /wrestler|weightlifter|boxer|archer|athlete|taekwondo|gymnast|judoka|runner|swimmer|karateka|shooter|sport/i,
  futbolcu: /footballer|soccer player|football player|manager|coach/i,
  tenisci: /tennis player|athlete/i,
  nba_oyuncusu: /basketball player|nba|athlete|coach/i,
};

function loadGlobal(file) { const sb = {}; sb.window = sb.self = sb.globalThis = sb; vm.runInNewContext(fs.readFileSync(file, 'utf8'), sb); return sb; }
const normTr = s => String(s).toLocaleLowerCase('tr').trim();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const hash = o => crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 16);
let gta = null;
const trends = () => gta || (gta = require(path.join(__dirname, 'lib', 'node_modules', 'google-trends-api')));
class Blocked extends Error {}
const isRateErr = m => /429|HTTP|Too Many|CAPTCHA|captcha|Unexpected token|not valid JSON|<html|ECONNRESET|ETIMEDOUT|socket/i.test(m);

async function cachedCall(key, fn, pause) {
  const file = path.join(CACHE, key + '.json');
  if (fs.existsSync(file)) return { ...JSON.parse(fs.readFileSync(file, 'utf8')), cached: true };
  if (OFFLINE) throw new Blocked('offline: not cached ' + key);
  const waits = process.env.TRENDS_PAUSE ? [] : [20e3, 60e3, 120e3, 240e3, 480e3]; // kuyrukla calisirken beklemeyi kuyruk yapar
  for (let attempt = 0; ; attempt++) {
    try {
      const rec = await fn();
      fs.mkdirSync(CACHE, { recursive: true });
      fs.writeFileSync(file, JSON.stringify(rec));
      await sleep(pause + Math.random() * 1500);
      return { ...rec, cached: false };
    } catch (e) {
      const msg = String((e && e.message) || e);
      if (attempt >= waits.length) throw new Blocked(msg.slice(0, 200));
      if (!isRateErr(msg) && attempt >= 2) throw new Blocked('non-rate error: ' + msg.slice(0, 200));
      const w = isRateErr(msg) ? waits[attempt] : 10e3;
      console.log(`  backoff ${w / 1000}s (${msg.slice(0, 70)})`);
      await sleep(w);
    }
  }
}

// autocomplete in English (type names in English; titles = English names). Own fetch: HTTP 500 for a
// keyword is a persistent server error for that string (cached as empty); 429/HTML-200 are retried with backoff.
async function acRaw(keyword) {
  const r = await cachedCall('ac2_en_' + hash([keyword]), async () => {
    const res = await fetch('https://trends.google.com/trends/api/autocomplete/' + encodeURIComponent(keyword) + '?hl=en&tz=0');
    const t = await res.text();
    if (res.status === 500 || res.status === 400 || res.status === 404) return { topics: [], http: res.status };
    if (res.status !== 200) throw new Error('HTTP ' + res.status + ' 429-like');
    const j = JSON.parse(t.slice(t.indexOf('{')));
    return { topics: ((j.default && j.default.topics) || []).map(x => ({ mid: x.mid, title: x.title, type: x.type })) };
  }, 1000);
  return r.topics;
}
// Wikidata: pool QID -> Google Knowledge Graph mid (P646 Freebase /m/..., else P2671 /g/...). Exact entity, no guessing.
async function wdJson(url, key) {
  return cachedCall(key, async () => {
    const res = await fetch(url, { headers: { 'User-Agent': 'pusulla-harvest/1.0 (data build script)' } });
    if (res.status !== 200) throw new Error('HTTP ' + res.status);
    return { json: await res.json() };
  }, 300);
}
async function wdMids(qids) {
  const out = {};
  for (let i = 0; i < qids.length; i += 50) {
    const ids = qids.slice(i, i + 50);
    const r = await wdJson('https://www.wikidata.org/w/api.php?action=wbgetentities&props=claims&format=json&ids=' + ids.join('|'), 'wd_' + hash(ids));
    for (const id of ids) {
      const e = r.json.entities && r.json.entities[id]; const c = (e && e.claims) || {};
      const v = p => c[p] && c[p][0] && c[p][0].mainsnak.datavalue && c[p][0].mainsnak.datavalue.value;
      out[id] = v('P646') || v('P2671') || null;
    }
  }
  return out;
}
async function wdSearchMid(label, hint) {
  const r = await wdJson('https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&language=tr&uselang=en&limit=7&search=' + encodeURIComponent(label), 'wds_' + hash([label]));
  const hit = (r.json.search || []).find(x => hint.test(x.description || ''));
  if (!hit) return null;
  const m = await wdMids([hit.id]);
  return m[hit.id] ? { mid: m[hit.id], title: hit.label, type: 'wikidata ' + hit.id + ': ' + (hit.description || '') } : null;
}

// English qualifier added to the autocomplete query when the bare label returns no matching topic
const QUAL = { baskent: 'city', meyve: 'fruit', sebze: 'vegetable', hayvan: 'animal', meslek: 'profession', element: 'element',
  gezegen: 'planet', dag: 'mountain', icat: 'invention', oyun_konsolu: 'console', turk_filmi: 'film', turk_dizisi: 'dizi',
  pixar: 'film', turk_markasi: 'company', muzik_turu: 'music', turk_muzik_grubu: 'band', dunya_harikasi: '', antik_kent_tr: 'antik kent',
  osmanli_padisahi: 'sultan', dk_sampiyon: 'national football team', nba_takimi: '', uzay_sondasi: 'spacecraft', gunes_uydu: 'moon',
  takimyildiz: 'constellation', deniz_okyanus: '', insan_organi: 'organ', prog_dili: 'programming language', video_oyunu: 'game',
  bilgisayar_donanimi: '', dosya_uzantisi: 'file format', para_birimi: 'currency', bm_genel_sekreter: '',
  nehir: 'river', ada: 'island', muzik_aleti: 'instrument', degerli_tas: 'gemstone', klasik_besteci: 'composer', bilim_insani: 'scientist',
  f1_pilotu: 'driver', avrupa_kulubu: 'FC', antik_uygarlik: 'civilization', savas_antlasma: 'treaty', baharat: 'spice', peynir_cesidi: 'cheese',
  icecek: 'drink', spor_ekipmani: 'sport', tatli: 'dessert', turk_kebabi: 'kebab', milli_park_tr: 'national park',
  ankara_ilce: 'district', turk_universitesi: 'university', ist_muze: 'museum', ist_ilce: 'district', sinan_yapisi: 'mosque',
  spor_dali: 'sport', sarki: 'song', cumhurbaskani: 'president', super_lig: 'FC', nba_takimi: 'NBA', corba: 'soup' };
// Turkish qualifier for the Wikidata label search fallback (Turkish Wikidata labels often carry it)
const TRQ = { nehir: 'Nehri', ada: 'Adası', dag: 'Dağı', deniz_okyanus: 'Denizi', milli_park_tr: 'Milli Parkı', antik_kent_tr: 'Antik Kenti',
  turk_universitesi: 'Üniversitesi', ist_muze: 'Müzesi', ankara_ilce: 'ilçesi', takimyildiz: 'takımyıldızı', muzik_aleti: 'çalgı' };
// Only the first 2 suggestions of each query count (deeper suggestions are often another entity, e.g. Babun -> spider).
async function autoTopics(label, poolId) {
  const t1 = (await acRaw(label)).slice(0, 2);
  const hint = TOPIC[poolId] || GHINT[poolId];
  if (!hint || t1.some(t => hint.test(t.type || '')) || !QUAL[poolId]) return t1;
  const t2 = (await acRaw(label + ' ' + QUAL[poolId])).slice(0, 2);
  return [...t1, ...t2];
}

// geo 'TR' or '' (world). Same key layout as 90_trends_tr.js for TR so its cache is reused.
async function fetchBatch(keywords, geo) {
  const key = geo === 'TR' ? 'b_' + hash([keywords, 'TR', YEARS]) : 'w_' + hash([keywords, 'world', YEARS]);
  return cachedCall(key, async () => {
    const start = new Date(Date.now() - YEARS * 365 * 864e5), end = new Date();
    const opt = { keyword: keywords, startTime: start, endTime: end };
    if (geo) opt.geo = geo;
    const j = JSON.parse(await trends().interestOverTime(opt));
    const tl = j.default.timelineData.slice(0, -1);
    const means = keywords.map((_, i) => {
      const pts = tl.filter(p => p.hasData && p.hasData[i]);
      return pts.reduce((s, p) => s + (+p.value[i] || 0), 0) / Math.max(1, pts.length);
    });
    return { keywords, geo: geo || 'world', years: YEARS, fetched: new Date().toISOString(), points: tl.length, means };
  }, +process.env.TRENDS_PAUSE || 3200);
}

// oyuna henüz girmemiş, ölçüm bekleyen konular (rev/new200/bekleyen)
const BEKLEYEN = path.join(ROOT, 'rev/new200/bekleyen') + path.sep;
const poolFile = id => { const a = path.join(ROOT, 'data/pool', id + '.js'); return fs.existsSync(a) ? a : BEKLEYEN + 'pool/' + id + '.js'; };
function loadQuestions() {
  const qs = [];
  for (const f of ['data/q_demo.js', 'data/q_demo2.js', 'data/q_new100.js']) qs.push(...loadGlobal(path.join(ROOT, f)).PUSULLA_QUESTIONS);
  if (fs.existsSync(BEKLEYEN + 'q_bekleyen.js')) qs.push(...loadGlobal(BEKLEYEN + 'q_bekleyen.js').PUSULLA_QUESTIONS);
  return qs;
}
const BILINIR = JSON.parse(fs.readFileSync(path.join(__dirname, 'bilinirlik.json'), 'utf8')); // elle bilinirlik sirasi olan havuzlar: once onlar
const EXTRA = { hayvan: ['Kedi', 'Köpek', 'At', 'İnek', 'Tavuk', 'Kaplan', 'Kurt', 'Tavşan'] };
const ORIG = JSON.parse(fs.readFileSync(path.join(OUT, 'share_backup_20261129', 'original_shares.json'), 'utf8'));

function candidateLabels(q, pool) {
  const li = pool.cols.indexOf('label'), si = pool.cols.indexOf('sl');
  const byKey = new Map(pool.rows.map(r => [normTr(r[li]), r[li]]));
  const bySl = [...pool.rows].sort((a, b) => (b[si] || 0) - (a[si] || 0)).map(r => r[li]);
  const old = ((ORIG[q.id] && ORIG[q.id].list) || []).map(x => byKey.get(normTr(x[0]))).filter(Boolean);
  const closed = Boolean(q.closed !== undefined ? q.closed : pool.closed);
  const cap = closed ? (pool.rows.length <= CAP_CLOSED ? pool.rows.length : CAP_CLOSED) : (BILINIR[q.pool] ? 32 : q.pool === 'sarki' ? 40 : CAP_OPEN);
  // text mode keeps the 90_* order (top-20 by sl first) so cached batches are reused
  // EXTRA: obvious everyday answers missing from both the old list and the salience top (pool sl is 0 for them).
  // Only widens the candidate set; their shares still come from Trends.
  const extra = (EXTRA[q.pool] || []).map(x => byKey.get(normTr(x))).filter(Boolean);
  const order = BILINIR[q.pool] ? [...bySl.slice(0, 32), ...old, ...bySl.slice(32)] : TOPIC[q.pool] ? [...extra, ...old, ...bySl] : [...extra, ...bySl.slice(0, 20), ...old, ...bySl.slice(20)];
  const seen = new Set(), out = [];
  for (const l of order) { const k = normTr(l); if (seen.has(k)) continue; seen.add(k); out.push(l); if (out.length >= cap) break; }
  return { labels: out, closed, cap };
}

// Measure a list of {label, kw} against an anchor {kw, value(scaled)} in geo; returns raw per label + scale.
async function measure(items, anchor, geo, stats) {
  const res = {};
  for (let i = 0; i < items.length; i += BATCH) {
    const chunk = items.slice(i, i + BATCH);
    const r = await fetchBatch([anchor.kw, ...chunk.map(c => c.kw)], geo);
    r.cached ? stats.cached++ : stats.fetched++;
    const s = r.means[0] > 0 ? anchor.value / r.means[0] : 0;
    chunk.forEach((c, j) => { res[c.label] = { raw: r.means[j + 1], value: r.means[j + 1] * s, anchorRaw: r.means[0] }; });
  }
  return res;
}

// Scope (coordinator 2026-11-29): rev/SORU_KAPSAM.json. global -> English/topic, WORLDWIDE geo; tr -> Turkish, geo TR.
const SCOPE_FILE = path.join(ROOT, 'rev', 'SORU_KAPSAM.json');
function loadScope() {
  if (!fs.existsSync(SCOPE_FILE)) return {};
  const j = JSON.parse(fs.readFileSync(SCOPE_FILE, 'utf8'));
  const arr = Array.isArray(j) ? j : (j.questions || Object.entries(j).map(([id, v]) => ({ id, ...v })));
  return Object.fromEntries(arr.map(x => [x.id, x]));
}
const SCOPE = loadScope();
const GEO_OVERRIDE = {}; // filled from --geo id=world,id2=TR if needed
// extra type hints used only for global-scope questions (topic entities measured worldwide)
const GHINT = {
  dunya_sehri: /city|capital|town|metropol|municipality/i, ulke: /country|nation|state|kingdom|republic|island/i,
  olimpiyat_sehri: /city|capital/i, film: /film|movie/i, f1_pilotu: /racing driver|driver|racer/i,
  avrupa_kulubu: /soccer club|football club|soccer team/i,
  bilim_insani: /physicist|chemist|scientist|mathematician|biologist|inventor|astronomer|engineer|naturalist|philosopher/i,
  klasik_besteci: /composer|pianist|musician/i, nehir: /river/i, ada: /island|archipelago|country/i,
  antik_uygarlik: /civilization|empire|state|kingdom|culture|dynasty|country|people/i, savas_antlasma: /treaty|agreement|accord|conference|peace/i,
  degerli_tas: /mineral|gemstone|gem|stone|crystal|metal/i, havayolu: /airline/i, otomobil_markasi: /company|brand|automaker|manufacturer|make/i,
  sarki: /song|single/i, spor_dali: /sport|game/i, spor_ekipmani: /equipment|sport|ball|gear|tool|object/i, muzik_aleti: /instrument/i,
  icecek: /drink|beverage|soda|brand|juice|food/i, telefon_markasi: /company|brand|manufacturer/i, baharat: /spice|herb|plant|food|seasoning/i,
  peynir_cesidi: /cheese|food/i, tatli: /dessert|food|dish|cake|pastry|confection|sweet|pudding/i,
  ist_ilce: /district|neighbo|municipality|town|city|quarter|area/i, tr_il: /province|city|capital|town/i, ankara_ilce: /district|municipality|town|city|area/i,
  super_lig: /soccer club|football club|soccer team/i, cumhurbaskani: /president|politician|statesman|former|leader/i,
  sinan_yapisi: /mosque|building|bridge|structure|landmark|complex|tomb|bath|madrasa|historic|monument/i,
  ist_muze: /museum|palace|landmark|mosque|tower|castle|fortress|building|gallery|church|cistern|attraction/i,
  turk_universitesi: /university|college|institute|school/i, milli_park_tr: /park|nature|mountain|lake|reserve|forest|valley|canyon|site|peninsula/i,
  turk_kebabi: /dish|food|kebab|cuisine|meat/i,
};
const HAYVAN_H = /animal|species|mammal|bird|fish|insect|reptile|amphibian|breed|organism|genus|family|order|whale|snake|primate|cat|dog/i, SPOR_H = /sport|game|activity/i, MEYVE_H = /fruit|berry|nut|plant|food/i, ULKE_H = /country|nation|state|kingdom|republic|island/i;
['surungen', 'kedigil', 'kopekgil', 'balina_penguen', 'primat', 'siyah_beyaz_hayvan', 'col_hayvani'].forEach(p => { GHINT[p] = HAYVAN_H; });
['kis_sporu', 'topla_spor', 'raket_sporu', 'su_sporu'].forEach(p => { GHINT[p] = SPOR_H; });
['tropik_meyve', 'cekirdekli_meyve'].forEach(p => { GHINT[p] = MEYVE_H; });
['ada_ulkesi', 'denizsiz_ulke', 'krallik', 'soldan_trafik', 'akdeniz_ulkesi', 'guney_ulkesi', 'ab_ulkesi', 'amerika_ulkesi'].forEach(p => { GHINT[p] = ULKE_H; });
GHINT.uflemeli_calgi = /instrument/i;
function scopeOf(q) {
  const s = SCOPE[q.id];
  if (GEO_OVERRIDE[q.id]) return GEO_OVERRIDE[q.id];
  if (!s) return 'tr';
  const sc = String(s.scope || '').toLowerCase();
  if (sc === 'global') return 'global';
  if (sc === 'mixed') return /world|global/i.test(String(s.geo || '')) ? 'global' : 'tr';
  return 'tr';
}

function scopesOf(q) {
  const s = SCOPE[q.id];
  const sc = s ? String(s.scope || '').toLowerCase() : 'tr';
  if (sc === 'mixed') return { runs: ['tr', 'global'], blend: (s && s.blend) || { global: 0.5, tr: 0.5 } };
  if (sc === 'global') return { runs: ['global'], blend: { global: 1 } };
  return { runs: ['tr'], blend: { tr: 1 } };
}

async function runQuestion(q, pool, scope) {
  const G0 = scope === 'global' ? '' : 'TR';
  const hint = TOPIC[q.pool] || GHINT[q.pool] || null;
  let mode = hint ? 'topic' : (scope === 'global' ? 'entext' : 'text');
  const { labels, closed, cap } = candidateLabels(q, pool);
  const stats = { cached: 0, fetched: 0 };
  const C = [];
  const li = pool.cols.indexOf('label'), si = pool.cols.indexOf('src');
  const srcOf = new Map(pool.rows.map(r => [r[li], r[si]]));
  const qmids = hint ? await wdMids([...new Set(labels.map(l => srcOf.get(l)).filter(x => /^Q\d+$/.test(x || '')))]) : {};
  for (const label of labels) {
    const c = { label, kw: label, lang: 'tr', geo: 'TR', en: null, note: null };
    if (hint) {
      const qid = srcOf.get(label);
      let hit = qmids[qid] ? { mid: qmids[qid], title: label, type: 'wikidata ' + qid } : null;
      if (!hit) { const tops = await autoTopics(label, q.pool); hit = tops.find(t => hint.test(t.type || '')); }
      if (!hit) hit = await wdSearchMid(label, hint);
      if (!hit && TRQ[q.pool] && !normTr(label).includes(normTr(TRQ[q.pool]).split(' ')[0])) hit = await wdSearchMid(label + ' ' + TRQ[q.pool], hint);
      if (hit) { c.kw = hit.mid; c.lang = 'topic'; c.en = hit.title; c.note = `${hit.title} [${hit.type}]`; }
      else { c.kw = null; c.note = 'no topic entity with matching type'; }
    } else if (mode === 'entext') {
      const tops = await autoTopics(label, null);
      c.en = tops[0] ? tops[0].title : label; c.kw = c.en; c.lang = 'en'; c.note = tops[0] ? `${tops[0].title} [${tops[0].type}]` : 'no English title, label used';
    }
    if (G0 === '') c.geo = 'world';
    C.push(c);
  }
  // Ambiguity rule (user 2026-11-29): raw search-term values are never used. An answer whose label cannot be resolved
  // to a topic entity of the pool's type stays unranked (logged as doubt), even if most of the pool is unresolved.
  const live = C.filter(c => c.kw);
  // anchor: probe first 5 live candidates; pick a moderate one (smallest mean >= 15% of probe max)
  let anchor = null, probeIdx = 0;
  while (!anchor && probeIdx < live.length) {
    const probe = live.slice(probeIdx, probeIdx + PROBE);
    const r = await fetchBatch(probe.map(c => c.kw), G0);
    r.cached ? stats.cached++ : stats.fetched++;
    const mx = Math.max(...r.means);
    if (mx > 0) {
      let best = -1;
      r.means.forEach((m, j) => { if (m >= 0.15 * mx && (best < 0 || m < r.means[best])) best = j; });
      anchor = { label: probe[best].label, kw: probe[best].kw, value: 100 };
    }
    probeIdx += PROBE;
  }
  const result = { id: q.id, pool: q.pool, scope, geo0: G0 || 'world', mode, hint: hint ? String(hint) : null, closed, cap, anchor: anchor && anchor.label, stats, candidates: C };
  if (!anchor) { C.forEach(c => { c.value = 0; c.signal = false; }); return result; }
  // pass 1: TR against main anchor
  const rest = live.filter(c => c.label !== anchor.label);
  const m1 = await measure(rest, anchor, G0, stats);
  const anc = C.find(c => c.label === anchor.label); anc.value = 100; anc.raw = 100; anc.signal = true; anc.step = 'anchor';
  rest.forEach(c => Object.assign(c, m1[c.label], { step: 'tr' }));
  // pass 2: chain weak ones against a weaker, well-measured secondary anchor
  const weak = rest.filter(c => c.raw < CHAIN);
  let anchor2 = null;
  if (weak.length) {
    // weakest well-measured term (raw >= 3); if none (dominant anchor), the strongest remaining term with raw >= 1
    let good = rest.filter(c => c.raw >= 3 && c.anchorRaw >= 3).sort((a, b) => a.value - b.value);
    if (!good.length) good = rest.filter(c => c.raw >= 1 && c.anchorRaw >= 3).sort((a, b) => b.value - a.value);
    if (good.length) {
      anchor2 = { label: good[0].label, kw: good[0].kw, value: good[0].value };
      const m2 = await measure(weak, anchor2, G0, stats);
      weak.forEach(c => Object.assign(c, m2[c.label], { step: 'tr-chain' }));
    }
  }
  result.anchor2 = anchor2 && anchor2.label;
  const base = anchor2 || anchor;
  // pass 3 (text mode): English name in TR for still-weak candidates
  let still = rest.filter(c => c.raw < WEAK);
  if (mode === 'text' && still.length) {
    const enItems = [];
    for (const c of still) {
      const tops = await autoTopics(c.label, null);
      const t = tops[0];
      if (t && normTr(t.title) !== normTr(c.label)) { c.en = t.title; enItems.push({ label: c.label, kw: t.title }); }
      else if (t) c.en = t.title;
    }
    const m3 = await measure(enItems, base, 'TR', stats);
    enItems.forEach(e => { const c = C.find(x => x.label === e.label); const m = m3[e.label];
      if (m.raw >= WEAK) Object.assign(c, m, { kw: e.kw, lang: 'en', step: 'en-tr' }); });
    still = rest.filter(c => c.raw < WEAK);
  }
  // pass 4: worldwide (English name, or the topic) bridged to the TR scale via the base anchor
  if (still.length && G0 === 'TR') {
    const wItems = still.map(c => ({ label: c.label, kw: mode === 'topic' ? c.kw : (c.en || c.label) }));
    const baseW = { kw: base.kw, value: base.value };
    const m4 = await measure(wItems, baseW, '', stats);
    // bridged world values are capped below the weakest TR-measured answer: these answers had no measurable TR
    // signal, so worldwide data may only order them inside the tail, never lift them above TR-measured ones.
    const trMin = Math.min(...C.filter(c => (c.raw || 0) >= WEAK && c.value > 0).map(c => c.value), base.value);
    const ws = wItems.map(w => m4[w.label]).filter(m => m.raw >= WEAK && m.anchorRaw > 0);
    const wMax = Math.max(0, ...ws.map(m => m.value));
    wItems.forEach(w => { const c = C.find(x => x.label === w.label); const m = m4[w.label];
      if (m.raw >= WEAK && m.anchorRaw > 0) Object.assign(c, m, { value: wMax > 0.9 * trMin ? 0.9 * trMin * m.value / wMax : m.value, kw: w.kw, lang: mode === 'topic' ? 'topic' : 'en', geo: 'world', step: 'world' }); });
  }
  C.forEach(c => { if (c.value === undefined) c.value = 0; c.signal = (c.raw || 0) >= WEAK; if (!c.signal) c.value = 0; });
  return result;
}

async function main() {
  const prev = fs.existsSync(OUTFILE) ? JSON.parse(fs.readFileSync(OUTFILE, 'utf8')) : { questions: [] };
  const done = new Map(prev.questions.map(x => [x.id, x]));
  const qs = loadQuestions().filter(q => !SKIP.has(q.id) && (!ONLY || ONLY.has(q.id)));
  let blocked = null;
  for (const q of qs) {
    const pool = loadGlobal(poolFile(q.pool)).PUSULLA_POOLS[q.pool];
    const sp = scopesOf(q);
    try {
      const runs = {};
      for (const sc of sp.runs) {
        const r = await runQuestion(q, pool, sc);
        runs[sc] = r;
        const top = r.candidates.filter(c => c.signal).sort((a, b) => b.value - a.value).slice(0, 5).map(c => `${c.label} ${c.value.toFixed(1)}`).join(', ');
        console.log(`${q.id} <${sc}> [${r.mode}] anchor ${r.anchor}/${r.anchor2 || '-'} sig ${r.candidates.filter(c => c.signal).length}/${r.candidates.length} fetched ${r.stats.fetched} :: ${top}`);
      }
      done.set(q.id, { id: q.id, pool: q.pool, scope: SCOPE[q.id] ? SCOPE[q.id].scope : 'tr', blend: sp.blend, runs });
    } catch (e) {
      if (!(e instanceof Blocked)) throw e;
      blocked = e.message; console.log('BLOCKED at ' + q.id + ': ' + blocked); break;
    }
    fs.writeFileSync(OUTFILE, JSON.stringify({ generated: new Date().toISOString(), weak: WEAK, years: YEARS, questions: [...done.values()] }, null, 1));
  }
  console.log(blocked ? 'STOPPED (blocked)' : 'DONE', done.size);
}
main().catch(e => { console.error(e); process.exit(1); });
