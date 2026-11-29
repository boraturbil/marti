# W1_UI Report — Question Card Position/Size & Non-Overlapping Movers

## Changes
- `v3/paper.css`:
  - Raised the question card (`.paper .qmain[data-sub="input"]`, `.paper .qmain[data-sub="confirm"]`) by reducing `padding-top` from `clamp(22px, 3.6vh, 44px)` to `clamp(8px, 1.1vh, 14px)` (and `8px` under `max-height: 760px`), keeping it strictly below the top HUD row (`modechip`, `pips`, `qstats`).
  - Separated `.paper .qmain:not([data-sub="result"]) .qbody` from `.paper .qdock` in the "PC büyütme 2" block and scaled the question card ~11–12.5% larger on PC (`1.26` at `>=1280x700`, `1.4` at `>=1600x900`, `1.56` at `>=2200x1200`). Result card and answer dock remain unchanged.
- `v3/scenes/diorama.js`:
  - Added live question-card bounding-rect exclusion (`refreshCardZone`, `cardFade`) with padding around `.qbody` (including `.qpin` and tape) so sky movers smoothly fade out before touching the question card.
  - Replaced random overlapping sky positions/speeds with a dedicated vertical sky-lane allocator (`y` in `[0.08..0.30]`), uniform speed per lane (far/near cloud lanes and bird flock), even horizontal spacing, and a runtime bounding-box clearance check (`boxFade`, 12px minimum gap) in priority order (`sky movers -> birds -> clouds`) drawn back-to-front. Respects `prefers-reduced-motion`.
  - Fixed water/road mover depth order and bounds: sorted water movers back-to-front by `m.water`, tightened `front` railing clip lines on `bogaz` (`0.538`), `misir` (`0.568`), `cumhuriyet` (`0.622`), `suleymaniye` (`0.618`), `sanayi` (`0.622`), `stadyum` (`0.562`), `milli_park` (`0.632`), restricted `cumhuriyet` `vapur` (`xr: [0.02, 0.48]`), `sanayi` `buharli_tren` (`xr: [0.33, 0.89]`) and `buharli_gemi` (`xr: [0.02, 0.37]`) so boats/trains stay off bridges/buildings, inset `xr` travel by sprite half-width with horizontal clipping, and clamped water shimmer above `front`.
- `v3/tools/shots2k.js`:
  - Extended with `runSoruUst` (and `--soru-ust` / `--2k-only` flags) to capture 5 question-screen frames 2s apart on `?scene=bogaz`, `?scene=cumhuriyet`, and `?scene=uzay` at `1920x1080` and `1366x768` into `v3/shots/soru_ust/`.

## Verification & Tests
- `node --check v3/scenes/diorama.js` and `node --check v3/tools/shots2k.js`: passed.
- `node v2/tools/check.js`: **868/868** passed.
- `node v3/tools/game_smoke.js`: **9/9** passed.
- `node v3/tools/match_test.js`: **22/22** passed.
- `node v3/tools/score_test.js`: **22/22** passed.
- Visual check: inspected `v3/shots/2k/soru_2560.png` and `v3/shots/soru_ust/` frames across `bogaz`, `cumhuriyet`, and `uzay` at `1920x1080` and `1366x768`; confirmed higher/larger question card clear of top HUD, zero sky-mover overlap with card or each other, and boats staying on the water behind railings and off bridges.

## Unverified
- Other water/road plates (`misir`, `suleymaniye`, `sanayi`, `stadyum`, `milli_park`) had their `front`, `water`, and `xr` coordinates measured against their plate images and updated in `CAST`, but were not individually screenshot-captured in `shots/soru_ust/`.
- `prefers-reduced-motion: reduce` visual rendering was verified by code inspection (uses static `t = 20` through the same `cardFade`/`boxFade` pipeline) rather than a dedicated screenshot run.
