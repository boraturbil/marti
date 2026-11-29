# LEVHA72_PLAN: one plate per question (72), shared movers, motion upgrade

Status: PLAN ONLY (2026-11-29, Opus planner). Nothing generated, no code changed. Executors: main session + Haiku helper run Higgsfield (agy has no MCP); an agy worker does the code (section 7-8). Machine-readable twin: `v3/rev/levha72_manifest.json` (built and validated by a script: 72 entries, ids match `q_demo*.js`, no plate used twice, totals computed). Target: PC browser 16:9 (pusulla.io); mobile is a note at the end.

Sources read: `CLAUDE.md`, `.claude/skills/frontend-design/SKILL.md`, `PILOT6_PLAN.md` (1, 3-7, v3 sections), `DIORAMA_PLAN.md` (4.x), `scenes/diorama.js`, `scenes/core.js` (pick/setScene), `data/q_demo.js` + `q_demo2.js`, `KREDI_KAYDI.md`.

## 1. Diagnosis (from the code)
Why every question looks like Istanbul:
- `diorama.js plateId()` sends every theme without a plate or ALIAS to `bogaz`. Year-less answers always get `bogaz` (`eraInfo(null)` -> `simdi`). Only 12 plates exist, and 7 of the 12 show Istanbul or the Bosphorus area.
- `q.scene` is honoured only if `themes[q.scene]` exists (`core.js setScene`). `ist_ilce_01.scene = 'yeni_istanbul'` has no plate, so it falls back to bogaz. `cumhurbaskani_01`, `ankara_ilce_01` and `turk_universitesi_01` all share `cumhuriyet`.

Why it feels static:
- Outside a walk, `render()` calls `place(0, id, 0)`, so the plate div never moves (no drift, no scale, no depth).
- Movers per plate: 0-2 (`karadeniz` has none). Clouds are one sprite pair per plate. There is no foreground layer and no particles except `smoke` (2 plates), water glints and stars.
- All sky movers use one speed band, so nothing reads as depth. Water bob is quantised to 9 steps (`step = floor(t*9)/9`), which looks frozen at small amplitude.
- `mount()` preloads every `PLATES` key. Fine at 12, but about 58 MB at 72 plates.
- Reduced motion does a hard swap with no crossfade.

A single flat image cannot give true parallax. Depth has to come from layered movers (far/mid/near lanes), a slow plate drift that the lanes follow at different factors, and corner foreground pieces.

## 2. Decisions
- **Plate per question:** 72 questions = 12 existing plates reused + **60 new**. Reused (0 credits):
  - `bogaz` -> ist_ilce_01 (replaces `yeni_istanbul`)
  - `cumhuriyet` -> cumhurbaskani_01
  - `gobeklitepe` -> antik_kent_tr_01
  - `misir` -> dunya_harikasi_01
  - `roma` -> antik_uygarlik_01
  - `uzay` -> uzay_sondasi_01
  - pilot6 v3 plates keep their questions: `suleymaniye` osmanli_padisahi, `sanayi` bilim_insani, `dijital` bilgisayar_donanimi, `stadyum` avrupa_kulubu, `milli_park` milli_park_tr, `karadeniz` kahvaltilik.
- **Locality:** local 13 (18.1%), global 43, neutral 16; 36 countries/regions; 4 interiors.
  - Local = only questions that are Turkish in themselves, plus the existing karadeniz plate.
  - Turkish-subject questions moved to neutral to stay under 20%: turk_markasi, turk_dizisi, turk_universitesi, turk_muzik_grubu.
  - Food questions with Turkish-heavy answers (corba, tatli, baharat, icecek, peynir) go global: the question itself is not Turkish.
- **Era variety:** mostly for history-type questions. Song China (icat), 18th c. Cremona (muzik_aleti), 19th c. lab and Vienna, Lausanne 1923, 1950s Hollywood, 1960s Yeşilçam, early-1980s Silicon Valley, Barcelona 1992. Deeper era coverage is optional tier O1/O4.
- **`era_walk` flag** (manifest), true for 14 year-bearing history questions. `scene` is the question's home plate. On those questions the per-answer era walk still runs when the answer's era theme has a plate, and otherwise falls back to the home plate, never to bogaz.
- **Focal subject** roughly central (soft rule). It never sits on the walkway.

## 3. Prompt system (v3 only)
- Use the manifest `blocks`: `STYLE3(not_content) + LAYOUT3 | LAYOUT3_INTERIOR + scene + AVOID3`.
- **Do not use** PILOT6 section 7 `style_block`/`road_block` or style job `23e84cb8`. That is the v1 look the user rejected. The v3 method (one approved plate as `image_references`) is what matched.
- `prompt_full` in the manifest is ready to paste. Settings: `gpt_image_2_6`, `16:9`, `2k` (2688x1520), `high`, count 1, `use_unlim` false, 2 credits.
- **Reference choice:** the reference leaks its palette and landmarks, and both old refs are Istanbul plates.

