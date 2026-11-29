# DIORAMA_PLAN: paper-cut diorama look for the whole game (v3)

Status: PLAN ONLY (2026-11-29). Nothing here has been built or generated. Higgsfield is **paused by the user**. Every generation step below waits for explicit user approval.
Style reference: `v3/shots/ai_bg/stiller/s4_kagit.png`. It shows handmade paper layers with torn and deckled edges, visible fibre texture and soft drop shadows between layers. The palette is a warm sunset (plum sky, coral clouds, amber lights) and the city lights glow.
Supersedes: `UI2_PLAN.md` line 8 (backgrounds: 640x360, 32-48 colour quantize, `image-rendering:pixelated`, <=90 KB per era). Those rules are **retired**, because they would destroy the paper texture. They must not be re-applied anywhere. UI2 tokens, layout and the motion principles stay valid unless this file overrides them.

---

## 0. Core architecture decision (read first)

1. **A new DOM diorama stack replaces the pixel canvas as the primary renderer.** Today `scenes/core.js` paints a low-resolution canvas: `G.S = round(vh/250)`, so about 384x216 logical px on 1080p, upscaled with `imageSmoothingEnabled=false`. Paper fibre cannot survive that. The new renderer (`scenes/diorama.js`) is a stack of absolutely positioned `<div>`/`<img>` layers at full device resolution. Only `transform` and `opacity` are animated.
2. **`core.js` stays the brain.** It keeps `pick()`, `PICK_BY_YEAR`, `setScene`, `stroll`, `walkTo`, the walk timing and the reduced-motion/visibility handling. It gains a renderer switch and a hook, and stops painting its canvas when the paper renderer is active. The diorama reads the walk state from the hook.
3. **The pixel engine becomes the fallback** in four cases: a theme has no manifest entry, a plate fails to load or decode within 250 ms, `?bg=pixel` is set, or `PUSULLA.config.BG_MODE='pixel'`. The pixel canvas and the paper stack are never visible at the same time, except during the 200 ms cross-dissolve when a late plate arrives.
4. `body[data-bg="paper"|"pixel"]` drives CSS. The pixel walker (`scenes/walker.js`) is hidden in paper mode. The paper character is its own swappable layer (section 4).
5. Everything stays classic `<script>` with no build step and works from `file://` (see section 7 for the gotchas).

---

## 1. Art direction

### 1.1 Materials (only these four, so the game reads as one craft box)
| Material | Use | Look |
|---|---|---|
| **Cream cardstock** (`--paper`) | question card, result slip, overlays, inputs | warm off-white, fine fibre, deckled edge |
| **Kraft** (`--kraft`) | timer strip, tags, chips, chart bars (neutral), menu board | brown, visible fibre, torn edges |
| **Coloured construction paper** | buttons (accent), tier stamps, ribbons, mode tags | flat saturated colour with slight fibre |
| **Dark backing board** (`--board`) | scrim behind modal sheets, the passport/summary book cover | deep plum-brown, low texture |

Textures are 3 tileable WebP swatches, 512x512, about 25-40 KB each. They come from one generation (section 8) and are applied as `background-image` behind a colour. **Texture under text must be quiet:** the swatch luminance range under any text is at most ±4%. If it is stronger, lighten it with a cream overlay at 85% before use.

Edges: deckle and torn edges come from **code-generated SVG masks**, not images. `ui/paperkit.js` builds a deterministic jagged path from a seed and sets it as a `mask-image` data URI. There are 3 roughness presets: `deckle` (±1.5 px), `torn` (±4 px), `cut` (straight with 0.5 px wobble). Masks are computed once per element size and cached by `w×h×preset`.

### 1.2 Light, shadow, depth
- One light source for all UI: **top-left**. All UI shadows fall down-right. Background plates keep their own baked light.
- Shadows use 5 depth levels. Each is two stacked shadows: a hard contact shadow plus a soft ambient one, tinted with `--shade`, never pure black.

| Token | Use | Value |
|---|---|---|
| `--z0` | flat on board (chips) | `0 1px 0 var(--shade-a40)` |
| `--z1` | tags, inputs | `1px 2px 0 var(--shade-a35), 2px 4px 6px var(--shade-a20)` |
| `--z2` | cards, buttons at rest | `2px 3px 0 var(--shade-a35), 4px 8px 14px var(--shade-a25)` |
| `--z3` | hovered or lifted, result slip | `3px 5px 0 var(--shade-a30), 8px 16px 24px var(--shade-a25)` |
| `--z4` | modal sheets, thrown ball | `4px 8px 0 var(--shade-a25), 14px 28px 40px var(--shade-a30)` |

- Masked (deckled) elements cannot use `box-shadow`, because it ignores the mask. Use a sibling `.paper-shadow` element with the same mask, `filter: blur(Npx)` and an offset. It is **static**: blur is never animated. The parent wrapper carries the transform, so the shadow moves with it for free.
- Layered paper: important cards have 1-2 under-sheets peeking 3-6 px with a ±0.6° rotation, giving a stacked-paper look. These are CSS pseudo-elements, so they cost nothing.
- Animated things never animate `box-shadow` or `filter`. To "lift" an element, animate the opacity of a pre-built larger shadow layer.

### 1.3 Palette tokens

**Stable UI colours (all eras):**
| Token | Hex | Role |
|---|---|---|
| `--paper` | `#f3e6cc` | card base |
| `--paper-hi` | `#fbf3e2` | input field, highlight |
| `--paper-lo` | `#e4d2ae` | under-sheet, dividers |
| `--kraft` | `#c49a64` | strips, tags |
| `--kraft-lo` | `#9c7444` | kraft edge, pressed |
| `--ink` | `#2a1d14` | primary text on paper (about 13:1 on `--paper`) |
| `--ink-soft` | `#5a4636` | secondary text (verify ≥ 4.5:1) |
| `--board` | `#2b1f2e` | modal backing, dark surfaces |
| `--on-board` | `#f6ecd8` | text on board |
| `--accent` | `#c8442f` | primary button (scarf red), CTA. Text on it is `--paper-hi` (verify ≥ 4.5:1) |
| `--gold` | `#d9a441` | compass, stars, streak, decoration only (not for text on paper) |
| `--shade` | `#3b2533` | shadow tint (with alpha variants `--shade-a20…a40`) |
| `--focus` | `#1d5fa8` | focus ring (3 px solid + 3 px offset), visible on paper and plates |

**Tier colours.** These are dark ink versions so they work as text on paper. Each tier also has a "stamp fill" lighter tone, which always carries ink text.
| Tier | Text ink (on `--paper`) | Stamp fill (with `--ink` text) |
|---|---|---|
| tam | `#7f560c` | `#f2c25c` |
| cokyakin | `#2f6b2c` | `#9fd39a` |
| yakin | `#2a5690` | `#9fc0ec` |
| uzak | `#9a4620` | `#f0a673` |
| zayif | `#9a2f2f` | `#ec9a9a` |
| pas / sure | `#645649` | `#cfc3b3` |

Rule: run `tools/contrast_check.js` (new, Node, WCAG formula) over every text/background pair in `:root`. A token pair below 4.5:1 for body text (3:1 for ≥ 24 px bold) fails the build checklist. The values above are starting points and must be verified.

