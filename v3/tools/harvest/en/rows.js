/* Turns a Turkish source pool into English rows (labels, aliases), without shares. */
'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./lib');
globalThis.PUSULLA_LANG = 'en'; // English matching rules
require(path.join(L.V3, 'config.js'));
const M = require(path.join(L.V3, 'matcher.js'));
const MAX_SHARE = 150, MAX_ALIAS = 10;
const FIX = require('./fixes.json');
const titles = require('./titles.json');
const extras = L.extras();
const { ORDER } = require('./15_extra_years');
const PEOPLE = new Set('abd_baskani filozof ressam kasif nobel_edebiyat dunya_yazari futbolcu tenisci nba_oyuncusu ballon_dor satranc_sampiyon yonetmen hp_karakter'.split(' '));
const STRIP = { dil: / languages?$/, kedi_irki: / cat$/, kopek_irki: / dog$/ };
const CORP = /markasi|sirketi|fast_food|gazli_icecek|sl_sampiyon|f1_takimi|uygulama|web_sitesi|sosyal_medya|yapay_zeka|havayolu/;
const NATURE = new Set('kus balik bocek cicek agac'.split(' '));
let ENT = null, RES = null, CLAIMS = null;

/* Year of an extras.txt row: earliest date of the first property that has one; empty when it disagrees with the year in the item description. */
function extraYear(pool, q, e) {
  const c = CLAIMS[q] || {};
  if (((FIX.pools[pool] || {}).noYear || {})[e.t]) return null;
  if (pool === 'anime' && (/manga|novel/i.test(e.d || '') || !/anime|television|film/i.test(e.d || ''))) return null; // a manga date is not the anime date
  for (const P of ORDER[pool] || ['P571']) {
    const v = c[P]; if (!v || !v.length) continue;
    const pref = v.filter((x) => x[1]); const y = Math.min(...(pref.length ? pref : v).map((x) => x[0]));
    const m = /^(1[5-9]\d\d|20\d\d)\b(?!-)/.exec(e.d || '') || /\((1[5-9]\d\d|20\d\d)\b/.exec(e.t || '');
    return y > 2026 || (m && Math.abs(m[1] - y) > 1) ? null : y;
  }
  return null;
}
const key = (s) => M.compact(M.normFold(s));
const latin = (s) => !/[^\p{Script=Latin}\p{N}\p{M}\s.,'’‘"“”´`&/+\-–—:;!?()#*°$@²³·ʻʿʾ№|_%=~→×<>]/u.test(s);

/* Shown name: the English article title without its bracket and company suffix (the common name by Wikipedia policy).
 * Wikidata label when there is no article, or when the title is listed in fixes.useLabel. The other name becomes an alias. */
function nameOf(e, pool) {
  const wd = e.en || e.mul; const bare = e.t && e.t.replace(/\s*\([^)]*\)$/, ''); const u = e.t && (FIX.useLabel[e.t] || FIX.useLabel[bare]);
  if (typeof u === 'string') return u;
  if (!e.t || u) return wd && wd.replace(/[;,]$/, '');
  const t = wd && wd.toLowerCase() === e.t.toLowerCase() ? wd : e.t; // titles always start with a capital: eBay, iOS
  const b = t.replace(/\s*\([^)]*\)$/, '');
  return !CORP.test(pool) ? b : b.replace(/,? (Inc\.?|LLC|Ltd\.?|SA|S\.A\.|AG|SE|SpA|GmbH|plc|Corporation|F\.C\.|A\.F\.C\.|CF|FC)$/, '');
}

function questionsSrc() {
  const out = []; let q = null;
  for (const line of fs.readFileSync(path.join(__dirname, 'questions_src.txt'), 'utf8').split(/\r?\n/)) {
    if (!line || line[0] === '#') continue;
    const k = line.indexOf(' => ');
    if (k > 0) q.invalid.push({ aliases: line.slice(0, k).split(',').map((s) => s.trim()).filter(Boolean), reason: line.slice(k + 4).trim() });
    else { const [id, subject, art, scope, authority] = line.split('|'); q = { id, subject, art, scope, authority, invalid: [] }; out.push(q); }
  }
  return out;
}
const shipPools = () => questionsSrc().map((q) => q.id).filter((p) => !(p in FIX.exclude));

/* All-caps short alias is kept only when it is the initials of the label or of a longer alias. */
function isInitials(a, names) {
  const k = a.replace(/[.\s&]/g, '').toUpperCase();
  if (names.some((n) => n.replace(/[^A-Z0-9]/g, '') === k)) return true; // PlayStation 3 -> PS3
  return names.some((n) => {
    const w = n.split(/[\s\-–:/]+/).filter(Boolean);
    if (w.length < 2) return false;
    const all = w.map((x) => x[0]).join('').toUpperCase();
    const big = w.filter((x) => !/^(of|the|and|for|de|la|in|on|&)$/i.test(x)).map((x) => x[0]).join('').toUpperCase();
    return k === all || k === big;
  });
}

