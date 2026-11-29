# DIORAMA_PROMPTS: batch 1 (ready to run, NOT yet run)

These prompts belong to `DIORAMA_PLAN.md` v2 (sections 1, 4.3, 5, 9). They are run by the main session through a Haiku helper with the Higgsfield MCP (agy has no MCP), and only when the user starts the batch. Every job is logged in `v3/rev/KREDI_KAYDI.md`: prompt id, job id, credits, chosen or rejected.

## Fixed settings (every image job unless noted)
- model: `gpt_image_2_6`
- aspect ratio: `16:9`
- resolution: `2k` (about 2688x1520)
- quality: `high`
- count: 1 per call (re-roll by calling again; never ask for "4 variations in one image" unless the prompt is a sheet)
- Before the first call, use `models_explore` / estimate to check two things (both free): whether `gpt_image_2_6` supports a transparent background output, and the exact parameter names for the reference images (image/style references).
  - If transparent output works, replace "flat pure #00FF00 background" with transparent for (a) and (b), and skip keying.

## Reference jobs
| Id | Content | Use |
|---|---|---|
| `23e84cb8-79fd-4b8e-878d-d19f4154da5c` | Bosphorus quay with the cat, paper-cut style (the look the user loves) | **style reference for everything**; composition reference for the Bosphorus plate |
| `1619cb7f-f180-4ec1-9216-e3a1ac700c78` | Göbekli Tepe | composition reference |
| `c91192fb-493b-43a8-a794-fc3602fc63a3` | Egypt | composition reference |
| `ef69168d-a9ab-44ed-be7a-48ac58cc1c69` | Rome | composition reference |
| `2e6e104d-f06f-4796-9d6d-1dd81c17d04d` | 1930 Istanbul | composition reference |
| `00204ff3-61c8-449b-8663-293679267774` | 1969 space | composition reference. Look at it first: a launch site maps to theme `uzay`, the Moon landing to `ay_inisi` |

Shared style block (pasted into every prompt as `[STYLE]`):
> Handmade paper-cut diorama photographed straight on: layered cardstock and construction paper with torn and deckled edges, visible paper fibre and grain, soft realistic drop shadows between layers giving real depth, warm natural lighting, rich but harmonious colours, crafted stop-motion-set feel. No text, no letters, no logos, no watermark, no UI.

---

## Order
1. **(a)** cat design sheet: variant A and variant B, each up to 2 tries. **The user picks one** → its job id becomes `<CAT_JOB>`.
2. **(b)** animation sheets referencing `<CAT_JOB>`: walk ×4 candidates, then think, happy, shrug and idle.
3. **(c)** MVP plates (can run in parallel with (b), but only after layout task L0 confirms the road band): bogaz, gobeklitepe, misir, roma, cumhuriyet, space.
4. Outpaint each approved plate (c-out).
5. **(d)/(e)** sprites and materials, the next batch (sketched at the end).

---

## (a) Cat character design sheet: 2 variants
References: style = `23e84cb8-79fd-4b8e-878d-d19f4154da5c`.

### a-A: "Seyyah with felt hat" (closest to the current cat, upgraded)
```
[STYLE]
Character design sheet of a single anthropomorphic cat explorer, a 19th-century Ottoman-era traveller ("seyyah"), built entirely from cut paper pieces. Same cat shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right, standing; (2) three-quarter front view; (3) front view; (4) back view.
The cat: orange tabby with cream muzzle, chest and paws, clear tiger stripes (exactly 6 rings on the tail), large friendly dark eyes, small pink nose, short whiskers made of thin black paper strips. Outfit: wide-brim brown felt traveller hat with a brass buckle; long deep cobalt-blue travel coat (cepken style) with a narrow trim of small turquoise-and-white İznik tile pattern at the hem and cuffs, brass buttons; a cream linen shirt; a crimson scarf with one long tail flowing behind; a brown leather satchel across the body with a rolled parchment map strapped on top; a brass pocket compass on a thin chain, held in the right paw; small brown leather boots.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, body, each arm, each leg, tail, scarf, hat), consistent lighting from the upper left.
Background: perfectly flat pure #00FF00 green, completely uniform, no shadows on the background, no gradient, no floor. No green anywhere on the character.
```

