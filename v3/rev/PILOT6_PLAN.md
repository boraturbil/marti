# PILOT6_PLAN: one background plate per question, 6-plate pilot

Status: PLAN ONLY (2026-11-29). Nothing generated, nothing committed. Runs only when the user starts the batch (main session + Haiku helper via Higgsfield MCP; agy has no MCP). Log every job in `v3/rev/KREDI_KAYDI.md`.

Sources read: `DIORAMA_PLAN.md` (1.2, 4.5, 9), `DIORAMA_PROMPTS.md` (fixed settings, `[STYLE]`, `[ROAD]`, section (c)), `scenes/diorama.js` (PLATES / ALIAS / CAST), `scenes/core.js` (theme pick), `engine.js` (eraInfo), `daily.js`, `data/q_demo.js`, `data/q_demo2.js`, `data/pool/*.js` (year column).

## 1. Facts that shaped the pick
- 72 questions; only 4 carry `scene` (`ist_ilce_01` -> yeni_istanbul; `cumhurbaskani_01`, `ankara_ilce_01`, `turk_universitesi_01` -> cumhuriyet).
- Today the scene follows the **answer's year**: `game.js` -> `eraOfYear(item.year)` -> `core.js pick()` (PICK_BY_YEAR) -> `diorama.js plateId()`, which sends every theme without a plate or ALIAS to `bogaz`. If `q.scene` is set and registered as a theme, it **overrides** the per-answer era walk for that question.
- **Answers without a year always land on `bogaz`** (`engine.js eraInfo(null)` -> `simdi` -> `bogaz`). 28 questions have 0% year-bearing pool entries (all of mutfak, nature/geo like dag, nehir, ada, deniz, plus bilim_insani, bilgisayar_donanimi, spor_ekipmani, f1_pilotu, muzik_aleti, dunya_harikasi, antik_kent_tr ...). These are the purest Bosphorus-fallback cases.
- Year-bearing questions whose years map to themes without a plate also mostly fall back to `bogaz` (Ottoman 1299-1900 -> fetih/suleymaniye/lale_devri/sanayi... -> bogaz; club founding years 1880-1910 -> sanayi/londra/eyfel -> bogaz; park founding years 1958-2010 -> uzay/tokyo_80/dijital -> uzay or bogaz, which is meaningless for a park). For those, a fixed per-question plate is an improvement, and the trade-off (freezing the era walk) costs little.
- Show frequency is near-uniform: the daily set is a 3-day cycle over all questions (simulated 2026-12-01..07: every question 1-3 times). "Frequent" therefore = in the **launch day (2026-12-01) set**, 3x in week 1, or in a big category (mutfak 9, teknoloji 9, spor 8).
- Existing plates are **2688x1520 (16:9, 2k), not outpainted** (checked: `bg_bogaz.png` header 2688x1520, `IW/IH` in diorama.js). The pilot matches that; outpaint stays optional.
- Model check (free estimate, 2026-11-29): `gpt_image_2_6`, 16:9, 2k, high = **2 credits per image**.

## 2. The 6 pilot plates
| # | Plate id | Question | Year share | Why | Theme / era | Palette |
|---|---|---|---|---|---|---|
| 1 | `suleymaniye` | `osmanli_padisahi_01` (day 1, 3x wk1) | 100% | Ottoman classical era, today almost all answers fall to bogaz | 16th c. Ottoman imperial Istanbul, palace + mosque | midday turquoise sky, İznik cobalt, gold |
| 2 | `sanayi` | `bilim_insani_01` (2x wk1) | 0% | Steam & iron family J fully missing; year-less, always bogaz now | 19th c. industrial/science city, steam railway | soot grey, brick red, brass, gas-lamp amber |
| 3 | `dijital` | `bilgisayar_donanimi_01` (2x wk1; tech = 9 questions) | 0% | Digital family M/N missing; year-less, always bogaz now | 1990s-2000s neon city at night | indigo, neon cyan/magenta, warm windows |
| 4 | `stadyum` | `avrupa_kulubu_01` (day 1; spor = 8 questions) | 100% | Contemporary + sports; founding years fall to bogaz/cumhuriyet | European football stadium at blue hour | blue hour, floodlight white, red/blue |
| 5 | `milli_park` | `milli_park_tr_01` (day 1, 3x wk1) | 100% | First pure-nature plate; founding years map to space/neon themes | Anatolian mountain lake park, autumn | pine green, autumn orange, lake teal |
| 6 | `karadeniz` | `kahvaltilik_01` (day 1, 3x wk1; mutfak = 9) | 0% | First food/countryside plate; year-less, always bogaz now | Black Sea village morning, tea terraces, breakfast terrace | misty emerald, cream, copper |

Swaps made and why: `icat_01` was the first candidate for `sanayi`, but its years span all eras (the wheel to AI), so its per-answer era walk is meaningful and should stay; `bilim_insani_01` is year-less and thematically fits a 19th-century science city. `isletim_sistemi_01` (day 1, 91% year) was the first candidate for `dijital`; `bilgisayar_donanimi_01` is year-less and so a purer fallback case. Either original can take the plate instead if the user prefers day-1 presence.