**Per-era scene tokens.** These are set on `#diorama` by the manifest and are **not** used by UI text. Only the sky gradient, sun, haze, window glow, ribbon colour and the plate tint filter change per era.
| Family (section 3.6) | sky-top | sky-mid | sky-low | sun/glow | haze | time of day |
|---|---|---|---|---|---|---|
| A Bosphorus | `#5b3a8c` | `#b0508a` | `#f39a5a` | `#ffcf6e` | `#e0899a55` | sunset |
| B Neolithic/steppe | `#3d5a8a` | `#c98f6a` | `#f2c27a` | `#ffe0a0` | `#d8b48a55` | dawn |
| C River & desert | `#3a6fa8` | `#e0a868` | `#f6d48e` | `#fff0b8` | `#f0d0a055` | noon-gold |
| D Aegean antiquity | `#3f7fb8` | `#8fc0d8` | `#f3e2b8` | `#fff4cc` | `#c8e0e855` | morning |
| E Classical empires | `#4a6a9a` | `#d49870` | `#f4c890` | `#ffd890` | `#e8b89055` | late afternoon |
| F Medieval Anatolia | `#4b3b78` | `#a86a8a` | `#f0a070` | `#ffc870` | `#c890a055` | dusk |
| G Sail & discovery | `#2f5a7a` | `#7aa8b8` | `#e8d8b0` | `#fff0c8` | `#b0c8d055` | overcast sea |
| H Imperial East | `#2a2f5a` | `#7a4a7a` | `#e8906a` | `#ffb860` | `#a0708a55` | evening + lanterns |
| I European revolutions | `#3a4a6a` | `#9a8a9a` | `#e8c8a0` | `#ffe0a8` | `#b8a8a855` | grey dawn |
| J Steam & iron | `#3a3a4a` | `#8a7a6a` | `#d8b088` | `#ffcf80` | `#9a8a7a66` | smoggy dusk |
| K Wars & republic | `#3a4a5a` | `#a08a70` | `#e8c890` | `#ffd890` | `#a8a08855` | clear morning |
| L Mid-century & space | `#14183a` | `#2a3a6a` | `#5a6a9a` | `#fff6d8` | `#30406a55` | night (stars) |
| M Neon late-20th | `#1a1438` | `#4a2a6a` | `#c04a7a` | `#ff7ab0` | `#6a3a7a55` | neon night |
| N Contemporary | `#2a4a8a` | `#6a8ac8` | `#f0b088` | `#ffe8b0` | `#a8b8d855` | golden hour |

### 1.4 UI elements as paper objects
| Element | Paper object | Notes |
|---|---|---|
| **Logo** "PUSULLA" | 3 stacked paper-cut letter layers (cream over red over kraft, offset 2/4 px), with the compass rose as a brad-pinned paper disc | SVG paths for the layers. Pixelify logo vs paper logo is open decision 4 |
| **Menu** | a kraft "map board" with mode **tags** pinned by brass brads, swinging on hover. The OYNA button is a thick red construction-paper button | 2-col grid stays (1-col < 480) |
| **Question card** | cream cardstock sheet, deckled, `--z2`, 1 under-sheet. It arrives as a crumpled ball (section 5) | DOM text, max width 720 desktop |
| **Answer input** | a "paper-hi" strip glued under the card with a pencil-line underline. The caret colour is `--accent`. The enter button is a square red paper button | fixed bottom dock as in UI2 |
| **Timer** | a kraft **paper ribbon** across the card bottom edge that shrinks with `scaleX` from the right. Last 5 s: it turns accent red and the warn wiggle runs once per second | never a moving gradient |
| **Score** | a paper **tag** on a string, top-right, with split-flap digits (section 6) | tabular numbers |
| **5-dot progress** | 5 punched holes in a kraft strip. A done hole is filled with that tier's stamp colour | |
| **Mode/era chips** | small torn kraft labels. The era chip gets the per-era ribbon colour as a 3 px stripe | |
| **GEÇ button** | a ghost button styled as a small paper flag "GEÇ" with a skip icon | appears after 10 s / first wrong, as UI2 |
| **Result panel** | a **receipt slip** that slides out from under the card (`--z3`). The tier is shown by a **rubber stamp** | |
| **Tier reveal** | stamp with ink colour = tier text ink, fill rough (SVG turbulence mask, static), rotation −6°..+4° | |
| **Charts** | bars are cut paper strips (torn top edge), kraft for others and the tier fill colour for the player's answer. The axis is drawn as a pencil line | `ui/charts.js` keeps its data logic |
| **Compass needle** (`needle()`) | paper needle on a brass brad | existing swing logic, new skin |
| **Leg summary / day end** | a **passport page**: each leg is a postage stamp with its era name and points. The day total is a big handwritten-accent number | |
| **Overlays** (help, stats, about) | cream sheet sliding up over a `--board` scrim (`rgba(43,31,46,.62)`, no blur), sticky header, 44 px close "×" paper tab | focus trap and Esc as today |
| **Stats** | lined notebook page: the histogram is paper strips, a red pencil "SEN" marker, 4 tiles as index cards | |
| **Share** | a **postcard**: the front is the emoji grid in text, the back is the copy button. The two buttons are equal width | text-only clipboard as today |
| **Toasts/confirm (Esc)** | a sticky note (yellow paper `#f6e27a`, ink text), slight rotation | |
| **Focus** | `--focus` 3 px ring and 3 px offset, always visible. Not a paper effect, for accessibility | |

### 1.5 Contrast and legibility rules
1. Text **never** sits directly on a plate. It always sits on paper, board or a sticky note.
2. Body text ≥ 16 px, smallest label 12 px, and Turkish caps via `toLocaleUpperCase('tr-TR')` (`<html lang="tr">` is set, so CSS `text-transform` is also locale-correct).
3. No text overlaps a moving element. Movers are confined to scene bands outside the card and dock rectangles, or they pass behind opaque paper.
4. A bottom scrim (plate → `--board` at 55% over the bottom 30%) is always under the dock.
5. Tier meaning is never colour-only: the stamp always carries the tier word.
6. Textured backgrounds under text follow the ±4% luminance rule (1.1).

---

## 2. Fonts

Keep **Atkinson Hyperlegible Next** for body text (already in `v3/fonts/`, 400/700 latin + latin-ext, İ verified). **Pixelify Sans leaves the UI.** Whether it stays on the logo is open decision 4.

The display and accent fonts need a soft, craft or storybook feel and full Turkish support. All candidates are OFL on Google Fonts and must pass the glyph gate before adoption.

| Role | 1st choice | Fallback candidates | Weights | Use |
|---|---|---|---|---|
| Display | **Fraunces** (soft serif, SOFT/WONK axes give a hand-cut feel) | Baloo 2, Bricolage Grotesque | 700 (+600) | question prompt, tier word, headings, CTA |
| Body | **Atkinson Hyperlegible Next** (kept) | none | 400, 700 | everything else |
| Accent (optional) | **Caveat** | Patrick Hand, Kalam | 600 | scribbles only: "+12", "SEN", the day total, sticky notes. Never for answers or questions |

**Glyph gate (mandatory, Haiku task F0).** Fetch via the Google Fonts CSS2 API with a generic modern browser User-Agent (no personal data), taking only the `latin` and `latin-ext` woff2 files for the exact weight requested. That keeps instanced files small. Then run `tools/font_glyph_check.js` (new, Node). It parses the woff2/woff `cmap`; if woff2 decoding is unavailable in Node, it falls back to a browser `document.fonts.check` + canvas width test page. It must find **U+0130 İ, U+0131 ı, U+015E Ş, U+015F ş, U+011E Ğ, U+011F ğ, U+00C7 Ç, U+00E7 ç, U+00D6 Ö, U+00F6 ö, U+00DC Ü, U+00FC ü, U+00C2 Â, U+00E2 â** in the union of the subsets. Any missing glyph means the next candidate. Also screenshot "İSTANBUL · Iğdır · Şişli · Çorum · Ödemiş · Üsküdar" at 12, 16 and 36 px.