function build(pool) {
  ENT = ENT || L.store('entities').data; RES = RES || L.store('titles_resolved').data; CLAIMS = CLAIMS || L.store('extra_claims').data;
  const tr = L.loadTrPool(pool); const stat = { src: tr.rows.length, noQid: [], noLabel: [], noEntity: [], dupQid: [], dupLabel: [], junk: 0, clash: 0 };
  const map = titles[pool] || {}; const fix = FIX.pools[pool] || {}; const drop = new Set(fix.drop || []);
  const byQ = new Map(); let rows = []; stat.extra = 0; stat.extraBad = [];
  const more = tr.closed ? [] : (extras[pool] || []).map((x) => ({ extra: true, label: x.title, shown: x.label, aliases: [], src: (RES[x.title] || {}).qid, f: 0 }));
  for (const r of [...L.rowsOf(tr), ...more]) {
    if (r.extra) { const e = ENT[r.src]; if (!r.src || !e || e.missing) { stat.extraBad.push(r.label); continue; } if (byQ.has(r.src) || byQ.has(e.id)) continue; if (/^(List of|Dinosaurs in)/.test(e.t || '')) { stat.extraBad.push(r.label); continue; }
      const bare = r.label.replace(/\s*\([^)]*\)$|, [^,]+$/g, ''); if (RES[r.label].to !== r.label) r.typed = bare; // the name we looked up; a plant or animal is shown under it, not under the Latin title
      if (r.typed && NATURE.has(pool) && !r.shown) r.shown = bare; r.year = tr.yearKind ? extraYear(pool, r.src, e) : null; stat.extra++; }
    let q = L.isQ(r.src) ? r.src : null; const manual = !q;
    if (!r.extra && r.label in map) q = map[r.label] ? (RES[map[r.label]] || {}).qid || null : null; // titles.json wins: it also repairs wrong QIDs
    if (!q) { stat.noQid.push(r.label); continue; }
    if (fix.qid && fix.qid[q]) q = fix.qid[q];
    const e = ENT[q];
    if (!e || e.missing) { stat.noEntity.push(r.label + ' ' + q); continue; }
    q = e.id; if (drop.has(q)) { (stat.dropped = stat.dropped || []).push(e.en || r.label); continue; }
    let label = r.shown || (fix.label && fix.label[q]) || nameOf(e, pool);
    if (label && STRIP[pool] && /^\S{3,}$/.test(label.replace(STRIP[pool], ''))) label = label.replace(STRIP[pool], '');
    let full = null; if (/^(dunya_sehri|baskent)$/.test(pool) && /, /.test(label) && label !== 'Washington, D.C.') { full = label; label = label.split(', ')[0]; } // Phoenix, Arizona -> Phoenix
    if (!label) { stat.noLabel.push(r.label + ' ' + q); continue; }
    if (/^\p{Ll}\P{Lu}*(\s|$)/u.test(label) && !(fix.keepCase || []).includes(label)) label = label[0].toUpperCase() + label.slice(1);
    const o = { label, full, year: r.year === undefined ? null : r.year, years: r.years, src: q, sl: e.sl != null ? e.sl : (r.sl || 0), f: (r.f || 0) & ~8, title: e.t, d: e.d, tr: r.label, e, manual, typed: r.typed };
    if (byQ.has(q)) { const p = byQ.get(q); stat.dupQid.push(r.label + '=' + p.tr); if (p.year === null && o.year !== null) p.year = o.year; continue; }
    byQ.set(q, o); rows.push(o);
  }
  // unique labels: the more widely covered item keeps the name
  rows.sort((a, b) => b.sl - a.sl);
  const lab = new Map();
  rows = rows.filter((r) => { let k = key(r.label); if (lab.has(k) && r.full) { r.label = r.full; k = key(r.label); } if (!k || lab.has(k)) { stat.dupLabel.push(r.label + (r.year !== null ? ' (' + r.year + ')' : '')); return false; } lab.set(k, r); return true; });
  // aliases
  const src = questionsSrc().find((x) => x.id === pool); const wrong = new Set(); // our own wrong-answer list beats a loose Wikidata alias
  if (src) for (const g of src.invalid) for (const a of g.aliases) wrong.add(key(a));
  const use = new Map();
  for (const r of rows) {
    const raw = [...((fix.alias && fix.alias[r.label]) || [])].map((a) => [a, true]);
    if (r.typed) raw.push([r.typed, true]);
    if (r.title) raw.push([r.title.replace(/\s*\([^)]*\)$/, ''), true]);
    if (r.e.en && r.e.en !== r.label) raw.push([r.e.en, true]);
    if (pool === 'muharebe') { const m = /^(?:Battle of|Attack on|Siege of|Battle of the)(?: the)? (.+)$/.exec(r.label); if (m) raw.push([m[1], true]); }
    if (pool === 'nba_takimi') { const w = r.label.split(' '); if (/Trail Blazers$/.test(r.label)) raw.push(['Trail Blazers', true]); raw.push([w[w.length - 1], true]); }
    if (/['’]/.test(r.label)) raw.push([r.label.replace(/['’]/g, ''), true]);
    for (const a of r.e.al.slice().sort((x, y) => (x.length > 24) - (y.length > 24))) raw.push([a, false]);
    const names = [r.label, ...r.e.al]; const seen = new Set([key(r.label)]); r.aliases = [];
    for (const [a0, sure] of raw) {
      const a = a0.trim(); const k = key(a);
      if (!k || seen.has(k)) continue;
      const bad = !latin(a) || a.length > 45 || a.split(/\s+/).length > 6 || /^(Q\d+|[\d\s.,]+|U\+.*|https?:.*|www\..*|\.[a-z]{2,4})$/i.test(a) || a.length < 2 ||
        /[()₀-₉⁰-⁹]|\b(Co\.|Ltd|K\.K\.|KAISHA|Inc\.?|Incorporated|S\.A\.|S\.p\.A\.|GmbH|family|order)\b|^President |^\d+([A-Z][a-z]?|[a-z]{2,4})$|,/u.test(a) ||
        (/^[A-Z0-9.&]{2,5}$/.test(a) && /[A-Z]/.test(a) && !isInitials(a, names) && !(fix.keepCodes && a.length <= 3));
      if (!sure && (bad || wrong.has(k) || (pool === 'dil' && /^([a-z]{2,3}|[a-z]{4}\d{4})$/.test(a)))) { stat.junk++; continue; }
      if (lab.has(k)) { stat.clash++; continue; }
      seen.add(k); r.aliases.push(a); if (!use.has(k)) use.set(k, new Set()); use.get(k).add(r);
    }
  }
  const sureKeys = new Set(); for (const [l, as] of Object.entries(fix.alias || {})) for (const a of as) sureKeys.add(l + '|' + key(a));
  for (const r of rows) {
    r.aliases = r.aliases.filter((a) => { if (use.get(key(a)).size < 2 || sureKeys.has(r.label + '|' + key(a))) return true; stat.clash++; return false; });
    if (r.aliases.length > MAX_ALIAS) { stat.junk += r.aliases.length - MAX_ALIAS; r.aliases.length = MAX_ALIAS; }
  }
  if (NATURE.has(pool)) { // last word of a common name (common raven -> raven), for the most widely covered item
    const all = new Set(lab.keys()); for (const r of rows) for (const a of r.aliases) all.add(key(a));
    for (const r of rows) { const w = r.label.split(/[\s-]/); const s = w[w.length - 1]; if (w.length > 1 && s.length > 2 && !/(us|is|um|ae|ata|aria|ica|ula|alis|ensis|ella|ster|mori|aster)$/.test(s) && !/^(fish|bird|tree|trees|flower|insect|bug|plant|family|fly)$/i.test(s) && !all.has(key(s))) { all.add(key(s)); r.aliases.push(s[0].toUpperCase() + s.slice(1)); } }
  }
  if (PEOPLE.has(pool)) { // surname alone, for the most widely covered person with that surname
    const all = new Set(lab.keys()); for (const r of rows) for (const a of r.aliases) all.add(key(a));
    for (const r of rows) {
      const w = r.label.replace(/,? (Jr|Sr)\.?$| [IVX]+$/, '').split(' '); if (w.length < 2 || / (of|the) /.test(r.label)) continue;
      for (let n = w.length - 1; n >= 1; n--) {
        const s = w.slice(n).join(' ');
        if (n < w.length - 1 && !/^(van|von|de|da|di|del|der|le|la|el|al|dos|ter|ten|den|du|bin|ibn)$/i.test(w[n])) break;
        if (key(s).length > 2 && !all.has(key(s))) { all.add(key(s)); r.aliases.push(s); }
      }
    }
  }
  return { tr, rows, stat };
}
const memo = {};
const get = (p) => memo[p] || (memo[p] = build(p));
const topRows = (p, n) => get(p).rows.slice().sort((a, b) => b.sl - a.sl).slice(0, n || MAX_SHARE);
module.exports = { build: get, topRows, shipPools, questionsSrc, key, MAX_SHARE, FIX };