### a-B: "Seyyah with fez and cape" (more Ottoman, distinct silhouette)
```
[STYLE]
Character design sheet of a single anthropomorphic cat explorer, an Ottoman-era globe-trotting traveller ("seyyah"), built entirely from cut paper pieces. Same cat shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right, standing; (2) three-quarter front view; (3) front view; (4) back view.
The cat: ginger-and-cream tabby with a white blaze on the chest, bright amber eyes, small pink nose, thin black paper whiskers, tail with exactly 6 stripes. Outfit: a short deep-red fez with a black tassel, tilted slightly; a short cobalt-blue travelling cape over an embroidered saffron-yellow waistcoat (yelek) with fine turquoise tile-pattern trim; baggy dark-brown şalvar trousers tucked into soft leather boots; a leather satchel with a rolled map and a small brass telescope; a brass compass on a chain held in the right paw; a sash belt in crimson.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, body, each arm, each leg, tail, cape, fez), consistent lighting from the upper left.
Background: perfectly flat pure #00FF00 green, completely uniform, no shadows on the background, no gradient, no floor. No green anywhere on the character.
```
**Pick criteria for the user:** silhouette readable at 120 px, charm, how well it sits in the s4 look. **Reject a try if** the four views disagree on outfit details, there is any text, the gaps are too small to cut, or there is green on the cat.

---

## (b) Animation sheets (stop-motion frames)
References: character = `<CAT_JOB>` (the chosen design sheet), style = `23e84cb8-79fd-4b8e-878d-d19f4154da5c`. Each sheet is one generation. Frames are cut with `tools/paper/slice.js` and checked with `frame_qa.js` (plan 5.3).

Shared block `[CAT]`:
> The exact same cat character as in the reference design sheet: identical outfit, colours, pattern trim, hat, scarf, satchel, compass in the right paw, exactly 6 tail stripes, identical proportions and size in every frame. Side view facing right, paper-cut puppet built from separate paper pieces. Lighting from the upper left, identical in every frame.

Shared block `[GRID8]`:
> Arranged as a clean grid of 4 columns × 2 rows, read left to right then top to bottom; each cell has the cat centred with large empty margins, no overlap between cells, the cat is the same height in every cell; a thin faint grey horizontal ground line runs under the feet in every cell at exactly the same height within its cell. Background: perfectly flat pure #00FF00 green, uniform, no other shadows. No green on the character. No text, no numbers, no frame borders.

### b-walk (run 4 times, keep the best sheet)
```
[STYLE]
[CAT]
A walk cycle of 8 sequential frames: frame 1 contact (right foot forward heel down, left foot back), frame 2 down (weight on right leg, body lowest), frame 3 passing (left leg passing the right, body rising), frame 4 up (body highest, left foot lifting forward), frame 5 contact (left foot forward, right foot back), frame 6 down, frame 7 passing (right leg passing), frame 8 up. Arms swing opposite to legs, the compass paw swings gently and stays in the right paw, the scarf tail and the tail sway slightly behind, the hat stays fixed on the head. Cheerful confident walking pace.
[GRID8]
```

### b-think
```
[STYLE]
[CAT]
Four frames of a "thinking" pose loop, standing still, side view facing right but the head tilted slightly upward as if reading something above: frame 1 paw with compass lowered, other paw on chin; frame 2 same pose with head tilted 5 degrees more; frame 3 same as frame 1 with the eyes looking further up; frame 4 same as frame 1 with a slow blink.
Arranged as a clean grid of 4 columns × 1 row, each cell with the cat centred with large empty margins, same height in every cell, a faint grey ground line under the feet at the same height. Background: perfectly flat pure #00FF00 green, uniform. No green on the character. No text.
```

### b-happy
```
[STYLE]
[CAT]
Four frames of a joyful jump: frame 1 crouch with knees bent, arms down; frame 2 take-off with arms swinging up; frame 3 apex in the air with both arms up, compass held high, big smile, scarf flying; frame 4 landing with knees bent, smiling.
Arranged as a clean grid of 4 columns × 1 row, each cell with the cat centred with large empty margins, same character scale in every cell (do not shrink for the jump), a faint grey ground line at the same height in every cell (the cat is above it in frames 2-3). Background: perfectly flat pure #00FF00 green, uniform. No green on the character. No text.
```

### b-shrug
```
[STYLE]
[CAT]
Four frames of a good-natured shrug: frame 1 neutral standing; frame 2 shoulders rising, paws opening outward palms up, ears slightly back; frame 3 full shrug with a lopsided "oh well" smile, head tilted; frame 4 relaxing back toward neutral.
Arranged as a clean grid of 4 columns × 1 row, each cell with the cat centred with large empty margins, same height in every cell, a faint grey ground line under the feet at the same height. Background: perfectly flat pure #00FF00 green, uniform. No green on the character. No text.
```

