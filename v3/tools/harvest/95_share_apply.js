'use strict';
// 95_share_apply.js - merge real answer-share layers into the 72 question objects.
// Layer priority per question (first usable wins):
//   A  kaynak_A (real survey / ranking with share_pct)
//   B  kaynak_B (only yapay_zeka_01 = StatCounter share; other B rows are counts, not shares)
//   T  Google Trends TR 3y (trends_ok, after manual sanity skips)
//   C  kaynak_C weak proxies (low confidence)
//   EST old AI estimate kept as placeholder (estimated, no real source)
// Contract (engine.js hasPop and v3 tools/check.js): share.estimated must be true, list labels must be
// pool labels, sum 99..101. Real provenance is recorded in `real`, `layer`, `confidence`, `by`.
// Usage: node 95_share_apply.js [--dry]   (default writes q_demo.js, q_demo2.js, data/share/*.js, report)
const fs = require('fs'), path = require('path'), vm = require('vm');
const V3 = path.resolve(__dirname, '..', '..');
const REV = path.join(V3, 'rev');
const OUT = path.join(__dirname, 'out');
const BACKUP = path.join(OUT, 'share_backup_20261129');
const DRY = process.argv.includes('--dry');
const matcher = require(path.join(V3, 'matcher.js'));

function loadGlobal(file, key) {
  const sb = {}; sb.window = sb.self = sb.globalThis = sb;
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sb);
  return key ? sb[key] : sb;
}
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8'));

// ---------- manual sanity decisions (reviewed 2026-11-29; see report) ----------
const B_SHARE_OK = new Set(['yapay_zeka_01']);
const T_SKIP = {
  baskent_01: 'Madrid 52% top, Ankara absent from top 3',
  meyve_01: 'Uzum top, Elma absent from top 3; ambiguous Kayisi',
  sebze_01: 'generic "Sebze" and ambiguous "Filiz" in top; Domates absent',
  oyun_konsolu_01: 'Wii top, PlayStation absent from top 3',
  corba_01: 'generic category word "Corba" 77% top',
  turk_markasi_01: 'A101 top, Arcelik absent from top 3',
  tarayici_01: 'generic word "Web" 95% top',
  turk_dizisi_01: 'generic word "Gibi" 56% top',
  turk_filmi_01: 'ambiguous word "Yol" 43% top',
  pixar_01: 'ambiguous word "Kirmizi" 63% top',
  osmanli_padisahi_01: '"Orhan" 80% top (ambiguous name)',
  uzay_sondasi_01: 'Dawn top, Voyager/Hubble absent (implausible)',
  turk_muzik_grubu_01: 'ambiguous words "Model" and "Kurban" top',
  muzik_turu_01: 'House/Metal above Pop (implausible)',
  dunya_harikasi_01: 'Anitkabir ranked as wonder (not a wonder list)',
  antik_kent_tr_01: 'ambiguous English word "Side" top',
  nba_takimi_01: 'Houston 33% (single-player search effect)',
  dk_sampiyon_01: 'Brazil (most titles) at 7th place'
};
const C_SKIP = {
  para_birimi_01: 'Euro 97% / Dollar 0% (only 2 of 20 with signal)',
  element_01: 'ambiguous common word "altin" 82%',
  gezegen_01: 'Dunya 98% (3 of 13 with signal)',
  icat_01: 'generic word "Saat" 74%',
  dag_01: 'Uludag 60% top, Everest 9% (implausible)'
};
const DROP = { tatli_01: ['Tatlı'], prog_dili_01: ['C', 'Go'] };

// ---------- load questions (push lines) ----------
const QFILES = ['q_demo.js', 'q_demo2.js'].map(f => path.join(V3, 'data', f));
const PUSH = /^(\s*r\.PUSULLA_QUESTIONS\.push\()(\{.*\})(\);\s*)$/;
const qs = [];
for (const f of QFILES) {
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  lines.forEach((ln, i) => {
    const m = ln.match(PUSH);
    if (!m) return;
    const obj = JSON.parse(m[2]);
    if (JSON.stringify(obj) !== m[2]) throw new Error('round-trip mismatch ' + obj.id);
    qs.push({ file: f, line: i, obj });
  });
}
if (qs.length !== 72) throw new Error('expected 72 questions, got ' + qs.length);

