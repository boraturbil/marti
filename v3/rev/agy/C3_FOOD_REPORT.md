# C3_FOOD Report — Food & Drink Completeness Pass (2026-11-29)

## Summary
Expanded all 9 owned food/drink open pools via a single deterministic, idempotent Node script ([C3_FOOD.js](file:///D:/martı/v3/tools/fix/C3_FOOD.js)) with source metadata logged in [C3_FOOD_sources.json](file:///D:/martı/v3/rev/agy/C3_FOOD_sources.json). No existing rows were deleted or relabeled; all new rows use `year: null`, `src: "m"`, `sl: 0`, `f: 0` with zero share values written.

## Per-Pool Changes

| Pool | Rows Before -> After | New Rows | Aliases Added (Existing + New) | File Size (KB) |
|---|---:|---:|---:|---:|
| `corba` | 137 -> 194 | +57 | +25 + 60 = +85 | 12.2 |
| `kahvaltilik` | 59 -> 110 | +51 | +18 + 51 = +69 | 6.7 |
| `tatli` | 694 -> 752 | +58 | +57 + 57 = +114 | 41.1 |
| `meyve` | 458 -> 478 | +20 | +65 + 29 = +94 | 32.0 |
| `sebze` | 382 -> 403 | +21 | +39 + 21 = +60 | 26.0 |
| `turk_kebabi` | 18 -> 93 | +75 | +13 + 109 = +122 | 6.3 |
| `peynir_cesidi` | 18 -> 74 | +56 | +13 + 79 = +92 | 4.9 |
| `baharat` | 18 -> 67 | +49 | +26 + 80 = +106 | 4.3 |
| `icecek` | 18 -> 85 | +67 | +29 + 112 = +141 | 5.6 |
| **Total** | **1,802 -> 2,256** | **+454** | **+285 + 598 = +883** | **139.1** |

- **Rows fixed/removed:** None (all existing labels preserved to protect share keys; no invalid rows deleted).
- **Strict scope guards:** `icecek` additions are strictly non-alcoholic (`ALKOLSÜZ İÇECEK`); `turk_kebabi` covers both kebabs and common meat dishes (`KEBAP veya ET YEMEĞİ`); zero overlap with any question `invalid` alias.

## Mode Changes & Labels Needing Shares (`engine.axesOf` Coverage Guard)

Because `POP_MIN_COVERAGE = 0.6`, adding unmeasured rows lowers share coverage below 0.6 on 5 previously open pools (completeness prioritized per `C_COMMON.md` §6):

| Question | Modes Before -> After | Known / Rows (Before -> After) | New Labels Needing Shares |
|---|---|---|---|
| `corba_01` | `[]` -> `[]` | 40/137 (0.292) -> 40/194 (0.206) | 57 labels (see `C3_FOOD_sources.json`) |
| `kahvaltilik_01` | `["yaygin","nadir"]` -> `[]` | 40/59 (0.678) -> 40/110 (0.364) | 51 labels (see `C3_FOOD_sources.json`) |
| `tatli_01` | `[]` -> `[]` | 40/694 (0.058) -> 40/752 (0.053) | 58 labels (see `C3_FOOD_sources.json`) |
| `meyve_01` | `[]` -> `[]` | 40/458 (0.087) -> 40/478 (0.084) | 20 labels (see `C3_FOOD_sources.json`) |
| `sebze_01` | `[]` -> `[]` | 39/382 (0.102) -> 39/403 (0.097) | 21 labels (see `C3_FOOD_sources.json`) |
| `turk_kebabi_01` | `["yaygin","nadir"]` -> `[]` | 12/18 (0.667) -> 12/93 (0.129) | 75 labels (see `C3_FOOD_sources.json`) |
| `peynir_cesidi_01` | `["yaygin","nadir"]` -> `[]` | 18/18 (1.000) -> 18/74 (0.243) | 56 labels (see `C3_FOOD_sources.json`) |
| `baharat_01` | `["yaygin","nadir"]` -> `[]` | 18/18 (1.000) -> 18/67 (0.269) | 49 labels (see `C3_FOOD_sources.json`) |
| `icecek_01` | `["yaygin","nadir"]` -> `[]` | 16/18 (0.889) -> 16/85 (0.188) | 67 labels (see `C3_FOOD_sources.json`) |

Full per-pool `addedLabels` arrays for the share agent are stored in [C3_FOOD_sources.json](file:///D:/martı/v3/rev/agy/C3_FOOD_sources.json).

## Sources
- `corba`: `https://tr.wikipedia.org/wiki/Kategori:T%C3%BCrk_mutfa%C4%9F%C4%B1ndaki_%C3%A7orbalar`, `https://tr.wikipedia.org/wiki/%C3%87orbalar_listesi`
- `kahvaltilik`: `https://tr.wikipedia.org/wiki/T%C3%BCrk_kahvalt%C4%B1s%C4%B1`, `https://tr.wikipedia.org/wiki/Kahvalt%C4%B1`
- `tatli`: `https://tr.wikipedia.org/wiki/T%C3%BCrk_tatl%C4%B1lar%C4%B1_listesi`, `https://tr.wikipedia.org/wiki/Kategori:T%C3%BCrk_mutfa%C4%9F%C4%B1ndaki_tatl%C4%B1lar`
- `meyve`: `https://tr.wikipedia.org/wiki/Kategori:Meyveler`, `https://tr.wikipedia.org/wiki/Meyve`
- `sebze`: `https://tr.wikipedia.org/wiki/Kategori:Sebzeler`, `https://tr.wikipedia.org/wiki/Sebze`
- `turk_kebabi`: `https://tr.wikipedia.org/wiki/%C5%9Eablon:T%C3%BCrk_mutfa%C4%9F%C4%B1ndaki_kebaplar`, `https://tr.wikipedia.org/wiki/Kategori:T%C3%BCrk_mutfa%C4%9F%C4%B1ndaki_et_yemekleri`
- `peynir_cesidi`: `https://tr.wikipedia.org/wiki/Kategori:T%C3%BCrk_peynirleri`, `https://tr.wikipedia.org/wiki/Peynirler_listesi`
- `baharat`: `https://tr.wikipedia.org/wiki/%C5%9Eablon:Baharatlar`, `https://tr.wikipedia.org/wiki/Baharat`
- `icecek`: `https://tr.wikipedia.org/wiki/Kategori:Alkols%C3%BCz_i%C3%A7ecekler`, `https://tr.wikipedia.org/wiki/%C4%B0%C3%A7ecekler_listesi`

## Tests & Verification
- `node --check v3/tools/fix/C3_FOOD.js` and all 9 edited `v3/data/pool/*.js` files: **PASS**
- Idempotency (`node v3/tools/fix/C3_FOOD.js` run twice): **PASS** (second run: `+0 rows, +0 aliases` across all 9 pools)
- `node v2/tools/check.js`: **PASS** (`TEST 868/868 | TAKVİM ok`)
- `node v3/tools/game_smoke.js`: **PASS** (`game_smoke: 9/9`)
- `node v3/tools/score_test.js`: **PASS** (`22/22 test geçti`)
- `node v3/tools/match_test.js`: **PASS** (`22/22 test geçti`)
- `node v3/tools/alias_audit.js --pool corba,kahvaltilik,tatli,meyve,sebze,turk_kebabi,peynir_cesidi,baharat,icecek`: **PASS** (0 new collisions; 6 pre-existing in `meyve`)
- `node v3/tools/check.js`: 0 size-cap or invalid-alias errors on our 9 pools; all 9 show `gecerli eksen yok` pending share measurement for new rows.

## Unverified / Pending
- Share values for the 454 newly added rows are unmeasured (left for the data/share agent).
- Live browser playtest not run (verified via `game_smoke.js`, `match_test.js`, `score_test.js`).
