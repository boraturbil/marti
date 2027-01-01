/* English edition harvest: shared helpers. Only free public Wikimedia endpoints, disk cache, polite rate. */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const V3 = path.resolve(__dirname, '..', '..', '..');
const CACHE = path.join(__dirname, 'cache');
const UA = 'quiz-data-builder/1.0';
const HOSTS = new Set(['www.wikidata.org', 'en.wikipedia.org', 'wikimedia.org']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* GET JSON with retry on 429/5xx. 404 returns null. */
async function getJson(url) {
  if (!HOSTS.has(new URL(url).hostname)) throw new Error('host not allowed: ' + url);
  for (let a = 0; ; a++) {
    let res = null;
    try {
      res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(60000) });
      if (res.ok) {
        const j = await res.json();
        if (!j.error) return j;
        if (!/maxlag|ratelimited/.test(j.error.code || '')) throw new Error('API ' + JSON.stringify(j.error).slice(0, 200));
      } else if (res.status === 404) {
        return null;
      } else if (res.status !== 429 && res.status < 500) {
        throw Object.assign(new Error('HTTP ' + res.status + ' ' + url), { fatal: true });
      }
    } catch (e) {
      if (e.fatal || /^API /.test(e.message) || a >= 6) throw e;
    }
    if (a >= 6) throw new Error('retries exhausted: ' + url);
    const ra = res && res.headers ? parseInt(res.headers.get('retry-after') || '0', 10) : 0;
    await sleep(Math.max(ra * 1000, 2000 * Math.pow(2, a)));
  }
}

async function cachedJson(url, kind) {
  const dir = path.join(CACHE, kind);
  const f = path.join(dir, crypto.createHash('sha256').update(url).digest('hex').slice(0, 24) + '.json');
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'));
  const j = await getJson(url);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(f, JSON.stringify(j));
  return j;
}

/* One big JSON map on disk per kind, keyed by id/title. */
function store(name) {
  const f = path.join(CACHE, name + '.json');
  const data = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
  return { data, save() { fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(f + '.tmp', JSON.stringify(data)); fs.renameSync(f + '.tmp', f); } };
}

function chunk(a, n) { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; }

/* Turkish edition source, pinned: the Turkish edition later dropped or changed pools that the English data was reviewed against. */
const TR_COMMIT = 'dbe0f50';
const TR = path.join(CACHE, 'tr-' + TR_COMMIT);
if (!fs.existsSync(path.join(TR, 'ok'))) {
  const { execFileSync } = require('child_process'); const git = (...a) => execFileSync('git', a, { cwd: V3, maxBuffer: 1 << 28 });
  fs.mkdirSync(path.join(TR, 'pool'), { recursive: true });
  const names = git('ls-tree', '--full-tree', '--name-only', TR_COMMIT, 'v3/data/pool/').toString().trim().split('\n').map((n) => 'pool/' + path.posix.basename(n)).concat(['q_demo.js', 'q_demo2.js', 'q_new100.js']);
  for (const n of names) fs.writeFileSync(path.join(TR, n), git('show', TR_COMMIT + ':v3/data/' + n));
  fs.writeFileSync(path.join(TR, 'ok'), '');
}
function loadTrPool(id) {
  globalThis.PUSULLA_POOLS = globalThis.PUSULLA_POOLS || {};
  delete require.cache[require.resolve(path.join(TR, 'pool', id + '.js'))];
  require(path.join(TR, 'pool', id + '.js'));
  const p = globalThis.PUSULLA_POOLS[id];
  delete globalThis.PUSULLA_POOLS[id];
  return p;
}
function rowsOf(p) {
  return p.rows.map((r) => { const o = {}; p.cols.forEach((c, i) => { o[c] = r[i]; }); o.aliases = o.aliases || []; return o; });
}
/* extras.txt: {pool:[{title,label}]} */
function extras() {
  const o = {};
  for (const l of fs.readFileSync(path.join(__dirname, 'extras.txt'), 'utf8').split(/\r?\n/)) {
    if (!l || l[0] === '#') continue; const k = l.indexOf('|');
    o[l.slice(0, k)] = l.slice(k + 1).replace('Steins;Gate', 'Steins\u0001Gate').split(';').map((x) => { const [t, label] = x.replace('\u0001', ';').split('='); return { title: t.trim(), label }; }).filter((x) => x.title);
  }
  return o;
}
const isQ = (s) => /^Q\d+$/.test(s || '');

module.exports = { V3, TR, CACHE, UA, sleep, getJson, cachedJson, store, chunk, loadTrPool, rowsOf, isQ, extras };