// ---------- originals (idempotent: always read the pre-apply shares from backup) ----------
const ORIG_JSON = path.join(BACKUP, 'original_shares.json');
let orig;
if (fs.existsSync(ORIG_JSON)) {
  orig = readJson(ORIG_JSON);
} else {
  orig = {};
  qs.forEach(q => { orig[q.obj.id] = q.obj.share || null; });
  if (!DRY) {
    fs.mkdirSync(BACKUP, { recursive: true });
    fs.writeFileSync(ORIG_JSON, JSON.stringify(orig, null, 1));
    QFILES.forEach(f => fs.copyFileSync(f, path.join(BACKUP, path.basename(f) + '.orig')));
    const shareDir = path.join(V3, 'data', 'share');
    const bd = path.join(BACKUP, 'data_share'); fs.mkdirSync(bd, { recursive: true });
    fs.readdirSync(shareDir).forEach(n => fs.copyFileSync(path.join(shareDir, n), path.join(bd, n)));
  }
}

// ---------- source layers ----------
const SRC_A = readJson(path.join(REV, 'kaynak_A.json')).items;
const SRC_B = readJson(path.join(REV, 'kaynak_B.json')).questions;
const SRC_C = readJson(path.join(REV, 'kaynak_C.json')).questions;
const SRC_T = readJson(path.join(OUT, 'trends_tr.json')).questions;
const num = v => typeof v === 'number' && isFinite(v) && v > 0;
const byId = (arr) => Object.fromEntries(arr.map(x => [x.id, x]));
const A = byId(SRC_A), B = byId(SRC_B), C = byId(SRC_C), T = byId(SRC_T);

function candidates(id) {
  const out = {};
  const a = A[id];
  if (a && !a.needs_player_data && Array.isArray(a.ranked)) {
    const items = a.ranked.filter(r => num(r.share_pct)).map(r => ({ name: r.answer, v: r.share_pct }));
    if (items.length) out.A = { items, confidence: a.confidence || 'low', by: `kaynak_A ${a.source ? a.source.slice(0, 70) : ''} (${a.data_year || 'n/a'})` };
  }
  const b = B[id];
  if (b && B_SHARE_OK.has(id) && Array.isArray(b.ranked_answers)) {
    const items = b.ranked_answers.filter(r => num(r.value)).map(r => ({ name: r.answer, v: r.value }));
    if (items.length) out.B = { items, confidence: b.confidence || 'low', by: `kaynak_B ${b.source_name} (${b.data_year})` };
  }
  const t = T[id];
  if (t && t.trends_ok && Array.isArray(t.ranking)) {
    const items = t.ranking.filter(r => num(r.share)).map(r => ({ name: r.label, v: r.share }));
    if (items.length) out.T = { items, confidence: t.confidence || 'medium', by: 'google_trends_tr_3y (2026-11-29)' };
  }
  const c = C[id];
  if (c && c.coverage !== 'no' && Array.isArray(c.ranked)) {
    const items = c.ranked.map(r => ({ name: r.answer, v: num(r.share_pct) ? r.share_pct : (num(r.value) ? r.value : 0) })).filter(r => r.v > 0);
    if (items.length) out.C = { items, confidence: 'low', by: `kaynak_C weak proxy (${c.proxy_type || 'n/a'}, 2026-11-29)` };
  }
  return out;
}

// ---------- pools ----------
const poolCache = {};
function poolFor(q) {
  if (!poolCache[q.pool]) {
    const f = path.join(V3, 'data', 'pool', q.pool + '.js');
    const P = loadGlobal(f, 'PUSULLA_POOLS');
    poolCache[q.pool] = { pool: P[q.pool], index: null };
  }
  const pc = poolCache[q.pool];
  if (!pc.index) pc.index = matcher.createIndex(pc.pool, q);
  return pc;
}
function resolve(name, q) {
  const pc = poolFor(q);
  const clean = String(name).replace(/\s*\(.*\)\s*$/, '').trim();
  for (const nm of [clean, String(name).trim()]) {
    const r = matcher.matchAnswer(nm, pc.index, { poolId: q.pool, subject: q.subject });
    if (r && r.status === 'eslesti' && r.type === 'valid' && r.label) return r.label;
  }
  return null;
}

// ---------- build per question ----------
const report = [];
const summary = {};
const unresolvedAll = [];

