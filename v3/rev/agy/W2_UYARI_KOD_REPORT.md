# W2_UYARI_KOD Report

## Changes
- **v3/data/sibling_map.js** (new): Added `PUSULLA_SIBLINGS` mapping close/confusable sibling questions across all 69 questions from `v3/data/q_demo.js` and `v3/data/q_demo2.js` (e.g., `meyve_01` <-> `sebze_01`, `super_lig_01` <-> `avrupa_kulubu_01`, `ulke_01` <-> `baskent_01` <-> `tr_il_01` <-> `dunya_sehri_01`, `tarayici_01` <-> `isletim_sistemi_01`, etc., avoiding subset/superset contradictions).
- **v3/game.js**:
  - Added `getMergedInvalid(q)` to concatenate `q.invalid` with `PUSULLA_INVALID[q.id]` (when present) in both the `matcher.js` index creation path and the fallback matcher path, ensuring curated invalid entries win over fuzzy matches and sibling hints.
  - Added `findSiblingHint(q, raw)` (exact/alias match only, no fuzzy, cached per sibling pool, respecting `!(f & 8)`) as a fallback when `matchAnswer` returns `type: 'none'`. Emits `answer:invalid` with Turkish format `“<yazılan>” bir <SIBLING SUBJECT>; <THIS SUBJECT> değil.` (and `raw: ''` so `ui/question.js` does not duplicate `<yazılan>`).
- **v3/index.html**: Added `<script src="data/invalid_a.js"></script>`, `<script src="data/invalid_b.js"></script>`, and `<script src="data/sibling_map.js"></script>` right after `data/q_demo2.js`.
- **v3/tools/invalid_test.js** (new): Loads all questions, pools, optional `invalid_a.js`/`invalid_b.js`, and `sibling_map.js`; checks (a) >= 30 curated invalid aliases per question (prints shortfall, fails only when both `invalid_a.js` and `invalid_b.js` load), (b) no curated invalid alias matches a valid answer of the same question via `matcher.createIndex`/`matchAnswer`, (c) `sibling_map.js` integrity, sibling hint examples (`sebze_01`, `super_lig_01`, `isletim_sistemi_01`), and curated override precedence.

## Tests
- `node --check v3/game.js`, `v3/data/sibling_map.js`, `v3/tools/invalid_test.js`: all passed.
- `node v2/tools/check.js`: 868/868 passed.
- `node v3/tools/game_smoke.js`: 9/9 passed.
- `node v3/tools/score_test.js`: 17/17 passed.
- `node v3/tools/match_test.js`: 22/22 passed.
- `node v3/tools/invalid_test.js`: 8/9 passed on current workspace state. All code, sibling map, sibling hint (`kivi` -> `“kivi” bir MEYVE; SEBZE değil.`, `Ajax` -> `“Ajax” bir AVRUPA FUTBOL KULÜBÜ; SÜPER LİG TAKIMI değil.`, `Vivaldi` -> `“Vivaldi” bir TARAYICI; İŞLETİM SİSTEMİ değil.`), and curated-override checks passed. One check failed on 4 data conflicts in concurrent worker file `v3/data/invalid_b.js` (`turk_universitesi_01`: "darülfünun", `nba_takimi_01`: "new jersey nets", `spor_ekipmani_01`: "kayak", `antik_uygarlik_01`: "roma").

## Unverified
- `v3/data/invalid_a.js` was still being written by another worker (`SyntaxError: Unexpected end of input`), so the full 69-question >= 30 curated alias gate and conflict check against `invalid_a.js` could not be verified yet; re-run `node v3/tools/invalid_test.js` once `W3_UYARI_A` and `W3_UYARI_B` finish.
- Live browser visual rendering of `answer:invalid` in `v3/index.html` was not manually opened in a browser (verified via `v3/ui/question.js` code inspection and Node event tests).
