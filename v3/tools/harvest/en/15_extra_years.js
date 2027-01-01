/* Step 1b: years for the rows in extras.txt, from Wikidata only. No usable date: the year stays empty. */
'use strict';
const L = require('./lib');
const ORDER = { film: ['P577'], video_oyunu: ['P577'], anime: ['P580', 'P577'], yabanci_dizi: ['P580', 'P577'], dunya_romani: ['P577'], tablo: ['P571'], dunya_muzesi: ['P1619', 'P571'], stadyum: ['P1619', 'P571'], dinozor: ['P574'], super_kahraman: [], kutu_oyunu: ['P577', 'P571'], prog_dili: ['P571', 'P577'], yazilim: ['P577', 'P571'], tarayici: ['P577', 'P571'], isletim_sistemi: ['P577', 'P571'], oyun_konsolu: ['P577', 'P571'] };
if (require.main === module) (async () => {
  const ex = L.extras(), res = L.store('titles_resolved').data, st = L.store('extra_claims'); const want = new Set();
  for (const p in ex) { if (!L.loadTrPool(p).yearKind) continue; for (const x of ex[p]) { const q = (res[x.title] || {}).qid; if (q && !(q in st.data)) want.add(q); } }
  console.log('items', want.size);
  for (const c of L.chunk([...want], 50)) {
    const j = await L.getJson('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&formatversion=2&props=claims&ids=' + c.join('|'));
    for (const q of c) {
      const cl = (j.entities[q] || {}).claims || {}, o = {};
      for (const P of ['P571', 'P577', 'P580', 'P1619', 'P574']) for (const s of cl[P] || []) { const v = s.mainsnak.datavalue && s.mainsnak.datavalue.value; if (v && v.time && v.precision >= 9 && s.rank !== 'deprecated') (o[P] = o[P] || []).push([parseInt(v.time, 10), s.rank === 'preferred' ? 1 : 0]); }
      st.data[q] = o;
    }
    st.save(); await L.sleep(6500);
  }
  console.log('done', Object.keys(st.data).length);
})().catch((e) => { console.error(e); process.exit(1); });
module.exports = { ORDER };
