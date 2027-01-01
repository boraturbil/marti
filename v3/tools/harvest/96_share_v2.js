'use strict';
// 96_share_v2.js - share data v2 (user decision 2026-11-29: NO AI-estimated shares anywhere).
// Sources: A (kaynak_A real share_pct lists), B (yapay_zeka_01 StatCounter), T2 (92_trends_v2.js output).
// Answers without real signal are NOT listed (still valid pool answers; engine treats them as unranked).
// No AI tail, no kaynak_C proxies, no Wikipedia pageviews. Lists need >= 5 positive real entries, else no share.
// Usage (from v3/): node tools/harvest/96_share_v2.js            -> preview rev/SHARE_REAL_V2.md only
//                   node tools/harvest/96_share_v2.js --apply    -> also writes q.share in q_demo*.js + data/share/*
// Apply re-reads each question file at write time and replaces ONLY the share field of each push line.
const fs = require('fs'), path = require('path'), vm = require('vm');
const V3 = path.resolve(__dirname, '..', '..');
const REV = path.join(V3, 'rev');
const OUT = path.join(__dirname, 'out');
const BACKUP = path.join(OUT, 'share_backup_v2');
const APPLY = process.argv.includes('--apply');
// --only id1,id2: apply touches ONLY these questions (others keep their current share untouched). 2026-12-03 user decision:
// apply the clean Trends-topic lists first; unmeasured / doubtful questions keep their old shares until re-measured.
const ONLY = (() => { const i = process.argv.indexOf('--only'); return i > 0 ? new Set(process.argv[i + 1].split(',').map(s => s.trim()).filter(Boolean)) : null; })();
const DUMP = process.argv.includes('--dump'); // preview helper: full lists -> out/share_v2_lists.json
const MIN_POS = 5;
const matcher = require(path.join(V3, 'matcher.js'));
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8'));
function loadGlobal(file, key) { const sb = {}; sb.window = sb.self = sb.globalThis = sb; vm.runInNewContext(fs.readFileSync(file, 'utf8'), sb); return key ? sb[key] : sb; }
const normTr = s => String(s).toLocaleLowerCase('tr-TR');

// Manual review notes (doubtful results, kept as measured; not skipped). Filled after reading the preview.
const DOUBT_FILE = path.join(__dirname, '96_doubts.json');
const DOUBT_PREV = fs.existsSync(DOUBT_FILE) ? readJson(DOUBT_FILE) : {};
const DOUBT = DOUBT_PREV.manual || {};            // manual review notes: { id: "text" }
const AUTO = {};                                   // auto-flagged answers: { id: [{answer, reason}] }
const flag = (id, answer, reason) => { (AUTO[id] = AUTO[id] || []).push({ answer, reason }); };
const words = x => String(x).trim().split(/s+/).length;

const QFILES = ['q_demo.js', 'q_demo2.js', 'q_new100.js'].map(f => path.join(V3, 'data', f));
const PUSH = /^(\s*r\.PUSULLA_QUESTIONS\.push\()(\{.*\})(\);\s*)$/;
function readQs() {
  const qs = [];
  for (const f of QFILES) fs.readFileSync(f, 'utf8').split('\n').forEach(ln => { const m = ln.replace(/\r$/, '').match(PUSH); if (m) qs.push(JSON.parse(m[2])); });
  return qs;
}
const qs = readQs();
if (qs.length < 60) throw new Error('too few questions parsed: ' + qs.length);

// ---------- A / B real sources ----------
const SRC_A = Object.fromEntries(readJson(path.join(REV, 'kaynak_A.json')).items.map(x => [x.id, x]));
const SRC_B = Object.fromEntries(readJson(path.join(REV, 'kaynak_B.json')).questions.map(x => [x.id, x]));
const A_IDS = ['corba_01', 'tarayici_01', 'isletim_sistemi_01', 'sosyal_medya_01', 'telefon_markasi_01'];
const B_IDS = ['yapay_zeka_01'];
const T2 = Object.fromEntries(readJson(path.join(OUT, 'trends_v2.json')).questions.map(x => [x.id, x]));
// elle denetim: konusu yanlış cevaplar paysız kalır (share_drop.json)
const DROP = readJson(path.join(__dirname, 'share_drop.json'));
for (const [id, ls] of Object.entries(DROP)) { if (id[0] === '_' || !T2[id]) continue; const s = new Set(ls.map(normTr)); for (const r of Object.values(T2[id].runs || {})) r.candidates.forEach(c => { if (s.has(normTr(c.label))) { c.signal = false; flag(id, c.label, 'share_drop.json: topic is not this answer, unranked'); } }); }
const num = v => typeof v === 'number' && isFinite(v) && v > 0;

