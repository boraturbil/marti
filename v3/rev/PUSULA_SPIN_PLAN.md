# PUSULA SPIN — hidden menu minigame (implementation plan)

Branch `entegrasyon`. Version `v3/` only. Do not touch root v1 files or `v2/`. Style rules: `.claude/skills/frontend-design/SKILL.md` + `v3/rev/DIORAMA_PLAN.md` (paper-cut diorama look).
Goal: on the main menu, dragging (mouse/touch) in circles around the paper compass spins the dial. After 2 full turns a small paper counter appears at the bottom, with paper scraps, glow and wobble effects plus synth ticks. Existing hover/focus/click/keyboard behavior must stay exactly as it is.

## 0. Facts the executor must know (verified in code)
- The menu uses `createPaper()` in `v3/ui/rose.js` (lines 97-168) whenever `PUSULLA.paper` is set. The canvas `create()` variant gets NO spin; leave it alone.
- `createPaper` DOM: `wrap.rose--paper` > `img.pc-dial` (CSS `transform: translate(-50%,-50%)`) + `svg.pc-svg` (viewBox `-216 -194 432 388`, so the dial center is the center of the wrap rect) containing `.hit` slices (r 34..150), `.pc-needle` (CSS `transition: transform .75s` springy), `.pc-hub`, `circle.hit--center` (r 35) and `.pc-tag` labels. Tags re-dispatch a synthetic `click` onto their `.hit`.
- Needle angle lives in the private closure `st.ang`; `api.setFocus` does the shortest-path rotation from `st.ang`.
- `v3/ui/menu.js` init (lines 176-184): each `.hit` gets `mouseenter`/`focus` → `setFocus(id,true)` (emits `focusMode` → `ui_hover` sound) and `click` → `start(id)` (starts a game!).
- `v3/sound.js`: HTMLAudio clones, `P.sound.play(name,gap)`, `isEnabled()`, `getVolume()`, unlocks on the first pointerdown/keydown. There is no Web Audio yet.
- `v3/ui/paperfx.js`: fixed canvas `.paperfx` (z-index 25), internal `add(dur,draw,done)` / `ensure()`, `confetti(n)` (bursts from the screen edges), and a `menu:show` handler that clears jobs. It exports `P.paperfx = {INTRO_MS, confetti, isReduced}`.
- `node v2/tools/check.js` prints 868/868 for the **v2 matcher/alias suite only**. It does not run v3 tests. New tests do NOT change that number; run it purely as a regression check. Do not hook anything into check.js.
- UI modules return early when `PUSULLA.ui` is missing (node). So the pure math must live in a DOM-free file with `module.exports`.

## 1. Design

### 1.1 Angle tracking
- Center `C` = center of `wrap.getBoundingClientRect()`. Scale `k = rect.width / 432` (px per viewBox unit).
- Sample angle `a = atan2(y - Cy, x - Cx)` (screen coordinates, so clockwise is positive).
- Dead zone: ignore samples with `r < 35*k` (the hub) or `r > 230*k`. When a sample is ignored, drop `prevA` so the next valid sample re-seeds it without adding a delta.
- Delta with wrap: `d = a - prevA; if (d > PI) d -= 2PI; else if (d < -PI) d += 2PI;`. Then clamp `|d| <= PI/2`; larger jumps are treated as glitches and contribute 0.

