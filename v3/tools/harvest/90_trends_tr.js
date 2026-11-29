'use strict';
// Google Trends TR ranking layer for the 72 Pusulla questions. PREVIEW ONLY (never writes data/share).
// Usage (from v3/):
//   node tools/harvest/90_trends_tr.js [--only <qid>] [--offline] [--limit <n>]
//     default   : cache-first, fetch missing batches (stops on block, keeps cache), write preview
//     --offline : no network; use cache only (for rebuilding the preview after a block)
// Output: tools/harvest/out/trends_tr.json
// Needs google-trends-api: npm i --prefix tools/harvest/lib google-trends-api  (or set GTA_PATH)
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..', '..');           // v3/
const OUT = path.join(__dirname, 'out');
const CACHE = path.join(OUT, 'cache', 'trends');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const only = arg('--only'), limit = +(arg('--limit') || 0), OFFLINE = process.argv.includes('--offline');
const TOP = 20, BATCH = 4, YEARS = 3, GEO = 'TR';
const PROBE = 5;                                              // anchor probe size (anchor must have signal)
// Categories with abstract / ambiguous labels (PAY_KAYNAKLARI.md section 2) -> trends_ok:false
const TRENDS_UNRELIABLE = new Set(['meslek_01', 'hayvan_01', 'icat_01', 'insan_organi_01', 'element_01',
  'takimyildiz_01', 'dosya_uzantisi_01', 'bilgisayar_donanimi_01', 'dag_01', 'deniz_okyanus_01']);
// Labels that are also common words / letters -> resolved to a Trends topic entity of the right type
const AMBIG = new Set(['elma', 'armut', 'kiraz', 'ağrı', 'nar', 'vişne', 'çilek', 'portakal', 'kayısı', 'go', 'r', 'c',
  'java', 'swift', 'rust', 'ruby', 'dart', 'python', 'apple', 'gül', 'lale', 'kedi', 'kartal', 'sinek', 'ada', 'dağ', 'su', 'kar', 'sinan']);
// Expected Trends topic type per pool (regex on the topic "type" field) for disambiguation
const TYPE_HINT = {
  meyve: /fruit|food|plant|produce/i, sebze: /vegetable|food|plant|produce/i,
  corba: /food|dish|soup|cuisine/i, kahvaltilik: /food|dish|cuisine/i, tatli: /dessert|food|dish|cuisine/i,
  baharat: /spice|food|plant/i, icecek: /drink|beverage|food/i, peynir_cesidi: /cheese|food/i, turk_kebabi: /food|dish|cuisine/i,
  prog_dili: /programming|software|language/i, tarayici: /software|browser/i, isletim_sistemi: /software|operating/i,
  sosyal_medya: /website|social|software|company|service/i, hayvan: /animal|species|mammal|bird|fish/i,
  otomobil_markasi: /company|brand|automaker|manufacturer/i, telefon_markasi: /company|brand|manufacturer/i,
  havayolu: /airline|company|brand/i, turk_markasi: /company|brand/i, oyun_konsolu: /video game|console|hardware/i,
};
const normTr = s => s.toLocaleLowerCase('tr').trim();

function loadGlobal(file) {
  const sb = {}; sb.window = sb.self = sb.globalThis = sb;
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sb); return sb;
}
function loadQuestions() {
  const qs = [];
  for (const f of ['data/q_demo.js', 'data/q_demo2.js']) qs.push(...loadGlobal(path.join(ROOT, f)).PUSULLA_QUESTIONS);
  return qs;
}
function loadPool(id) {
  const f = path.join(ROOT, 'data/pool', id + '.js');
  if (!fs.existsSync(f)) return null;
  return loadGlobal(f).PUSULLA_POOLS[id];
}
// Candidates: top TOP pool rows by static salience (col "sl").
function candidates(pool) {
  const li = pool.cols.indexOf('label'), si = pool.cols.indexOf('sl');
  return [...pool.rows].sort((a, b) => (b[si] || 0) - (a[si] || 0)).slice(0, TOP).map(r => r[li]);
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const jitter = () => 3500 + Math.random() * 1500;
const hash = o => crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 16);

let gta = null;
function trends() {
  if (gta) return gta;
  const p = process.env.GTA_PATH || path.join(__dirname, 'lib', 'node_modules', 'google-trends-api');
  try { gta = require(p); } catch (e) { gta = require('google-trends-api'); }
  return gta;
}
class Blocked extends Error {}
const isRateErr = msg => /429|Too Many|CAPTCHA|captcha|Unexpected token|not valid JSON|<html/i.test(msg);