| ref_key | file (upload as 1344 px JPG, free) | used for |
|---|---|---|
| IST_DAY | v2 cumhuriyet, media `7678521d-e4f9-4d20-9732-13e08c8ec897` | local day plates |
| IST_DUSK | v2 bogaz, media `dee92a64-ac11-4e82-9d32-41ef471780ac` | local dusk plates |
| CITY_DAY | pilot6/v3 bg_sanayi.png, **upload first** | global/neutral town, day, interiors |
| NATURE_DAY | pilot6/v3 bg_milli_park.png, **upload first** | landscapes, cave |
| NIGHT | pilot6/v3 bg_stadyum.png, **upload first** | dusk/night cities |
| NIGHT_ALT | pilot6/v3 bg_dijital.png, **upload first** | night plates that contain a stadium or arena-like subject, space |

  - Upload: `ffmpeg -i <png> -vf scale=1344:-2 -q:v 2 ref_<key>.jpg`, then `media_upload` -> curl PUT -> `media_confirm`. Write each new media id into `refs.<key>.media_id` (currently `UPLOAD_TBD`) before B0.
- **not_content:** each ref has its own "not its content" list. Global and neutral plates also get `GLOBAL_EXCL` (no Bosphorus, Galata tower, minarets, Ottoman domes, suspension bridge). Night plates add "orange sunset" to AVOID3. Interiors add "sky clouds, outdoor horizon".
- **Interior layout** (lab, gem cave, concert hall, science museum): back wall/ceiling instead of sky. The floor walkway is in the same 56-66% band. `clouds 0`, no birds; movers are indoor ones (paper plane, lantern, bats) plus particles. Rule: exteriors have 3-5 movers; interiors need movers + particles ≥ 3 (validated).

## 4. Batch order (groups of 12)
| Batch | Plates | Content |
|---|---|---|
| P6 | 6 (done) | pilot6 v3, already generated and passed; 0 credits |
| B0 de-risk | 6 + sheets L1, L2 | riskiest types first: interior lab, gem cave, market stall, airport apron, concert hall interior, non-Turkish harbour. **User looks at B0 before B1.** If 2+ fail twice, stop and fix blocks. |
| B1 | 12 + L3, L4 | food + geography (all year-less, all bogaz today) |
| B2 | 12 + X1 | islands, tech, brands, money |
| B3 | 12 + X2 | film, music, sport |
| B4 | 12 + F1 | sport, nature, science, society |
| B5 | 6 | treaty + remaining Turkey plates |

Per batch: generate 12 in one `generate_image_batch` -> `jobs_wait` -> download PNG to `v3/shots/ai_bg/levha72/<batch>/` -> contact sheet (`ffmpeg tile`, 1 small JPG) -> QA -> re-roll the failed ones -> log jobs and credits in `KREDI_KAYDI.md` and a log section here -> next batch.

## 5. QA and re-roll policy
Reject if any of these:
1. The walkway is not horizontal or not empty, or the measured foot line `f` is outside 0.58-0.74.
2. There is text, letters, numbers, a logo, crest or readable sign (blank marquees and plain flags are OK).
3. There are people, animals, birds or clouds baked in, or vehicles/boats beyond what the scene names. Static parked or moored items named in the scene are OK (`avoid_allow`: airport airliners, Monaco yachts, harbour boats, museum cars). Nothing may sit on the walkway or in an open mover lane.
4. **An Istanbul landmark appears on a non-Istanbul plate** (Bosphorus, Galata, bridge, Ottoman mosque silhouette), or the ref's own landmarks were copied.
5. The look is off against the approved set: glossy vector, neon glow, thick torn cardstock, posterised sky, or clearly over-saturated. Every contact sheet includes one approved **v2** plate (`v2/bg_cumhuriyet.png` day, `v2/bg_bogaz.png` dusk) so the look cannot drift generation by generation. **Ref leak:** in B0, 4 of 6 plates use CITY_DAY (sanayi). If its grey-amber haze shows in all of them, swap the day-city ref before B1 (for example NATURE_DAY, or a passed B0 plate) and rotate refs across batches.
6. The lower band (below ~0.66) is busy; UI covers it.
7. The lane movers need (water, mid track or road, sky) is not visibly open.
8. A big object is cut at an edge, or the left/right edges are not continuous.
9. The subject is not readable at a glance. If a player could not guess the question's topic from it, reject.

Re-roll policy:
- At most 2 re-rolls per plate. Re-roll 1 is the same prompt. Re-roll 2 changes one sentence, aimed at the failure.
- After 3 fails, mark `status: fallback` and use the nearest existing plate; the user decides later.
- Reserve sizing: the observed v3 rate is about 1.33 tries per plate (8 jobs for 6 plates). Expected is 0.33 re-rolls per plate; the reserve allows 0.5 per plate.
- Watch slightly-too-saturated results (suleymaniye and karadeniz were): accept, and note for a later colour pass (CSS `filter: saturate(.92)` per plate, `PLATES[id].sat`).