Alternates if a plate fails QA twice: `selcuklu` (caravanserai + camel caravan) for `dunya_harikasi_01` or `antik_kent_tr_01` (both year-less, day 1); `ada` (Aegean island, turquoise sea) for `ada_01` (year-less); `yesilcam` (1960s Beyoğlu cinema street, blank marquees) for `turk_dizisi_01`.

## 3. Generation settings (same as the earlier diorama plates)
- model `gpt_image_2_6`, aspect `16:9`, resolution `2k` (about 2688x1520), quality `high`, count 1 per call.
- References (via `medias`; check role names with `models_explore` first, free): style = `23e84cb8-79fd-4b8e-878d-d19f4154da5c` (s4 paper look). Optional second reference for framing: the job id of the approved `bg_bogaz` plate (look it up in Higgsfield history before running).
- Prompt order: `style_block` + `road_block` + plate `prompt` + `prompt_suffix` (all in section 6; the blocks are copied verbatim from `DIORAMA_PROMPTS.md` (c)).

### QA / reject rules
- Same as `DIORAMA_PROMPTS.md` (c): road not horizontal, anything on the road, clouds/birds/boats/vehicles/people, text, busy lower part, big object cut at an edge.
- **Road height:** the prompt asks for 52-56%, but the approved plates actually measure `f` (foot line / plate height) = 0.600-0.722 (`PLATES` in diorama.js), and the renderer aligns each plate so the road sits at 0.64 of the viewport. So do not reject on 52-56%: measure `f` and flag only if it falls outside about 0.58-0.74.
- Extra for the pilot: no readable signs, scoreboards, logos, club crests, brand names or screens with words (plates 3 and 4 especially); every water / track / ground band meant for movers must be visibly open.

## 4. Props (CAST) per plate
- One props sheet per plate, like the earlier batch (`v3/shots/ai_bg/diorama/v2/props` -> `tools/paper/props.js` -> `v3/assets/paper/props/<id>_<name>.webp`).
- Sheet prompt: `style_block` + "Sprite sheet of separate paper-cut props, all side view facing right, evenly spaced with wide empty gaps, no overlap: <props + standard kit>. Background: perfectly flat pure #00FF00 green, uniform, no shadows on the background. No green on the props. No text."
- Each plate's `props` = 2-4 movers. The `standard_kit` (2 clouds + a 2-frame bird `kusA` wings up / `kusB` wings down) goes on the same sheet, as in the existing CAST.
- After keying, measure per plate: `f` for `PLATES`, `water` / `front` bands, sky `y`, and `xr` ranges for `CAST`; add `BEAK` points for the birds.

## 5. Cost estimate
| Item | Images | Credits |
|---|---|---|
| Plates, 6 x 1 try | 6 | 12 |
| Plate re-rolls (budget 1 per plate) | 6 | 12 |
| Props sheets, 6 x 1 + 2 re-rolls | 8 | 16 |
| **Total** | **20** | **about 40 (expected 26-40)** |

Optional outpaint is not included (the current 6 plates do not use it; quote first if wanted). Balance last noted: 5179.92.

## 6. Integration notes (build step after approval, not now)
- Add `scene: '<plate id>'` to the 6 questions in `v3/data/q_demo*.js`.
- `core.js setScene` uses `opts.scene` only if `themes[opts.scene]` exists: `suleymaniye`, `sanayi`, `dijital` are already theme ids; `stadyum`, `milli_park`, `karadeniz` must be registered as themes first.
- `diorama.js`: add `PLATES[id] = { f: <measured> }` and `CAST[id]`. Also widen `ALIAS` so year-bearing questions benefit too, e.g. `fetih`, `lale_devri`, `bursa` -> `suleymaniye`; `londra`, `eyfel` -> `sanayi`; `silikon`, `tokyo_80`, `berlin_duvari` -> `dijital`; `metropol` -> `stadyum`. (`tanzimat` aliases to `cumhuriyet` now; decide.)
- Encode `assets/paper/bg_<id>.webp` (existing ones 0.5-1.1 MB); run `node v2/tools/check.js`.

---

