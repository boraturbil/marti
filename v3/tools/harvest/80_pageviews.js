'use strict';
// W1: Wikimedia pageviews (tr+en, last ~60 days via action API, 50 titles/request) per pool row.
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
let DELAY = 300; // adaptive: grows on 429 (Wikimedia rate limit is strict for anonymous clients)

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
  for (let attempt = 0; attempt < 40; attempt++) {
    const wait = last + DELAY - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
    stats.requests++;
    let res;
    try {
      res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(30000) });
    } catch (e) { if (process.env.PVDBG) console.log("err", e.message, url); stats.retries++; await sleep(1000 * 2 ** attempt); continue; }
    if (res.status === 404) return { notFound: true };
    if (res.status === 429 || res.status >= 500) { if (process.env.PVDBG) console.log('retry', res.status, 'ra', res.headers.get('retry-after')); stats.retries++; const ra = +res.headers.get('retry-after') || 0; await sleep(Math.min(120000, Math.max(ra * 1000 + 1000, 3000))); continue; }
    if (!res.ok) { stats.failures++; return null; }
    DELAY = Math.max(300, DELAY * 0.95);
    const jj = await res.json();
    if (jj && jj.error && jj.error.code === 'maxlag') { stats.retries++; await sleep(3000 * (attempt + 1)); continue; }
    return jj;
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

// Batched action-API pageviews (last ~60 days, 50 titles/request). Cache: cache/pv/{tr60|en60}/{qid}.json = {title,total}
async function fetchViews(wiki, items, offline) { // items: [{qid,title}]
  const dir = wiki + '60';
  const need = [];
  const res = {};
  for (const it of items) {
    const c = rd(path.join(CACHE, dir, it.qid + '.json'));
    if (c) res[it.qid] = c.total;
    else if (!it.title) { if (!offline) wr(path.join(CACHE, dir, it.qid + '.json'), { title: null, total: 0 }); res[it.qid] = 0; }
    else if (offline) res[it.qid] = 0;
    else need.push(it);
  }
  for (let i = 0; i < need.length; i += 50) {
    const b = need.slice(i, i + 50);
    const url0 = 'https://' + wiki + '.wikipedia.org/w/api.php?action=query&prop=pageviews&format=json&redirects=1&maxlag=5&titles=' + encodeURIComponent(b.map(x => x.title).join('|'));
    const totals = {}; // final title -> sum
    const map = {};    // from -> to
    let cont = '', ok = true;
    for (let g = 0; g < 20; g++) {
      const j = await getJson(url0 + (cont ? '&pvipcontinue=' + encodeURIComponent(cont) : ''));
      if (!j || !j.query) { ok = false; break; }
      for (const n of j.query.normalized || []) map[n.from] = n.to;
      for (const r of j.query.redirects || []) map[r.from] = r.to;
      for (const p of Object.values(j.query.pages || {})) {
        let t = totals[p.title] || 0;
        for (const v of Object.values(p.pageviews || {})) t += v || 0;
        totals[p.title] = t;
      }
      if (j.continue && j.continue.pvipcontinue) cont = j.continue.pvipcontinue; else break;
    }
    if (!ok) { for (const it of b) res[it.qid] = 0; continue; } // not cached; retried next run
    for (const it of b) {
      let t = it.title, k = 0;
      while (map[t] && k++ < 5) t = map[t];
      const total = totals[t] || 0;
      wr(path.join(CACHE, dir, it.qid + '.json'), { title: t, total });
      res[it.qid] = total;
    }
  }
  return res;
}

async function main() {
  const args = parseArgs(process.argv);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const pools = args.only ? [args.only] : fs.readdirSync(POOL_DIR).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));
  const PRIO = ['sarki', 'meyve', 'sebze', 'corba', 'tatli', 'kahvaltilik', 'meslek', 'icat', 'uzay_sondasi', 'turk_dizisi', 'turk_filmi', 'prog_dili'];
  pools.sort((a, b) => { const x = PRIO.indexOf(a), y = PRIO.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
  for (const id of pools) {
    const pool = loadPool(id);
    if (!pool) { console.log(id + ': not loadable'); continue; }
    const si = pool.cols.indexOf('src');
    let qids = [...new Set(pool.rows.map(r => r[si]).filter(s => /^Q\d+$/.test(s)))];
    if (args.limit) qids = qids.slice(0, args.limit);
    const before = stats.requests;
    const out = {};
    const outP = path.join(OUT_DIR, `pv_${id}.json`);
    for (let c = 0; c < qids.length || c === 0; c += 100) {
      const ch = qids.slice(c, c + 100);
      await resolveBatch(ch, args.offline);
      const wds = {};
      for (const q of ch) wds[q] = rd(path.join(CACHE, 'wd', q + '.json'));
      const trv = await fetchViews('tr', ch.map(q => ({ qid: q, title: wds[q] && wds[q].tr })), args.offline);
      const env = await fetchViews('en', ch.map(q => ({ qid: q, title: wds[q] && wds[q].en })), args.offline);
      for (const q of ch) out[q] = { tr: trv[q] || 0, en: env[q] || 0, raw: 3 * (trv[q] || 0) + (env[q] || 0) };
      wr(outP, out); // incremental: partial results are on disk after every chunk
      if (qids.length > 100) console.log(`  ${id} ${Math.min(c + 100, qids.length)}/${qids.length} req=${stats.requests}`);
    }
    console.log(`${id}: ${qids.length} qids, ${stats.requests - before} requests`);
  }
  console.log(JSON.stringify(stats));
}
main().catch(e => { console.error(e); process.exit(1); });