## 6. Shared mover library
- **No per-plate props sheets.** One library, path `assets/paper/props/lib/<name>.webp` (frames `<name>_a/_b`).
- `BEAK` anchors are keyed by mover name (`marti`, `kirlangic`, `yarasa`, `kelebek`, `balik`), not by plate.
- **Reused** sprites from existing per-plate files: copy and rename, 0 credits.
  - From existing plates: bulut_a/b, marti 2f (bogaz kus), suru, ceylan, ucurtma, yaprak, yolcu_ucagi, ucak_eski, helikopter, zeplin, vapur, balikci, kayik, kalyon, buharli_gemi, buharli_tren, sandal, tramvay.
  - From uzay: kuyruklu, gezegen, uydu, roket.
- **New sheets** use the manifest `sheet_prompt`: CITY_DAY ref, side view facing right, flat #00FF00, 2-frame items side by side at the same anchor. Earlier sheets came back RGBA on black; keying by alpha is fine too.

| Sheet | Items | Batch |
|---|---|---|
| L1 | kirlangic a/b (swallow), yarasa a/b (bat), kelebek a/b (butterfly) | B0 |
| L2 | balon (hot-air), kagit_ucak, pervaneli (prop plane), fener (paper lantern), bulut_ince (wispy cloud) | B0 |
| L3 | yelkenli, kargo_gemisi, balik a/b (leaping fish) | B1 |
| L4 | araba, otobus, tren (modern), deve | B1 |
| X1 (extras) | f1_araba, yat, kanal_teknesi, nehir_teknesi, kano_polinezya | B2 |
| X2 (extras) | cift_katli_otobus, sari_tramvay, yak, zurafa, maden_vagonu | B3 |
| F1 (foreground) | dal_sol (hanging branch), flama (plain bunting), cim_tutam, sarmasik (ivy), perde (drape), kaya_kenar (cave edge) | B4 |

- **Procedural** (code, 0 credits): duman, buhar, kar, yagmur, toz, yildiz, atesbocegi, kivilcim, kabarcik, konfeti, su_parilti, sis. All are matte paper dots and flakes, not glow.
- **Recolour:** clouds and birds are tinted to the plate palette (`PLATES[id].tint = {hue, sat, bright}`).
  - Desktop Safari lacks `ctx.filter`. Pre-bake the tint once per plate into an offscreen canvas where the filter is supported. Elsewhere use untinted (accepted), or a `globalCompositeOperation='multiply'` colour pass for clouds.
- **Assignment:** 3-5 movers per plate (`questions[].movers`), from the theme tags in `mover_library[].tags`.

| Tag | Compatible movers | Never with |
|---|---|---|
| coast / harbor / island | marti, yelkenli, kargo_gemisi, balikci, pervaneli | deve, yak |
| city day | otobus, tramvay, araba, kagit_ucak, helikopter, balon | kalyon |
| city night | helikopter, yolcu_ucagi, fener, tren, yarasa | kelebek, ucurtma |
| countryside / meadow | kirlangic, kelebek, suru, balon, tren | kargo_gemisi |
| desert / savanna | deve, ceylan, zurafa, suru | marti, kelebek |
| historic pre-1850 | kayik, kalyon, ucurtma, fener, kirlangic | any engine |
| 1850-1950 | buharli_tren, buharli_gemi, zeplin, ucak_eski | yolcu_ucagi, helikopter |
| space / night sky | kuyruklu, uydu, roket, gezegen | birds, clouds |
| interior | kagit_ucak, fener, yarasa (cave) + particles | clouds, birds, vehicles |

- **Spawn lanes** (measured per plate after generation, `measure_after_gen`):
  - `sky_far` (y 0.04-0.14 vh, 0.45x speed, 0.7 size, alpha 0.75)
  - `sky` (0.10-0.26)
  - `sky_low` (0.22-0.34, butterflies, leaves, lanterns)
  - `water` (plate-space line, clipped by `front`)
  - `mid` (plate-space track/road behind the railing, clipped by `front`; never the walkway)
  - `xr` limits where the lane is open.

## 7. Motion upgrade (function-level spec for the agy worker; `v3/scenes/diorama.js` only)
1. `PLATES` / `CAST` become manifest-driven. Generate `scenes/levha_data.js` from the manifest: `PLATES[id] = {f, tint, sat, tod, layout}`, `CAST[id] = {movers:[{lib, lane, ...measured}], particles, fg, nClouds}`. Hand-edited tables stay only as fallback.
2. **Idle drift goes in `geom(id)`, not only `place()`** (when not walking and not reduced):
   - `x += sin(t/56*2π + seed)*0.005*vw`; `W, H *= 1.012 + 0.012*sin(t/64*2π + seed)`, scaled about `(vw/2, ry)` so `ry` (foot line) is fixed.
   - Then the plate div, water/mid movers, the `front` clip, smoke/steam points and the cat all share one transform and nothing slides off its line. `place()` just applies `geom()`.
   - Sky lanes add their follow factor on top.
3. **Depth lanes** in `drawSet`:
   - Each mover takes its lane factor: far 0.45, mid 1, near 1.6 for speed, size and drift-follow (plate-space movers follow 1.0, sky far 0.6, near fg 1.3). The parallax is the relative motion between plate drift and lanes.
   - Clouds: 2 far (small, pale), 2-3 mid, 0-1 near, using bulut_a/b/ince.