## 7. Machine-friendly list
```yaml
defaults:
  model: gpt_image_2_6
  aspect: "16:9"
  resolution: 2k
  quality: high
  count: 1
  credits_per_image: 2
  style_ref_job: 23e84cb8-79fd-4b8e-878d-d19f4154da5c
  prompt_order: [style_block, road_block, prompt, prompt_suffix]
  style_block: >
    Handmade paper-cut diorama photographed straight on: layered cardstock and construction paper
    with torn and deckled edges, visible paper fibre and grain, soft realistic drop shadows between
    layers giving real depth, warm natural lighting, rich but harmonious colours, crafted
    stop-motion-set feel. No text, no letters, no logos, no watermark, no UI.
  road_block: >
    Wide side-on view. A continuous walkable paper road or promenade runs perfectly horizontally
    across the entire width of the image, its walking surface centred at 52 to 56 percent of the
    image height, flat and unobstructed, with nothing standing on it (no people, no animals, no
    vehicles, no objects). Above the road: the scenery and landmarks between roughly 15 and 50
    percent of the height, and the sky above them. Below the road, from about 62 percent down to the
    bottom: a calm, simple, slightly darker foreground with low detail and no important objects
    (water, low wall, plaza stones or ground), because user-interface panels will cover it. The sky
    has no clouds at all: a clean painted paper sky with gentle colour gradient and paper texture.
    No birds, no boats, no vehicles, no people anywhere. The left and right edges are simple and
    continuous so the picture can be extended sideways.
  prompt_suffix: >
    Do not include the cat or any character. No readable signs, logos, crests or words anywhere.
  standard_kit: [bulut1, bulut2, kusA, kusB]
  qa_f_range: [0.58, 0.74]

plates:
  - id: suleymaniye
    questions: [osmanli_padisahi_01]
    era: "16th century Ottoman, classical imperial Istanbul"
    aspect: "16:9"
    model: gpt_image_2_6
    prompt: >
      Ottoman Istanbul in the 16th century at bright midday, paper-cut diorama. The road is a wide
      marble-paved palace terrace with a low carved marble parapet along its back edge. Behind it:
      a palace gate with two pointed towers, low domed pavilions with wide eaves and İznik tile
      panels in cobalt and turquoise, tall cypress trees and a tulip garden, and further back on a
      hill a grand classical mosque with a large central dome, cascading half domes and four
      slender minarets; on the right the blue Golden Horn with calm open water for boats to be
      added later and soft distant hills. Palette: clear turquoise sky fading to pale gold at the
      horizon, cream marble, cobalt and turquoise tiles, gilded finials. Below the terrace: a calm
      lower garden wall of cut stone blocks, darker toward the bottom.
    props: [kayik (Ottoman caique, water band), kalyon (small galleon, water band, far)]
    bird: guvercin (pigeon)

  - id: sanayi
    questions: [bilim_insani_01]
    era: "19th century industrial revolution and science, steam and iron"
    aspect: "16:9"
    model: gpt_image_2_6
    prompt: >
      A 19th-century industrial and scientific city at late afternoon, paper-cut diorama. The road
      is a cobblestone street with a cast-iron railing along its back edge. Behind it: a canal with
      calm open dark water for a steamboat to be added later, red-brick factories with tall
      chimneys (no smoke; smoke is added later), a cast-iron arched railway viaduct running
      horizontally across the middle distance with an empty track on top for a train to be added
      later, a glass-and-iron exhibition hall, an observatory dome with a brass telescope, gas
      lamps, a clock tower with a blank clock face, rows of terraced brick houses. Palette: hazy
      warm grey-amber sky, brick red, soot black, brass and copper accents, warm amber gas-lamp
      glow. Below the street: a calm canal-side stone wall, darker toward the bottom.
    props: [buharli_tren (locomotive + 2 carriages, viaduct band), buharli_gemi (canal steamboat, water band), at_arabasi (horse-drawn cab, far street band)]
    bird: karga (crow)
    extras: chimney smoke C (existing smoke effect)

  - id: dijital
    questions: [bilgisayar_donanimi_01]
    era: "1990s-2000s digital age, neon city"
    aspect: "16:9"
    model: gpt_image_2_6
    prompt: >
      A late-1990s digital-age city at night, paper-cut diorama. The road is a smooth elevated
      pedestrian promenade with a low glowing glass-and-steel railing along its back edge. Behind
      it: a river with calm dark open water reflecting the lights, glass skyscrapers with grids of
      warm and cool lit windows, a slim TV tower, a large blank glowing billboard frame with only
      abstract colour shapes, rooftop antennas and satellite dishes, an empty elevated monorail
      track running horizontally across the middle distance, paper patterns like circuit-board
      traces on some facades. Palette: deep indigo night sky with a few punched-hole stars, neon
      cyan and magenta edge light, warm yellow windows. Below the promenade: a calm dark
      embankment wall, darker toward the bottom.
    props: [monoray (monorail train, track band), yolcu_ucagi (1990s airliner, sky), helikopter (sky)]
    bird: null
    extras: stars C; clouds at low alpha (cloudAlpha ~0.5)

  - id: stadyum
    questions: [avrupa_kulubu_01]
    era: "contemporary European football city"
    aspect: "16:9"
    model: gpt_image_2_6
    prompt: >
      A contemporary European football stadium on a match evening at blue hour, paper-cut diorama.
      The road is a wide paved plaza boulevard in front of the stadium with a low row of bollards
      along its back edge. Behind it: a large curved stadium bowl with layered paper stands visible
      over its rim, four tall floodlight masts glowing white, plain red, white and blue bunting with
      no crests and no letters, an empty tram track along the middle distance, city apartment
      blocks and a church spire behind, trees with string lights. No scoreboard text, no club
      names, no logos. Palette: blue-hour sky from deep blue to warm violet at the horizon,
      floodlight white glow, warm windows, red and blue accents. Below the plaza: a calm low
      concrete wall and dark lawn, darker toward the bottom.
    props: [tramvay (modern tram, track band), otobus (plain double-decker bus, no text, far band), zeplin (blank blimp, sky)]
    bird: guvercin (pigeon)

  - id: milli_park
    questions: [milli_park_tr_01]
    era: "nature: Anatolian mountain-lake national park"
    aspect: "16:9"
    model: gpt_image_2_6
    prompt: >
      A Turkish national park in the mountains on an autumn morning, paper-cut diorama. The road is
      a packed-earth forest trail with a simple wooden log fence along its back edge. Behind it: a
      calm mountain lake with clear open teal water for a rowing boat to be added later, its shore
      lined with layered pine and beech forest in deep green, orange and gold autumn leaves, a
      small wooden footbridge on the far side, rocky grey peaks with a dusting of snow, a thin
      waterfall on the left. Palette: crisp pale blue sky warming to peach near the peaks, pine
      green, autumn orange and ochre, lake teal. Below the trail: a calm slope of moss, ferns and
      fallen leaves, darker toward the bottom.
    props: [sandal (wooden rowing boat, lake band), geyik (red deer, shore band, xr limited), yaprak (falling autumn leaves, sky/sway)]
    bird: kartal (eagle, slow flap)

  - id: karadeniz
    questions: [kahvaltilik_01]
    era: "Black Sea village morning, breakfast and tea terraces"
    aspect: "16:9"
    model: gpt_image_2_6
    prompt: >
      A Black Sea mountain village on a fresh misty morning, paper-cut diorama. The road is a
      stone-paved village lane with a low wooden balcony rail along its back edge; on the far left,
      set back behind the rail, a small empty wooden breakfast terrace with a table under a checked
      cloth holding a copper tea kettle, tulip tea glasses, bread, cheese and olives (no people).
      Behind it: steep emerald hills with neat rows of tea terraces, traditional wooden houses with
      grey stone bases and tin roofs, a small mosque, an empty cable line for a small cable cart
      running across the middle distance, a green river valley and soft mist in the valley.
      Palette: soft morning sky from pale blue to cream, emerald and moss green, warm wood, copper
      accents. Below the lane: a calm low stone retaining wall and grass, darker toward the bottom.
    props: [teleferik (small cargo cable cart, cable band), inek (cow, hillside band, xr limited), sis (mist strip, slow drift)]
    bird: marti (gull)
```