### 1.2 Click vs drag
- On `pointerdown` (primary button or touch) inside `wrap`: state `armed` stores `x0, y0`, `sum = 0` (Σ|d|) and `net = 0`. Do NOT preventDefault and do NOT capture yet. A plain click must behave exactly as today.
- `pointermove` while armed: accumulate. Engage spin when `|net| >= 30°` AND the pointer moved `>= 6px` from `(x0,y0)`. On engage: `wrap.setPointerCapture(id)`, call `rose.spinBegin()`, set `suppressClick = true`.
- `pointerup`: if the gesture was never engaged, do nothing (the click goes through). If it was engaged, run the inertia phase.
- Capture-phase `click` listener on `wrap` (`addEventListener('click', fn, true)`): if `suppressClick`, call `stopPropagation()` + `preventDefault()`, then set `suppressClick = false`. Capture on wrap runs before both the tag and the hit handlers. Also clear `suppressClick` via `setTimeout(…, 0)` after pointerup, so a later real click is never eaten.
- `pointercancel` / `lostpointercapture`: end the drag immediately without inertia; snap back.
- At pointerdown, check `matchMedia('(max-width: 640px)').matches`. If true, ignore the gesture completely (phones keep scrolling, no minigame). Check at pointerdown time, not at init.

### 1.3 Rotation, inertia, spring-back
- `spin` = accumulated dial angle in degrees, unbounded. Visual: `pc-dial.style.rotate = spin + 'deg'` (use the individual `rotate` property so the `translate(-50%,-50%)` centering in `transform` survives). The needle follows via `rose.spinSet(st.focusAng + spin)`.
- While dragging, `spin += d` (degrees) on every move. Velocity `v` (deg/s) is an EMA: `v = 0.7*v + 0.3*(d/dt)` with `dt` from `e.timeStamp`, clamped `dt >= 4ms`.
- Release: `v = clamp(v, -1440, 1440)` (max 4 turns/s, to stop one flick from farming turns). Then a rAF loop: `spin += v*dt; v *= exp(-2.2*dt)`.
- When `|v| < 90`: spring-back. Target = nearest multiple of 360 **in the travel direction** (`ceil` for v>0, `floor` for v<0). Animate over 380ms with ease-out-back (overshoot 1.4). Then set `spin = 0`, clear `rotate`, call `rose.spinEnd()` (restores the needle to the current focus direction with its normal transition) and stop the loop.
- Turns completed during inertia DO count (fling cap above). Turns during the spring-back do NOT count (the core is told `settling = true`).
- Reduced motion (`U.reducedMotion()`): the dial follows the finger, but there is no inertia and no spring animation. On release, snap instantly to the nearest multiple of 360 and call spinEnd. No scraps, confetti, glow or wobble. The counter and sounds stay.

### 1.4 Turn counting and combo (pure core)
- `net` accumulates signed degrees in the current direction. If the sign of `d` flips and the reverse movement exceeds 40° since the last direction peak, reset `net = 0` and `combo = 0` (direction change). `sessionTurns` is kept.
- `turnsDir = floor(|net| / 360)`. Each time it increases: `combo++`, `sessionTurns++`, emit `turn` (n = combo).
- Segment ticks: emit `seg` every time `floor(spin/45)` changes (8 per turn, one per compass direction).
- Session: starts at engage. It ends 2500ms after the dial settles with no new engage; then the counter hides and `combo` and `sessionTurns` reset to 0.
- Counter visibility: hidden until `combo >= 2` (SHOW_AT = 2). Once shown, it stays for the session.
- Speed shown as rev/min: `rpm = round(|v|/360*60)`, smoothed, updated at most every 120ms.
- Milestones on `combo` ∈ {5, 10, 20, 30, 50, 100}: emit `milestone` once per value per session.
- Best: `localStorage['pusulla.v3.spin'] = {"best": n}`, wrapped in try/catch. Update when combo > best; emit `record` once per session when it is first exceeded (only if best > 0 before).

### 1.5 Effects (paper-cut, light)
- Glow pulse on every turn: add class `spin-pulse` to wrap for 260ms (drop-shadow warm halo on `.pc-dial`).
- Wobble: during drag/inertia, the dial gets `scale: 1 + min(|v|/1440,1)*0.03` (the paper lifts as it speeds up). Use the `scale` property, not transform.
- Scraps: on each `turn`, `P.paperfx.burst(x, y, n, ang)` fires 6 + min(combo,10) small paper scraps from the dial rim at the current pointer angle, flung tangentially (direction = travel direction).
- Milestone: `burst` with 40 (5/10), 70 (20/30) or 120 (50/100) scraps around the full rim, plus the counter gets a `stamp` class (reuse the `pu-stamp` keyframe look) for 600ms.
- Record: counter label switches to `REKOR!` for 1.2s with a red tape strip.

