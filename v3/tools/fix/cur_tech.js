'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const V3 = 'D:/martı/v3';
const SCRATCH = 'C:/Users/Emir/AppData/Local/Temp/claude/7c598c7f34d36050/4f62c576-b3d8-4568-bce6-4f738c993bf3/scratchpad';
const LOG_PATH = path.join(V3, 'rev/mantik_kaynak_tech.json');

const OWNED_POOLS = new Set([
  'yapay_zeka',
  'tarayici',
  'isletim_sistemi',
  'oyun_konsolu',
  'sosyal_medya',
  'telefon_markasi',
  'otomobil_markasi',
  'prog_dili',
  'havayolu',
  'gunes_uydu'
]);

const YAPAY_ZEKA_CAP = 2;

const CANDIDATES = [
  {
    pool: 'yapay_zeka',
    label: 'NotebookLM',
    aliases: ['Google NotebookLM'],
    year: 2023,
    src: 'm',
    url: 'https://en.wikipedia.org/wiki/NotebookLM',
    reason: 'Google AI research/Audio Overviews assistant, widely used by Turkish students and professionals'
  },
  {
    pool: 'yapay_zeka',
    label: 'Nano Banana',
    aliases: ['Gemini 2.5 Flash Image', 'Nano Banana Pro'],
    year: 2025,
    src: 'm',
    url: 'https://blog.google/products/gemini/updated-image-editing-model/',
    reason: 'Google Gemini image model that went massively viral in Turkey in 2025 and updates max year to 2025'
  },
  {
    pool: 'oyun_konsolu',
    label: 'Nintendo Switch 2',
    aliases: ['Switch 2'],
    year: 2025,
    src: 'm',
    url: 'https://en.wikipedia.org/wiki/Nintendo_Switch_2',
    reason: 'Launched June 5, 2025'
  },
  {
    pool: 'oyun_konsolu',
    label: 'PlayStation 5 Pro',
    aliases: ['PS5 Pro'],
    year: 2024,
    src: 'm',
    url: 'https://en.wikipedia.org/wiki/PlayStation_5_Pro',
    reason: 'Launched November 7, 2024'
  },
  {
    pool: 'tarayici',
    label: 'Comet',
    aliases: ['Perplexity Comet'],
    year: 2025,
    src: 'm',
    url: 'https://en.wikipedia.org/wiki/Comet_(browser)',
    reason: 'Perplexity AI browser, released July 9, 2025'
  },
  {
    pool: 'tarayici',
    label: 'ChatGPT Atlas',
    aliases: ['OpenAI Atlas', 'Atlas'],
    year: 2025,
    src: 'm',
    url: 'https://en.wikipedia.org/wiki/ChatGPT_Atlas',
    reason: 'OpenAI browser, released October 21, 2025'
  },
  {
    pool: 'isletim_sistemi',
    label: 'visionOS',
    aliases: ['Apple visionOS'],
    year: 2024,
    src: 'm',
    url: 'https://en.wikipedia.org/wiki/VisionOS',
    reason: 'Apple spatial OS, released February 2, 2024'
  },
  {
    pool: 'sosyal_medya',
    label: 'Kick',
    aliases: ['Kick.com'],
    year: 2022,
    src: 'm',
    url: 'https://en.wikipedia.org/wiki/Kick_(service)',
    reason: 'Live-streaming platform founded late 2022, major presence in Turkey'
  },
  {
    pool: 'prog_dili',
    label: 'Mojo',
    aliases: [],
    year: 2023,
    src: 'm',
    url: 'https://en.wikipedia.org/wiki/Mojo_(programming_language)',
    reason: 'Modular AI/systems language, first released May 2023'
  }
];