const poolCache = {};
function resolve(name, q) {
  if (!poolCache[q.pool]) poolCache[q.pool] = matcher.createIndex(loadGlobal(path.join(V3, 'data', 'pool', q.pool + '.js'), 'PUSULLA_POOLS')[q.pool], q);
  const clean = String(name).replace(/\s*\(.*\)\s*$/, '').trim();
  for (const nm of [clean, String(name).trim()]) {
    const r = matcher.matchAnswer(nm, poolCache[q.pool], { poolId: q.pool, subject: q.subject });
    if (r && r.status === 'eslesti' && r.type === 'valid' && r.label) return r.label;
  }
  return null;
}
function normalise(items) { // items [{label, v, lang, geo}] -> list [[label, pct]], sum exactly 100
  const sum = items.reduce((s, x) => s + x.v, 0);
  const list = items.sort((a, b) => b.v - a.v).map(x => [x.label, +(100 * x.v / sum).toFixed(2)]);
  const diff = +(100 - list.reduce((s, x) => s + x[1], 0)).toFixed(2);
  list[0][1] = +(list[0][1] + diff).toFixed(2);
  return list.filter(x => x[1] > 0);
}

const rows = [];
const shares = {};
for (const q of qs) {
  const id = q.id;
  let share = null, info = { id, subject: q.subject, layer: 'NONE', notes: [] };
  if (A_IDS.includes(id) || B_IDS.includes(id)) {
    const isA = A_IDS.includes(id);
    const src = isA ? SRC_A[id] : SRC_B[id];
    const raw = isA ? (src.ranked || []).filter(r => num(r.share_pct)).map(r => ({ name: r.answer, v: r.share_pct }))
      : (src.ranked_answers || []).filter(r => num(r.value)).map(r => ({ name: r.answer, v: r.value }));
    const m = new Map(), un = [];
    raw.forEach(it => { const l = resolve(it.name, q); if (!l) { un.push(it.name); return; } const k = normTr(l); if (!m.has(k) || m.get(k).v < it.v) m.set(k, { label: l, v: it.v }); });
    const items = [...m.values()];
    if (un.length) info.notes.push('unmapped source names: ' + un.join(', '));
    const by = isA ? `kaynak_A ${String(src.source || '').slice(0, 80)} (${src.data_year || 'n/a'})` : `kaynak_B ${src.source_name} (${src.data_year})`;
    if (items.length >= MIN_POS) {
      share = { real: true, estimated: false, layer: isA ? 'A' : 'B', lang: 'tr', geo: 'TR', confidence: src.confidence || 'low', by: by + '; answers outside the source list are unranked', list: normalise(items) };
    }
    Object.assign(info, { layer: share ? share.layer : 'NONE', source: by, n: items.length, langCount: { tr: items.length } });
  } else {
    const t = T2[id];
    if (!t || !t.runs) { info.notes.push('not fetched (trends_v2 missing)'); }
    else {
      const lc = { tr: 0, topic: 0, 'en-TR': 0, 'en-world': 0, 'topic-world': 0, none: 0 };
      const parts = [], en = [], world = [], runInfo = [];
      for (const [sc, r] of Object.entries(t.runs)) {
        const sig = r.candidates.filter(c => c.signal && c.value > 0);
        const items = [];
        for (const c of r.candidates) {
          if (c.note === 'no topic entity with matching type') flag(id, c.label, sc + ': no topic entity of the pool type, unranked (raw term not used)');
          else if (c.lang === 'topic' && c.en && words(c.en) > words(c.label) + 1 && !/wikidata/.test(c.note || '')) flag(id, c.label, sc + ': entity "' + c.note + '" may be a different sense, check');
          if (c.step === 'world' && c.signal) flag(id, c.label, sc + ': no measurable TR signal; worldwide value capped below the weakest TR answer');
        }
        for (const c of sig) {
          const label = resolve(c.label, q) || c.label;
          const tag = c.geo === 'world' ? (c.lang === 'topic' ? 'topic-world' : 'en-world') : (c.lang === 'en' ? 'en-TR' : c.lang);
          lc[tag]++;
          if (c.lang === 'en') en.push(label);
          if (c.geo === 'world') world.push(label);
          items.push({ label, v: c.value });
        }
        lc.none += r.candidates.length - sig.length;
        runInfo.push(`${sc}: ${r.mode}, anchor ${r.anchor}${r.anchor2 ? '/' + r.anchor2 : ''}, ${sig.length}/${r.candidates.length} with signal`);
        // generic category word equal to the question subject (e.g. "Tatlı" in TATLI) measures the category, not an answer
        const subj = normTr(q.subject).split(/\s+/)[0];
        for (let i = items.length - 1; i >= 0; i--) if (normTr(items[i].label) === subj) {
          flag(id, items[i].label, `${sc}: label equals the category word, its interest is the whole category; unranked`);
          items.splice(i, 1);
        }
        // dominance cap: a single answer > 3x the runner-up is mostly navigation/self-search (Türkiye in a TR
        // country query, Ankara in a TR capital query); cap it at 3x the runner-up and log it.
        items.sort((x, y) => y.v - x.v);
        if (items.length >= 2 && items[0].v > 3 * items[1].v) {
          flag(id, items[0].label, `${sc}: dominance cap, ${(items[0].v / items[1].v).toFixed(1)}x the runner-up, capped at 3x`);
          items[0].v = 3 * items[1].v;
        }
        if (items.length >= MIN_POS) parts.push({ sc, w: (t.blend && t.blend[sc]) || 0, list: normalise(items) });
        else info.notes.push(`${sc} run: only ${items.length} answers with signal, not used`);
      }
      let list = null;
      if (parts.length) {
        const wsum = parts.reduce((x, p) => x + p.w, 0) || 1;
        const acc = new Map();
        parts.forEach(p => p.list.forEach(([l, v]) => { const k = normTr(l); const e = acc.get(k) || { label: l, v: 0 }; e.v += v * p.w / wsum; acc.set(k, e); }));
        list = normalise([...acc.values()]);
      }
      const geo = parts.map(p => p.sc === 'global' ? 'world' : 'TR').join('+') + (world.length && !parts.some(p => p.sc === 'global') ? '+world-tail' : '');
      const modes = [...new Set(Object.values(t.runs).map(r => r.mode))];
      const lang = modes.map(m => m === 'topic' ? 'topic' : m === 'entext' ? 'en' : (en.length ? 'tr+en' : 'tr')).join('+');
      const blendTxt = parts.length > 1 ? 'blend ' + parts.map(p => `${p.sc} ${p.w}`).join(' / ') + '; ' : '';
      const by = `Google Trends 3y (2026-11-29), scope ${t.scope}; ${blendTxt}${runInfo.join('; ')}; answers without signal are unranked`;
      if (list && list.length >= MIN_POS) {
        share = { real: true, estimated: false, layer: 'T2', scope: t.scope, lang, geo, confidence: list.length >= 10 ? 'medium' : 'low', by, list };
        if (en.length) share.en = [...new Set(en)];
        if (world.length) share.world = [...new Set(world)];
      } else info.notes.push('no run with >= ' + MIN_POS + ' answers with signal: no share');
      const noTopic = [...new Set(Object.values(t.runs).flatMap(r => r.candidates.filter(c => c.note === 'no topic entity with matching type').map(c => c.label)))];
      if (noTopic.length) info.notes.push('no topic entity (unranked): ' + noTopic.join(', '));
      Object.assign(info, { layer: share ? 'T2' : 'NONE', mode: t.scope + ':' + modes.join('+'), n: list ? list.length : 0, cand: Math.max(...Object.values(t.runs).map(r => r.candidates.length)), langCount: lc, geo });
    }
  }
  if (DOUBT[id]) info.notes.push('DOUBT: ' + DOUBT[id]);
  if (AUTO[id]) info.notes.push(AUTO[id].length + ' flagged answers (see Flagged answers)');
  info.top = share ? share.list.slice(0, 5) : [];
  info.len = share ? share.list.length : 0;
  shares[id] = share;
  rows.push(info);
}