## Generation log
Run 2026-11-29 (Haiku helper, Higgsfield MCP, model gpt_image_2_6, 16:9, 2k, high, count 1, style ref 23e84cb8 via image_references).
Balance before: 5179.92 credits. Balance after: 5155.92 credits. Spent: 24 credits (12 images x 2).

Plates (1 try each, 0 re-rolls, 0 rejects):
- suleymaniye: job 7b341dde-a108-4e85-a381-6b45140c2845 -> diorama/pilot6/bg_suleymaniye.png
- sanayi: job 57a059a0-efd7-4abc-96cc-ffcc63098688 -> diorama/pilot6/bg_sanayi.png
- dijital: job f81723d0-c11f-4f2a-b337-67f4e645a6e0 -> diorama/pilot6/bg_dijital.png
- stadyum: job 24c20c49-75dc-4ec7-ae8e-ccd5f09c7421 -> diorama/pilot6/bg_stadyum.png
- milli_park: job 72205fd0-b7bf-4751-9efd-10061cc8b1db -> diorama/pilot6/bg_milli_park.png
- karadeniz: job 583a24f0-4fa9-43c2-a572-d828ad833f0f -> diorama/pilot6/bg_karadeniz.png

Props sheets (1 try each, 0 re-rolls):
- suleymaniye: job db31c8c2-b46c-4ec3-8588-bc9899c83d1c -> diorama/pilot6/props_suleymaniye.png
- sanayi: job d520c3cf-786e-4bcd-b62c-b3da4b992091 -> diorama/pilot6/props_sanayi.png
- dijital: job b3270e8d-aa2f-462e-a604-b6d6c3fb39dc -> diorama/pilot6/props_dijital.png
- stadyum: job 81613db1-90a0-4354-9748-5ebecebd3730 -> diorama/pilot6/props_stadyum.png
- milli_park: job 42abdf6c-209f-44f8-887c-88164aa6afed -> diorama/pilot6/props_milli_park.png
- karadeniz: job e90e6bb9-c19b-43f3-84ed-6048426db849 -> diorama/pilot6/props_karadeniz.png

Contact sheet: diorama/pilot6/kontak.jpg (plates). Props preview: diorama/pilot6/props_kontak_tmp.jpg.
Notes: plates are 2688x1520 RGB. Props sheets are RGBA with a black/transparent background, not the #00FF00 green the plan asks for (keying step can use alpha). Milli_park lower band has ferns and leaves (busier than plan, kept).

## Prompts v2 (paper-cut strengthened)
Added 2026-11-29 after the user rejected the first pilot (all 6 read as painted digital illustrations).

### Diagnosis
- **Prompt wording pulled toward painting.** The shared blocks themselves contained painterly triggers: `[ROAD]` "clean *painted* paper sky with gentle colour *gradient*"; `[STYLE]` "*realistic* drop shadows", "warm natural lighting, rich colours". Plate texts added light words ("glowing", "glow", "reflections", "lit windows", "string lights", "floodlight glow"), which the model renders as real light, i.e. digital painting.
- **Long scene lists overpowered a short style block.** Each plate listed 10+ objects (~120 words) after ~40 words of style; detail density alone reads as illustration. "paper-cut diorama" appeared once as a label, not as a construction method.
- **The style reference was weak.** `23e84cb8` (s4) was passed as `image_references`, but s4 itself is mostly a painted illustration with paper grain (only the clouds and the cat show real cut layers). The approved v2 plates (bogaz, cumhuriyet, roma) are the same: painted with paper texture. Referencing them cannot push the look further toward cut paper.
- **Model is not the problem.** `gpt_image_2_6` produced a strongly cut-paper result once the prompt described a physical object (see tests).

