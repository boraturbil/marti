/* Step 1: manual rows -> QID through an enwiki title (titles.json), then English labels, aliases, enwiki sitelink for every QID. */
'use strict';
const L = require('./lib');
const POOLS = require('./pools');
const titles = require('./titles.json');
const extras = L.extras();

const PACE = 6500; // requests without contact details are limited to 10 a minute

(async () => {
  const res = L.store('titles_resolved');
  const ent = L.store('entities');
  const want = new Set();
  const need = new Set();
  const size = {}; for (const p of POOLS) size[p] = L.loadTrPool(p).rows.length;
  POOLS.sort((a, b) => size[a] - size[b]); // small pools first
  for (const p of POOLS) {
    for (const r of L.rowsOf(L.loadTrPool(p))) if (L.isQ(r.src)) want.add(r.src);
    for (const t of Object.values(titles[p] || {})) if (t) { if (L.isQ(t)) want.add(t); else if (!(t in res.data)) need.add(t); }
  }
  for (const p of Object.keys(extras)) for (const x of extras[p]) if (!(x.title in res.data)) need.add(x.title);
  console.log('titles to resolve', need.size, 'qids', want.size);
  for (const c of L.chunk([...need], 50)) {
    const j = await L.getJson('https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&prop=pageprops&ppprop=wikibase_item|disambiguation&redirects=1&titles=' + encodeURIComponent(c.join('|')));
    const q = j.query; const mv = {};
    for (const x of [...(q.normalized || []), ...(q.redirects || [])]) mv[x.from] = x.to;
    const pg = {}; for (const x of q.pages) pg[x.title] = x;
    for (const t of c) {
      let k = t; for (let i = 0; i < 4 && mv[k]; i++) k = mv[k];
      const x = pg[k]; const pp = (x && x.pageprops) || {};
      res.data[t] = { to: k, qid: pp.disambiguation !== undefined ? null : (pp.wikibase_item || null), dis: pp.disambiguation !== undefined || undefined, missing: !x || x.missing || undefined };
    }
    res.save(); await L.sleep(PACE);
  }
  for (const p of POOLS) for (const t of Object.values(titles[p] || {})) if (t && res.data[t] && res.data[t].qid) want.add(res.data[t].qid);
  for (const p of Object.keys(extras)) for (const x of extras[p]) if (res.data[x.title] && res.data[x.title].qid) want.add(res.data[x.title].qid);
  const manual = new Set(Object.values(res.data).map((x) => x.qid).filter(Boolean)); // no real sitelink count in the source pool
  const todo = [...want].sort((a, b) => manual.has(b) - manual.has(a)).filter((q) => !ent.data[q]);
  console.log('entities to fetch', todo.length);
  let n = 0;
  for (const c of L.chunk(todo, 50)) {
    const j = await L.getJson('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&formatversion=2&maxlag=5&props=labels|aliases|descriptions|sitelinks&languages=en|mul&sitefilter=enwiki&ids=' + c.join('|'));
    const pp = !c.some((q) => manual.has(q)) ? { query: { pages: [] } } : await L.getJson('https://www.wikidata.org/w/api.php?action=query&format=json&formatversion=2&prop=pageprops&ppprop=wb-sitelinks&redirects=1&titles=' + c.join('|'));
    const sl = {}; for (const x of pp.query.pages) sl[x.title] = x.pageprops ? +x.pageprops['wb-sitelinks'] : null;
    const rd = {}; for (const x of pp.query.redirects || []) rd[x.from] = x.to;
    for (const q of c) {
      const e = j.entities[q] || j.entities[rd[q]];
      if (!e || e.missing !== undefined) { ent.data[q] = { missing: true }; continue; }
      const g = (o, l) => (o && o[l] ? o[l].value : undefined);
      const al = []; for (const l of ['en', 'mul']) for (const a of (e.aliases && e.aliases[l]) || []) al.push(a.value);
      ent.data[q] = { id: e.id, en: g(e.labels, 'en'), mul: g(e.labels, 'mul'), d: g(e.descriptions, 'en'), al, t: e.sitelinks && e.sitelinks.enwiki ? e.sitelinks.enwiki.title : undefined, sl: sl[rd[q] || q] };
    }
    if (++n % 5 === 0) { ent.save(); console.log(n * 50, '/', todo.length, new Date().toISOString().slice(11, 19)); }
    await L.sleep(PACE);
  }
  ent.save();
  console.log('done', Object.keys(ent.data).length);
})().catch((e) => { console.error(e); process.exit(1); });