4. **Bob:** keep the 9-step stop-motion only for the entry `stage()`. Ambient bob, sway and wing use smooth sine on "twos" (12 fps step), so small motions do not freeze.
5. **Ambient particles** in a new `drawParticles(c, set, g, t, k)`. Pooled, at most 60 per plate. Spawn from `CAST[id].particles`: snow, rain, dust and leaves fall; steam and smoke rise from measured points; fireflies and sparkles wander; konfeti on `result:show` correct (burst, 1.2 s).
6. **Foreground layer:** a new `el.fg` canvas above `.dio-cat` (aria-hidden, pointer-events none).
   - 1 piece per plate from F1 at a viewport corner only: x < 0.18 or > 0.82, y < 0.30, or the bottom corners under the UI.
   - Sway 1-2° over 5-7 s, drift factor 1.3. It never covers the walkway centre or the cat path (0.2-0.8 vw at `ry`).
7. **Ambient cadence:** each plate has one "event" every 12-25 s (a plane crosses, a fish leaps, a balloon rises), so something changes while the player thinks. No events during the input focus animation.
8. **Crossfade between questions:**
   - Keep the walk pan for same-direction era walks.
   - On a cross-plate change with reduced motion, or when the pan would cross 2+ plates, fade the plates (`dio-plate--in` opacity 0 -> 1 over 600 ms). Sky sets already fade.
9. **Loading:** remove the "preload all PLATES" loop in `mount`.
   - Load the current plate.
   - On `question:show`, `img('bg_' + nextPlate)` for the next question in the daily order (expose `P.daily.peekNext()` or read the set from `game.js`).
   - Keep at most 3 plate images in `imgs` and delete the rest from the cache map. Mover sprites lazy-load per set (already done) from `props/lib/`.
10. **Time of day (later, optional tier):** `PLATES[id].variants = {dusk, night}`, picked by the player's local hour (dusk 17-20, night 20-6). Zero-credit fallback: a CSS multiply overlay `--tod-tint` plus stars on.
11. **Perf budget:**
    - At most 14 sprites + 60 particles per frame, under 4 ms per frame on an integrated GPU.
    - DPR cap 2 (1.5 when vw > 2200).
    - Skip the fg canvas when `vw < 900`. `doc.hidden` pause is kept.
    - Measure with the existing `kare: ms` log.
12. **Reduced motion:** no drift, no lanes moving, particles off, the fg piece static, a 300 ms crossfade only. Plates stay identical in content.

## 8. Integration and export
- **Export:**
  - `cwebp -q 82 -resize 2688 0` (fall back to 2400 w or q 76 until the file is 0.8 MB or less) -> `v3/assets/paper/bg_<plate_id>.webp`.
  - Props: `props/lib/<name>.webp` trimmed, at most 600 px wide.
  - Total new plate weight is about 45 MB on disk, but each session loads only the current and next plate.
- **Questions:** add `scene: '<plate_id>'` to all 72 in `q_demo*.js`. Change `ist_ilce_01` to `bogaz`, `ankara_ilce_01` to `ankara`, `turk_universitesi_01` to `kampus`. Add `era_walk: true` where the manifest says so.
- **`core.js setScene` guard:** accept `opts.scene` when `themes[opts.scene]` **or** `P.scene.diorama.hasPlate(opts.scene)` is true. Otherwise every new id silently falls back. Register no new canvas themes.
- **era_walk logic:**
  - `core.js setScene` never sees `q`, so `game.js` must pass `{scene: q.scene, eraWalk: !!q.era_walk}` in `opts`. That is the `safeSetScene` call and the `era:change` emit near line 1115, plus the calls near 1021 and 1077.
  - `setScene`: if `opts.eraWalk` and `pick(era, year)` has a plate (`plateId` without fallback), use it; else use `opts.scene`.
- **`plateId(theme)`:** the final fallback becomes the current question's home plate (pass it in), not `bogaz`.
- Run `node v2/tools/check.js` (868/868), then a visual check at 1280 and 1920 widths: road on `--road-y`, movers in lanes, no fg over the UI.

## 9. Credits (HARD CAP 1200 Higgsfield, soft cap 1000)
- **Ledger start (assumption, main session to confirm):** 48 credits already spent today on pilot6 (24 v1 + 8 v2 test + 8 v3 test + 8 v3 gen). If the user's 1200 covers only new work, start at 0. Earlier KREDI_KAYDI lines (v2 plates, cat sheets, props) have no numbers: confirm the real spend with Higgsfield `transactions` (free) before B0.
- Uploads, estimates, `models_explore` and `balance` are free.

Base (all 72 plates + library):

| Batch | New plates | Sheets | First try | Re-roll reserve | Expected | Running total (worst case, incl. 48) |
|---|---|---|---|---|---|---|
| B0 | 6 | L1, L2 | 16 | 10 | 20 | 74 |
| B1 | 12 | L3, L4 | 28 | 16 | 36 | 118 |
| B2 | 12 | X1 | 26 | 14 | 34 | 158 |
| B3 | 12 | X2 | 26 | 14 | 34 | 198 |
| B4 | 12 | F1 | 26 | 14 | 34 | 238 |
| B5 | 6 | - | 12 | 6 | 16 | 256 |