const EXTRA_SKIPPED = [
  { pool: 'yapay_zeka', label: 'Veo', reason: 'coverage' },
  { pool: 'yapay_zeka', label: 'Manus', reason: 'coverage' },
  { pool: 'yapay_zeka', label: 'Qwen', reason: 'coverage' },
  { pool: 'yapay_zeka', label: 'Kimi', reason: 'coverage' },
  { pool: 'yapay_zeka', label: 'Grok Imagine', reason: 'coverage' },
  { pool: 'yapay_zeka', label: 'Codex', reason: 'coverage' },
  { pool: 'yapay_zeka', label: 'Claude Code', reason: 'coverage' },
  { pool: 'yapay_zeka', label: 'Antigravity', reason: 'coverage' },
  { pool: 'otomobil_markasi', label: 'Togg', reason: 'duplicate' },
  { pool: 'otomobil_markasi', label: 'BYD', reason: 'duplicate' },
  { pool: 'otomobil_markasi', label: 'Leapmotor', reason: 'duplicate' },
  { pool: 'otomobil_markasi', label: 'Zeekr', reason: 'duplicate' },
  { pool: 'otomobil_markasi', label: 'Omoda', reason: 'duplicate' },
  { pool: 'otomobil_markasi', label: 'Jaecoo', reason: 'duplicate' },
  { pool: 'otomobil_markasi', label: 'Lynk & Co', reason: 'duplicate' },
  { pool: 'otomobil_markasi', label: 'XPeng', reason: 'duplicate' },
  { pool: 'otomobil_markasi', label: 'Lotus', reason: 'duplicate' },
  { pool: 'otomobil_markasi', label: 'Polestar', reason: 'duplicate' },
  { pool: 'otomobil_markasi', label: 'Tesla', reason: 'duplicate' },
  { pool: 'havayolu', label: 'AJet', reason: 'duplicate' },
  { pool: 'telefon_markasi', label: 'Nothing', reason: 'duplicate' },
  { pool: 'telefon_markasi', label: 'Honor', reason: 'duplicate' },
  { pool: 'telefon_markasi', label: 'Xiaomi', reason: 'duplicate' },
  { pool: 'sosyal_medya', label: 'Threads', reason: 'duplicate' },
  { pool: 'sosyal_medya', label: 'Bluesky', reason: 'duplicate' },
  { pool: 'sosyal_medya', label: 'BeReal', reason: 'duplicate' },
  { pool: 'tarayici', label: 'Dia', reason: 'duplicate' },
  { pool: 'tarayici', label: 'Arc', reason: 'duplicate' },
  { pool: 'isletim_sistemi', label: 'HarmonyOS', reason: 'duplicate' },
  { pool: 'uzay_sondasi', label: '*', reason: 'removed in commit 7302afb (user decision)' },
  { pool: 'gunes_uydu', label: '*', reason: 'removed in commit 4207dfd (user decision)' }
];

function loadRuntime() {
  const ctx = { console, module: undefined };
  ctx.globalThis = ctx;
  ctx.window = undefined;
  vm.createContext(ctx);
  function load(f) {
    vm.runInContext(fs.readFileSync(path.join(V3, f), 'utf8'), ctx, { filename: f });
  }
  load('config.js');
  const config = ctx.PUSULLA.config;
  const engine = (() => {
    const m = { exports: {} };
    const req = (p) => {
      if (p.includes('config')) return config;
      return require(p);
    };
    const src = fs.readFileSync(path.join(V3, 'engine.js'), 'utf8');
    const fn = new vm.Script('(function(module,require,exports){' + src + '\n})', { filename: 'engine.js' }).runInContext(ctx);
    fn(m, req, m.exports);
    return m.exports;
  })();
  const poolNames = fs.readdirSync(path.join(V3, 'data/pool')).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3));
  for (const p of poolNames) load('data/pool/' + p + '.js');
  load('data/q_demo.js');
  load('data/q_demo2.js');
  return { ctx, engine };
}

function snapshot(name, writeFile = true) {
  const { ctx, engine } = loadRuntime();
  const out = {};
  for (const q of ctx.PUSULLA_QUESTIONS) {
    if (!OWNED_POOLS.has(q.pool)) continue;
    const pool = ctx.PUSULLA_POOLS[q.pool];
    const a = engine.axesOf(q, pool);
    const cov = typeof a.coverage === 'number' && !Number.isNaN(a.coverage) ? +a.coverage.toFixed(3) : null;
    out[q.id] = {
      pool: q.pool,
      modes: a.modes.join(','),
      coverage: cov,
      rows: pool ? pool.rows.length : 0
    };
  }
  if (writeFile) {
    const outFile = path.join(SCRATCH, name + '.json');
    fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
    console.log(`\n[SNAPSHOT ${name}] wrote ${Object.keys(out).length} owned questions -> ${outFile}`);
  }
  console.log('id | pool | modes | coverage | rows');
  for (const [id, v] of Object.entries(out)) {
    console.log(`${id} | ${v.pool} | ${v.modes || '(none)'} | ${v.coverage === null ? 'null' : v.coverage} | ${v.rows}`);
  }
  return out;
}

function norm(s) {
  return String(s).toLocaleLowerCase('tr-TR');
}

function poolHasTerm(poolData, label, aliases) {
  const seen = new Set();
  for (const r of poolData.rows) {
    seen.add(norm(r[0]));
    if (Array.isArray(r[1])) {
      for (const a of r[1]) seen.add(norm(a));
    }
  }
  if (seen.has(norm(label))) return true;
  for (const a of aliases || []) {
    if (seen.has(norm(a))) return true;
  }
  return false;
}

function appendRowToFile(filePath, row) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.split(/\r?\n/);

  let closeIdx = -1;
  for (let i = lines.length - 1; i >= 0; i--) {
    if (/^\s*\]\s*\}?;?/.test(lines[i]) || lines[i].startsWith(']};')) {
      closeIdx = i;
      break;
    }
  }
  if (closeIdx === -1) throw new Error('Could not find closing rows bracket in ' + filePath);

  const prevIdx = closeIdx - 1;
  const indentMatch = lines[prevIdx].match(/^(\s*)/);
  const indent = indentMatch ? indentMatch[1] : '';

  if (!lines[prevIdx].trimEnd().endsWith(',')) {
    lines[prevIdx] = lines[prevIdx].replace(/\s*$/, '') + ',';
  }

  const rowLine = indent + JSON.stringify(row);
  lines.splice(closeIdx, 0, rowLine);
  fs.writeFileSync(filePath, lines.join(eol), 'utf8');
}