// Generic cached call with backoff. Stops (Blocked) after the backoff schedule; never bypasses.
async function cachedCall(key, fn) {
  const file = path.join(CACHE, key + '.json');
  if (fs.existsSync(file)) return { ...JSON.parse(fs.readFileSync(file, 'utf8')), cached: true };
  if (OFFLINE) throw new Blocked('offline: not cached');
  const waits = [30e3, 60e3, 120e3, 240e3];
  for (let attempt = 0; ; attempt++) {
    try {
      const rec = await fn();
      fs.mkdirSync(CACHE, { recursive: true });
      fs.writeFileSync(file, JSON.stringify(rec));
      await sleep(jitter());
      return { ...rec, cached: false };
    } catch (e) {
      const msg = String((e && e.message) || e);
      const rate = isRateErr(msg);
      if (rate && attempt >= waits.length) throw new Blocked(msg.slice(0, 200));
      if (!rate && attempt >= 1) throw new Blocked('non-rate error: ' + msg.slice(0, 200));
      const w = rate ? waits[attempt] : 10e3;
      console.log(`  backoff ${w / 1000}s (${msg.slice(0, 80)})`);
      await sleep(w);
    }
  }
}

// Resolve a label to a Trends topic mid via autocomplete when the label is ambiguous and a type hint exists.
async function resolveKeyword(label, poolId) {
  const hint = TYPE_HINT[poolId];
  if (!AMBIG.has(normTr(label)) || !hint) return { kw: label, note: null };
  const res = await cachedCall('topic_' + hash([label, GEO]), async () => {
    const raw = await trends().autoComplete({ keyword: label, hl: 'tr', geo: GEO });
    return JSON.parse(raw);                                     // { default: { topics: [...] } }
  });
  const topics = (res.default && res.default.topics) || [];
  const hit = topics.find(t => normTr(t.title) === normTr(label) && hint.test(t.type || ''));
  return hit ? { kw: hit.mid, note: `topic ${hit.mid} (${hit.type})` } : { kw: label, note: 'ambiguous, no matching topic type' };
}

// One batch (up to 5 keywords). Returns mean value per keyword over the window (last partial point dropped).
async function fetchBatch(keywords) {
  return cachedCall('b_' + hash([keywords, GEO, YEARS]), async () => {
    const start = new Date(Date.now() - YEARS * 365 * 864e5), end = new Date();
    const raw = await trends().interestOverTime({ keyword: keywords, geo: GEO, startTime: start, endTime: end });
    const j = JSON.parse(raw);                                  // CAPTCHA/HTML pages fail here
    const tl = j.default.timelineData.slice(0, -1);             // drop partial last point
    // per-term mean over points where that term has data (a term without data must not blank the batch)
    const means = keywords.map((_, i) => {
      const pts = tl.filter(p => p.hasData && p.hasData[i]);
      return pts.reduce((s, p) => s + (+p.value[i] || 0), 0) / Math.max(1, pts.length);
    });
    return { keywords, geo: GEO, years: YEARS, fetched: new Date().toISOString(), points: tl.length, means };
  });
}

// Anchor = first probe candidate with signal (highest-salience nonzero); every batch contains the anchor
// and is rebased to the first-batch anchor level. Returns label -> rebased mean.
async function rankQuestion(pool, poolId) {
  const labels = candidates(pool);
  const items = [];
  for (const l of labels) items.push({ label: l, ...(await resolveKeyword(l, poolId)) });
  const info = { anchor: null, probes: 0, cached: 0, fetched: 0, notes: items.filter(i => i.note).map(i => `${i.label}: ${i.note}`) };
  let anchorIdx = -1;
  for (let s = 0; s < items.length && anchorIdx < 0; s += PROBE) {
    const probe = items.slice(s, s + PROBE);
    const r = await fetchBatch(probe.map(i => i.kw));
    info.probes++; r.cached ? info.cached++ : info.fetched++;
    let best = -1, bestV = 0;
    probe.forEach((_, j) => { if (r.means[j] > bestV) { bestV = r.means[j]; best = j; } });
    if (best >= 0) anchorIdx = s + best;
  }
  if (anchorIdx < 0) return { labels, means: Object.fromEntries(labels.map(l => [l, 0])), info };
  const anchor = items[anchorIdx];
  info.anchor = anchor.label;
  const rest = items.filter((_, i) => i !== anchorIdx);
  const means = {}; let anchorRef = null;
  for (let i = 0; i < rest.length; i += BATCH) {
    const chunk = rest.slice(i, i + BATCH);
    const kw = [anchor.kw, ...chunk.map(c => c.kw)];
    const r = await fetchBatch(kw);
    r.cached ? info.cached++ : info.fetched++;
    if (anchorRef === null) anchorRef = r.means[0];
    const s = r.means[0] > 0 && anchorRef > 0 ? anchorRef / r.means[0] : 0;
    chunk.forEach((c, j) => { means[c.label] = r.means[j + 1] * s; });
  }
  means[anchor.label] = anchorRef || 0;
  return { labels, means, info };
}

