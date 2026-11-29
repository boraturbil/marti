#!/usr/bin/env node
'use strict';

/**
 * C6a deterministic, idempotent pass for pools:
 *   telefon_markasi, otomobil_markasi, oyun_konsolu, isletim_sistemi
 * Operations: year fixes (sourced), row removals (out-of-category/variant, logged),
 * flag bit 16 (obscure) on rows that fail the 1-in-1000 rule of thumb.
 * Writes v3/rev/agy/C6a_sources.json. Never touches share values or labels of kept rows.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const POOL_DIR = path.join(ROOT, 'v3', 'data', 'pool');
const SOURCES_PATH = path.join(ROOT, 'v3', 'rev', 'agy', 'C6a_sources.json');
const OBSCURE = 16;

const POOLS = ['telefon_markasi', 'otomobil_markasi', 'oyun_konsolu', 'isletim_sistemi'];

// Year fixes: first mobile phone sense (telefon_markasi), sourced.
const YEAR_FIXES = {
  telefon_markasi: {
    'Motorola': { year: 1983, src: 'https://en.wikipedia.org/wiki/Motorola_DynaTAC (unveiled 1983; commercial 1984)' },
    'Nokia': { year: 1982, src: 'https://www.phonearena.com/news/Did-you-know-what-was-the-first-Nokia-phone-ever_id61638 (Mobira Senator 1982)' },
    'Samsung': { year: 1988, src: 'https://news.samsung.com/us/samsung-history-innovation/1988-samsung-phone-sh-100 (SH-100 1988; SCH-100 1996 is not first)' },
  },
};

// Rows removed: out-of-category (variants, accessories, generic words, services, non-OS/non-car items).
const REMOVE = {
  telefon_markasi: [],
  otomobil_markasi: [
    'Carvana', 'Baja Bug', 'Locost', 'Yes! Roadster', 'Barabus TKR', 'Chevrolet El Morocco',
  ],
  oyun_konsolu: [
    'taşınabilir oyun konsolu', 'Ev oyun konsolu', 'Taşınabilir oyun konsolu oyunları',
    'microconsole', 'dedicated console', 'Game Boy family', 'Super Game Boy', 'Nintendo DS family',
    'Odyssey series', 'XGP', 'Nintendo Entertainment System hardware clone',
  ],
  isletim_sistemi: [
    'Microsoft Forefront', 'openMosix', 'Windows XP Media Center Edition', 'Windows Home Server 2011',
  ],
};

// Obscure rows (flag 16). Null-year rows of the car pool are small/defunct makers (rule 10a).
const OBSCURE_LABELS = {
  telefon_markasi: ['Djibouti Telecom', 'Telekom Romania', 'Golis Telecom Somalia', 'Somafone', 'Netco',
    'NationLink Telecom', 'Rovercomputers', 'Sure Mobile', 'Viva', 'Eurotel', 'Taiwan Star Telecom', 'Cherry Mobile'],
  oyun_konsolu: ['Sega Mega Jet', 'Panasonic M2', 'Konix Multisystem', 'Panasonic Jungle',
    'Romtec Colorvision', 'Tomytronic 3D', 'Brick Game', 'RetroN', 'PSP Slim', 'Xbox 360 S'],
  isletim_sistemi: ['Windows 3.1x', 'Windows FLP', 'Windows Neptune', 'Windows Home Server', 'webOS',
    'İOS 12', 'TrueNAS', 'DR-DOS', 'Windows Odyssey', 'iPadOS 15', 'Windows Preinstallation Environment',
    'DesktopBSD', 'Mac OS X Public Beta', 'Seri 40', 'Singularity', 'Midori', 'Kylin', 'AtheOS', 'Minix 3',
    'Ultrix', 'Zeta', 'UNIX System III', 'Android Things', 'Rhapsody', 'Mac OS X Server 1.0',
    'THE multiprogramming system', 'Version 7 Unix', 'Parsix', 'Ubuntu for Android'],
  otomobil_markasi: [], // filled below: every remaining null-year row
};

function loadPool(id) {
  const file = path.join(POOL_DIR, id + '.js');
  const src = fs.readFileSync(file, 'utf8');
  const holder = {};
  const g = globalThis;
  const prev = g.PUSULLA_POOLS;
  g.PUSULLA_POOLS = {};
  try {
    new Function(src)();
    holder.pool = g.PUSULLA_POOLS[id];
  } finally {
    g.PUSULLA_POOLS = prev;
  }
  if (!holder.pool) throw new Error('pool not loaded: ' + id);
  return holder.pool;
}

function serializePool(data) {
  const keys = ['id', 'asOf', 'closed', 'expect', 'yearKind', 'sources', 'license', 'cols'];
  const lines = [];
  lines.push(`(function(r){ (r.PUSULLA_POOLS = r.PUSULLA_POOLS || {})[${JSON.stringify(data.id)}] = {`);
  for (const k of keys) lines.push(`  ${k}: ${JSON.stringify(data[k])},`);
  lines.push('  rows: [');
  data.rows.forEach((row, i) => {
    const comma = i < data.rows.length - 1 ? ',' : '';
    lines.push(`    ${JSON.stringify(row)}${comma}`);
  });
  lines.push('  ]');
  lines.push('}; })(typeof window!==\'undefined\'?window:globalThis);');
  return lines.join('\n') + '\n';
}

function applyPool(id, report) {
  const file = path.join(POOL_DIR, id + '.js');
  const data = loadPool(id);
  const before = data.rows.length;
  const log = { before, removed: [], yearChanged: [], flagged: [] };

  // Obscure list for car pool: all null-year rows except well-known brands.
  if (id === 'otomobil_markasi') {
    const keepCommon = new Set(['Aston Martin']);
    OBSCURE_LABELS[id] = data.rows.filter((r) => r[2] == null && !keepCommon.has(r[0])).map((r) => r[0]);
  }

  const removeSet = new Set(REMOVE[id] || []);
  const rows = [];
  for (const row of data.rows) {
    if (removeSet.has(row[0])) { log.removed.push(row[0]); continue; }
    rows.push(row);
  }

  const yf = YEAR_FIXES[id] || {};
  const obs = new Set(OBSCURE_LABELS[id] || []);
  for (const row of rows) {
    if (yf[row[0]] && row[2] !== yf[row[0]].year) {
      log.yearChanged.push({ label: row[0], from: row[2], to: yf[row[0]].year, src: yf[row[0]].src });
      row[2] = yf[row[0]].year;
    }
    if (obs.has(row[0]) && (row[5] & OBSCURE) === 0) {
      row[5] = row[5] | OBSCURE;
      log.flagged.push(row[0]);
    }
  }

  data.rows = rows;
  const out = serializePool(data);
  const orig = fs.readFileSync(file, 'utf8');
  if (out !== orig) fs.writeFileSync(file, out, 'utf8');
  log.after = rows.length;
  report[id] = log;
}

function main() {
  const report = {};
  for (const id of POOLS) applyPool(id, report);
  const sources = {
    id: 'C6a',
    date: '2026-11-29',
    verified: {
      'Motorola first mobile phone (DynaTAC)': 'https://en.wikipedia.org/wiki/Motorola_DynaTAC - unveiled 1983, commercial 1984; 1983 used per brief',
      'Nokia first mobile phone (Mobira Senator)': 'https://www.phonearena.com/news/Did-you-know-what-was-the-first-Nokia-phone-ever_id61638 - 1982',
      'Samsung first mobile phone (SH-100)': 'https://news.samsung.com/us/samsung-history-innovation/1988-samsung-phone-sh-100 - 1988',
    },
    not_verified: 'Other brand years in telefon/otomobil/oyun/isletim pools are still founding/release values from the previous data, not re-sourced in this pass.',
  };
  fs.writeFileSync(SOURCES_PATH, JSON.stringify(sources, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify(report, null, 1));
}

main();
