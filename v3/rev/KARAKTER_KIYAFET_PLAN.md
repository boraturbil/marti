# KARAKTER_KIYAFET_PLAN: animal companions, round 2 (PLAN ONLY, not yet run)

Date: 2026-11-30. Planned by Opus, to be executed by a Sonnet subagent.
Trigger: user feedback on round 1 (`v3/shots/ai_bg/karakterler/*.png`): every animal wore the cat's outfit
(buckle felt hat, long buttoned coat with tile trim, scarf, satchel with rolled map, pocket compass, brown boots).
Goal: keep the paper-cut quality, but give each animal an **original look driven by a characteristic
animal-to-outfit pairing**: personality decides outfit, headwear, accessory, silhouette, palette and hand prop.
All remain explorers of the same world. Turkish touches only where natural (4 of 7), not forced.

## 1. Fixed generation settings (every job)
- Model `gpt_image_2_6`, aspect `16:9`, resolution `2k`, quality `high`, background `transparent`.
- One reference image: cat job `0cce57c2-933b-4a84-8fb4-b92786c639a2`, role `image_references`.
- One job per animal, 1 try each; a 2nd try only if an acceptance check fails (max 2 per animal).
- Run `estimate_image_cost` once before the batch and report the total to the coordinator.
- Output: `v3/shots/ai_bg/karakterler/v2/{tilki,tavsan,kopek,kaplumbaga,kapibara,sincap,ceylan}.png`
  (do not overwrite round 1). Log every job id + credits in `v3/rev/KREDI_KAYDI.md`.
- Use the `[REF]`, `[LAYOUT]` and `[BAN]` blocks below verbatim; they are already expanded inside each prompt.

## 2. Pairing table

| Animal | Personality → role | Silhouette hook (120 px) | Headwear | Body / outfit | Hand prop | Feet | Palette |
|---|---|---|---|---|---|---|---|
| Cat (existing) | curious seyyah | wide hat + long coat | brown buckle felt hat | cobalt long coat, tile trim, red scarf | pocket compass, satchel+map | brown boots | cobalt / brown / crimson |
| Fox (tilki) | clever, sly → night scout / lookout | pointed short capelet triangle + big tail + extended spyglass | none; brass goggles pushed up on forehead | short hooded capelet to the waist, fitted sleeveless tunic, belt with small pouches | brass telescoping spyglass | bare paws, dark "sock" fur | charcoal slate + teal lining + copper |
| Rabbit (tavşan) | fast, alert → Ottoman courier ("tatar") | tall ears with headband, slim body, big bare feet, flying sash ends | tasseled turquoise headband between the ears | short open bolero vest, loose knee-length shalvar tied at the knee, wide sash | sealed letter with red wax seal; mail pouch on hip | bare big feet | butter yellow + white + turquoise |
| Dog (köpek) | loyal, helpful → mountain rescue guide | chunky round sweater torso + rope coil loop on shoulder + lantern | cream knitted pompom beanie (floppy ears hang below) | thick cable-knit roll-neck sweater, short sturdy trousers, coiled rope across the chest | small tin lantern | grey low felt trail shoes + rolled wool socks | forest green + cream + tin grey |
| Turtle (kaplumbağa) | slow, wise → star-gazing astronomer (Takiyüddin echo) | domed shell + round spectacles + small round cap + disc prop | small aubergine velvet skullcap with gold star embroidery | sleeveless short embroidered front panel (shell stays bare), tiny book strapped to shell | brass astrolabe disc | pointed mustard leather slippers | aubergine plum + gold + mustard |
| Capybara (kapibara) | calm, unbothered → hamam regular | barrel body + stacked towel and a small orange on the head + striped wrap | folded mint towel, one small orange balanced on top | striped peştamal tied at the waist (knee length), loose short-sleeved linen shirt | small hammered copper hamam bowl (tas) | wooden nalın clogs | pomegranate-pink & white stripes + mint + copper |
| Squirrel (sincap) | busy, hoarding, acrobatic → Black Sea hazelnut forager | acorn-cap dome on head + huge S-curved tail + hip basket | oversized acorn-cap hat (brown, scaly texture, little stem) | short powder-blue canvas smock with many small patch pockets, tan cross-body strap | one large hazelnut held in both paws; small wicker hip basket of hazelnuts on the left hip | bare paws | dusty powder blue + tan + hazelnut brown |
| Gazelle (ceylan) | graceful, swift, the classic beauty of Turkish folk songs → wandering minstrel ("âşık") | tall slim body, short lyre horns, large ears, long neck, diagonal instrument neck | none (horns); one thin red ribbon tied on the left horn | short wine-red felt vest with gold embroidery, cream full-sleeve shirt, slim dark brown trousers, narrow sash | small cura (smallest bağlama), held by its neck | bare dark hooves | wine red + cream + gold + dark brown |