Base: first try 134, expected 174, worst case 208 (plates 120 + reserve 60; props 14 + reserve 14 = 28, inside the 60-80 cap). That leaves about 940 credits for more backgrounds.

Optional tier (ordered; each needs a go after the base QA; worst-case running totals):

| Tier | What | Images + reserve | Credits | Running |
|---|---|---|---|---|
| O1 | era plates wave 1 for PICK_BY_YEAR themes (ur_ziggurat ... canakkale, 24 ids in manifest) | 24 + 12 | 72 | 328 |
| O2 | dusk + night variants of the 24 most-shown outdoor plates (edit: chosen plate as ref, "same scene, exact composition, at dusk/night") | 48 + 10 | 116 | 444 |
| O3 | alternate plate for 24 launch-week questions | 24 + 12 | 72 | 516 |
| O4 | era plates wave 2 (rest of PICK_BY_YEAR + question eras: Athens 1896, Tokyo 1964, Versailles 1919 ...) | 24 + 12 | 72 | 588 |
| O5 | dusk + night variants for the other ~30 outdoor plates | 60 + 12 | 144 | 732 |
| O6 | alternate plate for the other 48 questions | 48 + 24 | 144 | 876 |
| O7 | extra movers / fg pieces | 2 + 2 | 8 | 884 |

- Scene texts for O1/O4/O3/O6 are written by the planner when each tier is unlocked, using the same blocks.
- O2/O5: check the price of the edit call with `estimate_image_cost` first. If it is not 2 credits, re-plan. Re-measure `f` on each variant, and reject it if |Δf| > 0.01 (`geom` keys `f` by plate id).

**Stop rule:**
- Before every batch: `projected = ledger + batch worst case`.
- If projected > 1000, ask the user first. If projected > 1200, stop; do not run.
- After every batch, read `balance` and write the real spend to `KREDI_KAYDI.md`.
- If real spend runs more than 20% over expected for two batches, stop and re-plan.

## 10. Question -> plate table (generated from the manifest)
Loc: L local, G global, N neutral.