### What changed
1. Style first, written as a **physical object being photographed** (handmade shadow box, foam spacers, white paper core at cut edges, one flat matte colour per shape, no painted shading, ~8 paper colours, shallow depth of field).
2. Explicit **full-bleed** sentence (try 1 without it showed the box frame and a wooden table).
3. Sky, water and neon described as paper (sky = 3-4 bands of flat paper; water = flat paper sheet with cut wave strips; neon = fluorescent paper strips + tissue paper; windows = punched holes backed with tissue paper).
4. Scene text cut to 5-8 big simplified pieces; all light words removed.
5. An **Avoid:** line at the end of the prompt (gpt_image_2_6 has no negative-prompt parameter; the line inside the prompt works).
6. Reference: an uploaded crop of the right half of `s4_kagit.png` (bridge, cut clouds, railing; no cat) as `image_references`, with a sentence saying it is for material only.

### Call settings (all 6 plates)
- model `gpt_image_2_6`, `aspect_ratio` `16:9`, `resolution` `2k` (2688x1520), `quality` `high`, `count` 1, `use_unlim` false. Cost: 2 credits per image (quoted with the reference attached; unchanged).
- `medias`: `[{"value": "6b299735-856e-4699-afd2-aee470e25734", "role": "image_references"}]` = uploaded `s4_kagit.png` right-half crop (1344x1520). If the id is ever rejected, re-crop with `ffmpeg -i v3/shots/ai_bg/stiller/s4_kagit.png -vf "crop=iw*0.5:ih:iw*0.5:0" s4_right.png`, then `media_upload` -> curl PUT -> `media_confirm`.
- Do NOT reference the approved v2 plates or the first-pilot plates (they pull back toward painting).
- Prompt = `STYLE2` + `LAYOUT2` + plate `SCENE` + `AVOID2` (blank line between blocks).

### Known bias: road sits low
In all 4 tests the road strip came out at 0.66-0.80 of the height (centre about 0.73), whether the prompt said "52-56 %" or "top edge 50 %, bottom edge 60 %". The foot line measures about 0.72-0.74: inside the QA range 0.58-0.74 but at its top. Measure `f` per plate; if a plate exceeds 0.74, reject or extend the sky (outpaint on top) rather than cropping the bottom.

### Blocks
`STYLE2`:
```
Close-up photograph of a real handmade paper-cut diorama, shot straight on with a real camera, shallow depth of field so the farthest layers are slightly soft. The paper layers fill the entire frame edge to edge (full bleed): no box frame, no border, no table, no wall, nothing outside the diorama visible. Everything is built from flat sheets of matte coloured cardstock and construction paper, hand-cut with scissors and a craft knife into simple bold shapes. 6 to 8 separate stacked layers lifted on foam spacers, each layer casting a thin soft dark shadow onto the layer behind it. Visible paper thickness and a white paper core along every cut edge, slightly irregular hand-cut edges, visible paper fibre texture on every surface. Each shape is one flat matte colour: no gradients, no painted shading, no painted highlights; depth comes only from the real shadows between layers. Limited palette of about 8 paper colours. Soft studio light from the upper left. The reference image is only for the paper material, cut edges and layer shadows; do not copy its scene, bridge or composition.
```
`LAYOUT2`:
```
Layout (wide side-on view): a continuous flat paper road strip runs perfectly horizontally across the full width; its top edge is at 50 percent of the image height and its bottom edge at 60 percent, so the walking surface is centred at about 55 percent; it is completely empty. Along its back edge a low simple railing strip. Behind it the scenery layers between 15 and 50 percent of the height. Sky: 3 or 4 overlapping horizontal bands of flat coloured paper, no clouds. Below the road, from 60 percent down to the bottom edge: one or two plain darker paper strips with almost no detail. Left and right edges simple and continuous.
```
`AVOID2`:
```
Avoid: painting, brushstrokes, digital illustration, airbrush, smooth gradients, glossy or 3D-render look, realistic photo of a real place, glow, bloom, light rays, reflections on water, picture frame, box edges, tabletop, tiny detail, text, letters, numbers, logos, crests, signs, people, animals, vehicles, boats, birds, clouds.
```