Distinctness rules checked in the table: no long buttoned coat, no buckle hat, no long flowing scarf, only the
cat has a compass, only the cat has brown boots, no two animals share a main colour, no two share a headwear
type, no two share a hand prop. Nothing large drags on the ground (walk/think/happy/shrug frames stay clean).

## 3. Shared blocks (already expanded in the prompts)
`[REF]` The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality,
lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy
anything the character in the reference wears.

`[BAN]` Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat, coat with tile-pattern trim
at hem or cuffs, crimson or any long flowing scarf, leather satchel, rolled parchment map, pocket compass, chain,
brown leather boots.

`[LAYOUT]` Same character shown four times in one row, evenly spaced with wide empty gaps between them, all the
same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter
front view; (3) front view; (4) back view. The whole figure, including ears/horns/hat, fits inside the frame with
a generous empty margin above and below. Transparent background, no floor, no cast shadow on a floor, no glow,
no outline halo, no text, no numbers, no frame borders. All four views must agree exactly on every outfit detail.

## 4. Prompts (ready to paste)

### 4.1 Fox → `tilki.png`
```
Character design sheet of a single anthropomorphic fox, a clever night scout and lookout, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy anything the character in the reference wears.
Same fox shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the ears, fits inside the frame with a generous empty margin above and below.
The fox: bright orange-red fur, white muzzle, chest and tail tip, dark brown-black lower legs and ear backs, tall pointed ears, narrow sly smiling eyes, large bushy tail curving up behind. Outfit: a short hooded capelet in charcoal slate grey reaching only to the waist, cut as a sharp triangle with a teal lining visible at the edges, hood lowered on the back; a fitted sleeveless tunic in darker slate under it; a narrow copper-brown belt with two tiny pouches; brass round goggles pushed up on the forehead between the ears; no shoes, bare paws. Hand prop: a brass telescoping spyglass held in the right paw (in the side view raised slightly forward).
Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat, coat with tile-pattern trim at hem or cuffs, crimson or any long flowing scarf, leather satchel, rolled parchment map, pocket compass, chain, brown leather boots.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, body, capelet, each arm, each leg, tail), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. All four views agree exactly on every outfit detail.
```

### 4.2 Rabbit → `tavsan.png`
```
Character design sheet of a single anthropomorphic rabbit, a quick Ottoman-era courier ("tatar" mail runner), built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy anything the character in the reference wears.
Same rabbit shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the tall ears, fits inside the frame with a generous empty margin above and below.
The rabbit: soft grey-beige fur, cream belly and muzzle, very tall upright ears with pink inner ears, bright alert eyes, small round white tail, large bare hind feet. Outfit: a short open bolero vest in butter yellow with small white zigzag edging; a loose white shirt with rolled sleeves; loose white knee-length shalvar trousers gathered and tied just below the knee; a wide turquoise sash around the waist with two short ends hanging at the side; a turquoise headband with a small tassel, worn across the head between the ears; a small round tan mail pouch on the right hip on a short strap; bare feet. Hand prop: a sealed folded letter with a red wax seal held up in the right paw.
Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat, coat with tile-pattern trim at hem or cuffs, crimson or any long flowing scarf, leather satchel, rolled parchment map, pocket compass, chain, brown leather boots.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, each ear, body, vest, each arm, each leg, tail), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. All four views agree exactly on every outfit detail.
```