function main() {
  const beforePath = path.join(SCRATCH, 'before.json');
  let beforeSnap;
  if (!fs.existsSync(beforePath)) {
    beforeSnap = snapshot('before', true);
  } else {
    const rawBefore = JSON.parse(fs.readFileSync(beforePath, 'utf8'));
    beforeSnap = {};
    for (const [id, v] of Object.entries(rawBefore)) {
      if (OWNED_POOLS.has(v.pool)) beforeSnap[id] = v;
    }
    console.log(`[SNAPSHOT before] loaded existing ${beforePath} (${Object.keys(beforeSnap).length} owned questions)`);
  }

  const existingLog = fs.existsSync(LOG_PATH) ? JSON.parse(fs.readFileSync(LOG_PATH, 'utf8')) : { added: [], skipped: [] };
  const prevAddedKeys = new Set((existingLog.added || []).map((x) => x.pool + '::' + norm(x.label)));

  const addedLog = [...(existingLog.added || [])];
  const skippedLog = [...EXTRA_SKIPPED];
  let yapayZekaAddedCount = (existingLog.added || []).filter((x) => x.pool === 'yapay_zeka').length;

  for (const cand of CANDIDATES) {
    const key = cand.pool + '::' + norm(cand.label);
    const poolPath = path.join(V3, 'data/pool', cand.pool + '.js');
    if (!fs.existsSync(poolPath)) {
      skippedLog.push({ pool: cand.pool, label: cand.label, reason: 'pool missing' });
      continue;
    }

    const { ctx, engine } = loadRuntime();
    const poolData = ctx.PUSULLA_POOLS[cand.pool];
    if (!poolData) {
      skippedLog.push({ pool: cand.pool, label: cand.label, reason: 'pool not loaded' });
      continue;
    }

    if (poolHasTerm(poolData, cand.label, cand.aliases)) {
      if (!prevAddedKeys.has(key)) {
        skippedLog.push({ pool: cand.pool, label: cand.label, reason: 'duplicate' });
      }
      continue;
    }

    if (cand.pool === 'yapay_zeka' && yapayZekaAddedCount >= YAPAY_ZEKA_CAP) {
      skippedLog.push({ pool: cand.pool, label: cand.label, reason: 'coverage' });
      continue;
    }

    // Simulate mode check before writing
    const newRow = [cand.label, cand.aliases, cand.year, cand.src, 0, 0];
    const simPool = { ...poolData, rows: [...poolData.rows, newRow] };
    let modeChanged = false;
    for (const q of ctx.PUSULLA_QUESTIONS) {
      if (q.pool !== cand.pool) continue;
      const prevModes = beforeSnap[q.id] ? beforeSnap[q.id].modes : engine.axesOf(q, poolData).modes.join(',');
      const nextModes = engine.axesOf(q, simPool).modes.join(',');
      if (prevModes !== nextModes) {
        modeChanged = true;
        break;
      }
    }
    if (modeChanged) {
      skippedLog.push({ pool: cand.pool, label: cand.label, reason: 'coverage' });
      continue;
    }

    appendRowToFile(poolPath, newRow);
    const sizeKB = fs.statSync(poolPath).size / 1024;
    if (sizeKB > 245) {
      throw new Error(`Pool ${cand.pool} exceeded 245 KB (${sizeKB.toFixed(1)} KB)`);
    }

    if (cand.pool === 'yapay_zeka') yapayZekaAddedCount++;
    addedLog.push({
      pool: cand.pool,
      label: cand.label,
      year: cand.year,
      url: cand.url,
      why: cand.reason
    });
  }

  fs.writeFileSync(LOG_PATH, JSON.stringify({ added: addedLog, skipped: skippedLog }, null, 2) + '\n', 'utf8');
  console.log(`\n[LOG] wrote ${addedLog.length} added, ${skippedLog.length} skipped -> ${LOG_PATH}`);

  const afterSnap = snapshot('after', true);
  let pass = true;
  for (const [id, b] of Object.entries(beforeSnap)) {
    if (b.pool === 'gunes_uydu' && !fs.existsSync(path.join(V3, 'data/pool/gunes_uydu.js'))) {
      console.log(`SKIPPED ${id}: pool removed in commit 4207dfd (user decision)`);
      continue;
    }
    const a = afterSnap[id];
    if (!a || a.modes !== b.modes) {
      console.log(`MODE MISMATCH ${id}: before="${b.modes}" after="${a ? a.modes : 'MISSING'}"`);
      pass = false;
    }
  }
  console.log(pass ? '\nPASS' : '\nFAIL');
  if (!pass) process.exit(1);
}

main();
