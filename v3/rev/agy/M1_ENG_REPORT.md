# M1_ENG Report — Engine Gating & Engine Fixes

## Changed Files
- `v3/config.js`: Added `MODE_FIT` matching `v3/rev/agy/mode_fit.json` (69 questions) with comment noting user decision 2026-11-29.
- `v3/engine.js`:
  - `axesOf(q, pool)`: Intersects data-gated `modes` with `CFG.MODE_FIT[q.id]` (unlisted ids default to `['yaygin', 'nadir']`) and removes any ids in `pool.modesOff` / `q.modesOff`, then recomputes `time`, `pop`, `combo`, and `axis`. Counts all years from `rowYears(row)` for `distinctYears`.
  - `fracYear`: Fixed month regex `/^-?d{1,4}-(d{2})/` -> `/^-?\d{1,4}-(\d{2})/`.
  - `normalizeRow`: Ensures `date` column from `cols` is mapped and defaults to `null`.
  - `filterPool`: Checks `minYear`/`maxYear` against all values of `rowYears(row)` (passes if any year is in range).
  - `scoreAnswer`: Sorts `bestList` by `points` desc, then `rankAll` asc (`null` last), then `sl` desc.
- `v3/daily.js`: Uses `engine.axesOf(q, pool).modes` as the sole eligibility source for real questions. When fewer combo-eligible questions exist than combo legs needed per day, fills the shortfall with time/pop legs of unused eligible questions without repeating any question within the cycle.
- `v3/tools/daily_sim.js`: Uses `engine.axesOf().modes` on the real question/pool dataset, adds a combo-shortfall scenario, and prints the per-mode table (`eligible`, `legs/day`, `repeats/cycle`).
- `v3/tools/score_test.js`: Updated `axesOf` data-gating test for `MODE_FIT` and added tests for `MODE_FIT` intersection (`olimpiyat_sehri_01`, `avrupa_kulubu_01`, `dk_sampiyon_01`, unlisted id), `modesOff`, multi-year `filterPool`/`distinctYears`/`years`, `date` month regex + `normalizeRow`, and `bestList` ordering.

## Test Outputs
- `node --check v3/config.js v3/engine.js v3/daily.js v3/tools/score_test.js v3/tools/daily_sim.js`: all OK
- `node v2/tools/check.js`: `TEST 868/868 | TAKVİM ok`
- `node v3/tools/game_smoke.js`: `game_smoke: 9/9`
- `node v3/tools/score_test.js`: `score_test.js: 22/22 test geçti.`
- `node v3/tools/match_test.js`: `match_test.js: 22/22 test geçti.`
- `node v3/tools/daily_sim.js`: `SONUC: TUMU GECTI`

## `daily_sim.js` Real-Data Table (N=69, eligible=46, cycle=1 day)
| mode | eligible | legs/day | repeats/cycle |
|---|---:|---:|---:|
| yaygin | 26 | 6.00 | 0 |
| nadir | 26 | 6.00 | 0 |
| eski | 23 | 5.00 | 0 |
| yeni | 24 | 6.00 | 0 |
| klasik | 1 | 0.00 | 0 |
| gundem | 1 | 0.00 | 0 |
| antika | 1 | 0.00 | 0 |
| kesif | 1 | 1.00 | 0 |
| **TOTAL** | **46** | **24.00** | **0** |

## Unverified
- Browser runtime UI rendering was not manually opened (only Node tests + `game_smoke.js` headless run were executed).
- `v3/game.js` (not owned by M1_ENG) still iterates the fixed 8-leg `DAILY_ROUTE` and pads legs with `< 3` questions via `selectFreeQuestions`; `daily.js` itself returns shortfall-filled legs with 0 repeats per cycle.