### b-idle
```
[STYLE]
[CAT]
Three nearly identical frames of the cat standing relaxed, side view facing right, compass in the right paw at waist height: frame 1 neutral; frame 2 the chest 2 percent higher (breathing in) and the tail tip curled slightly more; frame 3 like frame 1 with a blink. Tiny differences only, for a stop-motion "boil" loop.
Arranged as a clean grid of 3 columns × 1 row, large empty margins, same height, faint grey ground line at the same height. Background: perfectly flat pure #00FF00 green, uniform. No green on the character. No text.
```

### b-video (single experiment, after b-walk; optional)
- Image-to-video from the chosen side-view standing frame (crop of `<CAT_JOB>` cell 1 on green).
- Prompt: "The paper-cut cat walks in place, side view facing right, steady cheerful walk cycle, locked-off static camera, no zoom, no pan, flat green background stays perfectly uniform, paper stop-motion look." Length 4-5 s.
- Extract 10 frames across one cycle with ffmpeg and compare them against the b-walk winner using `frame_qa.js`.

**Reject a sheet if:**
- any cell differs in outfit detail (hat buckle, scarf side, trim, tail stripes ±1)
- the cell scale differs by more than about 3%
- limbs are malformed or extra
- cells touch each other
- there is green on the cat

---

## (c) MVP backgrounds (plates)
References: style = `23e84cb8-79fd-4b8e-878d-d19f4154da5c` plus the era's composition reference. The layout rules (plan 1.2) are pasted as `[ROAD]`:
> Wide side-on view. A continuous walkable paper road or promenade runs perfectly horizontally across the entire width of the image, its walking surface centred at 52 to 56 percent of the image height, flat and unobstructed, with nothing standing on it (no people, no animals, no vehicles, no objects). Above the road: the scenery and landmarks between roughly 15 and 50 percent of the height, and the sky above them. Below the road, from about 62 percent down to the bottom: a calm, simple, slightly darker foreground with low detail and no important objects (water, low wall, plaza stones or ground), because user-interface panels will cover it. The sky has no clouds at all: a clean painted paper sky with gentle colour gradient and paper texture. No birds, no boats, no vehicles, no people anywhere. The left and right edges are simple and continuous so the picture can be extended sideways.

Sky: **not keyed**, because the plan v2 uses a painted paper sky with clouds added as moving sprites. If the pipeline later needs a keyed sky (only for occlusion effects), re-run with "the sky is a perfectly flat solid #FF00FF magenta" replacing the sky sentence.

### c-bogaz (theme `bogaz`, family A; composition ref = 23e84cb8)
```
[STYLE]
[ROAD]
Istanbul Bosphorus at sunset, paper-cut diorama. The road is a stone quay promenade with an ornate stone balustrade railing along its back edge. Behind the railing: the Bosphorus water with orange-gold sunset reflections, on the far left a grand Ottoman imperial mosque with domes and slender minarets on a green hill with old red-roofed wooden houses, on the right the Bosphorus suspension bridge with its warm string lights spanning to the Asian shore with soft purple hills. Palette: plum-violet upper sky warming to coral and saffron near the horizon, cobalt-violet water, warm lit windows in the houses. Below the quay: the lower sea wall of large calm stone blocks fading darker toward the bottom.
Do not include the cat or any character.
```

### c-gobeklitepe (theme `gobeklitepe`, family B; ref 1619cb7f-f180-4ec1-9216-e3a1ac700c78)
```
[STYLE]
[ROAD]
Göbekli Tepe at dawn, about 9600 BCE, paper-cut diorama. The road is a beaten earth path along the hilltop. Behind it: the circular stone enclosures with tall T-shaped limestone pillars carved with fox, boar and vulture reliefs, low dry-stone walls, golden steppe grass, the wide Harran plain and soft distant hills under a dawn sky from blue-violet to peach. A small campfire ring sits beside the enclosure (unlit; smoke is added later). Below the path: a calm slope of dry grass and scattered flat stones, darker toward the bottom.
```