### 1.6 Counter UI (bottom-center)
- Element: `<div class="spin-hud" aria-hidden="true">`, appended to the menu section (`sec`), `position: fixed; bottom: 54px; left: 50%`, z-index 20 (below `.paperfx` 25, above the scene). Not inside `.keys` (that is display:none on small screens). `aria-hidden` because it is a toy; no aria-live.
- Content (Turkish, verbatim): `<b class="spin-n">7</b><span class="spin-l">tur</span><span class="spin-s">84 dev/dk</span><span class="spin-r">rekor 12</span>`. Paper card: torn cream sheet `#f8ecd2` with grain, red top tape `var(--red)`, slight rotate -1.5deg, ink `#26162f`, Baloo 2 800.
- Show: class `on` → slides up from translateY(24px) with opacity, 220ms. Number bump per turn: reuse `@keyframes pu-tick`.

### 1.7 Sound mapping (decision: Web Audio synth + existing mp3s, NO new files, no ElevenLabs credits)
Add a tiny synth to `v3/sound.js` (HTMLAudio clones at 24 ticks/s are too heavy):
- `var actx = null; function ac(){ if(!actx){ var C = window.AudioContext||window.webkitAudioContext; if(C) actx = new C(); } if(actx && actx.state==='suspended') actx.resume(); return actx; }`. Create it lazily on the first synth call; that call always happens inside a pointer gesture.
- `P.sound.synth(kind, opts)`: return immediately if `!cfg.on || !unlocked`. Master gain = `cfg.vol * SFX_VOL`. Limit to at most 6 live voices (drop extras).
  - `tick` (per 45° segment): 3ms-attack, 40ms-decay triangle at 1800Hz + a 25ms bandpassed noise burst at 2.5kHz (a paper ratchet). Gain 0.12. Throttle 35ms.
  - `turn` (per full turn, rising pitch): kalimba-like sine at `f = 523.25 * 2^(min(n-1,12)/12)` (C5 rising by semitones, capped at one octave), plus a quiet second partial at 2.76×f, 6ms attack and exponential decay 0.35s. Gain 0.22.
  - `whoosh` (on release, scaled by speed): 0.35s white noise through a bandpass sweeping 400→1600Hz × s, gain `0.25*s`, where `s = min(|v|/1440,1)`. Skip if s < 0.15.
- Milestone stings use existing files: 5/10/20/30 → `P.sound.play('streak')`; 50/100 and record → `P.sound.play('tam')`.
- Mute: `synth` checks `cfg.on`, so the existing M key and the Ses button cover it. No extra setting.
- OPTIONAL (only if the user explicitly approves the ElevenLabs credits): add `spin_tick` / `spin_turn` prompts to `v3/tools/gen_audio.js`. The raw→`sound/` post-process is undocumented (KAYNAK.md), so do NOT do this by default.

## 2. Files and function-level changes

