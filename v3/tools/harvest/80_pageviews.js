'use strict';
// W1: Wikimedia pageviews (tr+en, last 12 full months) per pool row.
// Usage: node tools/harvest/80_pageviews.js [--pool sarki|--only sarki] [--offline] [--limit N]
// Output: out/pv_<pool>.json {qid:{tr,en,raw}}; cache: out/cache/pv/{wd|tr|en}/{qid}.json
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..', '..');
const POOL_DIR = path.join(ROOT, 'data', 'pool');
const OUT_DIR = path.join(__dirname, 'out');
const CACHE = path.join(OUT_DIR, 'cache', 'pv');
const UA = 'pusulla-harvest/1.0 (offline quiz data tool)';
let DELAY = 1000; // adaptive: grows on 429 (Wikimedia rate limit is strict for anonymous clients)
const START = '20251101', END = '20261031';

function parseArgs(argv) {
  const a = { only: null, offline: false, limit: 0 };
  for (let i = 2; i < argv.length; i++) {
    if ((argv[i] === '--only' || argv[i] === '--pool') && argv[i + 1]) a.only = argv[++i];
    else if (argv[i] === '--offline') a.offline = true;
    else if (argv[i] === '--limit' && argv[i + 1]) a.limit = +argv[++i];
  }
  return a;
}
const stats = { requests: 0, failures: 0, retries: 0 };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let last = 0;

async function getJson(url) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const wait = last + DELAY - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
    stats.requests++;
    let res;
    try {
      res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(30000) });
    } catch (e) { if (process.env.PVDBG) console.log("err", e.message, url); stats.retries++; await sleep(1000 * 2 ** attempt); continue; }
    if (res.status === 404) return { notFound: true };
    if (res.status === 429 || res.status >= 500) { if (process.env.PVDBG) console.log("retry", res.status, url); stats.retries++; const ra = +res.headers.get("retry-after") || 0; await sleep(Math.max(ra * 1000 + 500, 2000 * 2 ** attempt)); continue; }
    if (!res.ok) { stats.failures++; return null; }
    return res.json();
  }
  stats.failures++;
  return null;
}
const rd = p => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
function wr(p, o) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o)); }

function loadPool(id) {
  const sb = { PUSULLA_POOLS: {} };
  sb.window = sb; sb.self = sb; sb.globalThis = sb;
  vm.runInNewContext(fs.readFileSync(path.join(POOL_DIR, id + '.js'), 'utf8'), sb);
  return sb.PUSULLA_POOLS[id];
}

async function resolveBatch(qids, offline) {
  const need = qids.filter(q => !fs.existsSync(path.join(CACHE, 'wd', q + '.json')));
  if (offline) return;
  for (let i = 0; i < need.length; i += 50) {
    const b = need.slice(i, i + 50);
    const url = 'https://www.wikidata.org/w/api.php?action=wbgetentities&props=sitelinks&sitefilter=trwiki%7Cenwiki&format=json&ids=' + b.join('%7C');
    const j = await getJson(url);
    if (!j || !j.entities) continue;
    for (const q of b) {
      const e = j.entities[q];
      if (!e) continue;
      const sl = e.sitelinks || {};
      wr(path.join(CACHE, 'wd', q + '.json'), { tr: sl.trwiki ? sl.trwiki.title : null, en: sl.enwiki ? sl.enwiki.title : null });
    }
  }
}

async function views(wiki, qid, title, offline) {
  const p = path.join(CACHE, wiki, qid + '.json');
  const c = rd(p);
  if (c) return c.total;
  if (!title) { if (!offline) wr(p, { title: null, total: 0 }); return 0; }
  if (offline) return 0;
  const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/${wiki}.wikipedia/all-access/user/${encodeURIComponent(title.replace(/ /g, '_'))}/monthly/${START}/${END}`;
  const j = await getJson(url);
  if (j === null) return 0; // failure: not cached, retried next run
  const total = j.items ? j.items.reduce((s, it) => s + it.views, 0) : 0;
  wr(p, { title, total });
  return total;
}

async function main() {
  const args = parseArgs(process.argv);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const pools = args.only ? [args.only] : fs.readdirSync(POOL_DIR).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));
  for (const id of pools) {
    const pool = loadPool(id);
    if (!pool) { console.log(id + ': not loadable'); continue; }
    const si = pool.cols.indexOf('src');
    let qids = [...new Set(pool.rows.map(r => r[si]).filter(s => /^Q\d+$/.test(s)))];
    if (args.limit) qids = qids.slice(0, args.limit);
    const before = stats.requests;
    await resolveBatch(qids, args.offline);
    const out = {};
    let n = 0;
    for (const q of qids) {
      const wd = rd(path.join(CACHE, 'wd', q + '.json'));
      const tr = await views('tr', q, wd && wd.tr, args.offline);
      const en = await views('en', q, wd && wd.en, args.offline);
      out[q] = { tr, en, raw: 3 * tr + en };
      if (++n % 50 === 0) console.log(`  ${id} ${n}/${qids.length} req=${stats.requests} delay=${DELAY}`);
    }
    wr(path.join(OUT_DIR, `pv_${id}.json`), out);
    console.log(`${id}: ${qids.length} qids, ${stats.requests - before} requests`);
  }
  console.log(JSON.stringify(stats));
}
main().catch(e => { console.error(e); process.exit(1); });