**Self-hosting.**
- Files go in `v3/fonts/`: `fraunces-700-latin.woff2`, `fraunces-700-latin-ext.woff2`, `caveat-600-latin(-ext).woff2`, plus `OFL-*.txt`.
- `@font-face` uses `unicode-range` exactly like the existing Atkinson blocks, with `font-display: swap`.
- On `file://`, `@font-face url()` works in Chrome and Firefox. `<link rel=preload ... crossorigin>` on `file://` must be **verified in Chrome and Firefox**. If the preload yields a console warning or a double download, drop the preload tags (fonts still load via CSS).
- Budget: all fonts together ≤ 220 KB. The current 74 KB includes Pixelify; removing Pixelify from the UI frees about 30 KB.

**Type scale (px):**
| Token | Desktop | ≤ 480 | Font |
|---|---|---|---|
| `--fs-hero` | 40/1.1 | 32 | Fraunces 700 |
| `--fs-prompt` | 36/1.15 | 28 | Fraunces 700 (question, max 3 lines) |
| `--fs-h1` | 28/1.2 | 24 | Fraunces 700 |
| `--fs-h2` | 20/1.25 | 18 | Fraunces 600 |
| `--fs-body` | 16/1.5 | 16 | Atkinson 400 |
| `--fs-sm` | 14/1.45 | 14 | Atkinson 400/700 |
| `--fs-xs` | 12/1.3 | 12 | Atkinson 700 (labels) |
| `--fs-num` | per context | | Fraunces 700 `font-variant-numeric: tabular-nums lining-nums` (verify Fraunces supports `tnum`; else use Atkinson 700 for numbers) |
| `--fs-scribble` | 22/1 | 20 | Caveat 600 |

The display text effect is a paper-cut double shadow (`1px 1px 0 var(--paper-lo), 2px 2px 0 var(--shade-a35)`) on large headings only. No outlines.

---

## 3. Scene layering and motion without quality loss

### 3.1 Layer stack (back to front, all inside `#diorama`, `position:fixed; inset:0; overflow:hidden; z-index` below `#app` UI)
| # | Layer | Source | Moves? |
|---|---|---|---|
| L0 | **Sky** | CSS linear gradient from the per-era tokens + `paper-sky.webp` texture at 35% (multiply) + sun/moon disc (code SVG, torn edge) + stars (code, L family only) | gradient static; sun sinks slowly (0.5 px/s) |
| L1 | **Far clouds** | cloud sprites, small and pale | yes, slow |
| L2 | **Plate** (era skyline + water/land) | AI plate with the **sky keyed out** (alpha) | parallax only |
| L3 | **Movers, mid** | boats, ferries, cars on a bridge, caravans, birds behind the foreground | yes |
| L4 | **Near clouds / birds** | larger cloud and bird sprites crossing the upper third | yes |
| L5 | **Foreground strip** | modular family kit (quay railing, sand ridge, cobbles…) tiled horizontally | scrolls 1:1 when walking |
| L6 | **Character** | paper puppet / cutout (section 4) | walk, poses |
| L7 | **Near props** (optional) | 1-2 blurred-free foreground bits (lamp post, palm) that pass in front of the character during walks | scroll 1.3× |
| L8 | **Scrim** | bottom gradient to `--board` | static |

Why the sky is keyed out of the plate: clouds can then pass **behind** minarets and buildings with true occlusion, and the sky gradient and sun can be tuned per era for free. The plate is generated with the sky as a flat key colour (3.3), so the shipped plate is that one image with alpha. No edit and re-cut is needed, so there are no registration problems.

Why the foreground is a separate tiled kit: it lets the character walk continuously within an era. That fixes the DEVIR open item "aynı dönem içinde sürekli kayan arka plan yok". It also hides plate bottoms and gives movers (ferries) a railing to pass behind.

### 3.2 Moving item techniques
| Item | Produce by | Animate by | Notes |
|---|---|---|---|
| Clouds | shared sprite sheet (6 shapes), AI on key colour | `translate3d` x drift, 6-18 px/s by depth; wrap off-screen; spawn y within the manifest `cloudBand` | tinted per era with a precomputed CSS `filter` class (static, never animated), e.g. `sepia(.3) hue-rotate(-20deg) brightness(1.05)` |
| Birds (gull, crow/vulture, ibis, pigeon, parrot) | AI sheet: each species 3 flap frames on key | DOM `<div>` with `background-position` stepping 3 frames at 8 fps (`steps()`), path = gentle sine via rAF transform | flocks of 3-5, with a 20-40 s gap between flocks |
| Ferry / boats | AI sheet, side view, both directions by `scaleX(-1)` | linear x across the `waterBand` y, 10-25 px/s, bob ±1.5 px / ±0.6° at 0.4 Hz | behind L5 railing; wake = 2 code paper strips that fade |
| Cars / trams / carriages / caravans | AI sheets | linear x along the manifest `roadLine` (or the bridge deck), 20-60 px/s; caravans step-bob | on bridges these are 4-8 px tiny lit dots (code), not sprites |
| Flags / banners | **code** SVG paper shape (torn edge, flat colour from the manifest) | 3 vertical strips with phase-shifted `skewY`/`scaleX` (CSS keyframes, 1.6 s) | attach points in the manifest |
| Smoke / steam | **code**: 6 paper puff discs (deckled SVG), kraft-grey | rise + scale 0.6→1.4 + fade, 4-6 s cycle, staggered | chimneys/ships/fires; points in the manifest |
| Water shimmer | **code**: 3-5 thin light paper strips (`--paper-hi` at 40%), `mix-blend-mode: soft-light` | slow x sway ±6 px, opacity breathe | only inside `waterBand`, so no text conflict |
| Lit windows / lanterns | **code**: small rounded rects with radial glow (pre-rendered once into an `<img>` data URL) | random opacity flicker, 1 in 8 windows toggles every few seconds | positions authored in the manifest via the picker tool (3.7) |
| Sun / moon / stars | code | sun sinks very slowly; stars twinkle by opacity | |
| Kites, planes, drones, rockets | AI sheet (modern/misc) | long paths across the sky band; rocket = vertical rise + code smoke | rare events (≥ 45 s apart) |

**Key colour and keying.** Use pure `#FF00FF` magenta for sky and sprites with lots of green or blue (nature, water), and `#00FF00` for everything else. Pipeline (`tools/paper/key.js`, Node + ffmpeg, no Python):
1. `colorkey=<key>:0.22:0.06` → `alphaextract` → `erosion` (1 px) → light `gblur=sigma=0.6` on alpha → `alphamerge`.
2. Despill: for green use ffmpeg `despill=type=green`. For magenta there is no built-in, so decode to raw RGBA via ffmpeg `-f rawvideo -pix_fmt rgba` and run a Node pass that pulls edge pixels (alpha < 255) toward their opaque neighbours' colour.
3. Encode WebP (3.8).
4. **Before keying, check (free) whether `gpt_image_2_6` can output a transparent PNG directly** (models_explore / estimate). If it can, sprites skip keying. Higgsfield `remove_background` is the fallback for hard cases; its **cost is unknown** and must be checked with an estimate before use.

**Sprite sheets.** Ask for one sheet per family (6-10 objects on one 2688x1520 key-colour canvas, generous spacing, side view, same light), using `s4_kagit.png` (and the approved era plate) as a **style reference**. `tools/paper/slice.js` decodes raw RGBA via ffmpeg and finds connected alpha bounding boxes. It writes the individual WebPs plus `sprites.js`, a manifest of names and boxes, edited by hand once.