// ---------- report ----------
const cnt = k => rows.filter(r => r.layer === k).length;
const tot = { tr: 0, topic: 0, 'en-TR': 0, 'en-world': 0, 'topic-world': 0 };
rows.forEach(r => r.layer === 'T2' && Object.keys(tot).forEach(k => tot[k] += r.langCount[k] || 0));
const L = [];
L.push('# Share data v2: real sources only (2026-11-29)', '');
L.push('User decision: no AI-estimated answer shares anywhere. Shares come from Google Trends (or the real A/B sources already used). Answers without a measurable real signal stay valid in the pool but are unranked (not listed). No AI tail, no kaynak_C proxies, no Wikipedia pageviews.', '');
L.push('## Method', '');
L.push('- Fetch: `v3/tools/harvest/92_trends_v2.js` (cache `out/cache/trends`, output `out/trends_v2.json`). Build/apply: `v3/tools/harvest/96_share_v2.js`.');
L.push('- Candidates per question: names from the old list (used only as a candidate set, their numbers discarded) plus top pool rows by salience; cap 25 (open pools), all rows for closed pools up to 30, else 30.');
L.push('- Text pools: Turkish term, geo TR, last 3 years. If too weak, English name (Trends autocomplete English title) in geo TR, then English name worldwide bridged to the TR scale through the anchor term measured in the same world batch.');
L.push('- Ambiguous pools (capitals, fruit, vegetables, animals, brands, films, series, mountains, elements, ...) use Trends topic entities resolved from the Turkish label with an English type hint (e.g. Elma -> Apple [Fruit], Madrid -> capital, Brezilya -> Brazil national football team). Topics aggregate all languages; weak ones are retried worldwide (bridged). Topic and text values are never mixed in one list.');
L.push(`- Comparability: every batch = anchor + 4 terms. The anchor is a moderate term from the probe (smallest mean >= 15% of probe max). Terms with raw < 1.5 against it are re-measured against a weaker, well-measured secondary anchor (chain).`);
L.push(`- "Too weak" = mean interest < 0.5 on the 0-100 batch scale against the anchor used. Such answers are unranked. A list needs >= ${MIN_POS} answers with signal, otherwise the question has no share (no yaygin/nadir modes).`);
L.push('- Shares are normalised relative search interest (ordering proxy for "what would most Turks answer"), not survey percentages.');
L.push('- Engine/check: `engine.js` hasPop now accepts `share.real === true` and needs >= 5 positive entries (closed pools no longer need a full-length list). `tools/check.js` mirrors it.', '');
L.push('## Coverage', '');
L.push(`- Questions: T2 (Trends) ${cnt('T2')}, A ${cnt('A')}, B ${cnt('B')}, no share ${cnt('NONE')}.`);
L.push(`- Answers with signal in T2 lists: tr ${tot.tr}, topic(TR) ${tot.topic}, en-TR ${tot['en-TR']}, en-world ${tot['en-world']}, topic-world ${tot['topic-world']}.`);
L.push(`- No share: ${rows.filter(r => r.layer === 'NONE').map(r => r.id).join(', ') || 'none'}.`, '');
L.push('## Per question', '', '| id | layer | mode | listed / candidates | tr / topic / en-TR / world | top 5 (%) | notes |', '|--|--|--|--|--|--|--|');
for (const r of rows) {
  const lc = r.langCount || {};
  const w = (lc['en-world'] || 0) + (lc['topic-world'] || 0);
  L.push(`| ${r.id} | ${r.layer} | ${r.mode || (r.source ? 'source' : '-')} | ${r.len}/${r.cand || r.n || 0} | ${lc.tr || 0}/${lc.topic || 0}/${lc['en-TR'] || 0}/${w} | ${r.top.map(x => `${x[0]} ${x[1]}`).join(', ') || '-'} | ${(r.source ? r.source + '. ' : '') + r.notes.join('; ')} |`);
}
L.push('', '## Flagged answers (ambiguity detector)', '');
L.push('Raw search-term values are never used: every answer is measured as a Trends topic entity of the pool type (pool Wikidata QID -> Knowledge Graph mid, else autocomplete with an English type hint, else Wikidata label search with the hint). Answers that cannot be resolved stay unranked. Logged in `v3/tools/harvest/96_doubts.json`.', '');
for (const [k, arr] of Object.entries(AUTO)) L.push('- **' + k + '**: ' + arr.map(x => x.answer + ' (' + x.reason + ')').join('; '));
L.push('', `Mode: ${APPLY ? 'APPLIED to data/q_demo*.js and data/share/*' : 'PREVIEW (nothing applied)'}`);
fs.writeFileSync(path.join(REV, 'SHARE_REAL_V2.md'), L.join('\n') + '\n');
fs.writeFileSync(DOUBT_FILE, JSON.stringify({ manual: DOUBT, auto: AUTO }, null, 1) + '\n');
console.log(`T2 ${cnt('T2')} A ${cnt('A')} B ${cnt('B')} NONE ${cnt('NONE')}`, JSON.stringify(tot));

