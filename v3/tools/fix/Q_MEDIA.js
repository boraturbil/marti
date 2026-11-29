// Q_MEDIA quality pass (C_COMMON.md section 10). Deterministic, re-runnable.
// Usage: node v3/tools/fix/Q_MEDIA.js   (idempotent: second run changes nothing)
// Edits only: data/pool/{video_oyunu,turk_filmi,turk_dizisi}.js
// Never writes sl (share/score) values. Labels are never renamed.
"use strict";
const fs = require("fs");
const path = require("path");

const POOL = path.resolve(__dirname, "..", "..", "data", "pool");
const CAP_BYTES = 245 * 1024; // pool files must stay under 245 KB

// Franchise/keep tokens: well-known titles that stay unflagged even at low sl.
const KEEP = /Football Manager|Pok[ée]mon|Mario|FIFA|FC 2|Call of Duty|WWE|NBA 2K|F1 |Formula One|Sonic|Battle Cats|Marvel|Suika|Tetris|Yo-kai|Minecraft|Yandere/i;

const PLAN = {
  video_oyunu: {
    // (a) obscure: low trend-score rows (1..10), not sl 0 (new/manual rows), not keep-list
    flagAuto: { slMin: 1, slMax: 10, keep: KEEP },
    flagLabels: ["Cathode ray tube amusement device", "Turochamp"],
    years: {},
    remove: [],
  },
  turk_filmi: {
    flagAuto: null,
    flagLabels: [],
    // (b) year = first release; Araf 2012 per Cineuropa / Venice 2012 (Turkish release date unverified)
    years: { "Araf": 2012 },
    // (e) foreign films listed as Turkish pool (Wikidata: English/Bosnian/other original language, no Turkish credit)
    remove: [
      "Hüzün Üçgeni", "Nereye Gidiyorsun Aida?", "The Water Diviner", "Fuse",
      "The Man Who Sold His Skin", "Children of Sarajevo", "Klondike",
      "Meeting with Pol Pot", "Yor, the Hunter from the Future", "L'Immortelle", "The War Show",
    ],
  },
  turk_dizisi: {
    flagAuto: null,
    flagLabels: [],
    // (b) Aşk-ı Memnu series = Kanal D 2008 (4 Eylül 2008); Doktorlar = Show TV 2006
    years: { "Aşk-ı Memnu": 2008, "Doktorlar": 2006 },
    remove: [],
  },
};

function processPool(id, plan) {
  const file = path.join(POOL, id + ".js");
  const src = fs.readFileSync(file, "utf8");
  const eol = src.includes("\r\n") ? "\r\n" : "\n"; // pool files are CRLF
  const lines = src.split("\n").map((l) => l.replace(/\r$/, ""));
  const start = lines.findIndex((l) => l.startsWith("  rows: ["));
  const end = lines.findIndex((l, i) => i > start && l === "  ]");
  if (start < 0 || end < 0) throw new Error(id + ": rows block not found");

  const report = { id, removed: [], flagged: [], years: [], missingLabels: [] };
  const labelCount = {};
  const rowsIn = [];
  for (let i = start + 1; i < end; i++) {
    const raw = lines[i].trim().replace(/,$/, "");
    const row = JSON.parse(raw); // throws if the one-row-per-line format is broken
    rowsIn.push({ raw, row, changed: false });
    labelCount[row[0]] = (labelCount[row[0]] || 0) + 1;
  }
  for (const lab of [...plan.remove, ...Object.keys(plan.years), ...plan.flagLabels]) {
    if (!labelCount[lab]) report.missingLabels.push(lab);
    else if (labelCount[lab] > 1) throw new Error(id + ": ambiguous label " + lab);
  }

  const kept = [];
  for (const item of rowsIn) {
    const r = item.row;
    if (plan.remove.includes(r[0])) { report.removed.push(r[0]); continue; }
    if (plan.years[r[0]] !== undefined && r[2] !== plan.years[r[0]]) {
      report.years.push(`${r[0]}: ${r[2]} -> ${plan.years[r[0]]}`);
      r[2] = plan.years[r[0]]; item.changed = true;
    }
    let flag = false;
    if (plan.flagLabels.includes(r[0])) flag = true;
    if (plan.flagAuto && r[4] >= plan.flagAuto.slMin && r[4] <= plan.flagAuto.slMax && !plan.flagAuto.keep.test(r[0])) flag = true;
    if (flag && !(r[5] & 16)) { r[5] = r[5] | 16; item.changed = true; report.flagged.push(r[0]); }
    kept.push(item);
  }

  const newBody = kept.map((item, idx) => {
    const text = item.changed ? JSON.stringify(item.row) : item.raw;
    return "    " + text + (idx < kept.length - 1 ? "," : "");
  });
  const out = lines.slice(0, start + 1).concat(newBody, lines.slice(end));
  const outText = out.join(eol);
  if (Buffer.byteLength(outText, "utf8") > CAP_BYTES) {
    throw new Error(`${id}: output ${Buffer.byteLength(outText, "utf8")} bytes exceeds 245 KB cap`);
  }
  if (outText !== src) fs.writeFileSync(file, outText, "utf8");
  report.rowsBefore = rowsIn.length;
  report.rowsAfter = kept.length;
  report.bytesAfter = Buffer.byteLength(outText, "utf8");
  report.wrote = outText !== src;
  return report;
}

const results = [];
for (const id of Object.keys(PLAN)) results.push(processPool(id, PLAN[id]));
for (const r of results) {
  console.log(JSON.stringify({
    id: r.id, rowsBefore: r.rowsBefore, rowsAfter: r.rowsAfter, bytesAfter: r.bytesAfter,
    flagged: r.flagged.length, removed: r.removed, years: r.years, missingLabels: r.missingLabels, wrote: r.wrote,
  }));
}