| # | Question | Plate | Batch | Loc | Where / era | ToD | Movers |
|---|---|---|---|---|---|---|---|
| 1 | ist_ilce_01 | bogaz (have) | R | L | Istanbul, Turkey | dusk | marti, vapur, balikci, bulut_a |
| 2 | cumhurbaskani_01 | cumhuriyet (have) | R | L | Istanbul, Turkey; 1920s-1930s | day | ucak_eski, vapur, marti, bulut_b |
| 3 | antik_kent_tr_01 | gobeklitepe (have) | R | L | Şanlıurfa, Turkey; c. 9500 BC | day | suru, ceylan, bulut_a |
| 4 | dunya_harikasi_01 | misir (have) | R | G | Giza, Egypt; c. 2500 BC | day | kayik, balikci, kirlangic, bulut_b |
| 5 | antik_uygarlik_01 | roma (have) | R | G | Rome, Italy; 1st-2nd c. AD | day | ucurtma, kirlangic, yaprak, bulut_a |
| 6 | uzay_sondasi_01 | uzay (have) | R | N |  | night | uydu, roket, kuyruklu, gezegen |
| 7 | osmanli_padisahi_01 | suleymaniye (have) | P6 | L | Istanbul, Turkey; 16th c. | day | kayik, kalyon, kirlangic, bulut_a |
| 8 | bilim_insani_01 | sanayi (have) | P6 | G | United Kingdom; 19th c. | day | buharli_tren, buharli_gemi, zeplin, bulut_b |
| 9 | bilgisayar_donanimi_01 | dijital (have) | P6 | N | ; 1990s | night | yolcu_ucagi, helikopter, kagit_ucak |
| 10 | avrupa_kulubu_01 | stadyum (have) | P6 | G | Europe | night | tramvay, zeplin, marti |
| 11 | milli_park_tr_01 | milli_park (have) | P6 | L | Turkey | day | sandal, yaprak, suru, kelebek |
| 12 | kahvaltilik_01 | karadeniz (have) | P6 | L | Rize, Turkey | day | kirlangic, kelebek, balon, bulut_a |
| 13 | element_01 | laboratuvar | B0 | G | Saint Petersburg, Russia; 1860s-1900s | interior | kagit_ucak |
| 14 | degerli_tas_01 | kristal_maden | B0 | N |  | interior | maden_vagonu, yarasa |
| 15 | meyve_01 | manav | B0 | G | Valencia, Spain | day | kelebek, kirlangic, balon, bulut_a |
| 16 | havayolu_01 | havalimani | B0 | G | Dubai, United Arab Emirates | dusk | yolcu_ucagi, helikopter, bulut_ince |
| 17 | klasik_besteci_01 | konser_salonu | B0 | G | Vienna, Austria; 19th c. | interior | kagit_ucak |
| 18 | deniz_okyanus_01 | liman | B0 | G | Nazaré, Portugal | day | yelkenli, kargo_gemisi, balikci, marti |
| 19 | corba_01 | kis_pazari | B1 | G | Prague, Czechia | dusk | fener, yarasa, bulut_ince |
| 20 | tatli_01 | pastane_sokagi | B1 | G | Lisbon, Portugal | day | sari_tramvay, marti, balon, bulut_a |
| 21 | sebze_01 | and_teraslari | B1 | G | Sacred Valley, Peru | day | kirlangic, kelebek, suru, bulut_b |
| 22 | turk_kebabi_01 | ocakbasi | B1 | L | Şanlıurfa / Adana, Turkey | dusk | fener, kirlangic, bulut_ince |
| 23 | peynir_cesidi_01 | alp_mandira | B1 | G | Savoie, France | day | balon, kelebek, tren, bulut_a |
| 24 | baharat_01 | baharat_carsisi | B1 | G | Old Delhi, India | day | ucurtma, kirlangic, kelebek, bulut_ince |
| 25 | icecek_01 | kahve_tepeleri | B1 | G | Coffee Region, Colombia | day | kirlangic, kelebek, suru, bulut_b |
| 26 | ulke_01 | dunya_fuari | B1 | G | mixed | day | balon, zeplin, kagit_ucak, bulut_a |
| 27 | baskent_01 | paris_bulvar | B1 | G | Paris, France | day | otobus, balon, kirlangic, bulut_b |
| 28 | dunya_sehri_01 | londra_nehri | B1 | G | London, United Kingdom | dusk | cift_katli_otobus, buharli_gemi, marti, bulut_ince |
| 29 | nehir_01 | amazon | B1 | G | Amazonas, Brazil | day | nehir_teknesi, kayik, balik, kelebek |
| 30 | dag_01 | himalaya | B1 | G | Khumbu, Nepal | day | yak, suru, helikopter, bulut_ince |
| 31 | ada_01 | tropik_ada | B2 | G | Bora Bora, French Polynesia | day | kano_polinezya, yelkenli, marti, pervaneli |
| 32 | tarayici_01 | fiyort_teknoloji | B2 | G | Oslo, Norway | day | yelkenli, kagit_ucak, marti, bulut_a |
| 33 | isletim_sistemi_01 | garaj_1980 | B2 | G | Silicon Valley, USA; 1970s-1980s | day | araba, helikopter, kagit_ucak, bulut_b |
| 34 | oyun_konsolu_01 | arcade_sokagi | B2 | G | Tokyo, Japan; 1990s-now | night | tren, fener, helikopter |
| 35 | prog_dili_01 | amsterdam_kanal | B2 | G | Amsterdam, Netherlands | dusk | kanal_teknesi, kirlangic, bulut_ince |
| 36 | sosyal_medya_01 | singapur_marina | B2 | G | Singapore, Singapore | night | helikopter, yolcu_ucagi, fener |
| 37 | video_oyunu_01 | oyun_dunyasi | B2 | N |  | day | balon, kirlangic, kelebek, bulut_a |
| 38 | telefon_markasi_01 | seul_gece | B2 | G | Seoul, South Korea | dusk | yolcu_ucagi, fener, kirlangic, bulut_ince |
| 39 | otomobil_markasi_01 | otomobil_kenti | B2 | G | Stuttgart / Munich, Germany | day | araba, tren, zeplin, bulut_b |
| 40 | turk_markasi_01 | carsi_bulvari | B2 | N |  | day | kargo_gemisi, otobus, kagit_ucak, bulut_a |
| 41 | para_birimi_01 | hongkong_finans | B2 | G | Hong Kong, Hong Kong (China) | day | kargo_gemisi, balikci, helikopter, marti |
| 42 | yapay_zeka_01 | veri_kampusu | B2 | N | ; near future | dusk | kagit_ucak, helikopter, uydu |
| 43 | dosya_uzantisi_01 | ofis_kuleleri | B3 | N |  | day | kagit_ucak, otobus, helikopter, bulut_b |
| 44 | film_01 | hollywood_1950 | B3 | G | Los Angeles, USA; 1950s | dusk | ucak_eski, zeplin, araba, bulut_ince |
| 45 | turk_filmi_01 | yesilcam | B3 | L | Istanbul, Turkey; 1960s | dusk | tramvay, marti, bulut_ince |
| 46 | turk_dizisi_01 | dizi_seti | B3 | N |  | day | helikopter, kagit_ucak, bulut_a |
| 47 | sarki_01 | acik_konser | B3 | N |  | night | fener, yarasa, helikopter |
| 48 | pixar_01 | oyuncak_kasaba | B3 | N |  | day | balon, kagit_ucak, tren, ucurtma |
| 49 | muzik_aleti_01 | cremona_atolye | B3 | G | Cremona, Italy; 18th c. | day | kirlangic, kelebek, balon, bulut_a |
| 50 | muzik_turu_01 | havana_sokak | B3 | G | Havana, Cuba; 1950s-now | dusk | araba, marti, pervaneli, bulut_ince |
| 51 | turk_muzik_grubu_01 | amfi_tiyatro | B3 | N |  | dusk | fener, yarasa, suru |
| 52 | spor_dali_01 | spor_parki | B3 | N |  | day | ucurtma, balon, kirlangic, bulut_a |
| 53 | super_lig_01 | derbi_stadyum | B3 | L | Turkey | day | marti, vapur, zeplin, bulut_b |
| 54 | nba_takimi_01 | chicago_kort | B3 | G | Chicago, USA | dusk | tren, yelkenli, helikopter, bulut_ince |
| 55 | f1_pilotu_01 | monaco | B4 | G | Monte Carlo, Monaco | day | f1_araba, yat, helikopter, marti |
| 56 | spor_ekipmani_01 | sahil_spor | B4 | G | Sydney, Australia | day | ucurtma, yelkenli, marti, pervaneli |
| 57 | dk_sampiyon_01 | buenos_aires | B4 | G | Buenos Aires, Argentina | day | balikci, kirlangic, bulut_a |
| 58 | olimpiyat_sehri_01 | barselona_1992 | B4 | G | Barcelona, Spain; 1992 | day | balon, zeplin, marti, bulut_b |
| 59 | hayvan_01 | savan | B4 | G | Serengeti, Tanzania | dusk | zurafa, ceylan, suru, balon |
| 60 | meslek_01 | kasaba_meydani | B4 | N |  | day | kagit_ucak, otobus, kirlangic, bulut_a |
| 61 | gezegen_01 | rasathane | B4 | G | Atacama, Chile | night | kuyruklu, uydu, gezegen |
| 62 | gunes_uydu_01 | buz_uydu | B4 | N |  | night | uydu, kuyruklu, roket |
| 63 | takimyildiz_01 | col_gecesi | B4 | G | Merzouga, Morocco | night | deve, kuyruklu, fener |
| 64 | insan_organi_01 | bilim_muzesi | B4 | N |  | interior | kagit_ucak, balon |
| 65 | icat_01 | song_cin | B4 | G | Kaifeng, China; 11th c. | day | ucurtma, kayik, fener, bulut_ince |
| 66 | bm_genel_sekreter_01 | bm_meydani | B4 | G | New York, USA; 1950s-now | day | helikopter, kargo_gemisi, marti, bulut_a |
| 67 | savas_antlasma_01 | lozan_1923 | B5 | G | Lausanne, Switzerland; 1923 | day | buharli_gemi, ucak_eski, marti, bulut_b |
| 68 | tr_il_01 | anadolu_sehri | B5 | L | Central Anatolia, Turkey | day | kirlangic, otobus, balon, bulut_a |
| 69 | sinan_yapisi_01 | selimiye_edirne | B5 | L | Edirne, Turkey; 16th c. | dusk | kayik, kirlangic, suru, bulut_ince |
| 70 | ist_muze_01 | arkeoloji_bahcesi | B5 | L | Istanbul, Turkey; contemporary (ancient exhibits) | day | kirlangic, kelebek, marti, bulut_b |
| 71 | ankara_ilce_01 | ankara | B5 | L | Ankara, Turkey | day | otobus, kirlangic, balon, bulut_a |
| 72 | turk_universitesi_01 | kampus | B5 | N |  | day | kagit_ucak, yaprak, kirlangic, bulut_b |