for (const q of qs) {
  const o = q.obj;
  const id = o.id;
  const oldList = (orig[id] && Array.isArray(orig[id].list)) ? orig[id].list : [];
  const oldLen = oldList.length;
  const cand = candidates(id);
  const skipped = [];
  let chosen = null, mapped = null;
  const unresolved = [];

  for (const layer of ['A', 'B', 'T', 'C']) {
    const cd = cand[layer];
    if (!cd) { skipped.push(`${layer}:no-source`); continue; }
    if (layer === 'T' && T_SKIP[id]) { skipped.push(`T:skip(${T_SKIP[id]})`); continue; }
    if (layer === 'C' && C_SKIP[id]) { skipped.push(`C:skip(${C_SKIP[id]})`); continue; }
    const drop = new Set((DROP[id] || []).map(s => s.toLowerCase()));
    const m = new Map(); const un = [];
    for (const it of cd.items) {
      if (drop.has(String(it.name).toLowerCase())) continue;
      const lbl = resolve(it.name, o);
      if (!lbl) { un.push(it.name); continue; }
      const k = lbl.toLocaleLowerCase('tr-TR');
      if (!m.has(k) || m.get(k).v < it.v) m.set(k, { label: lbl, v: it.v });
    }
    unresolved.push(...un.map(n => `${layer}:${n}`));
    if (m.size < 3) { skipped.push(`${layer}:<3 mapped (${m.size})`); continue; }
    chosen = { layer, cd }; mapped = [...m.values()];
    break;
  }

  let list, share;
  if (!chosen && oldLen === 0) {
    // no real source and no original list: leave the question without a share (engine then has no pop mode)
    summary.NONE = (summary.NONE || 0) + 1;
    unresolvedAll.push(...unresolved.map(u => `${id} ${u}`));
    report.push({ id, layer: 'NONE', conf: '-', mapped: 0, unresolved: unresolved.length, skipped, before: [], after: [], by: 'no share (no real source, no original estimate)', oldLen, newLen: 0 });
    delete o.share;
    continue;
  }
  if (!chosen) {
    list = oldList.map(x => [x[0], x[1]]);
    share = { estimated: true, real: false, layer: 'EST', confidence: 'placeholder',
      by: 'EST placeholder: agy-persona AI estimate (no real source; ' + (skipped.join('; ') || 'no candidates') + ')', list };
    summary.EST = (summary.EST || 0) + 1;
  } else {
    const headSum = mapped.reduce((s, x) => s + x.v, 0);
    mapped.sort((a, b) => b.v - a.v);
    const hasTail = mapped.length < oldLen;
    const headMass = hasTail ? 80 : 100, tailMass = hasTail ? 20 : 0;
    const head = mapped.map(x => [x.label, x.v / headSum * headMass]);
    const headKeys = new Set(mapped.map(x => x.label.toLocaleLowerCase('tr-TR')));
    let tail = [];
    if (hasTail) {
      const need = oldLen - mapped.length;
      const pick = oldList.filter(x => !headKeys.has(String(x[0]).toLocaleLowerCase('tr-TR'))).slice(0, need);
      const ts = pick.reduce((s, x) => s + x[1], 0);
      tail = pick.map(x => [x[0], x[1] / ts * tailMass]);
    }
    list = [...head, ...tail].map(([l, v]) => [l, +v.toFixed(2)]);
    list.sort((a, b) => b[1] - a[1]);
    const diff = +(100 - list.reduce((s, x) => s + x[1], 0)).toFixed(2);
    list[0][1] = +(list[0][1] + diff).toFixed(2);
    const by = `${chosen.cd.by}; head ${headMass}%` + (hasTail ? ` + old AI tail ${tailMass}% (${tail.length} names)` : '');
    share = { estimated: true, real: chosen.layer !== 'C', layer: chosen.layer,
      confidence: chosen.cd.confidence, by, list };
    summary[chosen.layer] = (summary[chosen.layer] || 0) + 1;
  }
  unresolvedAll.push(...unresolved.map(u => `${id} ${u}`));
  report.push({ id, layer: share.layer, conf: share.confidence, mapped: mapped ? mapped.length : 0,
    unresolved: unresolved.length, skipped, before: oldList.slice(0, 3), after: share.list.slice(0, 3),
    by: share.by, oldLen, newLen: share.list.length });
  o.share = share;
}

// ---------- write back ----------
if (!DRY) {
  for (const f of QFILES) {
    const lines = fs.readFileSync(f, 'utf8').split('\n');
    const out = lines.map(ln => {
      const m = ln.match(PUSH); if (!m) return ln;
      const obj = JSON.parse(m[2]);
      const nq = qs.find(x => x.obj.id === obj.id);
      return m[1] + JSON.stringify(nq.obj) + m[3].replace(/^\s*/, '');
    });
    fs.writeFileSync(f, out.join('\n'));
  }
  // legacy store data/share/<id>_01.js (not loaded by the game; kept in sync)
  for (const q of qs) {
    const f = path.join(V3, 'data', 'share', q.obj.id + '_01.js');
    if (!fs.existsSync(f)) continue;
    const sh = q.obj.share;
    const body = { estimated: sh.estimated, real: sh.real, layer: sh.layer, confidence: sh.confidence, by: sh.by, list: sh.list };
    fs.writeFileSync(f, `(function (r) {\n  'use strict';\n  (r.PUSULLA_SHARES = r.PUSULLA_SHARES || {})["${q.obj.id}_01"] = ${JSON.stringify(body)};\n})(typeof window !== 'undefined' ? window : globalThis);\n`);
  }
}

