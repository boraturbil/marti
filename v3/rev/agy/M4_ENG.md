# M4_ENG — engine: obscure-row flag (owner: this worker only)
Read v3/rev/agy/COMMON.md, v3/rev/agy/C_COMMON.md §10, v3/rev/PUANLAMA_V2.md, v3/rev/MANTIK_DENETIM.md §9.
YOUR FILES: v3/engine.js, v3/tools/score_test.js, v3/tools/tier_full_test.js (only add cases). Nothing else. git pull first (engine changed in 1cdc743 "every tier non-empty").
Task: pool rows with `f & 16` ("obscure") are still valid answers but must never be ranked or shown:
1. Exclude them from the ranked set (time stats ymin/ymax/tau, pop stats, rank tiers, TAM selection) and from `best` and from `dots` examples (dots may keep the player's own row with isPlayer true).
2. If the player answers an obscure row: valid, pinned to the lowest scoring tier (zayif), `pinned: true`, message null.
3. axesOf gating counts (withYear, distinct years, known/coverage) ignore obscure rows.
4. Keep fixed TAM counts, equal 4-band split, the every-tier-non-empty rule (tools/tier_full_test.js must stay 100%).
5. Tests in score_test.js: obscure row never in best/dots/TAM; player answering it gets zayif; gating ignores it.
Acceptance per COMMON.md + node v3/tools/tier_full_test.js. Report v3/rev/agy/M4_ENG_REPORT.md.
Start only after W4 committed (git pull first). Keep W4 rules: uncertain rows are never TAM; gating counts only certain rows; no "listede yok" text anywhere.
Acceptance also: node v3/tools/game_smoke.js, node v3/tools/invalid_test.js, node v3/tools/tier_full_test.js, node v3/tools/score_test.js all green.