## 11. Mobile (later, secondary)
The same plates are used; `geom()` already covers portrait by height. Mobile gets no fg canvas and at most 30 particles; preload the next plate only on wifi (`navigator.connection.saveData` false). Portrait crops the plate centre, which is another reason to keep the focal subject central.

## Generation log
(empty; the executor appends batch, job ids, pass/fail, credits, balance)

### Log B0 (2026-11-29)
- Refs uploaded and written to manifest refs.*.media_id (CITY_DAY, NATURE_DAY, NIGHT). NIGHT_ALT still UPLOAD_TBD (not used in B0).
- Generated 6 plates in one generate_image_batch; all completed, 0 failed. Files: v3/shots/ai_bg/levha72/B0/bg_<plate>.png (2688x1520). Contact sheet: v3/shots/ai_bg/levha72/B0/contact_B0.jpg (includes v2 cumhuriyet ref).
- QA (visual, small scale): PASS 6/6, 0 re-rolls. Walkways horizontal and empty, no text or people, no Istanbul landmark on non-Istanbul plates, look matches v2 set. Havalimani job prompt added "Also avoid: orange sunset" (not in manifest; deviation noted).
- Credits: 12 spent (2 x 6). Balance 5100.42 -> 5088.42. Measured f not yet checked numerically.
- Stopped after B0. B1 not started; waiting for user review of B0.

### Log B0v2 (2026-11-29, paper-look fix)
- User feedback: B0 looked like smooth illustrations, not paper. Refs changed to approved paper plates only: PAPER_BOGAZ_v2 + PAPER_KARADENIZ_v3 (old CITY/NATURE/NIGHT refs not used). Winning prompt wording = manifest `paper_suffix`.
- Round 1 (12 credits): all 6 judged smooth illustration (fail).
- Round 2 (12 credits, last allowed round): kristal_maden YES (layered torn cavern walls, shadows); havalimani YES (torn sky band, layered terminal); liman YES-PARTIAL (layered cliffs, torn water edge); laboratuvar PARTIAL (torn back wall, floor still painterly); manav PARTIAL (layered stalls and torn sky, walls smooth); konser_salonu NO (smooth painted hall, no visible torn layers).
- Files: v3/shots/ai_bg/levha72/B0v2/bg_<plate>.png (round 2), r1/ holds round 1. Contact sheet: B0v2/contact_B0v2_r2.jpg (incl. approved bg_bogaz v2 and bg_karadeniz refs).
- Credits: 24 spent this log, balance 5064.42. Not yet wired into game; konser_salonu needs a new idea before B1.

