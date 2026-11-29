'use strict';
// W2: pageview -> share list. Default = preview only (rev/share_preview/<pool>.md).
// --apply writes data/share/<pool>_01.js. --only <pool>. --tr <0..1> = tr.wikipedia weight (default 0.8).
// tr and en are normalised separately, so en traffic volume cannot swamp tr interest.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const only = arg('--only'), TR = +(arg('--tr') || 0.8), apply = process.argv.includes('--apply');
function load(file, key) {
  const sb = {}; sb.window = sb.self = sb.globalThis = sb;
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sb);
  return sb[key];
}
const OUT = path.join(__dirname, 'out');
const ids = only ? [only] : fs.readdirSync(OUT).map(f => (f.match(/^pv_(.+)\.json$/) || [])[1]).filter(Boolean);
for (const id of ids) {
  const pool = load(path.join(ROOT, 'data/pool', id + '.js'), 'PUSULLA_POOLS')[id];
  const pvFile = path.join(OUT, `pv_${id}.json`);
  if (!fs.existsSync(pvFile)) { console.log(id + ': no pv file'); continue; }
  const pv = JSON.parse(fs.readFileSync(pvFile, 'utf8'));
  const li = Math.max(0, pool.cols.indexOf('label')), si = pool.cols.indexOf('src');
  const qids = [...new Set(pool.rows.map(r => r[si]).filter(s => /^Q\d+$/.test(s)))];
  const have = qids.filter(q => pv[q] && (pv[q].tr || pv[q].en)).length;
  if (!qids.length || have / qids.length < 0.9) { console.log(`${id}: skipped, coverage ${have}/${qids.length}`); continue; }
  const rows = pool.rows.filter(r => pv[r[si]]).map(r => ({ label: r[li], ...pv[r[si]] }));
  const mt = Math.max(1, ...rows.map(r => r.tr)), me = Math.max(1, ...rows.map(r => r.en));
  rows.forEach(r => { r.w = Math.pow(TR * r.tr / mt + (1 - TR) * r.en / me, 0.7); });
  rows.sort((a, b) => b.w - a.w);
  const top = rows.filter(r => r.w > 0).slice(0, 200), sum = top.reduce((s, r) => s + r.w, 0);
  const list = top.map(r => [r.label, +(65 * r.w / sum).toFixed(2)]);
  const shareFile = path.join(ROOT, 'data/share', id + '_01.js');
  let old = [];
  if (fs.existsSync(shareFile)) old = load(shareFile, 'PUSULLA_SHARES')[id + '_01'].list;
  const md = [`# ${id}: old (AI estimate) vs new (Wikipedia, tr weight ${TR}); pv coverage ${have}/${qids.length}`, '',
    '| # | old | % | new | % | tr60d | en60d |', '|--|--|--|--|--|--|--|'];
  for (let i = 0; i < 20 && i < list.length; i++) md.push(`| ${i + 1} | ${old[i] ? old[i][0] : ''} | ${old[i] ? old[i][1] : ''} | ${list[i][0]} | ${list[i][1]} | ${top[i].tr} | ${top[i].en} |`);
  const dir = path.join(ROOT, 'rev/share_preview'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, id + '.md'), md.join('\n') + '\n');
  if (apply) {
    const obj = { estimated: true, by: 'wiki-pageviews-2026-11', method: `tr/maxTr*${TR}+en/maxEn*${(1 - TR).toFixed(2)}, 60d, ^0.7, top200->65%`, list };
    fs.writeFileSync(shareFile, `(function (r) {\n  'use strict';\n  (r.PUSULLA_SHARES = r.PUSULLA_SHARES || {})["${id}_01"] = ${JSON.stringify(obj)};\n})(typeof window !== 'undefined' ? window : globalThis);\n`);
  }
  console.log(`${id}: preview written${apply ? ' + applied' : ''}`);
}
