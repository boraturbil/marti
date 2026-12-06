# N2 brief — engine + tools worker (agy gemini-4-neon-medium)
Read first: D:\martı\v3\rev\new100\PLAN_FINISH.md (decisions), D:\martı\DEVIR_NOTU.md top 25 lines, D:\martı\.claude\skills\frontend-design\SKILL.md only if you touch anything visual (you should not). Working dir D:\martı\v3.

## Hard rules
- Write ONLY: v3/index.html, v3/game.js, v3/engine.js, v3/ui/*.js, matcher files, v3/tools/*.js (NOT v3/tools/harvest/**), new loader files under v3/. Never edit data/manual, data/pool content, tools/harvest, rev/new100 (another worker writes those now).
- No git commands. No visual/UI changes (look must stay identical). Do not lower image quality. Do not change game rules.
- Do the work in small steps and run the tests after each step.

## Task 1 — on-demand pool loading (user approved)
Now index.html loads every answer-pool script at start (~1.65 MB raw data). Change it so a pool (and the per-pool data it needs: invalid lists, share data) loads when a question needs it, with prefetch of the next 1-2 questions of the daily route (and during the mode-intro card / menu idle, see warmAxes) so the player never waits. Keep a small core (meta, question list, sibling map, matcher). Robust: retry on failure, no double load, works from file:// and http (check how index.html is opened today; if file:// cannot fetch, use dynamic <script> tags). Everything must keep working: daily route planDayQids, free play, result screen, share card, mode intro, warmAxes/axesFor caches, countdown, tests. Design it so a new pool needs only data + a registry entry (the 100 new pools will be wired later by data only). Write a short note: notlar/2026-12-06_lazy_pool_loading.md (Turkish, short).

## Task 2 — v3 check tool
tools/check.js: (a) size check must count only what index.html really loads at start (not data/manual, not data/share, not lazy pools); report lazy pool total separately. (b) the 2 "kaş" errors: q_demo2.js invalid aliases "Kaş"/"Kaşlar" equal a pool row only under folding; the matcher handles this via strictInvalid (see match_test). Teach check.js this case so it is not an error, without hiding real collisions.

## Task 3 — accent folding
matcher normFold does not fold foreign diacritics. Fold non-Turkish ones (é è ê ë á à â ä ã å ñ ć č ś š ź ž ø ó ò ô õ í ì î ú ù û ý ł ...) to plain letters, but keep Turkish behaviour exactly as today for ç ğ ı i ö ş ü (check the current code first; don't break the kaş/Kas fix). Add match_test cases: Pelé/Pele, Kaká/Kaka, Djoković/Djokovic, Beyoncé/Beyonce. All existing match cases must stay green.

## Task 4 — game_smoke EPOCH test
"biten gun tekrar oynanamaz - EPOCH oncesi #1" fails because it depends on today's date. Make it date-independent (inject a fake clock); do not change game behaviour.

## Tests to run at the end (all must pass; report numbers)
node ../v2/tools/check.js (868/868), node tools/check.js, and every test in v3/tools/*_test.js plus game_smoke, tier_full, daily_sim, walk_sync, plates72, scene_pick, invalid, match, countdown. If headless Edge does not start, retry; report honestly.

## Report
v3/rev/new100/N2_report.md (English, short): what changed per file, load size before/after (start KB), test results, anything not done.