### SCENE per plate
`suleymaniye`:
```
Scene: Ottoman Istanbul in the 16th century at bright midday, made of paper. The road is a cream paper marble terrace with a low carved parapet strip cut with simple pointed-arch openings. Behind it: a palace gate with two pointed towers and two low domed pavilions with wide eaves, their walls decorated with small cut cobalt and turquoise paper tile squares; a row of tall dark-green cypress cut-outs and a strip of red and yellow paper tulips; on a green paper hill behind, a grand mosque silhouette with one large central dome, stepped half domes and four slim minarets with small gold paper finials; on the right a flat blue paper strip of the Golden Horn with open water and a few cut wave slivers. Sky: turquoise paper band over a pale gold paper band at the horizon.
```
`sanayi`:
```
Scene: a 19th-century industrial and science city at late afternoon, made of paper. The road is a grey paper cobblestone street (cobbles as small cut rounded pieces) with a black paper cast-iron railing strip. Behind it: a flat dark slate paper canal with open water and a few cut wave slivers; a black paper arched railway viaduct running straight across the middle distance with an empty track on top; red-brick paper factories with three tall chimneys (no smoke); a glass-and-iron exhibition hall cut as a pale arched shape with a thin black grid; an observatory dome with a small brass paper telescope; a clock tower with a blank cream paper clock face. Sky: grey-amber and soft orange paper bands.
```
`dijital` (tested, job 9167879e):
```
Scene: a late-1990s digital-age city at night, made of paper. The road is a grey paper promenade with a simple steel-grey railing strip. Behind it: a strip of dark navy paper river with a few cut light-blue wave slivers and open water; 8 to 10 simple rectangular skyscraper cut-outs of different heights in indigo, violet and slate cardstock, overlapping in two depth layers, their windows small punched holes backed with yellow and cyan tissue paper; one slim TV tower; a few rooftop antennas and a satellite dish cut from paper; one blank billboard frame filled only with plain magenta and cyan paper shapes; an empty monorail beam as one straight paper strip across the middle distance. Neon is made of thin strips of cut fluorescent pink and cyan paper and translucent tissue paper, not light. Sky: deep indigo and violet paper bands with a few tiny punched-hole stars.
```
`stadyum`:
```
Scene: a contemporary European football stadium on a match evening at blue hour, made of paper. The road is a wide grey paper plaza with a row of short round paper bollards along its back edge. Behind it: a large curved stadium bowl cut from white and pale grey cardstock, layered paper stands just visible over its rim; four tall floodlight masts whose lamp heads are small white paper rectangles backed with translucent tissue paper, not light; plain red, white and blue paper bunting triangles with no crests and no letters; an empty tram track as a straight dark paper strip in the middle distance; simple apartment block cut-outs with punched-hole windows backed with yellow tissue paper and one church spire behind. Sky: deep blue paper band over a violet paper band at the horizon. Below the plaza: a plain dark-green paper lawn strip.
```
`milli_park` (tested, job 700edb6f):
```
Scene: a Turkish mountain-lake national park on an autumn morning, made of paper. The road is a tan kraft-paper forest trail with a simple log fence of brown paper strips along its back edge. Behind it: a flat teal paper lake with a few cut lighter wave strips and clear open water; two overlapping rows of simple pine trees in two greens and rounded autumn trees in orange, ochre and rust paper, cut as separate layered pieces; one thin white paper waterfall strip falling from grey rocks on the left; a small paper footbridge on the far shore; three large grey paper mountain silhouettes with white snow caps cut as separate pieces. Sky: pale blue paper band over a peach paper band near the peaks. Below the trail: a plain moss-green paper slope with a few cut fern and leaf shapes.
```
`karadeniz`:
```
Scene: a Black Sea mountain village on a fresh misty morning, made of paper. The road is a grey paper stone-paved lane with a low brown paper wooden balcony rail along its back edge; on the far left, set back behind the rail, a small empty wooden breakfast terrace with one table under a red-and-white checked paper cloth holding a copper paper tea kettle and small tulip tea glasses (no people). Behind it: steep emerald paper hills with neat rows of tea bushes cut as scalloped green strips; three or four wooden houses with grey stone bases and silver tin roofs; a small mosque with one minaret; an empty cable line as one thin dark thread across the middle distance; soft mist as torn strips of white translucent tissue paper in the valley. Sky: pale blue paper band over a cream paper band. Below the lane: a plain moss-green paper strip.
```

### Test log (2026-11-29, 4 images, 8 credits; balance 5155.92 -> 5147.92)
| Job | Plate | Prompt | Result |
|---|---|---|---|
| `2d86298b-e433-4f17-91f3-3ceea580e53d` | dijital try 1 | STYLE2 without the full-bleed sentence ("standing on a tabletop") | strongly paper-cut, but shows the box frame and a wooden table; rejected -> `pilot6/v2/bg_dijital_try1.png` |
| `223bd247-84ca-4029-ad92-0d3ce178dbba` | milli_park try 1 | same, sparser scene | strongly paper-cut, full bleed, a bit sparse; road centre ~0.74 -> `pilot6/v2/bg_milli_park_try1.png` |
| `9167879e-9acb-409f-84f6-8c4ec533909c` | dijital try 2 | final STYLE2 + old "52-56 %" layout line | **pass**: full bleed, clear cut layers, tissue-paper windows, no text; road strip 0.66-0.82 -> `pilot6/v2/bg_dijital.png` |
| `700edb6f-0ea5-4e77-bc6b-d29a8925b73f` | milli_park try 2 | STYLE2 + LAYOUT2 + AVOID2 exactly as above | **pass**: full bleed, clear cut layers, richer; road strip 0.68-0.78 (LAYOUT2 did not move it up) -> `pilot6/v2/bg_milli_park.png` |

**Style mismatch to decide:** the new plates are clearly more cut-paper than the 6 approved v2 plates (bogaz, gobeklitepe, misir, roma, cumhuriyet, uzay), which are painted with paper grain. Mixed in one game the difference shows. The user should decide whether the v2 set is re-rolled later with these blocks (6 x 2 = 12 credits plus re-rolls).