// ---------- report ----------
const fmt = (arr) => arr.map(x => `${x[0]} ${x[1]}`).join(', ');
const L = [];
L.push('# Share apply report (2026-11-29)', '');
L.push('Scope: 72 questions (q_demo.js 42 + q_demo2.js 30). Script: `v3/tools/harvest/95_share_apply.js`. Originals: `v3/tools/harvest/out/share_backup_20261129/`.', '');
L.push('## Layer priority and contract', '');
L.push('1. A: kaynak_A real ranking with share_pct (>= 3 mapped). 2. B: only yapay_zeka_01 (StatCounter share); other B rows are counts, excluded. 3. T: Google Trends TR 3y (trends_ok, manual sanity skips). 4. C: kaynak_C weak proxies (low confidence). 5. EST: old AI estimate kept as placeholder.');
L.push('- Head = chosen layer normalised to 80% (or 100% when it already covers the old list length); when shorter than the old list, old AI names fill the tail to 20% (keeps list length for the closed-pool gate).');
L.push('- `estimated` stays `true` on every list: `engine.js` hasPop and `v3/tools/check.js` require it. Real provenance is in `real`, `layer`, `confidence`, `by`.', '');
L.push('## Layer counts', '');
for (const k of Object.keys(summary)) L.push(`- ${k}: ${summary[k]}`);
L.push('', '## Per question', '', '| id | layer | conf | mapped | unresolved | list len old/new | skipped earlier layers |', '|--|--|--|--|--|--|--|');
for (const r of report) L.push(`| ${r.id} | ${r.layer} | ${r.conf} | ${r.mapped} | ${r.unresolved} | ${r.oldLen}/${r.newLen} | ${r.skipped.join('; ') || '-'} |`);
L.push('', '## Before / after top 3', '');
for (const r of report) L.push(`- **${r.id}** [${r.layer}] before: ${fmt(r.before) || '-'} | after: ${fmt(r.after)} | by: ${r.by}`);
L.push('', '## Unresolved names (logged, not invented; dropped from head)', '');
if (!unresolvedAll.length) L.push('none');
for (const u of unresolvedAll) L.push(`- ${u}`);
L.push('', '## Manual sanity skips', '');
for (const k of Object.keys(T_SKIP)) L.push(`- T ${k}: ${T_SKIP[k]}`);
for (const k of Object.keys(C_SKIP)) L.push(`- C ${k}: ${C_SKIP[k]}`);
L.push('- DROP: ' + Object.keys(DROP).map(k => `${k} ${DROP[k].join(',')}`).join('; '));
L.push('', '## Notes for the main session', '');
L.push('- `estimated` is `true` on all 68 lists because `engine.js` (hasPop) and `v3/tools/check.js` (line 209) require it. Real provenance lives in `real`/`layer`/`confidence`/`by`. Changing it to `false` would silently remove yaygin/nadir modes.');
L.push('- 4 questions have no share at all (no real source, no original estimate): element_01, gezegen_01, icat_01, dk_sampiyon_01. The share key is removed for them.');
L.push('- sosyal_medya_01 (kaynak_A, StatCounter referral traffic, confidence low): Facebook 67% in the source, which the source itself says is overstated vs usage. Applied as recorded; review.');
L.push('- yapay_zeka_01 (kaynak_B StatCounter): values are normalised over the mapped platforms (Phind unresolved), so ChatGPT shows about 61 rather than the raw 76.');
L.push('- v3 tools/check.js still reports 2 errors that predate this change: video_oyunu pool is 252.6 KB (cap 250 KB) and the data/ total is over 1843 KB. The apply adds about 12 KB to q_demo.js and q_demo2.js.');
L.push('- data/share/*_01.js (legacy store, not loaded by the game) were updated to the same share object for consistency.');
L.push('', `Mode: ${DRY ? 'DRY (nothing written)' : 'APPLIED'}`);
if (!DRY) fs.writeFileSync(path.join(REV, 'SHARE_APPLY_RAPORT.md'), L.join('\n') + '\n');
console.log(JSON.stringify(summary), 'unresolved:', unresolvedAll.length, DRY ? 'DRY' : 'APPLIED');
