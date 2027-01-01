/* Step 2: English Wikipedia page views (agent: user, all access).
 * Default: last 60 days through the Action API (prop=pageviews, 50 titles a request).
 * --12m [n]: last 12 full months through the REST API, one title a request, top n rows (sl) of each pool.
 *   Requests without contact details are limited to 10 a minute, so this takes hours; it can be stopped and resumed.
 */
'use strict';
const L = require('./lib');
const B = require('./rows');
const PACE = 6500;
const M0 = '20251201', M1 = '20261130';

(async () => {
  const i = process.argv.indexOf('--12m');
  const only = (process.argv.find((a) => a.startsWith('--pools=')) || '').slice(8).split(',').filter(Boolean);
  const N = i > 0 ? parseInt(process.argv[i + 1], 10) || 30 : B.MAX_SHARE;
  const titles = new Set();
  for (const p of (only.length ? only : B.shipPools())) for (const r of B.topRows(p, N)) if (r.title) titles.add(r.title);
  if (i < 0) {
    const st = L.store('pv60'); const todo = [...titles].filter((t) => !(t in st.data));
    console.log('titles', titles.size, 'to fetch', todo.length);
    let n = 0;
    for (const c of L.chunk(todo, 50)) {
      let cont = {}; const acc = {};
      for (let g = 0; g < 12; g++) {
        const j = await L.getJson('https://en.wikipedia.org/w/api.php?' + new URLSearchParams(Object.assign({ action: 'query', format: 'json', formatversion: 2, prop: 'pageviews', pvipdays: 60, titles: c.join('|') }, cont)));
        const back = {}; for (const x of j.query.normalized || []) back[x.to] = x.from;
        for (const p of j.query.pages) if (p.pageviews) acc[back[p.title] || p.title] = p.pageviews;
        await L.sleep(PACE);
        if (!j.continue) break; cont = j.continue;
      }
      for (const t of c) {
        const e = Object.entries(acc[t] || {}).filter((x) => x[1] !== null);
        st.data[t] = e.length ? { s: e.reduce((a, b) => a + b[1], 0), n: e.length, max: Math.max(...e.map((x) => x[1])), d0: e[0][0], d1: e[e.length - 1][0] } : null;
      }
      if (++n % 5 === 0) { st.save(); console.log(n * 50, '/', todo.length); }
    }
    st.save(); console.log('done');
  } else {
    const st = L.store('pv12m'); const todo = [...titles].filter((t) => !(t in st.data));
    console.log('titles', titles.size, 'to fetch', todo.length);
    let n = 0;
    for (const t of todo) {
      const j = await L.getJson('https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/' + encodeURIComponent(t.replace(/ /g, '_')) + '/monthly/' + M0 + '/' + M1);
      st.data[t] = j ? j.items.map((x) => x.views) : null;
      if (++n % 20 === 0) { st.save(); console.log(n, '/', todo.length); }
      await L.sleep(PACE);
    }
    st.save(); console.log('done');
  }
})().catch((e) => { console.error(e); process.exit(1); });