### c-misir (theme `misir`, family C; ref c91192fb-493b-43a8-a794-fc3602fc63a3)
```
[STYLE]
[ROAD]
Ancient Egypt on the Nile at golden afternoon, paper-cut diorama. The road is a sandstone processional causeway. Behind it: the Nile with calm blue-green water and papyrus reeds on the near bank, palm groves, and on the far bank the Giza pyramids with bright limestone caps and the Sphinx, warm desert dunes, a sky from deep blue to pale gold. The river must have clear open water for boats to be added later. Below the causeway: calm sand and a low mudbrick wall, darker toward the bottom.
```

### c-roma (theme `roma`, family E; ref ef69168d-a9ab-44ed-be7a-48ac58cc1c69)
```
[STYLE]
[ROAD]
Ancient Rome in the 2nd century CE at late afternoon, paper-cut diorama. The road is a Roman paved via of large polygonal basalt stones with a low kerb. Behind it: the Colosseum, a temple with columns, the Forum arches, cypress and umbrella pines, terracotta-roofed insulae on the hills, a sky from cobalt to warm apricot. Some empty flag poles on the temple roof (banners are added later). Below the road: a calm low travertine wall and grass verge, darker toward the bottom.
```

### c-cumhuriyet (theme `cumhuriyet`, family K; ref 2e6e104d-f06f-4796-9d6d-1dd81c17d04d)
```
[STYLE]
[ROAD]
Istanbul in the early 1930s, young Republic era, clear morning, paper-cut diorama. The road is a cobblestone waterfront street with tram rails set into it along the far side and a simple iron railing at the back edge. Behind it: the Golden Horn water with open space for steam ferries to be added later, Galata Tower, early-20th-century stone apartment buildings with bay windows, a mosque silhouette across the water, a few Turkish flags on poles, telegraph poles and wires, a clear sky from soft cobalt to warm cream. Below the street: a calm stone quay wall, darker toward the bottom.
```

### c-space (theme `uzay` or `ay_inisi`; ref 00204ff3-61c8-449b-8663-293679267774)
Use the variant that matches the reference.
```
[STYLE]
[ROAD]
1969 space age, paper-cut diorama, night. VARIANT LAUNCH (theme uzay): the road is a concrete service road of a launch complex; behind it a tall white Saturn-style rocket on its launch tower with gantry lights, low blockhouses and searchlight towers, flat Florida marsh, a deep navy starry paper sky (stars as tiny punched holes and paper dots). VARIANT MOON (theme ay_inisi): the road is a pale grey lunar regolith track with small footprints; behind it the lunar module on its legs, a planted flag pole without a flag (added later), craters and rounded grey hills, the Earth as a blue-and-white paper disc in a black starry sky. Below the road: calm darker ground, low detail.
```

**Reject a plate if:**
- the road is not horizontal or not at 52-56% of the height
- anything stands on the road
- there are clouds, birds, boats, vehicles or people
- there is any text
- the lower 38% is busy
- an edge is cut by a big object (this blocks the outpaint)

### c-out: outpaint approved plates (plan 4.3)
- Tool: Higgsfield `outpaint_image`. Check its model and cost with an estimate first.
- Per plate:
  1. Extend the **right** by 100% of the width.
  2. Extend the **left** by 100%, giving about 3× width.
  3. Extend the **top and bottom** by 12% each.
- Prompt for each step: "Continue the same paper-cut diorama seamlessly: same road at the same height running straight across, same lighting, same paper texture, same era and palette; add only scenery that belongs to this place; keep the road empty; no clouds, birds, boats, vehicles, people or text."
- QA each seam at 100%: road continuity, horizon height, light direction, fibre texture.

---

## Next batch (sketched, prompts to be finalised after (a) to (c))
- **(d) Sprites**: one sheet each, the `[STYLE]` block, flat key colour, wide spacing, side views:
  - **clouds**: 6 paper clouds, on #00FF00
  - **birds A**: gull, pigeon, crow, each with 3 flap frames, on #FF00FF
  - **boats A**: Bosphorus vapur, kayık, small yacht, felucca, reed boat, on #00FF00
  - **land A**: ox cart, chariot, camel caravan of 3, horse rider, on #00FF00
  - **air/space**: biplane, 1960s airliner, rocket, lunar rover, drone, kite, on #00FF00
- **(e) Materials**:
  - a 2×2 swatch sheet (cream cardstock, thin slip paper, kraft, dark plum board) photographed flat and evenly lit for tiling
  - a paper compass-rose emblem for the logo (cobalt, saffron and kraft layers, no letters) on #00FF00