### 2.1 NEW `v3/ui/spin_core.js` (pure, DOM-free; ~90 lines)
Wrapper: `(function(g){ … var api = {createCore, angDelta, segIndex}; if (typeof module!=='undefined' && module.exports) module.exports = api; g.PUSULLA = g.PUSULLA || {}; g.PUSULLA.spinCore = api; })(typeof window!=='undefined'?window:globalThis);`
- `angDelta(prev, a)` → wrapped, clamped radians (§1.1).
- `segIndex(deg)` → `Math.floor(deg/45)`.
- `createCore({ showAt=2, milestones=[5,10,20,30,50,100], engageDeg=30, engagePx=6, reverseDeg=40, best=0 })` returns an object with:
  - `press(x, y)`, `move(x, y, cx, cy, rMin, rMax, tMs)` → returns an array of events `[{type:'engage'}|{type:'seg'}|{type:'turn',n}|{type:'show'}|{type:'milestone',n}|{type:'record',n}]`.
  - `release(tMs)` → `{ engaged, v }` (v clamped to ±1440).
  - `inertia(dtSec)` → advances `spin` and `v`, emits seg/turn events. Returns `{events, done}`, where `done` = `|v| < 90`.
  - `settleTarget()` → the multiple of 360 in the travel direction. `endSession()` resets combo and sessionTurns.
  - Read-only getters: `spin, v, combo, sessionTurns, best, visible, engaged`.
- No `Date.now` or DOM inside; time is always passed in.

### 2.2 NEW `v3/ui/spin.js` (DOM glue; ~130 lines)
- Guard: `var ui = PUSULLA.ui; if (!ui || !PUSULLA.paper || !PUSULLA.spinCore) return;`.
- `ui.parts.spin = { attach(rose, sec) }`, called from menu.js.
- `attach`: `if (!rose.spinBegin) return;` (canvas rose). Create the HUD element. Add pointerdown/move/up/cancel plus the capture-click listener on `rose.el` (§1.2). Run a rAF loop only while dragging, coasting or settling; never idle.
- Event handling: `seg` → `snd.synth('tick')`; `turn` → `snd.synth('turn',{n})`, pulse, burst, HUD bump; `show` → HUD `on`; `milestone` → sting + burst + stamp; `record` → `REKOR!` label + save best.
- Bus: `P.events.on('mode:start', reset)`, and also reset when the menu hides (`ui.show` to another screen: hook the `mode:start`, `stats:show` and `day:complete` events). `reset()` cancels rAF, releases capture, calls `rose.spinEnd()` if spinning, hides the HUD and calls `core.endSession()`.
- `document.visibilitychange` hidden → reset.

### 2.3 EDIT `v3/ui/rose.js` — `createPaper` only
- Store `st.base` = needle angle of the current focus (set in `setFocus`: after computing `st.ang`, keep `st.base = st.ang`).
- Add before `return api`:
  - `api.spinBegin = function(){ st.spin = true; wrap.classList.add('is-spinning'); }`
  - `api.spinSet = function(deg){ dial.style.rotate = deg + 'deg'; st.ang = st.base + deg; needle.style.transform = 'rotate(' + st.ang + 'deg)'; }` (`dial = wrap.querySelector('.pc-dial')`).
  - `api.spinScale = function(s){ dial.style.scale = s; }`
  - `api.spinEnd = function(){ st.spin = false; dial.style.rotate = ''; dial.style.scale = ''; st.ang = st.base; needle.style.transform = 'rotate(' + st.ang + 'deg)'; wrap.classList.remove('is-spinning'); }`. Because settle lands on a multiple of 360, `st.base + 360k` equals the same visual angle; normalize by setting `st.ang = st.base` while `.is-spinning` is still on (no transition), then remove the class in the next frame (`requestAnimationFrame`).
  - `api.isSpinning = function(){ return !!st.spin; }`.
- Do NOT change hit paths, tags or the existing setFocus math.

### 2.4 EDIT `v3/ui/menu.js`
- Lines 180-181 handlers: prefix both with `if (rose.isSpinning && rose.isSpinning()) return;`.
- After `rose = ui.parts.rose.create(...)` (line 175): `if (ui.parts.spin) ui.parts.spin.attach(rose, sec);`.
- No other changes (the click handler stays; suppression happens in the capture listener).