### 3.3 Plates (one per era, clean by construction)
- Prompt each plate as: paper-cut diorama, the s4 style reference, the era landmark composition, **"sky is a perfectly flat solid #FF00FF, no clouds, no birds, no boats, no vehicles, no people; lower 22% is plain water/ground with no railing"**. Movers and the foreground are added by code, so the plate is clean by construction.
- The existing non-paper plates (`gobekli`, `sumer`, `misir`, `hitit`, `bogaz` + the 8 jobs sent before the pause: truva, atina, antik, cin_seddi, roma, ayasofya, bagdat, selcuklu) are **not paper style**. They are reused only as a **composition reference** (image-to-image "restyle as paper-cut diorama, keep layout, sky flat #FF00FF"), which costs the same 1 generation. They are not shipped.
- **Do not** edit-then-cut. An edit model re-renders the whole image, so a sprite cut from version A will not register on version B. Sprites are always generated separately against the plate as a style reference.

### 3.4 Parallax and walking
- Parallax factors (fraction of character walk distance): sky 0, far clouds 0.05 (plus their own drift), plate 0.15, mid movers 0.15 (their own speed added), near clouds 0.3, foreground 1.0, near props 1.3.
- The plate is rendered at viewport cover size + 6% overscan, so it never shows an edge within an era. Its offset is clamped to ±3% of its width; the foreground is what really scrolls.
- **Within an era** (`stroll`, about 0.9 s per question): the foreground scrolls about 0.35 vw, the plate 0.05 vw, the character plays its walk. Direction follows the year (as today).
- **Era change (`setScene` pan): no alpha-ramp seam.** The existing `paintPan` column ramp works only for code scenes and stays in the pixel fallback. In paper mode:
  - The incoming plate is a new sheet with a **torn left (or right) edge mask** and a `--z3` shadow on that edge. It slides in over the old plate at plate speed, so it looks like a new paper sheet laid on top.
  - The old plate slides out at the same speed and is removed at the end.
  - At the same moment the foreground strip swaps its kit at a torn-edge "join piece", spawned just off-screen so it scrolls in naturally.
  - Clouds and the sky gradient cross-fade over the pan (sky via two gradient layers and opacity).
  - Duration = existing `walk.dur`, easing as today (smoothstep).
- Pointer parallax on desktop (≤ 8 px) stays as in UI2, applied to L1-L4 only, rAF-throttled.

### 3.5 Canvas vs DOM
- **DOM, not canvas**, for the paper scene. The plate is an `<img>` decoded via `img.decode()` before display. Movers are `<div>`s with background sprites. One rAF loop in `diorama.js` writes `transform` strings for all movers, giving one timing source that core.js visibility/reduced-motion can pause.
- **Canvas only for** the paper ball and the unfold mesh (section 5), plus optional confetti. These are short-lived, card-sized and created and removed per use.
- Ownership: `scenes/core.js` adds `S.setRenderer('paper'|'pixel')` and `S.onFrame(fn)`, called with `{t, cur, walk: {fromId,toId,dir,p,pan,stroll} | null}`. In paper mode it skips `paint/paintPan` and leaves the canvases hidden. `pick`, `walk` and the timing code do not change.

### 3.6 Per-era moving items (47 registered theme ids, 14 families)
Sprite reuse: every family pulls from a shared library. Tinting comes from the family filter class; direction from `scaleX(-1)`; depth from scale 0.5-1.0.
| Family | Theme ids | Movers (sprite = S, code = C) | Foreground kit |
|---|---|---|---|
| A Bosphorus | bogaz | clouds S, gulls S, **vapur** S, kayık S, small yacht S, bridge car lights C, flags C, water shimmer C, lit windows C | stone quay + railing |
| B Neolithic / steppe | gobeklitepe, mogol | clouds S, vultures/cranes S, campfire smoke C, mogol: horse riders S, yurt smoke C, banners C | grass + stones |
| C River & desert | ur_ziggurat, babil, misir, bagdat | sparse clouds S, ibis S, felucca / reed boat S, camel caravan S, smoke C, lanterns C (bagdat), river shimmer C | sand/reed bank |
| D Aegean antiquity | hattusa, truva, atina, antik | clouds S, gulls S, trireme/galley S, banners C, altar smoke C, sea shimmer C | stone road |
| E Classical empires | roma, cin_seddi, maya | clouds S, birds S (parrots for maya), chariot/cart S (roma), banners C, mist strips C (maya), smoke C | cobbles (roma), grass (cin_seddi, maya) |
| F Medieval Anatolia/Byzantium | ayasofya, selcuklu, bursa, fetih, hacli | clouds S, pigeons S, caravan S (selcuklu), galley S (fetih, ayasofya), flags C, smoke C, lanterns C | cobbles |
| G Sail & discovery | viking, kesif | clouds S, gulls S, longship S (viking), carrack/tall ship S (kesif), sea shimmer C | wooden pier |
| H Imperial East | yasak_sehir, tac_mahal, suleymaniye, lale_devri | clouds S, birds S, kites S (yasak_sehir), kayık S (suleymaniye, lale_devri), lanterns C, water shimmer C | stone terrace |
| I European revolutions | ronesans, abd_bagimsizlik, fransiz_devrimi | clouds S, pigeons S, carriage S, tall ship S (abd), flags C, smoke C | cobbles |
| J Steam & iron | sanayi, tanzimat, londra, eyfel | clouds S (sooty tint), pigeons S, steamship S, horse tram/carriage S, chimney smoke C, gas lamps C | cobbles + iron railing |
| K Wars & republic | canakkale, cumhuriyet, ikinci_dunya | clouds S, gulls S, steamer/warship S, biplane S (ikinci_dunya), flags C (Turkish flag for cumhuriyet, canakkale), smoke C | quay / road |
| L Mid-century & space | bm_newyork, uzay, ay_inisi, mars | bm_newyork: clouds S, 50s cars S, flags C, lit windows C. uzay: rocket rise S + smoke C. ay_inisi: no clouds, stars C, Earth disc C. mars: dust clouds (tinted clouds) S, rover S, drone S | road / regolith |
| M Neon late-20th | tokyo_80, berlin_duvari, dijital | 80s cars S, train/tram S, neon flicker C, lit windows C, clouds S (night tint) | road + kerb |
| N Contemporary | silikon, kus_yuvasi, dubai, yeni_istanbul, metropol | modern cars/bus S, airliner/drone S, lit windows C, clouds S, ferry S (yeni_istanbul) | modern promenade |

Shared sprite library = **11 sheets total** (section 8): clouds, birds A (gull, pigeon, crow), birds B (ibis, vulture, parrot, crane), boats A (vapur, kayık, yacht, felucca, reed boat), boats B (trireme, galley, longship, carrack, steamship, warship), land A (cart, chariot, camel caravan, horse rider), land B (carriage, horse tram, 50s car, 80s car, train), land C (modern car, bus), air (biplane, airliner, drone, kite, rocket, rover), and FG kit ×2 sheets.

**Plate reuse to save credits** (open to veto): antik → atina plate with the D tint; bursa → selcuklu; fetih → ayasofya (+ siege flags); lale_devri → suleymaniye (+ lanterns, night tint); dijital → silikon; metropol → yeni_istanbul (night tint). That gives **41 unique plates** for 47 themes.

### 3.7 Manifest and authoring
- `scenes/paper_manifest.js` (classic script, registers `PUSULLA.paper.manifest`, **no JSON fetch**, because `fetch` fails on `file://`). Per theme:
  ```js
  bogaz: { family:'A', plate:{ L:'img/paper/bogaz_L.webp', P:'img/paper/bogaz_P.webp', focalX:.62 },
    bands:{ cloud:[.04,.30], water:[.62,.78], road:null }, groundY:.86,
    movers:['clouds','gulls','vapur','kayik','bridgeCars'], flags:[[.71,.41,'#c8442f']],
    smoke:[], windows:[[.12,.55],[.13,.56]], fg:'quay', tint:'fA' }
  ```
