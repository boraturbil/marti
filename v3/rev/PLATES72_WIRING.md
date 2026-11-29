# PLATES72 wiring report (2026-11-29)

Goal: every question shows its own plate (`q.scene`) for the whole question and result phase. Era/year never jumps to an unrelated plate.

## What changed
- **`scenes/core.js` `setScene`**
  - The `eraWalk` branch is removed.
  - If `opts.scene` is valid (core theme, or `diorama.hasPlate`), it becomes `curHome` and the shown id.
  - In the question/result phase, a call with no scene (the pass/timeout path in `ui/question.js:342`) uses `curHome`.
  - A change to another plate always goes through `show()` (crossfade), never a pan.
  - A year change on the same plate is a short in-plate walk (the cat walks, the plate nudges ±2.5% vw).
  - `walkTo(year)` passes `free: true` and bypasses the lock (dev/test only; no production callers).
  - The menu (`'simdi'`, no year, no scene) clears `curHome`.
- **`game.js`**
  - `showQuestion` calls `safeSetScene('simdi', {scene: q.scene})` before `question:show` and prefetches the next question's plate (`P.scene.prefetch`).
  - Resume-into-result also sets the plate.
- **`scenes/diorama.js`**
  - `PLATES` is merged with `P.plates72.PLATES`, so 72 plates are registered.
  - Exports `hasPlate`, `ALIAS`, `PLATES`, `CAST`, `visible()` and `P.scene.prefetch`.
  - Resolver order: own plate -> `NEW_ALIAS` (nearest of the 12 classic plates, related by meaning) -> the question's home plate -> `bogaz`. A plate whose image fails to load is marked broken and resolves through its alias.
  - The 12 classic CASTs are kept as measured. Their names are rewritten to `src` (`props/<src>.webp`), the single path rule.
  - The 60 new plates get a CAST adapted from `plates72.CAST`:
    - only sky lanes (`sky_far`, `sky`, `sky_low`), clouds and birds;
    - `missing:true` entries are skipped;
    - water/mid lanes are skipped because those lines were not measured (`front`/`water` there are formula values `f-0.095`/`f-0.115`);
    - interior plates get no clouds or birds;
    - the `nClouds`/empty-list NaN bug is fixed.
  - Procedural paper particles are drawn in code, with no images: kar, yagmur, toz, atesbocegi, kivilcim, kabarcik, yaprak. They are off with reduced motion. duman/buhar/sis/konfeti/su_parilti are not drawn on new plates.
  - Crossfade: when the plate changes outside a walk, the old plate stays on top (`plates[1]`, class `is-fade`, no torn edge or shadow) and fades out over 600 ms (300 ms with reduced motion). The switch waits until the new image has loaded, so it never fades to blank.
  - Idle drift lives in `geom()`: x ±0.5% vw over 56 s, and scale 1.000-1.024 over 64 s, scaled around the foot line `ry`. Sky movers and clouds follow it by 0.6-0.9 for light parallax. There is no drift with reduced motion.
  - The preload of all plates was removed (it was about 45 MB). Only the current plate, the next question's plate and at most 4 plate images are kept.
- **`paper.css`:** `.dio-plate--in.is-fade` (no box-shadow, no `::before` edge).
- **`index.html`:** loads `scenes/plates72.js` before `diorama.js`.

## Fallbacks used
None. All 72 `q.scene` ids resolve to their own registered plate, and all 72 `bg_<id>.webp` files exist. The alias table exists only as a safety net.

## Tests
- `node v3/tools/plates72_test.js` (new): 72/72 questions on their own plate, 0 alias fallbacks. Every CAST sprite file and bird A/B frame exists. There are no water movers on new plates and no clouds or birds indoors.
- `node v2/tools/check.js`: 868/868.
- `match_test` 22/22, `score_test` 12/12, `game_smoke` 9/9, `spin_test` 20/20, `scene_pick_test` 46/46 PASS, `scene_smoke` 50/50.
- `walk_sync_test`: **FAILS, and failed the same way before this change** (verified on a stash of HEAD): "question-right: expected >= 5 active walk frames, got 0". The test's menu `.btn` click likely no longer enters the question phase. The `walkTo` cross-plate pan itself still works (checked headless: `walk {from: tropik_ada, to: misir, stroll: false}`).
- Headless Edge check (1280x784, mode `eski`, 5 questions with answer/pass alternating: bogaz, acik_konser, dizi_seti, fiyort_teknoloji, seul_gece):
  - the plate matched `q.scene` on question show and in 14 samples through the result phase, including passes whose target year would previously have jumped eras;
  - no console errors; the only 404 is `favicon.ico`;
  - the crossfade was sampled at opacity 0.87 -> 0.07 over about 500 ms;
  - drift was confirmed.
  - Screenshots are in `v3/shots/plates72/`.

## Unverified / open
- Reduced-motion crossfade (300 ms) is untested in a browser.
- Mobile/portrait was not checked.
- Water/mid movers on the 60 new plates need measured lines before they are enabled.
- About 10 library sprites are still missing (kirlangic, kelebek, balon, kagit_ucak, fener, yarasa, otobus, araba, tren, yelkenli ...). Those plates show only clouds, birds and particles.
- Foreground pieces (fg) and the ambient event cadence from the plan are not implemented (there are no sprites for them).
- **Review flags:** `bm_meydani`, `selimiye_edirne` (plates need the user's visual review).
