# INV_FIX — remove curated invalid aliases that now match valid answers
Read v3/rev/agy/COMMON.md. YOUR FILES: v3/data/invalid_a.js, v3/data/invalid_b.js only.
Run `node v3/tools/invalid_test.js`; it reports curated invalid aliases that now match VALID pool answers (after the completeness passes). Remove exactly those entries from invalid_a.js / invalid_b.js (the pool rows win). Do not change anything else. Re-run until invalid_test is green.
Acceptance: invalid_test, tier_full_test, score_test, game_smoke, node v3/tools/check.js, node v2/tools/check.js 868/868. Report v3/rev/agy/INV_FIX_REPORT.md with the removed entries.
