# DIORAMA_PLAN v2: everything in the game is paper (v3)

Status: PLAN ONLY (revised 2026-11-29, v2). Nothing has been built or generated. Higgsfield runs only when the user starts a batch. Ready prompts are in `v3/rev/DIORAMA_PROMPTS.md`.

Style reference: `v3/shots/ai_bg/stiller/s4_kagit.png` (Higgsfield job 23e84cb8). It is handmade paper layers with torn and deckled edges, visible fibre and soft shadows between layers, in a dusk palette.

User decisions in v2:
- (1) The walking road sits in the **vertical middle** of the screen. The question card is at the top, the answer input at the bottom.
- (2) The main character is a **polished seyyah (traveller) cat**.
- (3) Generated stop-motion frames are welcome. Credits are no longer a constraint; quality and frame consistency are.
- (4) **Everything is paper**, including the logo.
- (5) The display font is **Baloo 2**.
- The frontend-design skill (`.claude/skills/frontend-design/SKILL.md`) governs all of this work.

Supersedes:
- `UI2_PLAN.md` line 8 (640x360, 32-48 colours, `pixelated`, ≤ 90 KB per era). It is **retired** and must not be re-applied.
- Plan v1's bottom-road layout, its sky keying, and its 250-credit tables.

---

## 0. Design stance (frontend-design pass)

**Subject:** a Turkish daily quiz where a traveller cat walks through 47 moments of history, from Göbekli Tepe to Mars. The player answers in free text and gets ranked by how popular the answer is. **Audience:** Turkish adults playing a daily game on PC and phone. **Primary job of the screen:** read one question, type one answer, and enjoy the journey in between.

**Where the boldness goes (one place):** the **middle band**. The cat walks a paper road through a living paper diorama, and questions literally get **thrown into the world** as crumpled paper balls. Everything around that stays quiet: a small set of paper materials, no decorative motion that is not answering the player or the journey.