## Prompts v3 (match approved plates)
Added 2026-11-29. User feedback on v2: "now they don't look like the old plates either; too paper-like". **v3 supersedes v2.** Target = the approved in-game plates (`shots/ai_bg/diorama/v2/bg_*.png`, `assets/paper/bg_*.webp`), not s4 and not a physical shadow box.

### What differs (approved vs v1 pilot vs v2 test)
| Trait | Approved v2 plates | v1 pilot | v2 test (too paper) |
|---|---|---|---|
| Edges | thin, delicate cut edges, barely visible | crisp vector edges | thick cardstock, torn/deckled, white core |
| Layers | few, soft small shadows | almost none | 6-8 hard stacked layers, strong shadows |
| Shading | soft painted shading on buildings | glossy digital shading | flat single colour per shape |
| Saturation | rich but warm, harmonious | high, neon, emissive | flat, posterised |
| Detail | fine: many small houses/trees | fine | very low, big simple shapes |
| Sky | smooth blended gradient + strong paper grain | smooth gradient, no grain | hard paper bands |
| Light | warm soft light, lamps as warm dots | real glow, bloom, reflections | flat studio light |
| Composition | big sky, scenery strip on horizon, railing ~0.55, road ~0.60-0.68, plain wall below | similar | scenery fills frame, road low |

### Call settings (all 6 plates)
- model `gpt_image_2_6`, `16:9`, `2k`, `high`, `count` 1, `use_unlim` false; 2 credits per image.
- `medias` = ONE approved plate as `image_references`, picked by time of day (its palette leaks in):
  - dusk / night plates (dijital, stadyum): `dee92a64-ac11-4e82-9d32-41ef471780ac` = `v2/bg_bogaz.png` downscaled to 1344 px JPG
  - day plates (suleymaniye, sanayi, milli_park, karadeniz): `7678521d-e4f9-4d20-9732-13e08c8ec897` = `v2/bg_cumhuriyet.png` downscaled to 1344 px JPG
  - re-upload if rejected: `ffmpeg -i v3/shots/ai_bg/diorama/v2/bg_bogaz.png -vf scale=1344:-2 -q:v 2 ref_bogaz.jpg`, then `media_upload` -> curl PUT -> `media_confirm`.
- Prompt = `STYLE3` (with the plate's "not its content" list) + `LAYOUT3` + `SCENE3` + `AVOID3`. For night plates add "and not its sunset colours" to STYLE3 and "orange sunset" to AVOID3 (try 1 of dijital copied bogaz's sunset).
- Known: the model draws the scenery strip a bit smaller and lower than asked (landmarks top out at ~0.25-0.30 instead of 0.15-0.20). Road positions measured: dijital 0.62-0.68, milli_park 0.70-0.76 -> f about 0.66 and 0.73 (QA range 0.58-0.74).

### Blocks
`STYLE3` (replace the bracket per plate):
```
Match the reference image's look exactly: the same rendering, paper material, softness, colour handling, lighting, detail level and layer style. Copy only the look, not its content ([list of the reference's landmarks, e.g. no Bosphorus, no bridge, no mosque, no stone balustrade]). The look: a soft illustrated paper-craft diorama, gently layered cut-paper scenery with fine paper grain and subtle fibre texture over everything including the sky; smooth, softly blended colour transitions; delicate thin cut edges with small soft shadows between a few layers (not thick cardstock, not torn edges); warm soft light; rich but harmonious colours; fine detail with many small buildings; storybook feel. All matte paper; lit windows are warm coloured shapes, not glowing light.
```
`LAYOUT3`:
```
Composition like the reference, wide side-on view: sky in the top part; the scenery as a long strip whose tallest landmarks reach up to about 15 to 20 percent of the height and whose base sits at about 48 percent, filling the width; a simple railing at about 52 percent; a flat, empty walkway running perfectly horizontally across the full width from about 56 to 66 percent; below it a plain darker wall band down to the bottom edge with almost no detail. Left and right edges simple and continuous.
```
`AVOID3`:
```
Avoid: glossy digital vector art, neon glow, glow, bloom, light rays, reflections, 3D render, thick cardstock, torn paper edges, flat colour bands in the sky, picture frame, tabletop, text, letters, numbers, logos, crests, signs, people, animals, vehicles, boats, birds, clouds.
```

