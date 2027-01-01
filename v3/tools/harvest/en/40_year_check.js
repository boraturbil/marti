/* Step 4: compares 5 random rows (fixed seed) of every timed pool with the dates on Wikidata. Lists differences, changes nothing. */
'use strict';
const path = require('path');
const L = require('./lib');
const B = require('./rows');
const PROPS = { P571: 'inception', P577: 'publication', P580: 'start', P575: 'discovery', P1191: 'first performance', P1619: 'opening', P1249: 'earliest record', P729: 'service entry' };
let seed = 20270101; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
(async () => {
  const reg = require(path.join(L.V3, 'data', 'en', 'pool_registry.js')); const st = L.store('dates'); const pick = [];
  for (const p of B.shipPools()) {
    const q = reg.questions[p + '_01']; if (!q || !q.time) continue;
    const rows = B.build(p).rows.filter((r) => r.year !== null && !r.years); for (let i = 0; i < 5 && rows.length; i++) pick.push([p, rows.splice(Math.floor(rnd() * rows.length), 1)[0]]);
  }
  for (const c of L.chunk([...new Set(pick.map((x) => x[1].src))].filter((q) => !(q in st.data)), 25)) {
    const j = await L.getJson('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&formatversion=2&props=claims&ids=' + c.join('|'));
    for (const q of c) {
      const o = {}; const cl = (j.entities[q] || {}).claims || {};
      for (const P of Object.keys(PROPS)) for (const s of cl[P] || []) { const v = s.mainsnak.datavalue; if (v && v.value.time && s.rank !== 'deprecated') (o[P] = o[P] || []).push(parseInt(v.value.time, 10)); }
      st.data[q] = o;
    }
    st.save(); await L.sleep(6500);
  }
  let same = 0, near = 0, none = 0; const bad = [];
  for (const [p, r] of pick) {
    const o = st.data[r.src]; const all = Object.values(o).flat(); if (!all.length) { none++; continue; }
    if (all.includes(r.year)) same++; else if (all.some((y) => Math.abs(y - r.year) <= 1)) near++; else bad.push(p + ': ' + r.label + ' has ' + r.year + ', Wikidata ' + Object.entries(o).map(([k, v]) => PROPS[k] + ' ' + [...new Set(v)].join('/')).join(', '));
  }
  console.log('checked', pick.length, '| same', same, '| one year apart', near, '| no date on Wikidata', none, '| different', bad.length); for (const b of bad) console.log('  ' + b);
})().catch((e) => { console.error(e); process.exit(1); });
