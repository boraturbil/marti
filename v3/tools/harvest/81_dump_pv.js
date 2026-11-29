'use strict';
// Pageviews from downloaded pageview_complete dumps (replaces the slow API pass of 80_pageviews.js).
// modes: titles  -> resolve missing Wikidata sitelinks, write <work>/titles.json
//        filter  -> stdin = dump lines, stdout = "wiki\ttitle\tviews" for wanted titles only
//        build   -> sum <work>/part/*.tsv into out/pv_<pool>.json {key:{tr,en,raw}}; key = row src (Qid or "tr:Title")
const fs = require('fs'), path = require('path'), vm = require('vm'), readline = require('readline');
const ROOT = path.resolve(__dirname, '..', '..'), OUT = path.join(__dirname, 'out');
const WD = path.join(OUT, 'cache/pv/wd'), WORK = process.env.PVWORK || 'D:/wiki_dumps';
const mode = process.argv[2];
function pools() {
  return fs.readdirSync(path.join(ROOT, 'data/pool')).filter(f => f.endsWith('.js')).map(f => {
    const id = f.slice(0, -3), sb = { PUSULLA_POOLS: {} }; sb.window = sb.self = sb.globalThis = sb;
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data/pool', f), 'utf8'), sb);
    const p = sb.PUSULLA_POOLS[id], i = p.cols.indexOf('src');
    return { id, keys: [...new Set(p.rows.map(r => r[i]).filter(s => /^(Q\d+$|tr:|en:)/.test(s)))] };
  });
}
const rd = p => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
function titlesOf(key) {
  if (key.startsWith('tr:')) return { tr: key.slice(3), en: null };
  if (key.startsWith('en:')) return { tr: null, en: key.slice(3) };
  return rd(path.join(WD, key + '.json'));
}
const us = t => t.replace(/ /g, '_');
async function titles() {
  fs.mkdirSync(WD, { recursive: true });
  const need = [...new Set(pools().flatMap(p => p.keys))].filter(k => /^Q/.test(k) && !fs.existsSync(path.join(WD, k + '.json')));
  console.log('sitelinks to resolve:', need.length);
  // SPARQL: 400 ids per request instead of 50 (wbgetentities was rate limited to hours)
  let failed = 0;
  for (let i = 0; i < need.length; i += 400) {
    const batch = need.slice(i, i + 400);
    const q = 'SELECT ?i ?tr ?en WHERE { VALUES ?i {' + batch.map(x => 'wd:' + x).join(' ') + '} ' +
      'OPTIONAL { ?a schema:about ?i; schema:isPartOf <https://tr.wikipedia.org/>; schema:name ?tr } ' +
      'OPTIONAL { ?b schema:about ?i; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?en } }';
    let j = null;
    for (let a = 0; a < 8 && !j; a++) {
      await new Promise(r => setTimeout(r, 1200));
      try {
        const res = await fetch('https://query.wikidata.org/sparql', { method: 'POST', body: new URLSearchParams({ query: q }),
          headers: { 'User-Agent': 'pusulla-harvest/1.0 (offline quiz data tool)', Accept: 'application/sparql-results+json' }, signal: AbortSignal.timeout(60000) });
        if (res.ok) j = await res.json();
        else { console.log('retry', res.status); await new Promise(r => setTimeout(r, (+res.headers.get('retry-after') || 10 * (a + 1)) * 1000)); }
      } catch (e) { console.log('retry', e.message); }
    }
    if (!j) { failed += batch.length; continue; }
    const found = {};
    for (const x of j.results.bindings) found[x.i.value.split('/').pop()] = { tr: x.tr ? x.tr.value : null, en: x.en ? x.en.value : null };
    for (const id of batch) fs.writeFileSync(path.join(WD, id + '.json'), JSON.stringify(found[id] || { tr: null, en: null }));
    console.log(Math.min(i + 400, need.length), '/', need.length);
  }
  const want = { tr: new Set(), en: new Set() };
  for (const p of pools()) for (const k of p.keys) { const t = titlesOf(k); if (t) for (const w of ['tr', 'en']) if (t[w]) want[w].add(us(t[w])); }
  fs.writeFileSync(path.join(WORK, 'titles.json'), JSON.stringify({ tr: [...want.tr], en: [...want.en] }));
  console.log(`titles tr=${want.tr.size} en=${want.en.size} unresolved=${failed}`);
}
function filter() {
  const t = rd(path.join(WORK, 'titles.json'));
  const want = { 'tr.wikipedia': new Set(t.tr), 'en.wikipedia': new Set(t.en) }, sum = new Map();
  let lines = 0, bad = 0;
  readline.createInterface({ input: process.stdin, crlfDelay: Infinity }).on('line', l => {
    const f = l.split(' '); const s = want[f[0]];
    if (!s || !s.has(f[1])) return;
    lines++; const n = Number(f[4]);
    if (f.length !== 6 || !Number.isFinite(n)) { bad++; return; }
    const k = f[0].slice(0, 2) + '\t' + f[1]; sum.set(k, (sum.get(k) || 0) + n);
  }).on('close', () => {
    for (const [k, v] of sum) process.stdout.write(k + '\t' + v + '\n');
    process.stderr.write(`matched=${lines} bad=${bad} titles=${sum.size}\n`);
  });
}
function build() {
  const sum = new Map(), dir = path.join(WORK, 'part'), files = fs.readdirSync(dir).filter(f => f.endsWith('.tsv'));
  for (const f of files) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
    if (!l) continue; const [w, t, v] = l.split('\t'); sum.set(w + '\t' + t, (sum.get(w + '\t' + t) || 0) + +v);
  }
  for (const p of pools()) {
    const out = {}; let hit = 0;
    for (const k of p.keys) {
      const t = titlesOf(k) || {};
      const tr = t.tr ? sum.get('tr\t' + us(t.tr)) || 0 : 0, en = t.en ? sum.get('en\t' + us(t.en)) || 0 : 0;
      out[k] = { tr, en, raw: 3 * tr + en }; if (tr || en) hit++;
    }
    fs.writeFileSync(path.join(OUT, `pv_${p.id}.json`), JSON.stringify(out));
    console.log(`${p.id}: ${hit}/${p.keys.length}`);
  }
  console.log('parts used:', files.length);
}
if (mode === 'titles') titles(); else if (mode === 'filter') filter(); else if (mode === 'build') build(); else console.log('usage: titles|filter|build');