if (DUMP) fs.writeFileSync(path.join(OUT, 'share_v2_lists.json'), JSON.stringify(shares, null, 1) + '\n');
if (ONLY) {
  const unknown = [...ONLY].filter(id => !qs.some(q => q.id === id));
  if (unknown.length) throw new Error('--only: unknown question ids: ' + unknown.join(', '));
  const noShare = [...ONLY].filter(id => !shares[id]);
  if (noShare.length) throw new Error('--only: no v2 share for (would delete the current one): ' + noShare.join(', '));
}
const touch = id => !ONLY || ONLY.has(id);

// ---------- apply ----------
// Kapı: uygulanacak her Trends sorusu 97_entity_check.js'ten geçmeli (yanlış konu = yanlış pay). Hata varsa hiçbir şey yazılmaz.
if (APPLY) {
  const t2ids = qs.map(q => q.id).filter(id => touch(id) && shares[id] && shares[id].layer === 'T2');
  const chk = require('child_process').spawnSync(process.execPath, [path.join(__dirname, '97_entity_check.js'), '--only', t2ids.join(','), '--quiet'], { encoding: 'utf8' });
  if (chk.status !== 0) { console.log(chk.stdout); throw new Error('97_entity_check: yanlış konu eşleşmesi var, uygulanmadı (yukarıdaki HATA satırları). --only ile temiz soruları seç.'); }
}
if (APPLY) {
  if (!fs.existsSync(BACKUP)) {
    fs.mkdirSync(path.join(BACKUP, 'data_share'), { recursive: true });
    QFILES.forEach(f => fs.copyFileSync(f, path.join(BACKUP, path.basename(f) + '.orig')));
    const sd = path.join(V3, 'data', 'share');
    fs.readdirSync(sd).forEach(n => fs.copyFileSync(path.join(sd, n), path.join(BACKUP, 'data_share', n)));
  }
  for (const f of QFILES) {
    const txt = fs.readFileSync(f, 'utf8');               // fresh read: keeps other agents' edits (q.scene etc.)
    const out = txt.split('\n').map(ln => {
      const cr = ln.endsWith('\r') ? '\r' : '';
      const m = ln.replace(/\r$/, '').match(PUSH); if (!m) return ln;
      const obj = JSON.parse(m[2]);
      if (!touch(obj.id)) return ln;
      const sh = shares[obj.id];
      if (sh) obj.share = sh; else delete obj.share;
      return m[1] + JSON.stringify(obj) + m[3] + cr;
    });
    fs.writeFileSync(f, out.join('\n'));
  }
  for (const q of qs) {
    if (!touch(q.id)) continue;
    const f = path.join(V3, 'data', 'share', q.id + '_01.js');
    const f2 = path.join(V3, 'data', 'share', q.id + '.js');
    const file = fs.existsSync(f2) ? f2 : f;
    if (!fs.existsSync(file)) continue;
    const key = path.basename(file, '.js');
    const body = shares[q.id] || { real: false, estimated: false, layer: 'NONE', by: 'no real source with >= 5 answers (share v2, 2026-11-29)', list: [] };
    fs.writeFileSync(file, `(function (r) {\n  'use strict';\n  (r.PUSULLA_SHARES = r.PUSULLA_SHARES || {})["${key}"] = ${JSON.stringify(body)};\n})(typeof window !== 'undefined' ? window : globalThis);\n`);
  }
  console.log('APPLIED' + (ONLY ? ' (only: ' + [...ONLY].join(',') + ')' : ''));
}