### 2.5 EDIT `v3/ui/paperfx.js`
- New `burst(x, y, n, opts)` with opts `{ang, dir, ring:R}`: spawn `n` scraps (same colors array as confetti, sizes 4-9px) at the point on circle R at angle `ang` (or spread across the full ring if `ang` is undefined), with velocity tangential `dir*(160..360)px/s` plus outward 60..180. Gravity 520px/s², spin, life 900ms, fade over the last 30%. Use `ensure()` + `add()`. Return early if `reduced()`.
- Export: `P.paperfx = {…, burst: burst}`. Note: the existing `menu:show` handler clears jobs; that is fine.

### 2.6 EDIT `v3/sound.js`
- Add the synth from §1.7 next to `sfx()`, plus `synth: synth` in `P.sound`. In `applyEnabled()` when `!cfg.on`: `if (actx && actx.suspend) actx.suspend();`.

### 2.7 EDIT `v3/index.html`
- After `<script src="ui/rose.js"></script>` (line 29) add `<script src="ui/spin_core.js"></script>` and `<script src="ui/spin.js"></script>`. Both must come before `ui/menu.js` (`spin.js` only registers a part; menu.js calls it in init).

### 2.8 EDIT `v3/paper.css` (append after line 234, the pc-* block)
```css
.rose--paper { touch-action: none; }
@media (max-width: 640px) { .rose--paper { touch-action: manipulation; } .spin-hud { display: none; } }
.rose--paper.is-spinning, .rose--paper.is-spinning * { cursor: grabbing; user-select: none; }
.rose--paper.is-spinning .pc-needle { transition: none; }
.rose--paper.is-spinning .pc-sway { animation-play-state: paused; }
.pc-dial { transition: filter .25s ease; }
.rose--paper.spin-pulse .pc-dial { filter: drop-shadow(0 0 14px rgba(255, 210, 122, .85)) drop-shadow(0 0 3px #fff6df); }
.spin-hud { position: fixed; left: 50%; bottom: 54px; z-index: 20; display: flex; align-items: baseline; gap: 8px;
  padding: 8px 16px 7px; background: var(--grain), #f8ecd2; border-top: 5px solid var(--red); border-radius: 3px 3px 8px 6px;
  color: #26162f; font-family: var(--font-display); font-weight: 800; box-shadow: var(--drop);
  translate: -50% 24px; rotate: -1.5deg; opacity: 0; pointer-events: none; transition: translate .22s cubic-bezier(.3,1.6,.5,1), opacity .2s; }
.spin-hud.on { translate: -50% 0; opacity: 1; }
.spin-hud .spin-n { font-size: 30px; line-height: .9; display: inline-block; }
.spin-hud .spin-n.bump { animation: pu-tick .3s ease-out; }
.spin-hud .spin-l, .spin-hud .spin-s, .spin-hud .spin-r { font-size: 13px; color: #4a3656; }
.spin-hud .spin-r { color: #a51f2d; }
.spin-hud.stamp { animation: pu-stamp .35s cubic-bezier(.3,1.6,.5,1); }
@media (prefers-reduced-motion: reduce) { .spin-hud { transition: none; } .spin-hud .spin-n.bump, .spin-hud.stamp { animation: none; } .rose--paper.spin-pulse .pc-dial { filter: none; } }
```
Note: `touch-action: none` on the paper rose only (it is large but is the play surface on tablets). At ≤640px it falls back to `manipulation` so phones scroll.