function buildEntry(q, res) {
  const vals = res.labels.map(l => ({ label: l, raw: res.means[l] || 0 }));
  const sum = vals.reduce((s, v) => s + v.raw, 0);
  const ranked = vals.slice().sort((a, b) => b.raw - a.raw);
  const nz = ranked.filter(v => v.raw > 0).length;
  const ambig10 = ranked.slice(0, 10).filter(v => AMBIG.has(normTr(v.label))).length;
  const flags = [];
  if (TRENDS_UNRELIABLE.has(q.id) || TRENDS_UNRELIABLE.has(q.pool + '_01')) flags.push('abstract/ambiguous category (PAY_KAYNAKLARI s.2)');
  if (!res.info.anchor) flags.push('no anchor with signal (all candidates zero)');
  else if (nz < Math.ceil(res.labels.length * 0.6)) flags.push(`only ${nz}/${res.labels.length} candidates with signal`);
  if (ambig10 >= 2) flags.push(`${ambig10} ambiguous words in top 10`);
  const trends_ok = flags.length === 0;
  return {
    id: q.id, cat: q.cat, subject: q.subject, pool: q.pool, trends_ok,
    source_layer: trends_ok ? 'google_trends_tr_3y' : 'none (Trends not usable; other real sources needed)',
    confidence: trends_ok ? (nz >= res.labels.length * 0.85 ? 'medium' : 'low') : 'low',
    flags, anchor: res.info.anchor, disambiguation: res.info.notes,
    geo: GEO, window: YEARS + 'y', note: 'Relative search interest, used for ordering. Not a survey share.',
    ranking: ranked.map((v, i) => ({ rank: i + 1, label: v.label, trends_raw: +v.raw.toFixed(2), share: sum ? +(100 * v.raw / sum).toFixed(2) : 0 }))
  };
}

async function main() {
  const qs = loadQuestions().filter(q => !only || q.id === only).slice(0, limit || undefined);
  const out = { generated: new Date().toISOString(), preview: true, offline: OFFLINE,
    method: `anchor-scaled Google Trends TR, ${YEARS}y; top-${TOP} pool rows by sl; ambiguous labels resolved via autoComplete topic type; share = normalized trends mean`,
    questions: [], blocked: null };
  for (const q of qs) {
    const pool = loadPool(q.pool);
    if (!pool) { out.questions.push({ id: q.id, pool: q.pool, trends_ok: false, source_layer: 'none', flags: ['pool file missing'] }); continue; }
    if (out.blocked) { out.questions.push({ id: q.id, pool: q.pool, trends_ok: null, source_layer: 'not computed', flags: ['not fetched: blocked'] }); continue; }
    try {
      const res = await rankQuestion(pool, q.pool);
      console.log(`${q.id}: anchor ${res.info.anchor}, probes ${res.info.probes}, cached ${res.info.cached}, fetched ${res.info.fetched}`);
      out.questions.push(buildEntry(q, res));
    } catch (e) {
      if (!(e instanceof Blocked)) throw e;
      out.blocked = e.message;
      console.log('BLOCKED, stopping fetch: ' + e.message);
      out.questions.push({ id: q.id, pool: q.pool, trends_ok: null, source_layer: 'not computed', flags: ['blocked mid-run'] });
    }
  }
  const count = v => out.questions.filter(q => q.trends_ok === v).length;
  out.summary = { total: out.questions.length, trends_ok_true: count(true), trends_ok_false: count(false), not_computed: count(null) };
  fs.mkdirSync(OUT, { recursive: true });
  if (!only) fs.writeFileSync(path.join(OUT, 'trends_tr.json'), JSON.stringify(out, null, 1) + '\n');
  else console.log(JSON.stringify(out.questions[0], null, 1).slice(0, 1500));
  console.log('summary ' + JSON.stringify(out.summary) + (out.blocked ? ' BLOCKED' : ''));
}
main().catch(e => { console.error(e); process.exit(1); });
