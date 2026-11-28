'use strict';
// Alias denetimi: node tools/alias_audit.js [--pool id,id] [--skip id,id] [--md rev/ALIAS_AUDIT.md]
// Kontroller: capraz-satir cakisma (alias == baska satirin etiketi/aliasi), tek kelimelik genel alias
// (baska satir etiketlerinde cok gecen / GENERIC), <2 harf etiket, ayni anahtar tekrari.
const fs = require('fs');
const path = require('path');
const matcher = require('../matcher');

const poolDir = path.join(__dirname, '..', 'data', 'pool');
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const only = opt('--pool') ? opt('--pool').split(',') : null;
const skip = opt('--skip') ? opt('--skip').split(',') : [];
const mdOut = opt('--md');

const GENERIC = new Set(['sehir', 'sarki', 'film', 'dizi', 'oyun', 'dil', 'ulke', 'adam', 'kral', 'sultan', 'bey', 'pasa', 'han', 'sah']);
const nf = (s) => matcher.normFold(s || '');
const comp = (s) => nf(s).replace(/\s+/g, '');

const report = {};
let totals = { collisions: 0, generic: 0, short: 0, dups: 0 };

for (const file of fs.readdirSync(poolDir).filter((f) => f.endsWith('.js')).sort()) {
  const id = file.replace(/\.js$/, '');
  if (only && !only.includes(id)) continue;
  if (skip.includes(id)) continue;
  global.window = undefined;
  const g = {};
  new Function('globalThis', fs.readFileSync(path.join(poolDir, file), 'utf8').replace(/typeof window!=='undefined'\?window:globalThis/, 'globalThis'))(g);
  const pool = (g.PUSULLA_POOLS || {})[id];
  if (!pool) continue;
  const rows = pool.rows.map((r) => ({ label: r[0], aliases: r[1] || [], f: r[5] || 0, sl: r[4] || 0 }));

  // anahtar -> [{row, kind}]
  const owner = new Map();
  const tokenCount = new Map();
  rows.forEach((r, i) => {
    r.keys = [nf(r.label)];
    if (!(r.f & 8)) r.aliases.forEach((a) => r.keys.push(nf(a)));
    new Set(r.keys[0].split(' ')).forEach((t) => tokenCount.set(t, (tokenCount.get(t) || 0) + 1));
    r.keys.forEach((k, ki) => {
      if (!k) return;
      for (const kk of new Set([k, k.replace(/\s+/g, '')])) {
        if (!owner.has(kk)) owner.set(kk, []);
        const arr = owner.get(kk);
        if (!arr.some((x) => x.i === i && x.ki === ki)) arr.push({ i, ki });
      }
    });
  });

  const out = { collisions: [], generic: [], short: [], dups: [] };
  rows.forEach((r, i) => {
    if (nf(r.label).replace(/\s/g, '').length < 2) out.short.push(r.label);
    const seen = new Set();
    r.keys.forEach((k, ki) => {
      if (!k) return;
      if (seen.has(k)) out.dups.push(`${r.label} <- ${ki === 0 ? 'label' : r.aliases[ki - 1]}`);
      seen.add(k);
      if (ki === 0) return;
      const al = r.aliases[ki - 1];
      const others = (owner.get(k) || []).filter((x) => x.i !== i);
      if (others.length) out.collisions.push(`"${al}" @ ${r.label}  ==  ${others.map((o) => rows[o.i].label + (o.ki ? ' (alias)' : '')).join(' | ')}`);
      const toks = k.split(' ');
      if (toks.length === 1 && nf(r.label).split(' ').length > 1) {
        const n = (tokenCount.get(k) || 0) - 1; // baska satir etiketlerinde gecis
        if (GENERIC.has(k) || k.length <= 2 || n >= 2) out.generic.push(`"${al}" @ ${r.label} (baska ${Math.max(n, 0)} etikette gecer)`);
      }
    });
  });
  report[id] = out;
  for (const k of Object.keys(totals)) totals[k] += out[k].length;
}

const lines = ['# Alias denetimi (tools/alias_audit.js)', ''];
for (const [id, o] of Object.entries(report)) {
  const n = o.collisions.length + o.generic.length + o.short.length + o.dups.length;
  if (!n) continue;
  lines.push(`## ${id}  (cakisma ${o.collisions.length}, genel ${o.generic.length}, kisa ${o.short.length}, tekrar ${o.dups.length})`);
  for (const k of ['collisions', 'generic', 'short', 'dups']) o[k].forEach((x) => lines.push(`- [${k}] ${x}`));
  lines.push('');
}
lines.push(`TOPLAM: ${JSON.stringify(totals)} (${Object.keys(report).length} havuz)`);
const text = lines.join('\n') + '\n';
if (mdOut) fs.writeFileSync(path.resolve(mdOut), text, 'utf8');
else process.stdout.write(text);
console.error('alias_audit: ' + JSON.stringify(totals));
