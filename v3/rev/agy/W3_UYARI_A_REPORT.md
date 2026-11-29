# W3_UYARI_A Report

## What Changed
- Created `v3/data/invalid_a.js` (50,864 bytes / 49.7 KB, under the 220 KB limit) defining `PUSULLA_INVALID` for all 39 questions in `v3/data/q_demo.js`.
- Added 48–56 curated Turkish wrong-answer aliases per question (2,017 aliases total across 277 groups; 1–8 aliases per group; concise friendly Turkish reasons up to 74 chars).
- Covered same-category confusions, wrong hierarchy levels, famous near-misses, people/brands/products, historical/fictional mix-ups, and out-of-scope entries (e.g. non-2025-26 Süper Lig clubs, Winter-only Olympic cities, non-UN territories, non-Pixar animation studios).

## Tests Run
- `node --check v3/data/invalid_a.js` — PASS (exit 0).
- `node -e "global.window=global;require('./v3/data/invalid_a.js');console.log(Object.keys(PUSULLA_INVALID).length)"` — PASS (`39`).
- Custom pool/duplicate validator across all 39 pools in `v3/data/pool/*.js` and existing `q.invalid` lists — PASS (`0` errors: zero pool overlaps, zero duplicates with existing `q.invalid`, zero internal duplicates).
- `node v3/tools/invalid_test.js` — PASS (`9/9`).
- `node v2/tools/check.js` — PASS (`868/868`).
- `node v3/tools/game_smoke.js` — PASS (`9/9`).
- `node v3/tools/match_test.js` — PASS (`22/22`).
- `node v3/tools/score_test.js` — `16/17` (`axesOf kapalı küme, açık küme ve kapsam kapısı` failed due to concurrent edits by other workers in the shared working tree; `invalid_a.js` does not touch scoring or pool/config files).

## Unverified
- Browser visual/interactive playtesting of invalid-answer toast messages in `v3/index.html` was not run (Node-only verification).
- `score_test.js` 17th assertion was not re-verified after other workers' concurrent pool/config edits settle.