## 3. Tests
NEW `v3/tools/spin_test.js` (node, standalone, same `test(name,fn)` + `passed/total` style as `game_smoke.js`, exit code 1 on failure). It requires `../ui/spin_core.js` and drives `move()` with synthetic circle points (center 0,0, r=100, rMin 35, rMax 230, 10° steps, 16ms apart):
1. `angDelta` wraps: prev 179° → a −179° gives +2° (radians equivalent); a jump of more than 90° is clamped to 0.
2. Tiny jitter (±3px, < 30°) never engages → `release().engaged === false` (a click passes).
3. A 30° arc with ≥ 6px movement engages exactly once (`engage` event count 1).
4. 3 clockwise circles → 3 `turn` events, `show` emitted exactly once after turn 2, `combo === 3`.
5. Counter-clockwise works the same (negative net) → turns are counted.
6. Reversal: 1.5 turns CW, then 60° CCW → combo resets to 0; continuing CCW for 2 turns → combo 2 and show is not emitted again (already visible this session).
7. Samples inside the dead zone (r < 35) add no rotation and do not re-seed with a jump.
8. Milestones: 10 turns → milestone events exactly [5, 10]; 11 turns emits nothing new.
9. Inertia: release at 1000 deg/s; repeated `inertia(1/60)` → `done` within 3s, `|v|` monotonically decreasing, `settleTarget() % 360 === 0` and ≥ spin for v > 0. Release at 5000 → v clamped to 1440.
10. Record: `createCore({best:3})`, 4 turns → one `record` event with n 4.
11. Segments: one full turn emits 8 `seg` events (±1).
Run: `node v3/tools/spin_test.js` → must print `spin_test: 11/11`. Also run `node v3/tools/game_smoke.js` (unchanged pass count) and `node v2/tools/check.js` (still 868/868; regression only).

## 4. Manual / browser verification (Haiku runner, headless Edge like `walk_sync_test.js` if possible)
- Open `v3/index.html` at 1280×784: circular drag over the rose with `pointerdown/move/up` events dispatched via the page (CDP Input.dispatchMouseEvent). After 3 turns `.spin-hud.on` exists and shows `3`. Take a screenshot to `v3/shots/spin/hud_1280.png`.
- A single click on the `NADİR` tag still starts that mode (the `mode:start` modeId is nadir); a drag that starts on a tag does NOT start a mode.
- At 375 width the HUD never appears and the page still scrolls.

## 5. Acceptance checklist
- [ ] Click, hover, Tab focus, arrows and Enter on the menu behave exactly as before (focus sound once per change, needle springs).
- [ ] A drag ≥ 30° spins the dial (image + needle). Labels and slices do NOT rotate; text stays upright.
- [ ] Releasing a drag never starts a game; a click right after a spin works normally.
- [ ] The HUD appears after the 2nd full turn, counts turns, shows dev/dk and the record, and hides 2.5s after the dial settles.
- [ ] Tick per 45°, a rising note per turn (capped at an octave), a whoosh on a fast release, and stings at 5/10/20/30 (streak) and 50/100/record (tam).
- [ ] M / Ses mute silences everything; reduced-motion shows no inertia, scraps, glow or stamp animation, while the counter and sounds still work.
- [ ] Mouse + touch + pen work; pointercancel snaps back cleanly; ≤640px has no minigame and keeps scroll.
- [ ] Starting a mode or switching tabs resets the minigame; no rAF runs while idle (check the Performance panel or a counter).
- [ ] No new dependencies and no new audio files; `spin_test` 11/11, `game_smoke` unchanged, check.js 868/868.

## 6. Risks
- **Eaten clicks:** if `suppressClick` leaks, real clicks die. Mitigation: clear it with setTimeout 0 after pointerup, plus test 2 and the manual check.
- **touch-action:none** blocks tablet scroll when the finger starts on the rose. It is acceptable on >640px layouts (the menu fits the viewport); revisit if the tablet menu scrolls.
- **Needle desync** after spin, if `st.base` is not set in every `setFocus` path. Mitigation: spinEnd always rewrites the transform from `st.base`.
- **Web Audio autoplay:** the AudioContext must be created or resumed in a gesture; synth calls only happen from pointer events or a rAF after one, and ac() resumes. Safari needs `webkitAudioContext`.
- **paperfx canvas** is full-screen at z 25; bursts are light (≤ 120 scraps, 900ms). The `menu:show` clear is harmless.
- **Performance on low-end machines:** the rAF loop runs only while active; the synth is limited to 6 voices; ticks are throttled to 35ms.
