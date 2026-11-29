# W4: remove "listede yok"; fix gating vs certainty mismatch
Repo D:/martı, work only in v3/. Commit, do not push. Report in 5 lines at the end.

## Bug (user screenshot)
- Question meyve_01 was played in NADİR mode.
- Every example row on the result screen showed "listede yok", including TAM (Ayçekirdeği), ÇOK YAKIN (Pitaya), YAKIN (Mabroom), UZAK (Mandalina) and ZAYIF (Hindistan cevizi sütü).
- "listede yok" means the answer has no measured share. The user says that text must never appear.

Repro with the test helper: `node v3/tools/tier_full_test.js meyve_01:nadir` shows every row uncertain ("?"), and 2 uncertain rows became TAM.

## Tasks
1. engine.js applyRankTiers (near the "KESİN KURAL" comment):
   - Uncertain rows (`certain` false) must NEVER be 'tam'. When uncertain rows fill slots, they start at ÇOK YAKIN or lower.
2. Gating must use the same notion of "known" as scoring.
   - A pop axis (yaygin/nadir, and combos) is eligible only if certain rows >= TAM count + 4 for that mode.
   - Find why meyve_01 is playable in nadir with zero certain rows in the browser: compare axesOf() knownCount (getShareEntry) with evalRow's `certain`, then make them consistent.
   - Check every path that selects a mode or question (game.js isEligibleForMode, daily.js, the menu actions) respects engine.axesOf(q,pool).modes.
3. UI: remove every "listede yok" text.
   - ui/tiers.js line ~79: drop the meta.
   - ui/question.js line ~327: drop the 'listede yok: çok nadir' meta.
   - ui/charts.js line ~276: render an empty bar with no text.
   - Do not change any other UI.
4. tools/tier_full_test.js:
   - It must also load q_demo2.js questions (global PUSULLA_QUESTIONS is shared; verify that all 69 questions are iterated).
   - Add an assertion that no uncertain row is ever 'tam'.
5. Run and report:
   - node v3/tools/tier_full_test.js
   - node v3/tools/score_test.js
   - node v3/tools/game_smoke.js
   - node v3/tools/match_test.js
   - node v3/tools/invalid_test.js
   - node v2/tools/check.js
