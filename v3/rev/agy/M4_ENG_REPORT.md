# M4_ENG report (obscure-row flag, bit 16)

## Changed
- v3/engine.js
  - New `isObscure(row)` = `row.f & 16`.
  - `axesOf`: rows filtered to non-obscure before counting (yearRatio, distinct years, known/coverage, closed check).
  - `scoreAllRows`: obscure rows are split out before ranking. Time stats, pop stats, evalRow, applyRankTiers (TAM, 4 equal bands, uncertain placement) run only on ranked rows. Obscure rows get a fixed result: tierId `zayif`, points 10, `pinned: true`, `obscure: true`, `message: null`, `noYear: false`, `rankAll: null`. `results` stays aligned with `rows` (index = rowIndex).
  - `scoreAnswer`: `best` excludes obscure rows; `dots` excludes obscure rows except the player's own (`isPlayer` now uses `rowIndex`); return value adds `pinned`.
- v3/tools/score_test.js: 2 new cases (#7 obscure row never in best/dots/TAM, player gets ZAYIF pinned in all 8 modes; #8 gating counts unchanged by an obscure row, checked via axesOf deepStrictEqual and yearRatio).
- v3/tools/tier_full_test.js: unchanged.

## Tests (this worker)
- score_test.js 24/24, tier_full_test.js 69/69, game_smoke.js 9/9, match_test.js 22/22, node --check OK.
- v2/tools/check.js: TEST 868/868.
- invalid_test.js 8/9: FAIL is "18 curated invalid alias(es) matched valid answers" (kahvaltilik_01 "pide", "ayran", etc.). Data-side alias conflicts, not engine. Not verified as pre-existing (no baseline run).

## Caveats / not done
- git: no git commands run (per coordinator override). Pull not done; changes uncommitted.
- tier_full_test can be masked: obscure rows sit in `zayif`, so a mode where ranked rows lack ZAYIF would still pass the "every tier non-empty" check. Not changed (brief said tests only add cases). Coordinator decision.
- poolSize still counts all rows (including obscure); not used by engine consumers.
- Real pool data: no measurement of how many rows actually carry f&16 yet (pool workers editing in parallel).
- MODE_FIT: any question id not listed in config MODE_FIT allows only yaygin/nadir, so time-axis gating could not be tested directly; test #8 checks yearRatio instead.