### SCENE3 per plate
`suleymaniye` (ref cumhuriyet; content exclusion: no Galata tower, no bridge, no flags):
```
Scene: Ottoman Istanbul in the 16th century at bright midday. The walkway is a wide cream marble palace terrace with a low carved marble parapet. Behind it: a palace gate with two pointed towers, low domed pavilions with wide eaves and cobalt and turquoise tile panels, tall cypress trees and a tulip garden, and on a hill behind a grand classical mosque with a large central dome, cascading half domes and four slender minarets; on the right the calm blue Golden Horn with open water and soft distant hills. Below the terrace: a calm lower garden wall of cut stone blocks. Sky: clear turquoise fading to pale gold at the horizon.
```
`sanayi` (ref cumhuriyet; exclusion: no Galata tower, no mosque, no flags):
```
Scene: a 19th-century industrial and science city at late afternoon. The walkway is a cobblestone street with a cast-iron railing. Behind it: a calm canal with open dark water; red-brick factories with tall chimneys (no smoke); a cast-iron arched railway viaduct running straight across the middle distance with an empty track on top; a glass-and-iron exhibition hall; an observatory dome; a clock tower with a blank clock face; rows of terraced brick houses. Below the street: a calm canal-side stone wall. Sky: hazy warm grey-amber.
```
`dijital` (ref bogaz + night additions; tested, job 6a2ff958):
```
Scene: a late-1990s digital-age city at night. Behind the railing, a calm dark-blue river with open water; along the far bank a skyline of tall glass skyscrapers of varied heights with warm yellow and cool cyan windows, a tall slim TV tower, one blank billboard with only abstract magenta and cyan shapes, rooftop antennas and satellite dishes, an empty elevated monorail track running straight across in front of the buildings. Neon accents are thin pink and cyan paper trims. The walkway is smooth grey paving with a simple steel railing; below it a dark embankment wall. Sky: deep night indigo at the top to dusky violet near the horizon, a few tiny stars.
```
`stadyum` (ref bogaz + night additions):
```
Scene: a contemporary European football stadium on a match evening at blue hour. The walkway is a wide paved plaza with a low row of bollards along its back edge. Behind it: a large curved stadium bowl with layered stands visible over its rim, four tall floodlight masts with white lamp heads, plain red, white and blue bunting with no crests and no letters, an empty tram track along the middle distance, city apartment blocks with warm windows and a church spire behind, a few trees. Below the plaza: a calm low concrete wall and dark lawn. Sky: deep blue fading to soft violet at the horizon.
```
`milli_park` (ref cumhuriyet; exclusion: no city, no tower, no bridge, no mosque, no flags; tested, job 1091c373):
```
Scene: a Turkish mountain-lake national park on an autumn morning. Behind a simple wooden log fence, a narrow calm teal lake with open water; on the far shore tall pine and beech trees in deep green, orange and gold, a waterfall falling from grey rocks on the left, a small wooden footbridge, and close behind the forest large grey mountain peaks with a little snow. The walkway is a packed tan earth trail; below it a plain slope of moss with a few fallen leaves, darker toward the bottom. Sky: clear pale blue fading to warm peach near the peaks.
```
`karadeniz` (ref cumhuriyet; exclusion: no Galata tower, no bridge, no city):
```
Scene: a Black Sea mountain village on a fresh misty morning. The walkway is a stone-paved village lane with a low wooden balcony rail; on the far left, set back behind the rail, a small empty wooden breakfast terrace with a table under a checked cloth holding a copper tea kettle and tulip tea glasses (no people). Behind it: steep emerald hills with neat rows of tea terraces, traditional wooden houses with grey stone bases and tin roofs, a small mosque, an empty cable line across the middle distance, soft mist in the green river valley. Below the lane: a calm low stone retaining wall and grass. Sky: soft pale blue fading to cream.
```

### Test log v3 (2026-11-29, 4 images, 8 credits; balance 5147.92 -> 5139.92)
| Job | Plate | Notes | File |
|---|---|---|---|
| `bd1925c6-2e04-4bc8-aeb1-5bffd076bf9b` | dijital try 1 | look matches approved; copied bogaz's orange sunset; scenery small | `pilot6/v3/bg_dijital_try1.png` |
| `c84765f7-3144-4fae-b88b-f1124beba549` | milli_park try 1 | look matches; road 0.70-0.77 | `pilot6/v3/bg_milli_park_try1.png` |
| `6a2ff958-e13b-4525-b382-19bbf1f66f35` | dijital try 2 | **chosen**: true night sky, matches grain/softness; road 0.62-0.68 | `pilot6/v3/bg_dijital.png` |
| `1091c373-cdb3-48a2-92ae-4a06656ac71f` | milli_park try 2 | **chosen**: fuller forest, clean lower band; road 0.70-0.76 | `pilot6/v3/bg_milli_park.png` |
Comparison sheet: `pilot6/v3/kiyas.jpg` (top: approved bogaz, cumhuriyet; bottom: v3 dijital, milli_park).

## Generation log v3
2026-11-29, 4 plates, 0 re-rolls, 8 credits (balance 5139.92 -> 5131.92). Model gpt_image_2_6, 16:9, 2k, high. Refs: day = cumhuriyet 7678521d..., night (stadyum) = bogaz dee92a64...
| Job | Plate | Result | File |
|---|---|---|---|
| `64fb4da9-fed8-415f-ba0b-99f5a21d26a6` | suleymaniye | pass (first try) | `pilot6/v3/bg_suleymaniye.png` |
| `d327415e-3b8e-4a69-ab78-b627e0b38a1d` | sanayi | pass (first try) | `pilot6/v3/bg_sanayi.png` |
| `fd804f5b-e05b-4623-8749-3654357031ba` | stadyum | pass (first try) | `pilot6/v3/bg_stadyum.png` |
| `aa39242f-54a9-4715-afaa-d681d367b29e` | karadeniz | pass (first try) | `pilot6/v3/bg_karadeniz.png` |
Contact sheet: `pilot6/v3/kontak6.jpg` (dijital, milli_park, and the 4 new plates). Weak point: suleymaniye and karadeniz slightly more saturated than the approved plates; road bands visually about 0.58-0.74.