### 4.3 Dog → `kopek.png`
```
Character design sheet of a single anthropomorphic dog, a loyal mountain rescue guide, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy anything the character in the reference wears.
Same dog shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure fits inside the frame with a generous empty margin above and below.
The dog: golden-tan fur with cream muzzle and chest, long floppy brown ears, warm friendly eyes, small tongue showing, fluffy curled tail. Outfit: a thick chunky cable-knit roll-neck sweater in forest green, its knit texture cut as layered paper ribs, slightly oversized and rounded; short sturdy dark-grey trousers to just below the knee; rolled cream wool socks; low lace-up grey felt trail shoes; a cream knitted beanie with a pompom on top of the head, the floppy ears hanging below it; a coiled beige rope worn diagonally across the chest from the left shoulder. Hand prop: a small tin lantern with a warm amber paper flame held in the right paw by its ring handle (no glow around it).
Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat, coat with tile-pattern trim at hem or cuffs, crimson or any long flowing scarf, leather satchel, rolled parchment map, pocket compass, chain, brown leather boots.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, each ear, body, rope, each arm, each leg, tail), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. All four views agree exactly on every outfit detail.
```

### 4.4 Turtle → `kaplumbaga.png`
```
Character design sheet of a single anthropomorphic turtle, a slow and wise star-gazing astronomer in the spirit of an Ottoman observatory scholar, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy anything the character in the reference wears.
Same turtle shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure fits inside the frame with a generous empty margin above and below.
The turtle: sage-green skin with darker green spots, a calm gentle smile, a domed olive-brown shell with clear hexagonal plates, short sturdy limbs, small tail. The shell is never covered. Outfit: small round brass-rimmed spectacles; a small round aubergine-plum velvet skullcap with tiny gold embroidered stars; a short sleeveless embroidered front panel in aubergine plum with a gold star-and-crescent-moon border, covering only the chest and belly and tied at the sides so the shell stays bare; a narrow gold cord belt; a tiny closed leather-bound book strapped flat onto the shell with a thin strap; pointed mustard-yellow leather slippers with upturned tips. Hand prop: a brass astrolabe disc with cut-out openwork held in the right paw at chest height.
Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat, coat with tile-pattern trim at hem or cuffs, crimson or any long flowing scarf, leather satchel, rolled parchment map, pocket compass, chain, brown leather boots.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, shell, front panel, each arm, each leg, tail), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. All four views agree exactly on every outfit detail.
```

### 4.5 Capybara → `kapibara.png`
```
Character design sheet of a single anthropomorphic capybara, a calm and completely unbothered regular of the Turkish bath (hamam), built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy anything the character in the reference wears.
Same capybara shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the towel and orange on the head, fits inside the frame with a generous empty margin above and below.
The capybara: warm reddish-brown coarse fur, barrel-shaped body, big blunt square snout, small round ears, half-closed serene eyes, a peaceful little smile. Outfit: a striped hamam peştamal wrap in pomegranate pink and white stripes, tied at the waist and reaching the knees; a loose short-sleeved off-white linen shirt; a neatly folded mint-green towel resting flat on top of the head with one small round orange balanced on it; wooden nalın clogs with a narrow leather strap. Hand prop: a small hammered copper hamam bowl (tas) held in the right paw at belly height.
Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat, coat with tile-pattern trim at hem or cuffs, crimson or any long flowing scarf, leather satchel, rolled parchment map, pocket compass, chain, brown leather boots.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, towel, orange, body, wrap, each arm, each leg), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. All four views agree exactly on every outfit detail.
```

### 4.6 Squirrel → `sincap.png` (no round-1 sheet; animal fully described)
```
Character design sheet of a single anthropomorphic red squirrel, a busy acrobatic hazelnut forager from the Black Sea forests, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy anything the character in the reference wears.
Same squirrel shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the hat and the tail, fits inside the frame with a generous empty margin above and below.
The squirrel: small and nimble, rich russet-red fur, cream-white belly and chest, small pointed ears with little dark tufts at the tips, big shiny dark eyes, tiny pink nose, short whiskers made of thin black paper strips, and a very large fluffy tail rising behind the back in a tall S-curve, its fur cut as many layered feather-like paper strips. Outfit: an oversized acorn-cap hat in warm brown with a scaly cut-paper texture and a tiny stem on top; a short dusty powder-blue canvas smock reaching the hips, covered with several small patch pockets with tan stitching; a tan cross-body strap from the right shoulder to the left hip carrying a small round wicker basket filled with hazelnuts, sitting on the left hip (not on the back, so the tail stays free); bare paws. Hand prop: one large hazelnut held in both front paws at chest height.
Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat, coat with tile-pattern trim at hem or cuffs, crimson or any long flowing scarf, leather satchel, rolled parchment map, pocket compass, chain, brown leather boots.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, acorn hat, body, smock, basket, each arm, each leg, tail), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. All four views agree exactly on every outfit detail.
```