- `tools/diorama_pick.html` (new, static page, opened via file://). Load a plate, click to add window, flag, smoke or band points, and copy the output as a JS snippet. Authoring the coordinates is a Haiku-safe mechanical task once the tool exists.

### 3.8 Resolution, format and weight budget
| Asset | Size | Format and settings | Expected weight |
|---|---|---|---|
| Plate landscape `_L` | 1920x1086 (from 2688x1520 via lanczos) | WebP lossy, alpha: `-c:v libwebp -quality 80 -alpha_quality 90 -compression_level 6 -preset picture` | 220-380 KB |
| Plate portrait `_P` | 1080x1520 crop at `focalX` from the original | same | 180-320 KB |
| Cloud/bird/vehicle sprite | longest side ≤ 640 (2x of the max on-screen size) | WebP lossy alpha q82 | 8-50 KB each |
| Sky paper texture, UI textures | 512x512 tileable | WebP q80 | 25-40 KB each |
| FG kit pieces | height ≤ 360 | WebP lossy alpha q82 | 20-60 KB each |

- **Quality gate:** `tools/paper/ssim.js` runs ffmpeg `ssim` of each WebP against its source. SSIM must be ≥ 0.95, plus a visual 1:1 crop check of the fibre texture. If it fails, raise quality by 5.
- **Payload:** first paint ≈ 1 plate (≤ 380 KB) + FG kit (≤ 150 KB) + visible sprites (≤ 250 KB) + textures (≤ 120 KB) + fonts (≤ 220 KB) **≈ 1.1 MB**. On disk, the full set is about 41 plates × ~600 KB + library ~1.5 MB ≈ **26 MB**, loaded lazily. This is acceptable for a web game. `tools/asset_budget.js` (new) fails if any single plate is > 420 KB or a sprite is > 80 KB.
- **Choice of variant:** `matchMedia('(orientation: portrait)')` → `_P`, else `_L`. `devicePixelRatio` is ignored; slight upscaling of paper texture on DPR 3 phones is acceptable.
- **Preload strategy** (`diorama.js`):
  1. At boot, the current era plate (default `bogaz`) is loaded with `fetchpriority=high`.
  2. On `question:show`, the plates of the previous and next `PICK_BY_YEAR` neighbours and of the next daily-leg era (if known from game state) load via `new Image()` + `decode()` in `requestIdleCallback`.
  3. The decoded-image cache keeps at most 4 plates; the oldest is released (`src=''`).
  4. If the plate is not decoded within 250 ms of `setScene`, the pixel fallback shows, and the plate cross-dissolves in when ready.
- **Memory:** a decoded 1920x1086 RGBA is about 8 MB. 4 plates + sprites stay under about 60 MB.

### 3.9 Performance limits
- At most **14 simultaneously animated DOM movers** on desktop and **8** on ≤ 640 px or `hardwareConcurrency ≤ 4`, plus code flags, smoke and shimmer (CSS keyframes, transform/opacity only).
- `will-change: transform` only on movers. No animated `filter`, `box-shadow`, `clip-path`, `mask` or layout properties.
- The loop pauses on `visibilitychange` hidden and while overlays are fullscreen on mobile. Movers drop to half speed during the question phase, so they stay calm while the player reads.
- Target 60 fps on a mid laptop. Haiku QA records a Chrome performance trace: no long frames > 20 ms during the ball intro or the era pan.

### 3.10 Reduced motion and fallback
- `prefers-reduced-motion: reduce`: static plate + static clouds (placed, no drift), no birds or movers, flags still, no parallax. The era change is a 200 ms cross-fade, the character shows a static pose, and the ball intro becomes a fade (5.6).
- Fallback order: paper plate → paper plate without movers (sprite error) → pixel code scene. Errors log once to the console with the theme id. They never throw into the game.

---

## 4. Character

Requirement: a **separate, swappable layer** (L6). The design is **undecided** (open decision 1). The user said the cat was not what they meant.

| Option | Pros | Cons |
|---|---|---|
| **Cut-out paper puppet rig** (8-10 parts: head, torso, upper/lower arm ×2, thigh/shin ×2, accessory such as the compass; pivots in a rig manifest; code-animated) | true paper feel (parts rotating rigidly is exactly how real cut-outs move); every pose (walk, think, happy, shrug, idle breathe) without new generations; swap the character = swap one parts sheet + pivot JSON | AI must produce a consistent **parts sheet** (1-3 tries); pivots authored by hand (about 1 h with the picker tool) |
| Sprite sheet (AI frames) | simple playback | AI frame consistency is poor (the cat test needed cleanup); each pose = new generations; costs credits per character |

**Recommendation: the puppet rig.** Phase it this way:
- **Until the character is decided:** ship a **code-drawn SVG paper puppet** placeholder: a generic explorer silhouette with hat, scarf and compass, cut-paper fills, and torn-edge strokes. It costs 0 credits and uses the same rig format, so it proves the rig code.
- **After the decision:** generate 1 front-and-side reference + 1 exploded parts sheet on key colour (about 3 generations with re-rolls) and author the pivots.
- Poses (all code):
  - **walk**: 0.9 s cycle; thighs ±22°, shins lag 0.25 cycle, arms counter ±15°, body bob 3 px at 2× frequency, paper "flap" = 1° body rotation.
  - **think**: hand to chin, head tilt 6°, slow 2 s breathe.
  - **happy** (tam / cokyakin): jump 18 px with squash 0.94/1.06, arms up.
  - **shrug** (zayif / pas / sure): shoulders up 4 px, arms out 20°, head tilt −5°.
  - **idle**: breathe scaleY 1.0↔1.012 at 3.5 s.
- API: `PUSULLA.scene.puppet.set(rigId)`, `.pose(name)`, `.react(tierId)`. This maps to the existing walker contract (`walker.react(tierId)` from the integration plan).
- Placement: centred horizontally at `groundY`, height ≈ 22% of the viewport on desktop and 18% on mobile. Hidden behind the question card if overlapping on ≤ 480 px; then only the reaction pose peeks in the result phase.

---

## 5. Signature interaction: the crumpled paper ball

### 5.1 Options compared
| Option | Quality | Cost / risk | Verdict |
|---|---|---|---|
| CSS 3D folded facets (grid of divs rotating) | reads as origami folds, not crumple; many layers and 3D context cost; seams between facets visible | medium | no |
| Pre-rendered frame strip / sprite sheet | can look great | AI frames are inconsistent; a heavy strip for 40+ frames; fixed size, so blurry on large screens; text can't be on it | no |
| Video with alpha (WebM VP9 alpha) | realistic | no alpha on Safari (needs HEVC); generation is paid and unpredictable; fixed resolution | no |
| **Canvas 2D mesh deformation** | convincing crumple/unfold with per-facet shading and creases; resolution-independent; seeded so every ball is unique; same mesh plays crumple-out and tear | about 250 lines in `ui/paperball.js`, no credits | **chosen** |

### 5.2 How it works
1. **Mesh:** a 9×7 vertex grid over the card rectangle (96 triangles). The flat state is the grid. The crumpled state comes from a seeded RNG: each vertex is pulled toward the centre to radius ≈ 0.16 × card width, with random 3D jitter (z ±0.5r) and neighbour folding. The seed is the question index.
2. **Texture:** an offscreen canvas the size of the card (×DPR) holding the cardstock texture, the deckle edge, and the **question text drawn with `ctx.fillText` in the same fonts** (after `document.fonts.ready`). Text in the texture is only seen while moving.
3. **Draw per frame:** for each triangle, interpolate the vertices (flat ↔ crumpled by `u`), set the affine `setTransform` from texture triangle to screen triangle, `clip`, `drawImage(texture)`, then overlay a fill `rgba(59,37,51,a)` where `a` comes from the facet normal (light from top-left, 0-0.35). Crease strokes run along triangle edges with alpha ∝ fold amount × 0.25. This is about 96 clipped draws per frame, fine at 60 fps.
4. **Ball in flight:** render the mesh once at `u=1` (crumpled) to a small canvas (the ball sprite). Flight only transforms that canvas (`translate`/`rotate`/`scale`), so the handoff to the unfold is pixel-identical.
5. **Crisp text guarantee:** the real DOM card (`.qcard`) exists from the start with `visibility:hidden`, final size and position. When the mesh reaches flat, the canvas is removed in the same frame `.qcard` becomes visible. Its background texture and deckle mask are the same assets, so the swap is invisible. The DOM text then gets a 140 ms **opacity-only** fade (from the canvas text). **No transform is ever applied to the DOM text node during the intro.**
6. The answer dock and the timer are real DOM throughout.

### 5.3 Timing (normal mode; landing point = card centre; side alternates L/R by question index)
| t (ms) | Event | Easing | Sound |
|---|---|---|---|
| 0 | ball spawns just off-screen left/right at 55% viewport height, scale 1, rotation 0 | | `paper_throw` |
| 0-520 | flight: x to the landing point; y arc (peak 140 px above landing at t=220); rotate ±600° (sign by side) | x `cubic-bezier(.25,.6,.35,1)`; y up `cubic-bezier(.2,.7,.4,1)` 0-220, down `cubic-bezier(.55,0,.8,.45)` 220-520 (x and y on **two nested wrappers** so WAAPI handles them independently) | |
| 520-580 | impact squash scaleX 1.14 / scaleY 0.86 | `ease-out` | `paper_bounce` |
| 580-760 | hop 34 px up and back, +40° spin, 12 px drift toward centre | up `ease-out`, down `ease-in` | |
| 760-860 | second touch, tiny squash 1.05/0.95, wobble ±6° damped | `--ease-settle` | `paper_bounce` (vol 0.5) |
| 860-1340 | **unfold**: mesh `u` 1→0 while the canvas scales from ball size to card size | `cubic-bezier(.22,.9,.28,1)` | `paper_unfold` at 860 |
| 1340-1440 | flatten pop: last 4% of `u` + card scale 1.02→1 | `--ease-back` | |
| 1440 | swap canvas → DOM `.qcard` (same pixels) | | |
| 1440-1580 | DOM text opacity 0→1 | linear | |
| 1460-1700 | answer dock slides up 24 px + fade | `--ease-out` | |
| **1580** | **timer arms** (`cardReady`), input focused | | |

- **Fast mode** (default for Q2+ of a leg, open decision 3): flight 300 ms, single squash 60 ms, no hop, unfold 300 ms, text 100 ms. Arms at about **780 ms**.
- **Skip:** any key, click or tap during the intro jumps straight to the flat DOM card and arms the timer immediately. Typed characters are **not** passed to the input; the intro keystroke is swallowed, so the player cannot type blind before seeing the question.
- **Reduced motion:** no ball. The card fades in for 120 ms and arms at 120 ms.
- **Mobile ≤ 480 px:** the ball flies from the screen edge at 40% height, with a 22 px hop. Same timing.

### 5.4 Timer must start only after the unfold (`game.js` change, its own task G1)
- Today `showQuestion()` (`game.js` about 943-986) sets `state.deadline = Date.now() + ROUND_SECONDS*1000` and calls `startTimer()`. The resume path (about 1399-1419) restores `pending.deadline`.
- Change it as follows:
  1. `showQuestion` sets `state.introPending = true` and `state.deadline = Date.now() + roundSec*1000 + INTRO_MAX_MS`, where `INTRO_MAX_MS = config.CARD_INTRO_MAX_MS || 2200`.
  2. `actions.cardReady()`: if `introPending`, set `deadline = Date.now() + roundSec*1000`, clear `introPending`, and emit `timer:armed`.
  3. **Headless safety:** if no UI ever calls `cardReady`, the timer still runs out at intro max + round, so `tools/game_smoke.js` (no DOM) keeps passing. Add a smoke case asserting that `cardReady` shortens the deadline and that the deadline is not doubled.
  4. **Resume path:** `introPending=false` and the stored deadline is used as is. The intro delay is **never** added again on resume; a resumed question shows the flat card with no ball.
  5. The UI timer ribbon reads the remaining time only after `timer:armed`. Before that it shows full.
  6. Answers submitted while `introPending` are ignored (belt and braces; the UI also blocks them).

### 5.5 Outgoing transition (on `next`)
- **Default (answered, any tier ≥ uzak):**
  - The DOM text and the result slip are rebuilt into the mesh texture (result slip hidden first, 120 ms slide back under).
  - Mesh `u` 0→1 crumple over 280 ms `cubic-bezier(.5,0,.75,.3)`, with `paper_crumple`.
  - Then a toss off **to the side the next ball will not come from**: 360 ms arc up 80 px, `ease-in`, rotate ±400°.
  - The next throw starts 200 ms into the toss.
- **Wrong-ish (zayif, none, timeout, pas):** a **tear**. The mesh splits along a seeded jagged vertical line into two halves. They rotate ±12° apart and fall with gravity (y ease-in 420 ms), with `paper_tear`.
- **TAM (stretch, phase D5):** the card folds into a paper plane (mesh keyframes flat → 2-fold → plane) and flies up-right in 700 ms.
- Reduced motion: 120 ms fade out. Fast mode: crumple 180 ms + toss 240 ms.

### 5.6 Sound cues
`sound.js` has no paper sounds today. Add **5 new SFX**: `paper_throw` (short whoosh), `paper_bounce` (soft paper tap), `paper_unfold` (crinkle open), `paper_crumple`, `paper_tear`.
- Sourcing order: `F:\Desktop\YENİ DENEMELER\uzun_video\ses_kutuphane` (index.json) → earshot free bank / freely licensed (record in `sound/KAYNAK.md`) → ElevenLabs SFX **only with user approval** (this is not a video, so the per-video budget rule does not apply automatically).
- Format: mp3 like the existing files, ≤ 25 KB each, loudness-matched to `ui_click` ±2 dB (measure with earshot `measure`).
- `sound.js` changes:
  - Add an optional volume argument `sfx(name, gap, vol)`.
  - Bind the new bus events `card:throw`, `card:land` (`{n:1|2}`), `card:unfold`, `card:out` (`{kind:'crumple'|'tear'|'plane'}`), `stamp` and `timer:armed`. For `timer:armed`, play no sound; it only resets the warn state.
  - Map `stamp` → existing tier sounds (`tam`, `cokyakin`…), so the stamp lands on the tier sound.

---

## 6. All other animations and effects

### 6.1 Motion tokens (`style.css :root`, mirrored in `ui/motion.js`)
| Token | Value | Use |
|---|---|---|
| `--dur-xs` | 90ms | press, tiny state |
| `--dur-s` | 160ms | hover lift, fades |
| `--dur-m` | 280ms | slide/tear, stamp |
| `--dur-l` | 520ms | flight, sheet slide |
| `--dur-xl` | 900ms | era ribbon, passport reveal |
| `--ease-out` | `cubic-bezier(.2,.8,.2,1)` | entrances |
| `--ease-in` | `cubic-bezier(.55,0,.8,.45)` | exits, gravity |
| `--ease-back` | `cubic-bezier(.3,1.4,.5,1)` | stamp, pop, reveal only |
| `--ease-paper` | `cubic-bezier(.22,.9,.28,1)` | unfold, sheet slide (soft landing) |
| `--ease-settle` | `cubic-bezier(.34,1.25,.64,1)` | damped wobble |
| `--stagger` | 40ms | lists, digits, bars |

`ui/motion.js` scales every duration by `PUSULLA.motionScale`: 1 normal, 0.55 fast, 0 reduced, where 0 means jump to the final state.

### 6.2 Catalogue
| Moment | Effect | Timing |
|---|---|---|
| Screen change (menu ↔ game ↔ summary) | **paper slide**: the new sheet slides up from the bottom with a deckled top edge and `--z4` shadow over the old screen; the old one sinks 8 px and dims to 85% | 360 ms `--ease-paper` |
| Overlay open/close | the sheet slides up 100% → 0 with the scrim fading; close reverses, `--ease-in` | 320 / 220 ms |
| Era change ribbon | a paper ribbon banner with the era name drops from the top on a string, swings ±3°, holds, then lifts | in 420 ms `--ease-back`, hold 900 ms, out 260 ms |
| Valid answer submitted | a pencil tick draws under the input (SVG `stroke-dashoffset`) | 220 ms |
| Invalid (not recognised) | input shake ±3 px for 3 frames + red pencil scribble underline that fades; calm cream, never a red box | 180 ms |
| Confirm (fuzzy "did you mean") | a sticky note pops from the input's right edge, rotate −3° | 200 ms `--ease-back` |
| Tier reveal | the **stamp** drops from scale 1.6 with opacity 0 to scale 1 and slight rotation, followed by an ink-bleed ring (pre-made SVG, opacity 0.4→0, scale 1→1.15) and 1 frame of slip "shake" 1 px | 260 ms `--ease-back` + 200 ms |
| TAM extra | per-letter hop of the tier word (existing) + **paper confetti** (below) + puppet `happy` | |
| Score count-up | **split-flap paper digits**: each changing digit flips (rotateX on the top-half element only, DOM text) | 120 ms per flip, 40 ms stagger, max 600 ms total |
| Points "+12" | a Caveat scribble floats up 16 px and fades next to the score tag | 600 ms |
| Needle | swing with overshoot-settle (existing 520 ms), paper skin | |
| Chart bars | paper strips grow `scaleY` 0→1 from the baseline | 420 ms `--ease-out`, 50 ms stagger; the player bar last with a `--ease-back` overshoot |
| Progress hole | the hole fills with the tier colour (scale 0→1) | 200 ms `--ease-back` |
| Timer warn (last 5 s) | the ribbon turns accent; a ±1.5° wiggle each second | 120 ms |
| Paper confetti | canvas particles: 24 (desktop) / 14 (mobile) paper scraps (rect/triangle, 5 paper colours). Gravity + drag; the flutter is a `scaleY` cos oscillation, so they flip like real paper | 1400 ms, then the canvas is removed. TAM and day end only |
| Button hover (pointer) | lift −2 px, the shadow switches `--z2`→`--z3` (opacity crossfade of the pre-built shadow) | 160 ms |
| Button press | translateY +2 px, shadow → `--z0` | 90 ms |
| Mode tag hover | swing from the brad pin: rotate 0→2.5°→−1°→0 | 500 ms `--ease-settle` |
| Menu idle | clouds and movers alive behind the board; the logo compass disc rotates ±4° every 6 s | |
| Leg summary | passport page opens (2 sheets, the left page rotates from the spine, the only 3D in the UI, perspective 1200 px); stamps thump in one by one | 520 ms + 160 ms stagger |
| Share / copy success | a "KOPYALANDI" stamp on the postcard | 260 ms |

Animate only transform/opacity, except the stroke-dashoffset pencil lines (small SVGs, acceptable). Everything respects `pu-hidden` (tab hidden) and the motion scale.

---

## 7. Technical constraints
- **No build step, classic scripts, `file://`, no runtime network.** New files are plain IIFEs registering under `window.PUSULLA`.
- `file://` gotchas:
  1. `fetch()`/XHR of JSON fails, so every manifest is a `.js` file.
  2. Drawing a `file://` image onto a canvas **taints** it in Chrome. `drawImage` is fine, but `getImageData`/`toDataURL` throw. Never read pixels at runtime: tint via CSS `filter` classes, pre-tinted files, or `globalCompositeOperation` drawing (which needs no readback). All pixel analysis (slicing, despill) happens offline in `tools/` via ffmpeg + Node.
  3. `img.decode()` works on `file://`.
  4. Verify font preload on file:// in Chrome and Firefox (section 2).
  5. `mask-image` with data-URI SVG works on file://; use the `-webkit-mask-image` prefix too for Safari.
- **GSAP vs WAAPI: WAAPI, no library.** Everything here is a sequence of transform/opacity keyframes with promises (`animation.finished`), cancel on skip, and a global duration scale, which WAAPI covers. The parabolic arc uses two nested wrappers (x on the outer, y on the inner). A tiny `ui/motion.js` (about 120 lines: `seq`, `par`, `wait`, `cancelAll`, `scale`) covers sequencing. GSAP is free to use (standard no-charge licence) and would work vendored from file:// (about 70 KB). Its timeline and seek features are not needed for this, so it is not worth the dependency now. Revisit only if choreography grows beyond what `motion.js` handles.
- The canvas work (mesh, confetti) is plain 2D context, with no WebGL.

---

## 8. Asset list, generations and credits

### 8.1 Credit position (conservative)
Used so far, estimated from DEVIR_NOTU:
| Item | Estimate |
|---|---|
| 5 era backgrounds | about 10 |
| 3 clean-plate edits | about 6 |
| 8 era jobs sent before the pause | about 16 |
| cat test (bg + sprites, with re-rolls) | about 6 |
| 5 style tests | about 10 |
| **Total** | **≈ 48** |

That leaves about **200 of the 250 cap**. **First step before any generation:** read the real balance and transactions (free calls) and replace this estimate. Higgsfield stays **paused until the user approves tier MVP**.
Cost basis: `gpt_image_2_6` 2688x1520 ≈ 2 credits. Re-roll overhead is planned at **1.4-1.5×**.

### 8.2 Generation table
| Tier | Asset | Gens (base) | × re-roll | Credits |
|---|---|---|---|---|
| **MVP** | Plates: bogaz, gobeklitepe, misir, atina, suleymaniye, cumhuriyet (one per period, families A/B/C/D/H/K) | 6 | 1.5 | **18** |
| MVP | FG kit sheet 1 (quay+railing, sand bank, stone road, grass, cobbles as modular segments) | 1 | 1.5 | **3** |
| MVP | Sprite sheets: clouds; birds A; boats A; land A (MVP atina/cumhuriyet use only code movers + gulls until boats B arrives in tier B) | 4 | 1.5 | **12** |
| MVP | UI paper textures sheet (cardstock, kraft, dark board, sky paper; cut into tiles, seamlessness fixed offline) | 1 | 2 | **4** |
| MVP | Character (only **after** decision 1): reference + parts sheet | 2 | 1.5 | **6** |
| | **MVP subtotal** | | | **43** (37 without character) |
| **B** | Remaining unique plates (41 − 6 MVP = 35) | 35 | 1.4 | **98** |
| B | Sprite sheets: birds B, boats B, land B, land C, air | 5 | 1.4 | **14** |
| B | FG kit sheet 2 (wooden pier, iron railing, terrace, modern promenade, regolith) | 1 | 1.5 | **3** |
| | **Tier B subtotal** | | | **115** |
| **C** (optional) | Own plates for the 6 reused themes (antik, bursa, fetih, lale_devri, dijital, metropol) | 6 | 1.4 | **17** |
| | **Total MVP + B** | | | **≈ 158** (≤ about 200 left; about 40 buffer) |
| | **Total incl. C** | | | **≈ 175** |

- If the real balance is lower, cut tier B first by extending plate reuse within families (for example, 4 J themes → 2 plates with tint variants) and tag the cut themes "pixel fallback for now".
- 0 credits: all flags, smoke, shimmer, windows, sun, stars, the paper ball, confetti, masks and the placeholder puppet (code).
- Unknown cost: `remove_background` (estimate before use).
- Each generation batch is run by the main session with a Haiku helper via Higgsfield MCP (agy has no MCP). It is logged in a credit ledger (`v3/rev/KREDI_KAYDI.md`, created by that task).
- Prompt rules for every gen: the `s4_kagit.png` style reference; "handmade paper-cut diorama, layered cardstock with torn deckled edges, visible paper fibre, soft drop shadows between layers"; no text or letters; the key colour exact; the same light direction (warm side light from the left for plates, matching UI top-left).

---

## 9. Phased implementation

Rules for all tasks:
- `style.css`, `ui/question.js` and `scenes/core.js` are shared, so tasks touching them run **sequentially**. `style.css` and `question.js` are currently dirty in git; finish or commit the running UI2 work first.
- Do not touch v1/v2, `matcher.js`, `engine.js` or `data/`.
- **Tests that must stay green after every task:** `node tools/game_smoke.js`, `node tools/match_test.js`, `node tools/score_test.js`, `node tools/scene_smoke.js`, `node tools/scene_pick_test.js`, and `node tools/check.js --demo` (only the 2 known size errors allowed, which may only improve).
- Each UI task also needs:
  - screenshots at 375x812, 820x1180 and 1440x900 (menu, question mid-intro and settled, each tier result, summary, stats, one overlay, plus a reduced-motion set)
  - no console errors on `file://` **and** on the preview server
  - no horizontal scroll at 375
  - tap targets ≥ 44 px
- Per the user's agy rule, Sonnet-level tasks may be routed to the agy pipeline. The marks below are the required capability level.

| ID | Task | Owner files | Who | Acceptance |
|---|---|---|---|---|
| **F0** | Font fetch + glyph gate | `v3/fonts/*`, `tools/font_glyph_check.js` | Haiku (script written by Sonnet if needed) | all 14 Turkish glyphs present; specimen screenshot at 12/16/36 px; fonts ≤ 220 KB |
| **T0** | Offline tools: `tools/paper/key.js`, `slice.js`, `ssim.js`, `tools/asset_budget.js`, `tools/contrast_check.js`, `tools/diorama_pick.html` | `tools/paper/*`, `tools/*.js` (new only) | Sonnet | key a sample from `shots/ai_bg/stiller/s4_kagit.png` regions; SSIM ≥ 0.95 at the chosen q; contrast script prints all pairs |
| **P1** | Paper UI skin: tokens (1.3), textures (placeholder CSS noise until 8.2 textures exist), `ui/paperkit.js` masks and shadows, fonts swapped, `.pane/.btn` → paper; retire Pixelify in UI | `style.css`, `index.html` (font + script tags only), `ui/paperkit.js` | Sonnet | contrast_check passes; Turkish glyph screenshot; all tests green; old theme B selector removed or left inert |
| **P2** | Diorama renderer: `scenes/diorama.js`, `scenes/paper_manifest.js`, core.js `setRenderer` + `onFrame`, layers L0-L8, era pan with torn edge, preload/decode/cache, fallback chain, reduced motion. Placeholder plate = keyed test from existing images until MVP plates arrive | `scenes/diorama.js`, `scenes/paper_manifest.js`, `scenes/core.js`, `index.html` (script tags) | Sonnet | `?bg=pixel` gives the old look exactly; a missing plate falls back without error; scene_smoke + scene_pick_test green; perf trace shows no frames > 20 ms during the pan; works from file:// |
| **G1** | Timer arms after unfold: `introPending`, `actions.cardReady`, `timer:armed`, resume safe | `game.js`, `tools/game_smoke.js` | Sonnet | new smoke cases (cardReady shortens deadline; headless still times out; resume adds no delay); all tests green |
| **P3** | Paper ball: `ui/motion.js`, `ui/paperball.js` (mesh, ball, unfold, crumple, tear), question.js integration (hidden `.qcard`, swap, skip, fast mode, alternate sides), sound.js events + `vol` arg | `ui/motion.js`, `ui/paperball.js`, `ui/question.js`, `sound.js`, `style.css` | Sonnet | timing within ±40 ms of 5.3 (performance marks logged under `?debug`); DOM text never transformed (assert in debug: computed transform of `.qcard .prompt` is `none` at every intro frame); skip works with key, click and tap; reduced motion = fade; timer bar full until `timer:armed` |
| **S1** | Paper SFX sourcing (5 files) + KAYNAK.md | `sound/*.mp3`, `sound/KAYNAK.md` | Haiku (earshot rank/measure) | loudness within ±2 dB of `ui_click`; licence recorded; ≤ 25 KB each |
| **A1** | **MVP generation** (user-gated): balance check → plates ×6, FG kit 1, sprites ×4, textures → key/slice/encode → manifest entries via the picker | `img/paper/*`, `scenes/paper_manifest.js`, `rev/KREDI_KAYDI.md` | Main session + Haiku (MCP calls, ffmpeg runs) | asset_budget passes; SSIM gate; no key-colour fringe visible at 200% zoom; spend ≤ approved budget |
| **P4** | Result slip, tier stamp, split-flap score, chart strips, needle skin, confetti, progress holes, era ribbon | `ui/question.js`, `ui/tiers.js`, `ui/charts.js`, `style.css` | Sonnet | every tier screenshot; reduced-motion set; tests green |
| **P5** | Menu board, overlays as sheets, stats notebook, passport summary, postcard share, logo (per decision 4), screen paper-slide transitions | `ui/menu.js`, `ui/overlay.js`, `ui/screens.js`, `ui/logo.js`, `style.css` | Sonnet | screenshots of all screens at 3 sizes; focus trap and Esc intact; tests green |
| **P6** | Puppet rig: `scenes/puppet.js` + code SVG placeholder rig + poses + `react(tierId)`; hide the pixel walker in paper mode | `scenes/puppet.js`, `scenes/diorama.js` | Sonnet | walk/think/happy/shrug visible in screenshots; swap rig via manifest without code change |
| **A2** | Tier B generation (user-gated) + manifest authoring for all 41 plates | `img/paper/*`, `scenes/paper_manifest.js` | Main + Haiku | every one of the 47 theme ids resolves to paper or an explicit fallback; asset_budget passes |
| **Q1** | QA sweep: 3 sizes × all screens, reduced motion, file:// in Chrome + Firefox, perf trace, 1 full daily route played by hand | `rev/QA_DIORAMA.md` | Haiku | report with screenshot list; no console errors |
| **D5** (stretch) | TAM paper-plane outro; passport page-turn polish | `ui/paperball.js`, `ui/screens.js` | Sonnet | as P3 |

Order: F0 ∥ T0 → P1 → G1 → P2 → P3 (+S1 in parallel) → [user approves] A1 → P4 → P5 → P6 → [user approves] A2 → Q1.
P1-P3 deliver the full paper feel with **zero credits**: placeholder plates come from keyed existing images, and the ball, masks and puppet are code.

---

## 10. Open decisions (for the user)
1. **Character:** what the main character should be. The cat stays a test. Until decided, a code-drawn paper explorer placeholder is used, and the rig layer is swappable either way.
2. **Budget and resuming Higgsfield:** approve tier MVP (≈ 37 credits, 43 with character) after a real balance check. Tier B (≈ 115) is a separate approval.
3. **Ball intro length:** full intro (≈ 1.6 s) on every question, or full on Q1 of each leg and fast (≈ 0.8 s) afterwards (recommended), plus a menu setting "Animasyon: Tam / Hızlı / Kapalı".
4. **Logo:** keep the Pixelify pixel logo (a nod to the old look) or move to a paper-cut layered logo in the display font (recommended for consistency).
5. **Display font:** Fraunces (storybook serif, recommended) vs Baloo 2 (rounded, playful), shown side by side after the glyph gate.
