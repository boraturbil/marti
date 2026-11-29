// C6b completeness pass: tarayici, prog_dili, sosyal_medya, yapay_zeka.
// Deterministic and idempotent. Run: node v3/tools/fix/C6b.js
'use strict';
const fs = require('fs');
const path = require('path');

const POOL_DIR = path.resolve(__dirname, '..', '..', 'data', 'pool');
const F_OBSCURE = 16;

// Obscure tail: sl > 0 and sl <= threshold gets flag 16 (accepted, never shown as example).
const OBSCURE_SL = { tarayici: 10, prog_dili: 0, sosyal_medya: 10, yapay_zeka: -1 };

// Rows removed (not in category, log in report).
const REMOVE = {
  tarayici: {
    'Web': 'not a browser product (generic word)',
    'Vikipedi:Huggle': 'Wikipedia anti-vandalism tool, not a browser',
  },
};

// Flag 16 by label (variants / non-mainstream browsers).
const FLAG16_LABEL = {
  tarayici: ['Mac OS X için Internet Explorer', 'Internet Channel', 'Nintendo DS Browser', 'Mozilla Firefox 4'],
};

// Alias removals: { pool: { label: [aliases to remove] } }
const ALIAS_REMOVE = {
  prog_dili: { 'C#': ['Microsoft Java'] }, // wrong alias: Microsoft Java is not C#
};

// New rows: [label, aliases, year, src, sl, f]
const NEW_ROWS = {
  yapay_zeka: [
    ['Veo', ['Google Veo', 'Veo 3', 'Google Veo 3'], 2024, 'm', 0, 0],
    ['Qwen', ['Alibaba Qwen', 'Tongyi Qianwen', 'Qianwen'], 2023, 'm', 0, 0],
    ['Kimi', ['Kimi Chat', 'Moonshot Kimi', 'Kimi AI', 'Moonshot AI'], 2023, 'm', 0, 0],
    ['Claude Code', ['Claude Code CLI', 'Anthropic Claude Code'], 2025, 'm', 0, 0],
    ['Manus', ['Manus AI', 'Butterfly Effect Manus'], 2025, 'm', 0, 0],
    ['Antigravity', ['Google Antigravity'], 2025, 'm', 0, 0],
  ],
  sosyal_medya: [
    ['Bluesky', ['Bluesky Social', 'bsky.app'], 2024, 'm', 0, 0],
  ],
};

// Alias additions for existing rows: { pool: { label: [aliases] } }
const ALIAS_ADD = {
  yapay_zeka: { 'Claude': ['Claude AI', 'Claude 3'], 'Gemini': ['Gemini AI'] },
};

function findRowsBounds(src) {
  const k = src.indexOf('rows:');
  if (k < 0) throw new Error('rows: not found');
  const open = src.indexOf('[', k);
  let depth = 0, inStr = null;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (inStr) {
      if (c === '\\') { i++; continue; }
      if (c === inStr) inStr = null;
      continue;
    }
    if (c === '"' || c === "'") { inStr = c; continue; }
    if (c === '[') depth++;
    else if (c === ']') { depth--; if (depth === 0) return [open, i]; }
  }
  throw new Error('rows end not found');
}

function loadPool(id, src) {
  const g = {};
  new Function('globalThis', src)(g);
  return g.PUSULLA_POOLS[id];
}

function transform(id, rows, stats) {
  // 1. removals
  const rm = REMOVE[id] || {};
  rows = rows.filter((r) => {
    if (Object.prototype.hasOwnProperty.call(rm, r[0])) { stats.removed.push([r[0], rm[r[0]]]); return false; }
    return true;
  });
  // 2. alias removals
  const ar = ALIAS_REMOVE[id] || {};
  for (const r of rows) {
    const bad = ar[r[0]];
    if (bad) {
      const before = r[1].length;
      r[1] = r[1].filter((a) => !bad.includes(a));
      if (r[1].length !== before) stats.aliasRemoved.push([r[0], bad]);
    }
  }
  // 3. alias additions (existing rows, no collision with other labels)
  const aa = ALIAS_ADD[id] || {};
  for (const r of rows) {
    const add = aa[r[0]];
    if (!add) continue;
    for (const a of add) {
      if (!r[1].includes(a)) { r[1].push(a); stats.aliasAdded.push([r[0], a]); }
    }
  }
  // 4. new rows (skip if label exists)
  const labels = new Set(rows.map((r) => r[0].toLocaleLowerCase('tr-TR')));
  for (const nr of NEW_ROWS[id] || []) {
    if (labels.has(nr[0].toLocaleLowerCase('tr-TR'))) continue;
    rows.push(nr.map((v) => (Array.isArray(v) ? v.slice() : v)));
    labels.add(nr[0].toLocaleLowerCase('tr-TR'));
    stats.added.push(nr[0]);
  }
  // 5. flags: explicit labels + sl tail
  const f16 = new Set(FLAG16_LABEL[id] || []);
  const thr = process.env.C6B_SL !== undefined ? Number(process.env.C6B_SL) : OBSCURE_SL[id];
  // HEAD had no bit-16 flags in these pools, so clearing first keeps the run idempotent for any threshold.
  for (const r of rows) r[5] = r[5] & ~F_OBSCURE;
  for (const r of rows) {
    const byLabel = f16.has(r[0]);
    const byTail = thr > 0 && r[4] > 0 && r[4] <= thr;
    if ((byLabel || byTail) && !(r[5] & F_OBSCURE)) {
      r[5] = r[5] | F_OBSCURE;
      stats.flagged.push(r[0]);
    }
  }
  return rows;
}

function run() {
  const ids = ['tarayici', 'prog_dili', 'sosyal_medya', 'yapay_zeka'];
  const summary = {};
  for (const id of ids) {
    const file = path.join(POOL_DIR, id + '.js');
    const src = fs.readFileSync(file, 'utf8');
    const pool = loadPool(id, src);
    const before = pool.rows.length;
    const stats = { removed: [], aliasRemoved: [], aliasAdded: [], added: [], flagged: [] };
    const rows = transform(id, pool.rows.map((r) => r.map((v) => (Array.isArray(v) ? v.slice() : v))), stats);
    const [open, close] = findRowsBounds(src);
    const body = rows.map((r) => '    ' + JSON.stringify(r)).join(',\n');
    const out = src.slice(0, open + 1) + '\n' + body + '\n  ' + src.slice(close);
    if (out !== src) fs.writeFileSync(file, out, 'utf8');
    summary[id] = { before, after: rows.length, ...stats };
  }
  for (const id of ids) {
    const s = summary[id];
    console.log(`${id}: rows ${s.before}->${s.after}, removed ${s.removed.length}, added ${s.added.length}, aliases +${s.aliasAdded.length} -${s.aliasRemoved.length}, flagged16 ${s.flagged.length}`);
  }
}

run();