### 4.7 Gazelle → `ceylan.png` (no round-1 sheet; animal fully described)
```
Character design sheet of a single anthropomorphic gazelle, a graceful wandering minstrel (Anatolian "âşık" folk poet), built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy anything the character in the reference wears.
Same gazelle shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the horns and ears, fits inside the frame with a generous empty margin above and below; the gazelle is about the same overall height as a cat-sized companion, so keep the horns short.
The gazelle: slender and graceful with a long elegant neck and slim legs ending in small dark hooves; sandy golden-tan fur, white belly, throat and rump; a dark brown horizontal stripe along each flank; a white stripe running from above each eye down to the muzzle, bordered by a thin dark line; large dark gentle eyes with long lashes; large long ears; a black nose; a short dark-tipped tail. Horns: two short, slender, dark ringed horns rising from the forehead in a gentle lyre curve, slightly curved back and tips turning a little inward, NOT branched antlers, no tines (no hat, the horns are the head silhouette). Outfit: a short wine-red felt vest with fine gold embroidered vine scrolls at the edges; a cream full-sleeved shirt with slightly loose cuffs; a narrow gold-and-wine striped sash at the waist; slim dark brown trousers; one thin red ribbon tied in a small bow on the left horn; bare hooves. Hand prop: a small cura (the smallest Turkish long-necked lute, short and light, about as long as the gazelle's arm) held by its neck in the right hand, the body of the instrument resting against the hip, never touching the ground.
Must NOT appear: branched deer antlers, wide-brim felt hat, any hat with a buckle, long buttoned coat, coat with tile-pattern trim at hem or cuffs, crimson or any long flowing scarf, leather satchel, rolled parchment map, pocket compass, chain, brown leather boots.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, horns, each ear, body, vest, each arm, each leg, tail, instrument), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. All four views agree exactly on every outfit detail.
```

## 5. Acceptance checks (per sheet; fail any = one retry, max 2 tries)
1. **No cat leftovers:** none of the [BAN] items visible in any of the 4 views (buckle hat, long coat, tile trim,
   long scarf, satchel, map roll, compass, chain, brown boots).
2. **Pairing present:** headwear, outfit, hand prop and feet match section 2 for that animal; palette main colour correct.
3. **Distinct from siblings:** place all 7 + cat side by side scaled to 120 px tall: each is identifiable by
   silhouette alone (grey-fill test) and no two share a main outfit colour.
4. **Layout:** exactly 4 views in one row, order side-right / three-quarter / front / back, equal size, same
   ground line, wide gaps (cuttable by `tools/paper/slice.js`), nothing cropped (ears, horns, towel, tail).
5. **Consistency:** all 4 views agree on every outfit detail (colours, which hand holds the prop, ribbon side, basket side).
6. **Clean output:** transparent background, no floor, no shadow plate, no glow/halo, no text or numbers.
7. **Animation-ready:** no part reaches the ground except feet; prop is held, not dragged; tail/sash/capelet
   do not hide the legs in the side view.
8. **Quality:** same paper material, cut-edge crispness and upper-left lighting as the cat sheet.
9. **Gazelle anatomy:** short ringed lyre-shaped horns (never branched antlers), white eye stripes, dark flank stripe.

## 6. Hand-off
Executor (Sonnet subagent) generates the 7 jobs with section 1 settings, saves to `karakterler/v2/`,
builds one downscaled contact sheet (7 rows) for the coordinator, logs credits, and reports pass/fail per
check. No Higgsfield call happens until the coordinator/user approves this plan.
