'use strict';
// 45_generic.js - config-driven harvester for the "new100" pools.
// Spec: new100.json  [{id, cats:[trwiki category names], depth, wd:"SPARQL where body", expect, minSl, max, yearProps}]
// Writes only out/raw_<id>.json (never touches other pools). Usage: node 45_generic.js [--only a,b] [--force]
const fs = require('fs'), path = require('path');
const { mwQuery, getQidsForTitles } = require('./lib/mw');
const { fetchPagedQidsAndSitelinks, fetchEntitiesDetails, buildRawRows } = require('./lib/open_util');
const { querySparql, val, qidOf } = require('./lib/sparql');

const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const OUT = arg('--out-dir') ? path.resolve(arg('--out-dir')) : path.join(__dirname, 'out');
const specs = JSON.parse(fs.readFileSync(path.resolve(__dirname, arg('--spec') || 'new100.json'), 'utf8'));
const ONLY = arg('--only') ? new Set(arg('--only').split(',')) : null;
const FORCE = process.argv.includes('--force');
const BAD_TITLE = /(listesi|\bliste\b|şablon|^\d{4}\b)/i;

async function categoryTitles(cat, depth, seen, titles) {
  if (seen.has(cat)) return;
  seen.add(cat);
  let cont = null;
  do {
    const p = { action: 'query', list: 'categorymembers', cmtitle: 'Kategori:' + cat, cmlimit: '500', cmtype: 'page|subcat' };
    if (cont) p.cmcontinue = cont;
    const d = await mwQuery(p);
    for (const m of (d.query && d.query.categorymembers) || []) {
      if (m.ns === 0) titles.add(m.title);
      else if (m.ns === 14 && depth > 0) await categoryTitles(m.title.replace(/^Kategori:/, ''), depth - 1, seen, titles);
    }
    cont = d.continue && d.continue.cmcontinue;
  } while (cont);
}

async function sitelinks(qids) {
  const m = {};
  for (let i = 0; i < qids.length; i += 150) {
    const rows = await querySparql(`SELECT ?i ?sl WHERE { VALUES ?i { ${qids.slice(i, i + 150).map(q => 'wd:' + q).join(' ')} } ?i wikibase:sitelinks ?sl . }`);
    for (const r of rows) m[qidOf(val(r, 'i'))] = parseInt(val(r, 'sl'), 10) || 0;
  }
  return m;
}

async function harvest(s) {
  const slMap = new Map(), trTitle = {};
  if (s.wd) for (const r of await fetchPagedQidsAndSitelinks(s.wd, { minSl: s.minSl || 0, maxRows: 4000 })) slMap.set(r.qid, r.sl);
  if (s.cats) {
    const titles = new Set(), seen = new Set();
    for (const c of s.cats) await categoryTitles(c, s.depth || 0, seen, titles);
    const clean = [...titles].filter(t => !BAD_TITLE.test(t));
    const map = await getQidsForTitles(clean);
    const qids = [...new Set(Object.values(map))];
    for (const [t, q] of Object.entries(map)) trTitle[q] = t;
    const sl = await sitelinks(qids);
    for (const q of qids) if ((sl[q] || 0) >= (s.minSl || 0)) slMap.set(q, sl[q] || 0);
  }
  let list = [...slMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, s.max || 400);
  if (!list.length) return [];
  const det = await fetchEntitiesDetails(list.map(x => x[0]), s.yearProps || [], {});
  // Excluded types (e.g. lists, disambiguation pages)
  const items = list.map(([qid, sl]) => {
    const d = det[qid];
    return Object.assign({}, d, { sl, trLabel: d.trLabel || trTitle[qid] || null, extraAliases: trTitle[qid] ? [trTitle[qid].replace(/\s*\(.*\)$/, '')] : [] });
  });
  const rows = buildRawRows(items, { latinFallback: s.latin === true || (s.latin !== false && !!s.cats) });
  return s.needYear ? rows.filter(r => r.year !== null) : rows;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (const s of specs) {
    if (ONLY && !ONLY.has(s.id)) continue;
    const file = path.join(OUT, `raw_${s.id}.json`);
    if (fs.existsSync(file) && !FORCE) { console.log(s.id, 'skip (exists)'); continue; }
    try {
      const rows = await harvest(s);
      if (!rows.length) { console.log(s.id, 'EMPTY'); continue; }
      fs.writeFileSync(file, JSON.stringify({ pool: s.id, mode: s.expect ? 'k' : 'a', expect: s.expect || null, yearKind: s.yearKind || null, source: ['wikidata'].concat(s.cats ? ['trwiki'] : []), rows }, null, 1));
      const yr = rows.filter(r => r.year !== null).length;
      console.log(s.id, 'rows', rows.length, s.expect ? 'expect ' + s.expect : '', 'years', yr, ':: ' + rows.slice(0, 8).map(r => r.label).join(', '));
    } catch (e) { console.log(s.id, 'ERROR', String(e.message || e).slice(0, 150)); }
  }
})();