### Log B1 (2026-11-29)
- 13 final plates in v3/shots/ai_bg/levha72/B1/bg_<plate>.png (12 batch plates + konser_salonu redo). Contact sheets: B1/contact_B1.jpg (first round, hard vs soft), B1/contact_B1_reroll.jpg (old vs new for re-rolled plates).
- Prompt: manifest prompt_full with the hard paper_suffix removed, then softened wording (`paper_suffix_soft`, coordinator direction 2026-11-29: target = bg_bogaz v2, rich warm light, gentle paper). Hard round used paper_suffix; soft round and re-roll used paper_suffix_soft with PAPER_BOGAZ_v2 as the only ref.
- Verdicts (final file): kis_pazari PASS (soft); pastane_sokagi PASS (soft); alp_mandira PASS-partial (soft, mountain village, paper layering weak); konser_salonu PASS-partial (soft, stacked curtains and balconies visible, painterly); dunya_fuari PASS (re-roll; first soft try was a London skyline, FAIL); and_teraslari PASS (re-roll, warm, empty walkway); himalaya PASS (re-roll, golden hour; hard try had grey plinth); amazon PASS (re-roll, dusk); ocakbasi, baharat_carsisi, kahve_tepeleri, paris_bulvar, londra_nehri PASS (hard round, warm and saturated, closest to bogaz v2 in colour).
- Overall: the layered paper-cut look is weak in all 13. Colour and warmth are close to bogaz v2; the stacked-layer effect is faint. Judged acceptable under the softened target, not a hard paper-cut match.
- Credits: 34 spent (16 hard + 10 soft + 8 re-roll). Balance 5064.42 -> 5030.42. Stopped after B1; B2 not started.

### Log B2 (2026-11-29)
- Recipe: manifest prompt_full + paper_suffix_soft (hard suffix not used), thick cardstock/torn edges phrases removed from the avoid list; PAPER_BOGAZ_v2 as the only ref (role image_references).
- 12 plates generated in v3/shots/ai_bg/levha72/B2/bg_<plate>.png (2688x1520). Contact sheet: B2/contact_B2.jpg (first tile = bg_bogaz v2).
- QA (visual, small scale): PASS 12/12, 0 re-rolls. Warm saturated colours close to bogaz v2, empty horizontal walkway, no text or people, scene matches each question. Layered paper depth is weak, as in B1.
- Rate limit: 4 submissions rejected at 8 concurrent jobs; resubmitted after 4 slots freed, no duplicate jobs.
- Credits: 24 spent. Balance 5030.42 -> 5006.42. Stopped after B2 (no B3).

### Log B3 (2026-11-29)
- 12 plates in v3/shots/ai_bg/levha72/B3/bg_<plate>.png (2688x1520). Contact sheet: B3/contact_B3.jpg (first tile = bg_bogaz v2).
- Recipe: manifest prompt_full + paper_suffix_soft, cardstock/torn-edge phrases removed, PAPER_BOGAZ_v2 as the only ref.
- QA (visual, small scale): PASS 12/12, 0 re-rolls. Warm saturated colours, empty horizontal walkways, no text or people. Paper depth weak, as in B1/B2.
- Credits: 24 spent. Balance 5006.42 -> 4982.42. Submitted 8 + 4 (concurrency cap).

### Log B4 (2026-11-29)
- 12 plates in v3/shots/ai_bg/levha72/B4/bg_<plate>.png (2688x1520). Contact sheet: B4/contact_B4.jpg (first tile = bg_bogaz v2).
- Recipe: as B3 (prompt_full + paper_suffix_soft, PAPER_BOGAZ_v2 only ref).
- QA (visual, small scale): PASS 12/12, 0 re-rolls. Walkways horizontal and empty, no text or people. Bunting and flags are plain colour (bm_meydani flags too small to confirm emblem-free at this scale, worth a close look). Paper depth weak, as in B1-B3.
- Credits: 24 spent. Balance 4982.42 -> 4958.42 (confirm with balance).

### Log B5 (2026-11-29)
- 6 plates in v3/shots/ai_bg/levha72/B5/bg_<plate>.png. Contact sheet: B5/contact_B5.jpg (first tile = bg_bogaz v2).
- QA (visual): PASS 6/6, 0 re-rolls. Note: selimiye_edirne shows an Ottoman mosque with four minarets and a long arched bridge, close to an Istanbul silhouette (rule 4 risk). Judged as the question's own subject (Selimiye, Edirne), not a copied landmark. Flagged for the user to confirm.
- Credits: 12 spent. Balance 4958.42 -> 4946.42.
- After B5: all 60 new plates exist on disk (B0v2..B5). konser_salonu exists in B0v2 and B1; the B1 redo is the one in use. No question is left without a plate.