**Defaults we deliberately avoid** (from the skill's calibration list):
- *Flat cream page + serif display + terracotta accent.* Paper here is **textured, layered, shadowed cardstock**, never a flat cream fill. The accent is **İznik cobalt + saffron**, taken from the tiles and lamps of the scenes, not clay or terracotta. The display face is **Baloo 2**, a rounded, hand-cut-feeling sans, not a high-contrast serif.
- *All-caps labels and buttons.* Buttons and labels become sentence case: "Geç", "Sonraki soru", "Turu bitir", "Menüye dön", "Devam et". The only caps allowed are on **rubber stamps** (tier words), because real stamps are caps; that is the vernacular, not chrome.
- *Meta strings joined with middle dots* ("A · B · C"). Mode and era are shown as two separate paper labels instead.
- *Fade-and-slide on everything, hover motion on every card.* There is one orchestrated moment (ball → card) and responsive feedback only. Mode tags don't swing on hover; the logo doesn't idle-spin.
- *Identical rounded cards with the same grey shadow.* Hierarchy comes from **paper weight and layering**: a thick card, a thin slip, a sticky note and a stamp each have a different edge, thickness and shadow depth.

**Base palette (named; full tokens in 1.3):**
| Name | Hex | Role |
|---|---|---|
| Kâğıt (cardstock) | `#f2e6d0` + fibre texture | card surfaces; never shown as a flat fill |
| Mürekkep (ink) | `#2a1d14` | all text on paper |
| Çini (cobalt) | `#1f4f8f` | primary actions, focus, the player's own marks |
| Safran (saffron) | `#e3a526` | highlights, compass, streak, TAM |
| Kraft | `#b98d58` | strips, tags, timer ribbon, neutral chart bars |
| Akşam (dusk board) | `#2c2035` | backing board, scrims, text-on-dark surfaces |

---

## 1. Screen layout: the middle road band (new, governs everything)

### 1.1 Three bands
```
desktop 1440x900                         phone 375x812 (no keyboard)
+--------------------------------------+ +-----------------------+
| [mode][era]          (score tag) ooo | | [mode][era]  (score)  |  top bar 48-56 px
|  +--------------------------------+  | | +-------------------+ |
|  |  QUESTION CARD (centered, max  |  | | |  QUESTION CARD    | |  TOP band
|  |  720 wide, prompt ≤ 3 lines)   |  | | |  prompt ≤ 3 lines | |  (card + under-sheet)
|  |  ~~~~~~~ timer ribbon ~~~~~~~  |  | | |  ~~~ ribbon ~~~   | |
|  +--------------------------------+  | | +-------------------+ |
|   sky / skyline / landmarks          | |  skyline              |
|========== ROAD  (cat walks) =========| |===== ROAD  (cat) =====|  MIDDLE band (always visible)
|   calm foreground (quay, plaza,      | |  calm foreground      |
|   water, low detail, darker)         | | +-------------------+ |
|  +--------------------------------+  | | | answer input   [↵]| |  BOTTOM band (dock)
|  | answer input              [↵]  |  | | | Geç               | |
|  +--------------------------------+  | | +-------------------+ |
+--------------------------------------+ +-----------------------+
```
- Alignment: everything is **centered on one vertical axis**: card, road focal point, cat and dock. The cat walks *along* the axis and stops on it.
- CSS: `#app` becomes a 3-row grid `grid-template-rows: auto minmax(var(--band-min), 1fr) auto`. The middle row is **empty UI space**; the diorama behind it is fixed and positioned so the plate's road line sits at the middle row's centre.
- Variables written by `diorama.js` on resize and on `visualViewport` resize:
  - `--road-y`: px from the top of the viewport to the road centre, the middle row's centre.
  - `--band-h`: the middle row's height.
- Tokens: `--band-min` is 160 px desktop and 132 px phone. The cat's height is 0.62 × `--band-h`, clamped 84-190 px. The cat's feet sit at `--road-y + 0.18 × band-h`.

### 1.2 Placing the background so the road lands in the band
- Every plate is composed with the **road at 50-58% of the image height**. Above it is the scenery (landmarks 18-50%, sky 0-30%); below it, 62-100%, is calm, darker, low-detail foreground under the dock.
- Fit: the plate is scaled to **cover**, then translated vertically so that `plate.roadY × scaledHeight` equals `--road-y`.
- The plate needs **overscan**: 12% extra calm sky on top and 12% extra calm foreground at the bottom. These come with the panorama outpaint (3.3), so very tall phones and ultra-wide screens never show an edge.
- Horizontal: the plate is a wide panorama (3.3). Its x offset follows the walk.

### 1.3 Short viewports
| Viewport height (CSS px) | Behaviour |
|---|---|
| ≥ 760 | full layout: prompt 36 px, card padding 24 |
| 620-759 | compact: prompt 30 px, max 3 lines, card padding 16, top bar folds into the card's top edge (mode/era labels sit on the card), dock 56 px |
| 520-619 (landscape laptops at zoom, small phones) | tight: prompt 26 px, max 3 lines, then smaller; the hint (i) is hidden behind a tap; `--band-min` 112 |
| < 520 (landscape phone) | **band yields**: card and dock get priority. The road band shrinks to ≥ 72 px and the cat scales down. Below 72 px the cat moves into a 56 px **vignette sticker** on the card's top-left corner, still animated, and the scene stays as backdrop |

Rule: the card and dock **never overlap the road line**. If the content cannot fit, the band shrinks first, then the card typography steps down, then the vignette mode is used.

### 1.4 Mobile keyboard
- Listen to `visualViewport` `resize`/`scroll`. When the keyboard opens, the dock sticks to the top of the keyboard (`bottom = innerHeight - vv.height - vv.offsetTop`).
- The layout is recomputed against `vv.height`. A 375x812 phone with the keyboard open leaves about 420-460 px: top bar 48 + card ~180 + band ≥ 110 + dock 64 fits, so **the band is kept**, smaller.
- If `vv.height < 400`, use the vignette mode from 1.3 while typing. After submit, the result phase usually closes the keyboard (blur is done on result), so the band returns for the cat's reaction.
- Never `scrollIntoView` the input. Set `interactive-widget=resizes-content` in the viewport meta (Chrome Android). iOS uses the `visualViewport` path.

### 1.5 Result and analysis without hiding the cat
| Phase | Top band | Middle band | Bottom band |
|---|---|---|---|
| Question | question card | cat walks/thinks; scenery alive | answer input + "Geç" |
| Result | the card becomes the **result slip**: the tier stamp lands on it; it shows your answer, the target and the points | **cat reacts** (happy/shrug), always visible: this is the payoff | the dock is replaced by the **analysis sheet**: chart strip (≤ 220 px desktop, ≤ 170 px phone) + "Sonraki soru" |
| Chart expanded ("Tüm cevaplar") | slip stays | **covered on purpose**: the analysis sheet slides up over the band as a full paper sheet; the cat is hidden behind it | sheet |
| Leg summary / day end / stats / help / share | full paper sheets (modal) over a dusk scrim; the band is covered, and that is fine outside play | | |

The default result chart is **compact**: the top 5 bars plus the player's bar, horizontal paper strips. The long list is behind "Tüm cevaplar", so the band stays visible in the common case.

---

## 2. Art direction

### 2.1 Materials (only these; hierarchy = weight)
| Material | Thickness / shadow | Used for |
|---|---|---|
| **Thick cardstock** | 2 layers, `--z2`, deckle edge | question card / result slip, sheets |
| **Thin slip paper** | 1 layer, `--z1`, cut edge | answer strip, list rows, chart sheet |
| **Kraft** | `--z1`, torn edge | timer ribbon, mode/era labels, progress strip, neutral bars, menu board |
| **Construction paper** (cobalt, saffron, tier colours) | thick, `--z2`, cut edge with slight wobble | buttons, stamps' fills, tier bars, ribbons |
| **Sticky note** (`#f4dc74`) | `--z1`, slight rotation | confirm prompts, toasts, hints |
| **Dusk board** | flat | scrims, sheet backings, passport cover |

- Textures: 4 tileable WebP swatches at 512², about 30 KB each (cardstock, slip, kraft, board). They are generated once (DIORAMA_PROMPTS (e)), or a CSS noise placeholder is used until then.
- Under text, texture luminance must stay within ±4%; if needed, lighten with an 85% overlay.
- Edges: code-generated SVG masks in `ui/paperkit.js`, seeded and cached per size. Presets: `deckle` ±1.5 px, `torn` ±4 px, `cut` ±0.5 px.

### 2.2 Light, shadow, depth
- One UI light from the **top-left**; shadows fall down-right, tinted `--shade #3b2533`, never black.
- Depth tokens:
  - `--z0`: `0 1px 0 shade/40`
  - `--z1`: `1px 2px 0 shade/35, 2px 4px 6px shade/20`
  - `--z2`: `2px 3px 0 shade/35, 4px 8px 14px shade/25`
  - `--z3`: `3px 5px 0 shade/30, 8px 16px 24px shade/25`
  - `--z4`: `4px 8px 0 shade/25, 14px 28px 40px shade/30`
- Masked elements use a sibling `.paper-shadow` with the same mask and a **static** blur. The wrapper carries the transforms. Never animate `filter`, `box-shadow` or `mask`. To lift an element, cross-fade the opacity of a pre-built deeper shadow.
- Thick cardstock has 1 under-sheet peeking 3-5 px at ±0.6°.

### 2.3 Tokens
**Stable UI (all eras):**
| Token | Hex | Notes |
|---|---|---|
| `--paper` | `#f2e6d0` | always with texture |
| `--paper-hi` | `#fbf4e6` | answer strip |
| `--paper-lo` | `#e2d0ae` | under-sheets, dividers |
| `--kraft` / `--kraft-lo` | `#b98d58` / `#8f6a3e` | |
| `--ink` / `--ink-soft` | `#2a1d14` / `#5a4636` | ink about 13:1 on paper; ink-soft must be verified ≥ 4.5:1 |
| `--cini` / `--cini-hi` | `#1f4f8f` / `#2d66b0` | primary button fill (text `--paper-hi`, verify ≥ 4.5:1), focus ring 3 px + 3 px offset, player marks |
| `--safran` | `#e3a526` | decoration and TAM fill (ink text on it), never text on paper |
| `--board` / `--on-board` | `#2c2035` / `#f6ecd8` | |
| `--sticky` | `#f4dc74` | |
| `--shade` | `#3b2533` | alpha variants `/20…/40` |

**Tier colours** (text ink on paper / stamp fill with ink text):
| Tier | Text ink | Stamp fill |
|---|---|---|
| tam | `#7f560c` | `#e3a526` |
| cokyakin | `#2f6b2c` | `#9fd39a` |
| yakin | `#1f4f8f` | `#9fc0ec` |
| uzak | `#9a4620` | `#f0a673` |
| zayif | `#9a2f2f` | `#ec9a9a` |
| pas / sure | `#645649` | `#cfc3b3` |

`tools/contrast_check.js` must pass: ≥ 4.5:1 body, ≥ 3:1 for 24 px bold. The values are starting points.

**Per-era scene tokens** (no UI text uses them): per family, a `tint` filter class for sprites, `--glow` (window/lamp colour), `--haze` and `--ribbon` (the era label stripe). Their values are sampled from each finished plate by hand (picker tool, 3.7), not invented up front. Plates carry their own painted paper sky (3.3), so v1's code-gradient sky table is dropped.

### 2.4 Every element is paper
| Element | Paper object |
|---|---|
| **Logo** | "Pusulla" in Baloo 2 800, **cut from 3 stacked papers**: cobalt over saffron over kraft, offsets 2/4 px, each with its fibre texture via `background-clip:text` and its own torn-edge feel from the stroke layer. A paper **compass rose emblem** (AI-generated paper cut-out, no text) sits on a brass brad. The pixel logo is retired |
| **Menu** | kraft map board. Mode **tags** pinned with brads (no hover swing; press only). "Oyna" is a thick cobalt construction-paper button. The diorama with the cat idling on the road stays visible in the middle band |
| **Question card** | thick cardstock, deckled; arrives as a crumpled ball (5) |
| **Answer input** | thin slip strip glued on the dock board; pencil underline; cobalt caret; square cobalt "↵" paper button |
| **Timer** | kraft ribbon along the card's bottom edge, shrinking with `scaleX` from the right; last 5 s turns `--zayif` ink red with one 1.5° wiggle per second |
| **Score** | kraft tag on a string at top-right, with split-flap paper digits |
| **Progress** | 5 punched holes in a kraft strip; each answered hole is filled with that tier's stamp colour |
| **Mode / era** | two separate torn kraft labels (no dot-joined string); the era label has a `--ribbon` stripe |
| **Geç** | small paper flag button, sentence case |
| **Result** | the card flips into a **result slip** (a receipt-style thin sheet slides out from under it); **rubber stamp** with the tier word |
| **Analysis chart** | a slip sheet with horizontal **cut paper strips** (torn right ends). Kraft for others, tier colour for the player, cobalt outline marks "Sen". The axis is a pencil line, labels in ink |
| **Compass needle** | paper needle on a brass brad |
| **Leg summary / day end** | **passport** pages; each leg is a postage stamp with the era name and points |
| **Overlays** (help, about) | thick sheets sliding up over the dusk scrim; 44 px paper-tab close; Esc and focus trap as today |
| **Stats** | lined notebook sheet; histogram of paper strips; cobalt pencil "Sen" marker; 4 index cards |
| **Share** | a postcard: the front is the result grid, the back has "Kopyala" and "Paylaş" as equal buttons |
| **Confirm / toast** | sticky notes |
| **Focus** | cobalt 3 px ring, always visible |

### 2.5 Legibility rules
1. No text directly on a plate; text sits on paper, board or sticky notes only.
2. Body text ≥ 16 px; the smallest label is 12 px; Turkish casing via `toLocaleUpperCase('tr-TR')`, only for stamps.
3. Movers never cross the card or dock rectangles. They live in the scenery and road band.
4. Tier meaning is never colour-only: the stamp always carries the word.
5. A bottom scrim (calm foreground → board at 50%) sits under the dock; plates already keep their bottom calm.

---

## 3. Fonts
| Role | Font | Weights | Notes |
|---|---|---|---|
| Display (`--font-display`, single token) | **Baloo 2** (OFL, user-decided) | 600, 700, 800 | prompts, headings, logo, buttons, stamps, numbers (check `tnum`; else Atkinson 700 for numbers) |
| Body | **Atkinson Hyperlegible Next** (kept, İ verified) | 400, 700 | everything else |
| Accent (optional, sparing) | Caveat (OFL) | 600 | pencil notes only: "+12", "Sen". Drop it if the glyph gate fails |

- Pixelify Sans leaves the game entirely, including the logo.
- **Glyph gate (task F0):**
  - Fetch via the Google Fonts CSS2 API with a generic modern browser User-Agent, taking the exact weights and only the `latin` and `latin-ext` woff2 files.
  - `tools/font_glyph_check.js` parses the cmap (a browser `document.fonts.check` page is the fallback). It requires U+0130 İ, 0131 ı, 015E/015F Ş ş, 011E/011F Ğ ğ, 00C7/00E7 Ç ç, 00D6/00F6 Ö ö, 00DC/00FC Ü ü, 00C2/00E2 Â â.
  - Specimen "İSTANBUL Iğdır Şişli Çorum Ödemiş Üsküdar" at 12, 16 and 36 px.
- Files go in `v3/fonts/` with `OFL-*.txt`. Use `@font-face` + `unicode-range` like the existing Atkinson blocks, with `font-display: swap`. Verify preload on `file://` in Chrome and Firefox; drop the preload tags if they warn. Fonts total ≤ 220 KB.
- Scale (desktop / ≤ 480):

  | Token | Desktop | ≤ 480 |
  |---|---|---|
  | `--fs-hero` | 44/1.05 | 34 |
  | `--fs-prompt` | 36/1.15 | 28 (Baloo 2 700) |
  | `--fs-h1` | 28/1.2 | 24 |
  | `--fs-h2` | 20/1.25 | 18 |
  | `--fs-body` | 16/1.5 | 16 |
  | `--fs-sm` | 14/1.45 | 14 |
  | `--fs-xs` | 12/1.3 | 12 |
  | `--fs-note` (Caveat) | 22 | 22 |

- The prompt's measure is ≤ 34 characters per line at 36 px within 720 px, so it stays under the 80-character limit.

---

## 4. Scene: layers, motion, quality

### 4.1 Architecture (unchanged from v1)
- New DOM renderer `scenes/diorama.js`, using `<img>`/`<div>` layers at full resolution and animating only transform/opacity.
- `scenes/core.js` keeps `pick`, `PICK_BY_YEAR`, `setScene`, `stroll`, `walkTo`, the walk timing, and the visibility/reduced-motion handling. It gains `S.setRenderer('paper'|'pixel')` and `S.onFrame(fn)` with `{t, cur, walk:{fromId,toId,dir,p,pan,stroll}|null}`, and skips `paint`/`paintPan` in paper mode.
- The pixel engine is the fallback: no manifest entry, a plate not decoded within 250 ms, `?bg=pixel`, or `config.BG_MODE='pixel'`.
- `body[data-bg]` switches the CSS. `scenes/walker.js` is hidden in paper mode.

### 4.2 Layer stack (back → front, all in `#diorama`)
| # | Layer | Source | Motion |
|---|---|---|---|
| L1 | **Panorama plate** (painted paper sky + skyline + road + calm foreground) | AI plate, outpainted wide (4.3) | x follows the walk; never drifts on its own |
| L2 | Far clouds | cloud sprites | slow drift 4-10 px/s, only within `cloudBand` (above the skyline, so no occlusion is needed) |
| L3 | Scenery movers | ferries, boats, caravans, birds behind, far cars | own speeds + parallax 0.6 |
| L4 | Code life | flags, smoke, water shimmer, lit windows (manifest points) | CSS keyframes, transform/opacity |
| L5 | **Cat** (road line) | stop-motion frames (5) | walk / idle / think / react |
| L6 | Near movers | gulls crossing, a passer-by cart on the road (rare) | own speeds |
| L7 | Bottom scrim | gradient | static |

Why the sky is no longer keyed (change from v1): credits are not a constraint now and quality is the priority. A painted paper sky avoids key-colour fringing on fibrous edges and keeps the sunset light consistent with the reflections. Clouds are confined to the upper sky band, as hanging paper clouds in a real diorama would be. Plates are generated **without clouds**, and clouds come back as moving sprites.

### 4.3 Plates as wide panoramas (no tiling, no strip kit)
1. Generate the base plate at 16:9 with the composition rules in 1.2 and no movers (DIORAMA_PROMPTS (c)).
2. **Outpaint** left and right with Higgsfield `outpaint_image` (check model and cost with an estimate first) to about **3× width**: about 8000x1520 in 2 steps per side. Also outpaint 12% top and bottom (overscan). Outpaint keeps the original pixels, so the centre stays exactly as approved.
3. QA the seams at 100% (paper fibre direction, road perspective, light). Re-roll a failed side only.
4. Ship as `img/paper/<id>.webp` (height 1200, width about 6300) and `<id>_s.webp` (height 720) for ≤ 640 px or `saveData`. Very wide WebP is fine (WebP max side is 16383).
- Within an era, `stroll` pans the plate by about 0.3 viewport widths per question in the walk direction while the cat walks in place on the road line. The plate wraps by reversing direction at the panorama ends. Movers keep their own world positions, so they pass naturally.
- Era change: the new panorama arrives as a **new paper sheet with a torn leading edge** (`mask-image` torn SVG + `--z3` shadow on the edge) sliding over the old one at road speed; the old sheet leaves underneath. Duration = `walk.dur`, smoothstep as today. The cat keeps walking through the change. v1's column alpha-ramp `paintPan` stays only in the pixel fallback.

### 4.4 Movers: production and technique
| Item | Produce | Animate |
|---|---|---|
| Clouds (6 shapes) | AI sheet on a flat key colour, keyed offline | x drift, wrap; tint per era via a static CSS filter class |
| Birds (gull, pigeon, crow, ibis, vulture, parrot) | AI sheet: 3 flap frames each | `steps(3)` background-position at 8 fps; sine path via one rAF loop |
| Boats (vapur, kayık, yacht, felucca, reed boat, trireme, galley, longship, carrack, steamship, warship) | AI sheets, side view | x along `waterBand` + bob ±1.5 px / ±0.6°; `scaleX(-1)` for direction |
| Land (cart, chariot, camel caravan, rider, carriage, tram, 50s car, 80s car, bus, modern car) | AI sheets | x along `roadLine` or far roads; rare on the main road so the cat's band stays clean |
| Air (biplane, airliner, drone, kite, rocket, rover) | AI sheet | long rare paths (≥ 45 s apart) |
| Flags, smoke, water shimmer, lit windows, stars | **code** (SVG paper shapes, glow images) | CSS keyframes |

**Keying pipeline** (`tools/paper/key.js`, Node + ffmpeg, no Python):
- The key is `#00FF00` for warm or cream subjects (the cat, clouds, boats) and `#FF00FF` for green subjects (trees, parrots).
- `colorkey` → alpha `erosion` 1 px → alpha `gblur 0.6` → `alphamerge`.
- Despill: green uses ffmpeg `despill`. Magenta uses a Node pass on raw RGBA from `ffmpeg -f rawvideo -pix_fmt rgba` that pulls edge pixels toward their opaque neighbours.
- Encode: WebP lossy alpha q82 / alpha_quality 90.
- First check (free) whether `gpt_image_2_6` can output a transparent PNG directly. If yes, skip keying. Higgsfield `remove_background` is the fallback for hard edges.
- `tools/paper/slice.js` finds connected alpha bounding boxes and writes the sprites plus `sprites.js`.

### 4.5 Families and MVP (47 theme ids)
| Family | Theme ids | Movers |
|---|---|---|
| A Bosphorus | bogaz | clouds, gulls, vapur, kayık, yacht, bridge lights C, flags C, shimmer C, windows C |
| B Neolithic / steppe | gobeklitepe, mogol | clouds, vultures/cranes, fire smoke C, riders (mogol) |
| C River & desert | ur_ziggurat, babil, misir, bagdat | sparse clouds, ibis, felucca/reed boat, camel caravan, lamps C |
| D Aegean antiquity | hattusa, truva, atina, antik | clouds, gulls, trireme/galley, banners C, smoke C |
| E Classical empires | roma, cin_seddi, maya | clouds, birds/parrots, chariot/cart, banners C, mist C |
| F Medieval Anatolia | ayasofya, selcuklu, bursa, fetih, hacli | clouds, pigeons, caravan, galley, flags C, lanterns C |
| G Sail & discovery | viking, kesif | clouds, gulls, longship, carrack, shimmer C |
| H Imperial East | yasak_sehir, tac_mahal, suleymaniye, lale_devri | clouds, birds, kites, kayık, lanterns C |
| I European revolutions | ronesans, abd_bagimsizlik, fransiz_devrimi | clouds, pigeons, carriage, tall ship, flags C |
| J Steam & iron | sanayi, tanzimat, londra, eyfel | sooty clouds, pigeons, steamship, horse tram, chimney smoke C, gas lamps C |
| K Wars & republic | canakkale, cumhuriyet, ikinci_dunya | clouds, gulls, steamer/warship, vintage car, biplane, flags C (Turkish flag) |
| L Mid-century & space | bm_newyork, uzay, ay_inisi, mars | 50s cars, rocket + smoke, stars C, Earth disc C, rover/drone (mars), dust clouds |
| M Neon late-20th | tokyo_80, berlin_duvari, dijital | 80s cars, train, neon flicker C, windows C |
| N Contemporary | silikon, kus_yuvasi, dubai, yeni_istanbul, metropol | modern cars/bus, airliner/drone, ferry (yeni_istanbul), windows C |

- **MVP = bogaz, gobeklitepe, misir, roma, cumhuriyet (1930 Istanbul) and one space plate.** The space plate maps to `uzay` if the reference shows a launch site and to `ay_inisi` if it shows the Moon landing; look at reference 00204ff3 first. These are the eras with existing re-composable references.
- With credits unconstrained, **all 47 themes get their own plate** (v1's reuse list is dropped). Reuse remains a fallback only if a plate fails QA twice.

### 4.6 Weight and loading
| Asset | Size | Format | Weight |
|---|---|---|---|
| Panorama `<id>.webp` | about 6300x1200 | WebP q80, `-preset picture -compression_level 6` | 0.9-1.4 MB |
| Panorama `<id>_s.webp` | about 3800x720 | WebP q78 | 350-550 KB |
| Sprites | longest side ≤ 640 | WebP alpha q82 | 8-50 KB |
| Cat frames (atlas per pose, 5.4) | frame height 512 | WebP alpha q85 | walk atlas about 250-400 KB |
| Textures | 512² | WebP q80 | about 30 KB each |

- **Quality gate:** `tools/paper/ssim.js` (ffmpeg `ssim`) ≥ 0.95 against the source, plus a 1:1 fibre crop check by eye.
- `tools/asset_budget.js` limits: panorama ≤ 1.6 MB, `_s` ≤ 600 KB, sprite ≤ 80 KB.
- First paint is about 1.4 MB desktop and about 0.8 MB phone. The full game on disk is about 47 × 1.8 MB + about 3 MB ≈ **90 MB**, all lazy-loaded; acceptable for a web game, and this was confirmed as no longer a constraint. If it is ever hosted on a metered CDN, `_s` can serve everyone.
- **Preload:**
  1. Boot loads the current plate (`fetchpriority=high`) and the cat walk atlas.
  2. On `question:show`, the `PICK_BY_YEAR` neighbours and the next daily-leg era load in `requestIdleCallback` with `img.decode()`.
  3. The cache keeps at most 3 panoramas decoded (each about 30 MB RGBA at 6300x1200, so 3 is the cap). On phones it keeps 3 `_s` instead.
  4. Over 250 ms not decoded → pixel fallback, then a 200 ms cross-dissolve when ready.
- **Memory check:** Haiku QA confirms that Chrome task-manager memory stays under about 350 MB on desktop. If not, drop to 2 cached panoramas or tile the panorama into 3 `<img>` pieces and keep only the visible ones decoded.

### 4.7 Performance, reduced motion, fallback
- ≤ 12 animated movers on desktop and ≤ 7 on phones or `hardwareConcurrency ≤ 4`, plus code life. One rAF loop for movers and the cat. Pause on hidden tab, and during full-screen sheets on phones. Movers run at half speed while a question is open.
- No animated filter, shadow, mask or layout. Perf trace target: no frame > 20 ms during the ball intro or the era change.
- `prefers-reduced-motion`: static plate, clouds placed but still, no movers, cat in a still idle frame (no stop-motion loop), era change as a 200 ms cross-fade, and the ball replaced by a 120 ms fade.
- Fallback chain: paper plate → paper plate without movers (sprite error) → pixel scene. Console logs once with the theme id; never throws.

### 4.8 Manifest and authoring
- `scenes/paper_manifest.js` is a classic script (no fetch, which fails on `file://`). Per theme: `plate:{src, srcS, w, h, roadY, focalX}`, `bands:{cloud:[y0,y1], water:[y0,y1]|null}`, `roadLine`, `movers:[…]`, `flags`, `smoke`, `windows`, `glow`, `haze`, `ribbon`, `tint`.
- `tools/diorama_pick.html` is a static picker: load a plate, click to set roadY, bands, flags, smoke and windows, sample the glow and ribbon colours, and copy the JS snippet.

---

## 5. Character: the seyyah cat

### 5.1 Design target
A polished traveller cat, more crafted than s4. Specifics are in DIORAMA_PROMPTS (a):
- Silhouette readable at 90 px: a clear hat shape, a scarf tail and a tail curl.
- Ottoman-era travel cues: a wide-brim felt hat or a fez-like cap option, a long travel coat (cepken/yelek) with tile-pattern trim in cobalt, a satchel with a rolled map, a brass compass on a chain, a walking staff optional (staff is off by default; it complicates the walk).
- Built from clearly separable paper pieces.
- 2 design variants to choose from.

### 5.2 Animation production: options compared (honest)
| Option | Frame-to-frame consistency | Motion quality | Main risks |
|---|---|---|---|
| Per-frame full poses (one generation per frame, design as reference) | **Low-medium**: hat buckle, stripe count, scarf side, coat trim and scale drift between generations | good poses | visible "boiling" beyond charm; per-frame keying edges differ; needs heavy QA and many re-rolls |
| **Pose sheet** (one generation = a whole cycle in a grid, design as reference) | **Medium-high**: one render pass keeps the palette, light and details consistent within the sheet | good; the model draws a coherent cycle | uneven cell spacing or scale; a wrong limb in 1-2 cells; cells touching (fixable by spacing in the prompt and re-rolls) |
| Cut-out puppet rig (one parts sheet + code rotation) | **Perfect** (the same pixels every frame) | stiff unless animated carefully; joints can show | pivots by hand; AI parts sheets need 1-3 tries to get clean separated parts |
| Video generation + frame extraction (image-to-video of the cat walking in place on key colour) | **High temporally**, but the identity drifts slowly over seconds | the most natural motion | camera drift or zoom; motion blur smears paper texture; compressed video makes keying worse; loop point mismatch; side-view walk-in-place is hard to prompt |

**Recommendation: pose sheets as the primary method, with a small rig for micro-motion, and a video test as a side experiment.**
1. **Walk:** one sheet of **8 frames** (4×2 grid, the same scale, feet on one baseline drawn as a faint guideline), played at **10 fps**, held on twos. The small inter-frame variation reads as **stop-motion** on purpose; that is the papercraft vernacular. Generate 3-4 candidate sheets and pick the best, or mix cells from the same sheet only (never across sheets).
2. **Think, happy, shrug:** one sheet each with 4 cells (think: 2 boil frames + 2 head-tilt; happy: crouch, jump, apex, land; shrug: neutral, rise, hold, fall). **Idle:** 3 boil frames of the neutral pose.
3. **Rig assist (code):** a 2 px breathe and a small sway on the held frames; scarf flutter is a separate keyed scarf piece on the walk only if the sheet lacks it. This keeps idle alive without new frames.
4. **Side experiment (1 try):** image-to-video from the chosen design walking in place on green, 4-5 s, extract 10 frames and compare in QA against the pose sheet. Adopt it only if it wins on the QA below.
- Direction: the cat faces right. Walking left uses `scaleX(-1)`, which swaps the compass hand; that is accepted in paper puppetry. Generating a left-facing set is optional later.

### 5.3 Consistency QA (mandatory for every frame set, `tools/paper/frame_qa.js` + human check)
Automatic checks (Node on raw RGBA via ffmpeg). Each frame is cropped to its alpha bounding box, then registered by the **foot baseline** (lowest opaque row) and the **torso centroid**.

| Check | Pass |
|---|---|
| Height variance (bbox height excluding tail and scarf, via the top-of-hat row to the baseline) | ≤ 3% across the set |
| Baseline after registration | ≤ 2 px at 512 px frame height |
| Torso-centroid horizontal jitter (walk) | ≤ 6 px |
| Palette: mean Lab of 4 named regions (fur orange, coat, scarf, hat; sampled with fixed masks drawn once on frame 1) | ΔE ≤ 6 vs frame 1 |
| Key-colour fringe: green/magenta-dominant pixels in the alpha 1-254 edge ring | < 0.5% of edge pixels |
| Total opaque area variance | ≤ 8% (catches missing limbs or tail) |

Human check, by **Haiku-generated** artefacts and a **user** look:
- A contact sheet of all frames in a row plus an animated WebP/GIF loop at 10 fps at 100% and at the in-game size (120-190 px).
- Checklist: hat buckle side, scarf side, stripe count on the tail (± 1), compass hand, coat trim pattern, eye shape, no extra limbs.
- A frame failing any check is regenerated, or the whole sheet is.

### 5.4 Runtime
- `scenes/cat.js` uses per-pose atlases (`img/paper/cat_walk.webp` + `cat_frames.js` with frame boxes and registration offsets).
- Drawn as one `<div>` whose `background-position` steps per frame, plus a wrapper for breathe/sway transforms and a static contact-shadow ellipse (paper-shade) under the feet.
- API: `PUSULLA.scene.cat.pose('walk'|'idle'|'think'|'happy'|'shrug')`, `.react(tierId)`; `walker.react(tierId)` maps to it.
- Behaviour:
  - Question phase: walk during `stroll`, then **think** (looking up at the card).
  - Result: TAM / cokyakin → happy; yakin → idle + a small nod (rig); uzak / zayif / pas / sure → shrug.
  - Era change: walk throughout.
- Swappable: a new character = new atlases + `cat_frames.js`; no code change.

---

## 6. Signature interaction: the crumpled paper ball

### 6.1 Technique (unchanged choice: canvas 2D mesh)
| Option | Verdict |
|---|---|
| CSS 3D facets | reads as origami, not crumple; seams |
| Pre-rendered frames / video alpha | fixed resolution; no Safari alpha (WebM); can't carry the real question text |
| **Canvas 2D mesh** (`ui/paperball.js`) | **chosen**: resolution-independent, seeded unique balls, carries the question text in its texture, reversible for crumple and tear |

How it works:
1. 9×7 vertex grid (96 triangles). Crumpled state: vertices pulled to radius 0.16 × card width with seeded 3D jitter and neighbour folding.
2. The texture is an offscreen canvas holding the cardstock swatch, the deckle and the **question drawn with `fillText` in Baloo 2** after `document.fonts.ready`.
3. Per triangle: affine `setTransform`, `clip`, `drawImage`, a facet shade from the normal (light top-left, alpha 0-0.35), and crease strokes ∝ fold.
4. The flight uses a pre-rendered canvas of the crumpled state, so the handoff is pixel-identical.

**Crisp text:** the real `.qcard` sits in the top band from the start with `visibility:hidden`. At flat it swaps in the same frame (same texture and mask), and the DOM text then gets a 140 ms **opacity-only** fade. The DOM text node is never transformed.

### 6.2 Path and timing (normal mode; sides alternate L/R by question index)
- The ball comes from the screen edge **at road height**, as if thrown from off-screen along the cat's road. It arcs **up** into the top band and lands at the card's centre.
- It flies past the cat, and the cat's head follows it (think pose). The throw connects the three bands.

| t (ms) | Event | Easing | Sound |
|---|---|---|---|
| 0 | spawn off-screen at `--road-y − 20 px` | | `paper_throw` |
| 0-560 | flight: x to the card centre; y rises from the road to 80 px above the card centre (peak at 300), then drops onto the card position; rotate ±620° | x `cubic-bezier(.25,.6,.35,1)`; y up `(.2,.7,.4,1)` to 300, down `(.55,0,.8,.45)`; x and y on nested wrappers | |
| 560-620 | squash 1.14 / 0.86 | ease-out | `paper_bounce` |
| 620-780 | hop 30 px, +40°, 10 px drift to centre | out / in | |
| 780-880 | touch 1.05 / 0.95, damped wobble ±6° | `--ease-settle` | `paper_bounce` vol 0.5 |
| 880-1360 | **unfold** `u` 1→0, the canvas grows to card size | `--ease-paper` `(.22,.9,.28,1)` | `paper_unfold` |
| 1360-1460 | flatten pop 1.02→1 | `--ease-back` | |
| 1460 | swap to DOM `.qcard` | | |
| 1460-1600 | text opacity 0→1 | linear | |
| 1480-1720 | dock slides up 24 px | `--ease-out` | |
| **1600** | **timer arms** (`cardReady`), input focus | | |

- **Fast mode** (Q2+ of a leg by default; menu setting "Animasyon: Tam / Hızlı / Kapalı"): flight 320, single squash 60, no hop, unfold 300, text 100. Arms at about 800 ms.
- **Skip:** any key, click or tap jumps straight to the flat card and arms the timer. The keystroke is swallowed, not typed.
- **Reduced motion:** 120 ms fade, arms at 120 ms.
- **Short viewports / vignette mode:** the ball spawns from the screen edge at card height; same timing.

### 6.3 Timer arms after the unfold (`game.js`, task G1)
- Today `showQuestion()` (`game.js` about 943-986) sets the deadline and `startTimer()`. The resume path is at about 1399-1419.
- New behaviour:
  1. `showQuestion` sets `introPending=true` and `deadline = now + round + CARD_INTRO_MAX_MS` (default 2200).
  2. `actions.cardReady()` sets `deadline = now + round`, clears `introPending` and emits `timer:armed`.
  3. Headless: without UI, the deadline simply includes the intro max, so `game_smoke` still terminates.
  4. **Resume:** `introPending=false`, and the stored deadline is used as is. The delay is never added twice. A resumed question shows the flat card with no ball.
  5. Answers while `introPending` are ignored.
  6. The timer ribbon shows full until `timer:armed`.
  7. New smoke cases cover `cardReady` shortening the deadline, the headless timeout and the resume path.

### 6.4 Outgoing
- After the result, on "Sonraki soru":
  - **Good tiers** (tam, cokyakin, yakin, uzak): the slip tucks under the card in 120 ms, the mesh **crumples** in 280 ms `(.5,0,.75,.3)` with `paper_crumple`, then the ball is **tossed down to the road** on the side the next ball will not come from. It bounces once on the road and rolls off-screen, 520 ms, and the cat may glance at it.
  - **Weak tiers** (zayif, none, timeout, pas): the card **tears** along a seeded jagged line; the halves rotate ±12° and fall behind the dock with gravity, 420 ms, with `paper_tear`.
  - **TAM (stretch):** the card folds into a paper plane and glides across the sky band, 800 ms.
- The next throw starts 200 ms into the exit. Fast mode is about 0.55×; reduced motion is a 120 ms fade.

### 6.5 Sound
- 5 new SFX: `paper_throw`, `paper_bounce`, `paper_unfold`, `paper_crumple`, `paper_tear`.
- Sourcing order: `ses_kutuphane` (index.json) → earshot free bank / freely licensed (logged in `sound/KAYNAK.md`) → ElevenLabs SFX with user approval.
- Each ≤ 25 KB mp3, loudness within ±2 dB of `ui_click` (earshot `measure`).
- `sound.js`: `sfx(name, gap, vol)`; events `card:throw`, `card:land {n}`, `card:unfold`, `card:out {kind}`, `stamp` (mapped to the existing tier sounds), `timer:armed` (resets the warn state, no sound).

---

## 7. Other motion (responses only, plus the journey)

Tokens (`style.css`, mirrored in `ui/motion.js` with `PUSULLA.motionScale` 1 / 0.55 / 0):
| Token | Value |
|---|---|
| `--dur-xs` | 90ms |
| `--dur-s` | 160ms |
| `--dur-m` | 280ms |
| `--dur-l` | 520ms |
| `--dur-xl` | 900ms |
| `--ease-out` | `cubic-bezier(.2,.8,.2,1)` |
| `--ease-in` | `cubic-bezier(.55,0,.8,.45)` |
| `--ease-back` | `cubic-bezier(.3,1.4,.5,1)` |
| `--ease-paper` | `cubic-bezier(.22,.9,.28,1)` |
| `--ease-settle` | `cubic-bezier(.34,1.25,.64,1)` |
| `--stagger` | 40ms |

| Moment | Effect | Timing |
|---|---|---|
| Screen change (menu ↔ play ↔ summary) | the new sheet slides up with a deckled top and `--z4`; the old one dims to 85%. The diorama **does not** change; it is the continuous world behind every screen | 360 ms `--ease-paper` |
| Overlay | sheet up / down | 320 / 220 ms |
| Era change | the panorama sheet slides (4.3); the era label on the card gets the new name with a small stamp-in | `walk.dur`; label 260 ms |
| Valid submit | pencil tick under the input (stroke-dashoffset) | 220 ms |
| Invalid | input shake ±3 px + red pencil scribble that fades; never a red box | 180 ms |
| Fuzzy confirm | sticky note pops at the input's right | 200 ms `--ease-back` |
| Tier reveal | **stamp** scale 1.6→1, rotation −6..+4°, ink-bleed ring, slip jolt 1 px; **the cat reacts at the same moment** | 260 + 200 ms |
| Score | split-flap digits | 120 ms per flip, 40 ms stagger, ≤ 600 ms |
| "+12" | Caveat note floats 16 px and fades | 600 ms |
| Chart strips | grow from the left, `scaleX` | 380 ms `--ease-out`, 50 ms stagger; the player's strip last, `--ease-back` |
| Progress hole | fills | 200 ms `--ease-back` |
| Timer warn | ribbon red + 1.5° wiggle per second (last 5 s) | 120 ms |
| Paper confetti | canvas, 24 / 14 scraps, flip via `scaleY` cos | 1400 ms; TAM and day end only |
| Button | press: translate 2 px + shadow → `--z0` (90 ms). Hover (pointer only): shadow cross-fades to `--z3`, no movement | 160 ms |
| Passport (day end) | page opens from the spine (the only UI 3D), stamps thump in | 520 + 160 ms stagger |
| Copy / share | a "KOPYALANDI" stamp on the postcard (button label "Kopyala" → stamp "Kopyalandı") | 260 ms |

Removed versus v1, by the skill: mode-tag hover swing, the logo's idle rotation, the era ribbon banner drop (the era label stamp-in replaces it).

---

## 8. Technical constraints (unchanged)
- No build step, classic IIFE scripts under `window.PUSULLA`, opens from `file://`, no runtime network.
- `file://` rules:
  - Manifests are `.js` (no fetch).
  - `drawImage` of `file://` images taints the canvas, so there is never any `getImageData` or `toDataURL` at runtime; all pixel work is offline in `tools/` with ffmpeg + Node.
  - `img.decode()` is fine.
  - Use `-webkit-mask-image` together with `mask-image`.
  - Verify font preload on file://.
- **WAAPI + `ui/motion.js`** (about 120 lines: seq/par/wait/cancelAll/scale). No GSAP: everything is transform/opacity sequences with promises and cancel. GSAP (free licence, vendorable) is reconsidered only if choreography outgrows this.
- The canvas work is plain 2D (ball mesh, confetti). No WebGL.

---

## 9. Assets and generation counts (credits no longer capped; still logged)
Every batch is run by the main session with a Haiku helper via Higgsfield MCP and logged in `v3/rev/KREDI_KAYDI.md` (prompt, job id, credits, chosen or rejected). The model is `gpt_image_2_6` at 16:9, 2k, quality high, about 2 credits per image. Outpaint cost is per estimate.

| Batch | Assets | Generations (incl. expected re-rolls) |
|---|---|---|
| **1a** cat design | 2 variants × 2 tries | 4 |
| **1b** cat animation | walk sheet ×4 candidates, think/happy/shrug/idle ×2 each, + 1 video experiment | 12 + 1 video |
| **1c** MVP plates | 6 plates × 2 tries + outpaint (≈ 3 calls per plate incl. top/bottom) | 12 + ≈ 18 outpaints |
| **1d** MVP sprites | clouds, birds A, boats A, land A, air (space) × 2 | 10 |
| **1e** paper materials | texture swatch sheet, compass emblem for the logo, ink-bleed stamp ring (optional) | 4 |
| **2** remaining 41 plates | 41 × 1.6 + outpaints | ≈ 66 + ≈ 120 outpaints |
| **2** remaining sprites | birds B, boats B, land B, land C | 8 |

- Totals are about 116 image generations + about 140 outpaints + 1 video. The user said credits are not a constraint; the log is still kept.
- **Order inside batch 1:** 1a, then the **user picks a design**, then 1b and 1c in parallel, then 1d and 1e. Prompts for 1a-1c are in `DIORAMA_PROMPTS.md`; 1d and 1e are sketched there as "next".

---

## 10. Phased implementation
- **Shared-file rule:** `style.css`, `ui/question.js` and `scenes/core.js` are touched sequentially. They are currently dirty in git, so finish or commit the running UI2 work first.
- Do not touch v1/v2, `matcher.js`, `engine.js` or `data/`.
- **Green after every task:** `node tools/game_smoke.js`, `match_test.js`, `score_test.js`, `scene_smoke.js`, `scene_pick_test.js`, and `check.js --demo` (only the 2 known size errors).
- **UI tasks additionally need:**
  - screenshots at 375x812, 375x812 with the keyboard (emulated via a reduced `visualViewport` height of 430), 812x375 landscape, 820x1180, 1440x900 and 1440x640
  - screens: menu, question mid-throw and settled, each tier result, expanded analysis, summary, stats, one overlay, plus a reduced-motion set
  - no console errors on `file://` and on the preview server
  - no horizontal scroll at 375
  - tap targets ≥ 44 px
  - **the road line visible in every question and result screenshot except vignette mode**
- Per the user's agy rule, Sonnet tasks may run on the agy pipeline.

| ID | Task | Files | Who | Acceptance |
|---|---|---|---|---|
| **L0** | **Three-band layout** (1.1-1.5) with placeholders: grid, `--road-y`/`--band-h`, short-viewport steps, keyboard via visualViewport, result/analysis band rules; viewport meta | `style.css`, `index.html` (meta only), `ui/question.js` (layout hooks), `ui/core.js` | Sonnet | band screenshots at all 6 sizes; the road line drawn as a debug line under `?debug` never intersects the card or dock; tests green. **Must finish before batch 1c is prompted** so road geometry is confirmed (the prompts already use 50-58%) |
| **F0** | Baloo 2 (+ optional Caveat) fetch + glyph gate | `v3/fonts/*`, `tools/font_glyph_check.js` | Haiku | 14 glyphs pass; specimens; fonts ≤ 220 KB |
| **T0** | Offline tools: `tools/paper/key.js`, `slice.js`, `ssim.js`, `frame_qa.js`, `tools/asset_budget.js`, `tools/contrast_check.js`, `tools/diorama_pick.html` | `tools/paper/*`, new `tools/*` | Sonnet | frame_qa tested on `shots/ai_bg/test/cat_nobg.png`; SSIM and contrast scripts print reports |
| **P1** | Paper UI skin: tokens, materials, `ui/paperkit.js`, Baloo 2 via `--font-display`, sentence-case copy, paper logo (code part), Pixelify removed | `style.css`, `index.html` (fonts/scripts), `ui/paperkit.js`, `ui/logo.js` | Sonnet | contrast passes; glyph screenshot; no all-caps buttons except stamps; tests green |
| **G1** | Timer arms after the unfold | `game.js`, `tools/game_smoke.js` | Sonnet | 6.3 smoke cases; all tests green |
| **P2** | Diorama renderer: `scenes/diorama.js`, `scenes/paper_manifest.js`, core.js hooks, panorama plate fit to `--road-y`, the torn-sheet era change, preload/decode/cache, fallback, reduced motion | scenes/*, `index.html` (scripts) | Sonnet | `?bg=pixel` gives the old look exactly; missing plate → fallback; perf trace OK; memory check; works from file:// |
| **P3** | Paper ball: `ui/motion.js`, `ui/paperball.js`, question.js integration (hidden `.qcard`, swap, skip, fast mode, sides, outgoing crumple/tear), sound.js | as listed + `style.css` | Sonnet | timing ±40 ms (`?debug` performance marks); DOM text transform `none` on every intro frame (debug assert); skip works by key, click and tap; timer full until armed |
| **S1** | 5 paper SFX | `sound/*`, `sound/KAYNAK.md` | Haiku | loudness and size gates; licences logged |
| **A1** | **Batch 1** generation (`DIORAMA_PROMPTS.md`): 1a → user picks → 1b + 1c → 1d + 1e; key, slice, frame_qa, outpaint, encode, manifest via the picker | `img/paper/*`, `scenes/paper_manifest.js`, `scenes/cat_frames.js`, `rev/KREDI_KAYDI.md` | Main + Haiku | frame_qa passes; SSIM gate; no fringe at 200%; seams checked at 100%; asset_budget passes |
| **P4** | Cat runtime `scenes/cat.js` (atlases, poses, react, rig assist), walker hidden in paper mode | scenes/* | Sonnet | walk/think/happy/shrug in screenshots; swap via manifest only |
| **P5** | Result slip, stamp, split-flap score, compact + expanded analysis sheet, needle, confetti, progress holes | `ui/question.js`, `ui/tiers.js`, `ui/charts.js`, `style.css` | Sonnet | every tier screenshot; the band stays visible in compact result; reduced-motion set |
| **P6** | Menu board, sheets for overlays, stats notebook, passport summary, postcard share, screen slides | `ui/menu.js`, `ui/overlay.js`, `ui/screens.js`, `style.css` | Sonnet | all screens at 6 sizes; focus trap and Esc intact |
| **A2** | Batch 2: 41 plates + remaining sprites + manifest | `img/paper/*`, manifest | Main + Haiku | every one of the 47 ids resolves to paper (or an explicit, logged fallback) |
| **Q1** | QA sweep incl. a full daily route by hand, file:// in Chrome + Firefox, perf + memory | `rev/QA_DIORAMA.md` | Haiku | report + screenshot list; no console errors |
| D5 (stretch) | TAM paper plane; passport polish | `ui/paperball.js`, `ui/screens.js` | Sonnet | as P3 |

Order: L0 → (F0 ∥ T0) → P1 → G1 → P2 → P3 (+S1) → A1 (1a can start as soon as the user wants; 1c waits for L0) → P4 → P5 → P6 → A2 → Q1.

---

## 11. Open decisions (user)
1. **Cat design:** pick variant A or B from batch 1a.
2. **Ball intro length:** full on every question, or full on Q1 of each leg and fast afterwards (recommended), plus the menu setting.
3. **Left-facing cat:** accept the mirrored cat (compass changes hands; recommended) or generate a left-facing set too.
