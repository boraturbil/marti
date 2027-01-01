/* Checks for the English question set. Usage: node v3/tools/harvest/en/check_en.js  (exit 1 on errors) */
'use strict';
const fs = require('fs');
const path = require('path');
const V3 = path.resolve(__dirname, '..', '..', '..');
const EN = path.join(V3, 'data', 'en');
globalThis.PUSULLA_LANG = 'en';
const cfg = require(path.join(V3, 'config.js'));
if (cfg.EPOCH !== '2027-01-01' || cfg.SEED_PREFIX === 'pusulla|') { console.error('config.js is not in English mode'); process.exit(1); }
const engine = require(path.join(V3, 'engine.js')), M = require(path.join(V3, 'matcher.js')), daily = require(path.join(V3, 'daily.js'));
globalThis.PUSULLA.engine = engine;
const err = [], warn = [];
const E = (m) => err.push(m), W = (m) => warn.push(m);
const key = (s) => M.compact(M.normFold(s));

// Turkish questions, for id and scene parity
globalThis.PUSULLA_QUESTIONS = []; for (const f of ['q_demo', 'q_demo2', 'q_new100']) require(path.join(require('./lib').TR, f + '.js'));
const TR = {}; for (const q of globalThis.PUSULLA_QUESTIONS) TR[q.id] = q;
globalThis.PUSULLA_QUESTIONS = []; globalThis.PUSULLA_POOLS = {};
require(path.join(EN, 'questions.js')); const reg = require(path.join(EN, 'pool_registry.js'));
const Q = globalThis.PUSULLA_QUESTIONS;
const ids = new Set(); const perMode = {}; let nRows = 0, nAlias = 0, nMatch = 0, nMiss = 0, timed = 0;
for (const q of Q) {
  const t = TR[q.id]; if (!t) { E(q.id + ': id not in the Turkish set'); continue; }
  if (ids.has(q.id)) E(q.id + ': repeated id'); ids.add(q.id);
  if (t.scene !== q.scene || t.pool !== q.pool || t.cat !== q.cat) E(q.id + ': scene/pool/cat differs from the Turkish question');
  if (!/^Name (a|an) .+\.$/.test(q.text)) E(q.id + ': text pattern'); if (/[ğışĞİŞ]/.test(q.subject + q.text + JSON.stringify(q.invalid))) E(q.id + ': Turkish letter in question');
  const rg = reg.pools[q.pool]; if (!rg || !fs.existsSync(path.join(V3, rg.src))) { E(q.id + ': registry src'); continue; }
  require(path.join(V3, rg.src)); const p = globalThis.PUSULLA_POOLS[q.pool]; if (!p) { E(q.id + ': pool did not register'); continue; }
  const rows = engine.getPoolRows(p); nRows += rows.length; if (rows.length !== rg.rows) E(q.id + ': registry row count');
  if (p.closed && p.expect !== rows.length) E(q.id + ': closed pool has ' + rows.length + ' rows, expected ' + p.expect);
  const seen = new Map();
  for (const r of rows) {
    if (!r.label || !/^Q\d+$/.test(r.src)) E(q.id + ': bad row ' + r.label);
    for (const s of [r.label, ...r.aliases]) {
      const k = key(s); nAlias++; if (!k) { E(q.id + ': empty key for ' + s); continue; }
      if (seen.has(k)) E(q.id + ': duplicate "' + s + '" in ' + r.label + ' and ' + seen.get(k)); seen.set(k, r.label);
    }
    if (/[ğışĞİŞ]/.test(r.label)) W(q.id + ': Turkish letter in label ' + r.label);
    if (r.year !== null && !Number.isInteger(r.year)) E(q.id + ': year ' + r.label);
  }
  const labels = new Set(rows.map((r) => r.label)); const sh = q.share; let sum = 0, zero = 0;
  if (!sh || sh.real !== true || sh.scope !== 'world' || sh.geo !== 'world') E(q.id + ': share header');
  for (const [l, v] of sh.list) { if (!labels.has(l)) E(q.id + ': share label not in pool: ' + l); if (!(v > 0)) zero++; sum += v; }
  if (zero) E(q.id + ': zero shares'); if (Math.abs(sum - 100) > 1.5) E(q.id + ': shares add up to ' + sum.toFixed(2));
  // every label and alias must come back as its own row through the real matcher
  const ix = M.createIndex(p, q);
  for (const r of rows) for (const s of [r.label, ...r.aliases]) { const m = M.matchAnswer(s, ix, { poolId: q.pool, subject: q.subject }); nMatch++; if (!m || !m.row || m.row.label !== r.label) { nMiss++; if (s === r.label) E(q.id + ': label does not match itself: ' + s + ' -> ' + (m && (m.label || m.reason || m.type))); else if (nMiss < 40) W(q.id + ': alias miss ' + s + ' -> ' + (m && (m.label || m.reason || m.type))); } }
  for (const g of q.invalid) for (const a of g.aliases) { const m = M.matchAnswer(a, ix, { poolId: q.pool, subject: q.subject }); if (!m || m.type !== 'invalid') E(q.id + ': wrong-answer entry not rejected: ' + a + ' -> ' + (m && (m.label || m.type))); }
  const ax = engine.axesOf(q, p); if (JSON.stringify(ax.modes) !== JSON.stringify(reg.questions[q.id].modes)) E(q.id + ': registry modes are stale');
  if (!ax.modes.length) E(q.id + ': no mode'); for (const m of ax.modes) (perMode[m] = perMode[m] || []).push(q.id); if (ax.time) timed++;
}
const DAYS = 60, last = {}, gaps = []; let short = 0; const start = 0;
for (let d = start; d < start + DAYS; d++) {
  const k = daily.epochDayToDayKey(d), r = daily.getDailyRoute(k, Q); const s = new Set(); let n = 0;
  for (const m of r.order) { if (r.legs[m].length !== 3) { short++; E(k + ': ' + m + ' has ' + r.legs[m].length); } for (const q of r.legs[m]) { n++; if (s.has(q.id)) E(k + ': repeat ' + q.id); s.add(q.id); if (!(perMode[m] || []).includes(q.id)) E(k + ': ' + q.id + ' not fit for ' + m); if (last[q.id] !== undefined) gaps.push(d - last[q.id]); last[q.id] = d; } }
  if (n !== 24) E(k + ': ' + n + ' questions');
}
// answers a player would really type (typed_answers.txt, written by hand): each must be accepted, or sit in the wrong-answer list on purpose
let nTyped = 0; const typedOff = [], typedNo = [];
for (const l of fs.readFileSync(path.join(__dirname, 'typed_answers.txt'), 'utf8').split(/\r?\n/)) {
  if (!l || l[0] === '#') continue; const k = l.indexOf('|'), q = Q.find((x) => x.pool === l.slice(0, k)); if (!q) { E('typed_answers: no question for ' + l.slice(0, k)); continue; }
  const ix = M.createIndex(globalThis.PUSULLA_POOLS[q.pool], q);
  for (const x of l.slice(k + 1).split(';')) {
    const [t, want] = x.split('='); nTyped++; const m = M.matchAnswer(t, ix, { poolId: q.pool, subject: q.subject });
    if (m && m.type === 'invalid') typedNo.push(q.pool + ': ' + t); else if (!m || !m.row) typedOff.push(q.pool + ': ' + t); else if (want && !m.row.label.startsWith(want)) E('typed: ' + q.pool + ': ' + t + ' -> ' + m.row.label);
  }
}
for (const t of typedOff) E('typed answer not accepted: ' + t);
gaps.sort((a, b) => a - b);
const size = (f) => fs.statSync(path.join(EN, f)).size; const pf = fs.readdirSync(path.join(EN, 'pool')); const ps = pf.map((f) => [f, size('pool/' + f)]).sort((a, b) => b[1] - a[1]);
const init = size('questions.js') + size('pool_registry.js'); if (init > 300 * 1024) E('initial load ' + init);
for (const f of pf) if (!reg.pools[f.slice(0, -3)]) E('unused pool file ' + f);
console.log('questions', Q.length, '| timed', timed, '| pool rows', nRows, '| labels+aliases', nAlias, '| matcher round trip', nMatch, 'misses', nMiss);
console.log('modes', Object.entries(perMode).map(([m, a]) => m + ' ' + a.length).join(', '));
console.log('route', DAYS, 'days: distinct questions', Object.keys(last).length, '| short legs', short, '| gap between repeats min', gaps[0], 'median', gaps[gaps.length >> 1]);
console.log('typed answers', nTyped, '| accepted', nTyped - typedOff.length - typedNo.length, '| rejected with a reason', typedNo.length, '| missing', typedOff.length);
console.log('initial load', (init / 1024).toFixed(1), 'KB | pools', (ps.reduce((a, b) => a + b[1], 0) / 1024).toFixed(0), 'KB, largest', ps.slice(0, 3).map((x) => x[0] + ' ' + (x[1] / 1024).toFixed(0)).join(', '));
console.log('warnings', warn.length); for (const w of warn.slice(0, +process.argv[2] || 15)) console.log('  ~', w);
console.log('errors', err.length); for (const e of err.slice(0, 60)) console.log('  !', e);
process.exit(err.length ? 1 : 0);
