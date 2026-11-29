# M3_MEDIA Report — Media Pools Currency, Size Cap & Alias Hygiene (2026-11-29)

## Summary
Completed the 2024–2026 currency pass across the five media pools (`video_oyunu`, `film`, `turk_filmi`, `turk_dizisi`, `sarki`) via a deterministic, idempotent Node script (`v3/tools/fix/cur_media.js`), logged all source URLs to `v3/rev/mantik_kaynak_media.json` (117 entries), trimmed `video_oyunu.js` under the 245 KB cap, removed 17 over-broad single-word aliases from `film.js`, and verified zero mode regressions via `engine.axesOf()`.

## Per-Pool Changes & Sizes

| Pool | Rows Before | Added | Trimmed | Rows After | Size Before | Size After | Modes Before -> After |
|---|---:|---:|---:|---:|---:|---:|---|
| `video_oyunu` | 4781 | 26 (+GTA VI aliases) | 209 (sl ≤ 11, p20=11) | 4598 | 252.64 KB | 242.98 KB | `["eski","yeni"]` -> `["eski","yeni"]` (unchanged) |
| `film` | 4390 | 20 | 0 | 4410 | 242.40 KB | 243.21 KB | `["eski","yeni"]` -> `["eski","yeni"]` (unchanged) |
| `turk_filmi` | 757 | 25 | 0 | 782 | 41.48 KB | 42.66 KB | `["eski","yeni"]` -> `["eski","yeni"]` (unchanged) |
| `turk_dizisi` | 540 | 16 (+2 TR aliases) | 0 | 556 | 27.95 KB | 28.68 KB | `["eski","yeni"]` -> `["eski","yeni"]` (unchanged) |
| `sarki` | 926 | 27 | 0 | 953 | 43.71 KB | 44.70 KB | `["eski","yeni"]` -> `["eski","yeni"]` (unchanged) |

- Total new rows added: **114** (26 video games, 20 international films, 25 Turkish films, 16 Turkish series, 27 Turkish & global hit songs).
- `turk_dizisi` Turkish alias additions on existing English-titled Wikidata rows: `Valley of Hearts` += `Siyah Kalp`, `Thank You, Next` += `Kimler Geldi Kimler Geçti`.

## Grand Theft Auto VI Decision
- **Decision:** Confirmed released on **November 19, 2026** (PS5 & Xbox Series X|S) by post-launch coverage from The Guardian, IGN, Eurogamer, and GamesRadar ($3.79B day-one retail sales, 99 Metacritic).
- **Action:** `Grand Theft Auto VI` (2026, `Q23648408`) already existed in `v3/data/pool/video_oyunu.js` with empty aliases `[]`; updated its aliases to `["GTA 6", "GTA VI", "GTA6"]` (omitted `"GTA 6 oyunu"` as instructed) and logged it in `v3/rev/mantik_kaynak_media.json` (`https://www.theguardian.com/games`).

## Size Cap Trimming (< 245 KB)
- Protected all rows whose label appeared in `v3/data/q_demo.js`, `v3/data/q_demo2.js`, `v3/data/share/*`, or `v3/data/invalid*.js`, as well as all manual (`src === "m"`) rows and all rows above the 20th `sl` percentile.
- `video_oyunu.js`: 20th percentile `sl` = 11. Trimmed **209** lowest-`sl` Wikidata rows (`sl === 10`, strictly below p20=11), reducing size from **252.64 KB** to **242.98 KB**.
- `film.js`: Remained under 245 KB after additions and alias cleanup (**243.21 KB**), so **0** rows needed trimming.

## `film.js` Over-Broad Alias Removals (17)
Labels were kept intact; only over-broad single-word Turkish/place/generic aliases were removed:
1. `Ölümsüz Aşk`: removed `"Karga"` (common Turkish word; collided with `hayvan:Karga`)
2. `Sürüş`: removed `"Sürücü"` (common Turkish word; kept `"Drive"`)
3. `Uyumsuz Serisi: Yandaş Bölüm 1`: removed `"Yandaş"` (common Turkish word)
4. `Haydutlar`: removed `"Haydut"` (common Turkish word)
5. `Yaratık 2`: removed `"Yaratıklar"` (common Turkish word)
6. `Kolombiyalı: İntikam Meleği`: removed `"Kolombiyalı"` (Turkish demonym)
7. `Avustralya`: removed `"Australia"` (country name)
8. `Yanık Kalpler`: removed `"Morocco"` (country name)
9. `Greenland: Son Sığınak`: removed `"Greenland"` (place name)
10. `Hartum`: removed `"Khartoum"` (city name)
11. `Aşk` (2012, *Amour*): removed `"Her"` (common Turkish word *her* = "every" and wrong film)
12. `Rambo 4`: removed `"Rambo"` (stole earlier Rambo films; flagged `[generic]` by `alias_audit`)
13. `The Gentlemen`: removed `"Gentlemen"` (flagged `[generic]` by `alias_audit`)
14. `Eğer, 1968 filmi`: removed `"If...."` (flagged `[generic]` by `alias_audit`)
15. `Das Boot`: removed `"Boot"` (over-broad single word)
16. `Suikastçı`: removed `"War"` (over-broad single word)
17. `Pink Floyd Duvar`: removed `"Wall"` (over-broad single word)

## Validation & Tests
- `node --check` on all 5 edited pools + `v3/tools/fix/cur_media.js`: **PASS**
- Idempotency check (re-running `node v3/tools/fix/cur_media.js`): **0 added, 0 trimmed, 0 alias removals**
- `node v3/tools/check.js`: **0 errors, 0 warnings** on `video_oyunu`, `film`, `turk_filmi`, `turk_dizisi`, `sarki` (`video_oyunu` > 250 KB cap error resolved; remaining 35 errors / 4 warnings are pre-existing in other pools/questions).
- `node v3/tools/alias_audit.js`: `film` generic flags reduced from 8 -> 5 (`dups: 0`, `collisions: 0`); `sarki`, `turk_dizisi`, `turk_filmi`, `video_oyunu` all have `dups: 0` and `collisions: 0`.
- `node v3/tools/match_test.js`: **22/22 PASS**
- `node v3/tools/score_test.js`: **22/22 PASS**
- `node v3/tools/game_smoke.js`: **9/9 PASS**
- `node v2/tools/check.js`: **868/868 PASS**

## Unverified / Notes
- Newly added rows have `sl = 0, f = 0` and no measured share yet (per brief, no share values invented); they are accepted by matcher and participate in time modes (`eski`/`yeni`).
- `v3/tools/check.js` global `data/` total budget error (1984.7 KB > 1843 KB) reflects repo-wide pool expansions by other workers; our net delta across the 5 media pools is **-6.77 KB** (saved ~9.66 KB on `video_oyunu` vs +2.89 KB across the other 4 pools).
