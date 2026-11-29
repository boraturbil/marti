# KARAKTER_GLOBAL_PLAN: animal companions, round 3, global archetypes (PLAN ONLY, not yet run)

Date: 2026-11-30. Planned by Opus. No Higgsfield call until the coordinator/user approves.
Trigger (user, verbatim Turkish): "bunlar çok güzel bunları bi kaydet. ama bunlar çok türk motifli çok yerel.
yarın öbür gün globale açıldıgımızda işlemeyebilir. ... her karakter için ikişer tane farklı farklı varyans
yapsın toplam 16 görsel yani biz seçelim"

## 0. Keep the local set
The round-2 local set (`v3/shots/ai_bg/karakterler/v2/*.png`, `kontak.jpg`, plan `v3/rev/KARAKTER_KIYAFET_PLAN.md`)
is SAVED as the "local theme set" (possible future TR-only skins). Do not overwrite, move or regenerate it.
Round 3 writes to a new folder: `v3/shots/ai_bg/karakterler/global/`.

## 1. Design rules
- Universal profession / adventure / hobby archetypes that read instantly worldwide.
- NO Turkish/Ottoman or any other regional, national, ethnic or religious dress or motif (no regional prints,
  no folk instruments, no national hats such as beret/fez/sombrero/kimono-type garments).
- No copyrighted or trademarked characters, no recognisable franchise look, no logos, letters, numbers or
  emblems, no weapons (pirate has no sword, no skull and crossbones).
- 16 sheets all distinct: each has its own headwear type, main colour, hand prop and silhouette hook.
- Readable at 120 px (one big silhouette hook per character); animation-friendly (walk / think / happy / shrug):
  nothing drags on the ground, props held in ONE hand, outfits symmetrical.
- Round-2 fixes built into every prompt: no strict left/right hand (just "one hand, same hand in all four
  views"); asymmetric details kept to a minimum (no one-sided straps, ribbons, badges, cross-body bags);
  every garment named again for the back view; gazelle wears clearly full trousers at the natural waist.

## 2. Generation settings (every job)
- Model `gpt_image_2_6`, aspect `16:9`, resolution `2k`, quality `high`, background `transparent`.
- One reference image: cat job `0cce57c2-933b-4a84-8fb4-b92786c639a2`, role `image_references`, used ONLY for
  paper material, lighting, rendering, proportions and sheet layout.
- 16 jobs, 1 try each. A 2nd try only for a sheet that fails a hard check (section 5, checks 1, 4, 6, 9, 10),
  max 2 tries per sheet. Run `estimate_image_cost` once for the 16 before submitting and report the total.
- Log every job id and credits in `v3/rev/KREDI_KAYDI.md`.
- Output: `v3/shots/ai_bg/karakterler/global/<name>_a.png` and `_b.png`, names:
  kedi, tilki, tavsan, kopek, kaplumbaga, kapibara, sincap, ceylan (16 files).
- After the batch: one downscaled contact sheet `global/kontak_global.jpg` (8 rows: A | B per animal, grey bg)
  so the user can pick one per animal.

## 3. Pairing table

| # | File | Animal / personality | Archetype | Silhouette hook (120 px) | Headwear | Outfit | Hand prop | Feet | Main colour |
|---|---|---|---|---|---|---|---|---|---|
| 1 | kedi_a | cat, curious | astronaut | round helmet + life-support box on back | white open-face space helmet with two ear domes | white puffy space suit, sky-blue panels | small ringed-planet model | chunky white moon boots | white + sky blue |
| 2 | kedi_b | cat, curious | pirate captain (friendly) | tricorn + striped torso | black tricorn hat, plain white edge | navy-white striped shirt, short black open vest, red sash knotted at centre, dark knee trousers | brass spyglass | bare paws | navy stripes + black |
| 3 | tilki_a | fox, clever | stage magician | small top hat + waist-length cape | short royal-purple top hat, gold band | purple waist-length cape (gold lining), purple waistcoat, white shirt, black bow tie, black trousers | black wand with white tip | black shoes | royal purple + gold |
| 4 | tilki_b | fox, clever | detective | flat cap + big round lens | grey houndstooth flat cap | hip-length belted camel jacket, white shirt, brown bow tie, dark brown trousers | large brass magnifying glass | bare paws | camel + grey |
| 5 | tavsan_a | rabbit, fast | sprinter athlete | tall ears over sweatband, lean body, trophy | white terry sweatband | plain lime sleeveless running top with white side stripes, white running shorts | small gold trophy cup | lime-and-white running shoes | lime green + white |
| 6 | tavsan_b | rabbit, alert, busy | gardener | wide straw hat with ears through it | wide straw sun hat, ears through two holes | denim-blue dungarees, carrot in centre bib pocket, cream T-shirt | small green watering can | bare big feet | denim blue + straw |
| 7 | kopek_a | dog, loyal, brave | firefighter | fire helmet with long back brim | red fire helmet, blank front shield | short red turnout jacket with reflective bands, charcoal trousers with bands | brass hose nozzle + short coiled hose | short black rubber boots | fire red |
| 8 | kopek_b | dog, helpful | mail carrier | peaked cap + parcel under arm | teal peaked cap, blank front | short teal jacket, cream shirt, grey trousers, small canvas pouch at belt front | brown-paper parcel with twine | grey sneakers | teal |
| 9 | kaplumbaga_a | turtle, wise | professor | mortarboard + book stack | black mortarboard, short tassel hanging at the back | burgundy knitted sweater vest (front only, shell bare), white shirt collar, small bow tie, round glasses | stack of three books held against chest | brown loafers | burgundy |
| 10 | kaplumbaga_b | turtle, calm, at home in water | deep-sea diver | big round brass helmet | brass diving helmet, front window open (no glass) | short slate-grey canvas diving vest (front only, shell bare), brass collar | large spiral seashell | heavy brass-capped diving boots | brass + slate grey |
| 11 | sincap_a | squirrel, acrobatic | vintage aviator | leather cap with goggles + huge tail | tan leather aviator cap, goggles on top | short olive bomber jacket with cream fleece collar, tan trousers | small wooden propeller-plane model | bare paws | olive + tan |
| 12 | sincap_b | squirrel, busy | builder | hard hat + hi-vis vest + tool belt | white construction hard hat | hi-vis orange vest with silver bands over grey T-shirt, tool belt, khaki trousers | small wooden toolbox | yellow work shoes | hi-vis orange |
| 13 | kapibara_a | capybara, chill | beach vacationer | swim ring around waist + bucket hat | soft cream bucket hat, sunglasses pushed up | hot-pink short-sleeved shirt with simple white flower dots, turquoise swim shorts, striped swim ring around the waist | tall glass of lemonade with straw | flip-flops | hot pink + turquoise |
| 14 | kapibara_b | capybara, patient | angler | sou'wester + rod | sunflower-yellow sou'wester rain hat | short sunflower-yellow rain jacket, navy trousers | short fishing rod held upright, small paper fish on the line | dark green rubber boots | sunflower yellow |
| 15 | ceylan_a | gazelle, graceful, swift | tennis player | visor + racket | white tennis visor (horns rise above it) | plain mint polo shirt tucked into cream full-length straight trousers, belt at natural waist | tennis racket | bare dark hooves | mint + cream |
| 16 | ceylan_b | gazelle, graceful, artistic | painter | horns + palette + loose smock | none (horns) | loose peach painter's smock to the hip with small paint splashes, chocolate full-length loose trousers, belt at natural waist | wooden palette with paint dabs, brush resting on it | bare dark hooves | peach + chocolate |

Distinctness checked: 15 different headwear types + one bare-horns head; no two main colours alike; no
repeated prop (one glass lens only: fox_b; one telescope only: cat_b); no long coats, no long scarves, no
cross-body bags; nothing touches the ground except feet; every top ends at the hip or above.

## 4. Prompts (ready to paste; shared blocks already expanded)

### 4.1 Cat A, astronaut → `kedi_a.png`
```
Character design sheet of a single anthropomorphic cat, a curious young astronaut, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image shows this same cat: keep its species, face, orange tabby fur pattern, white muzzle and chest, pink inner ears and ringed orange-and-cream tail, and use the reference for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy anything the cat in the reference wears.
Same cat shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the helmet and the tail, fits inside the frame with a generous empty margin above and below.
Outfit: a white open-face space helmet, rounded, with two small rounded ear domes on top and no glass, so the whole face is clearly visible; a white puffy space suit with soft quilted segments, sky-blue panels on the chest, knees and cuffs, a sky-blue collar ring where the helmet meets the suit; a small white rectangular life-support box worn centred on the back with two short sky-blue tubes; chunky white moon boots with sky-blue soles; the tail comes out through the back of the suit. Hand prop: a small ringed-planet model (pale orange sphere with a sky-blue ring) held in one hand, the same hand in all four views.
Keep the outfit symmetrical: no one-sided straps, ribbons, patches or badges. In the back view the helmet, suit, life-support box and boots are all clearly visible.
Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat or any coat reaching below the hip, tile-pattern trim, crimson or any long flowing scarf, leather satchel, rolled map or scroll, pocket compass, chain, brown leather boots, any text, letters, numbers, flags, logos or emblems, any weapon, any national, ethnic or religious costume element.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, helmet, body, backpack, each arm, each leg, tail), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. Reads as a clear silhouette at small size. All four views agree exactly on every outfit detail.
```

### 4.2 Cat B, pirate captain → `kedi_b.png`
```
Character design sheet of a single anthropomorphic cat, a cheerful friendly pirate captain (storybook style, not scary), built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image shows this same cat: keep its species, face, orange tabby fur pattern, white muzzle and chest, pink inner ears and ringed orange-and-cream tail, and use the reference for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy anything the cat in the reference wears.
Same cat shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the hat, ears and tail, fits inside the frame with a generous empty margin above and below.
Outfit: a black tricorn hat with a plain thin white edge, sitting between the ears, no emblem; a navy-and-white horizontal striped long-sleeved shirt; a short black open vest ending at the waist; a red cloth sash around the waist tied in a small knot at the front centre with two short ends hanging straight down the middle; dark grey knee-length trousers; bare paws; the tail is free behind. Hand prop: a short brass spyglass (telescope) held in one hand, the same hand in all four views.
Keep the outfit symmetrical: no eye patch, no one-sided straps, ribbons, patches or badges. In the back view the tricorn hat, striped shirt, black vest, red sash and trousers are all clearly visible.
Must NOT appear: wide-brim felt hat, any hat with a buckle, feathered hat, long buttoned coat or any coat reaching below the hip, tile-pattern trim, crimson or any long flowing scarf, leather satchel, rolled map or scroll, pocket compass, chain, brown leather boots, any boots, sword, cutlass, pistol or any weapon, skull, crossbones, any text, letters, numbers, flags, logos or emblems, any national, ethnic or religious costume element.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, hat, body, vest, sash, each arm, each leg, tail), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. Reads as a clear silhouette at small size. All four views agree exactly on every outfit detail.
```

### 4.3 Fox A, stage magician → `tilki_a.png`
```
Character design sheet of a single anthropomorphic fox, a clever and charming stage magician, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy the reference character's species or anything it wears.
Same fox shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the hat, ears and tail, fits inside the frame with a generous empty margin above and below.
The fox: bright orange-red fur, white muzzle, chest and tail tip, dark brown-black lower legs and ear backs, tall pointed ears, narrow sly smiling eyes, large bushy tail curving up behind.
Outfit: a short royal-purple top hat with a gold band, sitting between the ears; a royal-purple cape that reaches only the waist, with a gold inner lining visible at the edges, fastened at the throat with a small round gold clasp at the centre; a purple waistcoat with small gold buttons; a white shirt; a black bow tie; slim black trousers; small black shoes; the tail comes out freely below the cape. Hand prop: a black magic wand with a white tip, held in one hand, the same hand in all four views.
Keep the outfit symmetrical: no one-sided straps, ribbons, patches or badges. In the back view the top hat, the purple cape covering the back, the trousers and shoes are all clearly visible.
Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat or any coat reaching below the hip, tile-pattern trim, crimson or any long flowing scarf, leather satchel, rolled map or scroll, pocket compass, chain, brown leather boots, goggles, any text, letters, numbers, playing-card symbols, logos or emblems, any weapon, any national, ethnic or religious costume element.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, hat, body, cape, each arm, each leg, tail), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no sparkles, no outline halo, no text, no numbers, no frame borders. Reads as a clear silhouette at small size. All four views agree exactly on every outfit detail.
```

### 4.4 Fox B, detective → `tilki_b.png`
```
Character design sheet of a single anthropomorphic fox, a sharp-eyed clever detective, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy the reference character's species or anything it wears.
Same fox shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the ears and tail, fits inside the frame with a generous empty margin above and below.
The fox: bright orange-red fur, white muzzle, chest and tail tip, dark brown-black lower legs and ear backs, tall pointed ears, narrow sly smiling eyes, large bushy tail curving up behind.
Outfit: a grey-and-white houndstooth flat cap with a short front peak, sitting between the ears; a camel-coloured jacket that ends at the hip, with a matching belt tied at the front centre, two front patch pockets, one on each side; a white shirt; a small brown bow tie; dark brown trousers; bare paws; the tail comes out freely below the jacket. Hand prop: a large brass magnifying glass with a round lens, held in one hand, the same hand in all four views.
Keep the outfit symmetrical: no one-sided straps, ribbons, patches or badges. In the back view the flat cap, the camel jacket with its belt, and the trousers are all clearly visible.
Must NOT appear: wide-brim felt hat, any hat with a buckle, deerstalker hat, fedora, long trench coat or any coat reaching below the hip, cape, tile-pattern trim, crimson or any long flowing scarf, leather satchel, rolled map or scroll, pocket compass, chain, pipe, brown leather boots, any text, letters, numbers, logos or emblems, any weapon, any national, ethnic or religious costume element.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, cap, body, jacket, each arm, each leg, tail), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. Reads as a clear silhouette at small size. All four views agree exactly on every outfit detail.
```

### 4.5 Rabbit A, sprinter → `tavsan_a.png`
```
Character design sheet of a single anthropomorphic rabbit, a fast and energetic sprinter athlete, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy the reference character's species or anything it wears.
Same rabbit shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the very tall ears, fits inside the frame with a generous empty margin above and below.
The rabbit: soft grey-beige fur, cream belly and muzzle, very tall upright ears with pink inner ears, bright alert eyes, small round white tail, large hind feet.
Outfit: a white terry-cloth sweatband around the forehead just below the ears; a plain lime-green sleeveless running top with a thin white stripe down each side, no number; white running shorts with a lime trim, the round tail showing through the back; lime-and-white running shoes. Hand prop: a small shiny gold trophy cup with two handles, held up in one hand, the same hand in all four views.
Keep the outfit symmetrical: no one-sided straps, ribbons, patches or badges. In the back view the sweatband, the running top, the shorts and the shoes are all clearly visible.
Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat or any coat, tile-pattern trim, crimson or any long flowing scarf, leather satchel, rolled map or scroll, pocket compass, chain, brown leather boots, medal ribbons, any text, letters, numbers, race bib, logos or emblems, any weapon, any national, ethnic or religious costume element.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, each ear, body, each arm, each leg, tail), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. Reads as a clear silhouette at small size. All four views agree exactly on every outfit detail.
```

### 4.6 Rabbit B, gardener → `tavsan_b.png`
```
Character design sheet of a single anthropomorphic rabbit, a busy cheerful gardener, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy the reference character's species or anything it wears.
Same rabbit shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the hat and the very tall ears, fits inside the frame with a generous empty margin above and below.
The rabbit: soft grey-beige fur, cream belly and muzzle, very tall upright ears with pink inner ears, bright alert eyes, small round white tail, large bare hind feet.
Outfit: a wide woven straw sun hat with the two tall ears poking up through two holes in the crown; denim-blue dungarees (overalls) with two shoulder straps crossing in an X on the back, a square bib pocket at the front centre with one small orange carrot sticking out of it; a cream short-sleeved T-shirt; the round tail shows through the back of the dungarees; bare big feet. Hand prop: a small green metal watering can held by its handle in one hand, the same hand in all four views.
Keep the outfit symmetrical: no one-sided straps, ribbons, patches or badges. In the back view the straw hat, the crossed dungaree straps, the dungarees and T-shirt are all clearly visible.
Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat or any coat, tile-pattern trim, crimson or any long flowing scarf, leather satchel, rolled map or scroll, pocket compass, chain, brown leather boots, waistcoat or jacket of any kind, any text, letters, numbers, logos or emblems, any weapon, sharp garden tools, any national, ethnic or religious costume element.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, hat, each ear, body, dungarees, each arm, each leg, tail), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. Reads as a clear silhouette at small size. All four views agree exactly on every outfit detail.
```

### 4.7 Dog A, firefighter → `kopek_a.png`
```
Character design sheet of a single anthropomorphic dog, a loyal and brave firefighter, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy the reference character's species or anything it wears.
Same dog shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the helmet, fits inside the frame with a generous empty margin above and below.
The dog: golden-tan fur with cream muzzle and chest, long floppy brown ears hanging below the helmet, warm friendly eyes, small tongue showing, fluffy curled tail.
Outfit: a classic red firefighter helmet with a long sloping back brim and a plain blank front shield (no number, no emblem); a short fire-red turnout jacket that ends at the hip, with two horizontal silver-and-yellow reflective bands around the body and one around each sleeve, closed at the front centre; charcoal-grey trousers with one reflective band around each lower leg; short black rubber boots; the tail comes out freely below the jacket. Hand prop: a brass hose nozzle with a short neat coil of beige canvas hose, held together in one hand, the same hand in all four views; the coil never touches the ground.
Keep the outfit symmetrical: no one-sided straps, ribbons, patches or badges. In the back view the helmet with its long back brim, the jacket with reflective bands, the trousers and boots are all clearly visible.
Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat or any coat reaching below the hip, tile-pattern trim, crimson or any long flowing scarf, leather satchel, rolled map or scroll, pocket compass, chain, brown leather boots, axe or any weapon or blade, fire, flames, smoke, any text, letters, numbers, logos or emblems, any national, ethnic or religious costume element.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, helmet, each ear, body, jacket, each arm, each leg, tail, hose), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. Reads as a clear silhouette at small size. All four views agree exactly on every outfit detail.
```

### 4.8 Dog B, mail carrier → `kopek_b.png`
```
Character design sheet of a single anthropomorphic dog, a friendly helpful mail carrier, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy the reference character's species or anything it wears.
Same dog shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the cap and ears, fits inside the frame with a generous empty margin above and below.
The dog: golden-tan fur with cream muzzle and chest, long floppy brown ears hanging below the cap, warm friendly eyes, small tongue showing, fluffy curled tail.
Outfit: a teal peaked cap with a short black visor and a plain blank front (no badge); a short teal jacket that ends at the hip, zipped at the front centre, with two front pockets, one on each side; a cream shirt collar showing at the neck; grey straight trousers; a small square canvas pouch on the belt at the front centre; grey sneakers; the tail comes out freely below the jacket. Hand prop: a brown-paper parcel tied with twine, held under one arm, the same arm in all four views.
Keep the outfit symmetrical: no cross-body bag, no one-sided straps, ribbons, patches or badges. In the back view the cap, the teal jacket, the belt, the trousers and sneakers are all clearly visible.
Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat or any coat reaching below the hip, tile-pattern trim, crimson or any long flowing scarf, leather satchel or any shoulder bag, rolled map or scroll, pocket compass, chain, brown leather boots, envelopes with stamps, any text, letters, numbers, postal logos or emblems, any weapon, any national, ethnic or religious costume element.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, cap, each ear, body, jacket, each arm, each leg, tail, parcel), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. Reads as a clear silhouette at small size. All four views agree exactly on every outfit detail.
```

### 4.9 Turtle A, professor → `kaplumbaga_a.png`
```
Character design sheet of a single anthropomorphic turtle, a slow, wise and kindly professor, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy the reference character's species or anything it wears.
Same turtle shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the cap, fits inside the frame with a generous empty margin above and below.
The turtle: sage-green skin with darker green spots, a calm gentle smile, a domed olive-brown shell with clear hexagonal plates, short sturdy limbs, small tail. The shell is never covered.
Outfit: a black square academic mortarboard cap with a short black tassel hanging straight down at the back centre; small round gold-rimmed glasses; a burgundy knitted sweater vest covering only the chest and belly, tied at the sides so the shell stays bare; a white shirt collar and a small burgundy-and-cream striped bow tie; dark grey trousers; brown loafers. Hand prop: a neat stack of three closed hardcover books in different muted colours (no titles), held against the chest by one arm, the same arm in all four views.
Keep the outfit symmetrical: no one-sided straps, ribbons, patches or badges. In the back view the mortarboard and tassel, the side ties of the vest, the bare shell, the trousers and loafers are all clearly visible.
Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat, academic gown, robe or any coat, tile-pattern trim, crimson or any long flowing scarf, leather satchel, rolled map or scroll, diploma, pocket compass, chain, brown leather boots, stars, crescent or celestial motifs, any text, letters, numbers, logos or emblems, any weapon, any national, ethnic or religious costume element.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, cap, shell, vest, each arm, each leg, tail, books), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. Reads as a clear silhouette at small size. All four views agree exactly on every outfit detail.
```

### 4.10 Turtle B, deep-sea diver → `kaplumbaga_b.png`
```
Character design sheet of a single anthropomorphic turtle, a calm patient old-fashioned deep-sea diver, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy the reference character's species or anything it wears.
Same turtle shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the helmet, fits inside the frame with a generous empty margin above and below.
The turtle: sage-green skin with darker green spots, a calm gentle smile, a domed olive-brown shell with clear hexagonal plates, short sturdy limbs, small tail. The shell is never covered.
Outfit: a big round polished brass diving helmet with small round side portholes and a large round front window that is open with no glass, so the whole face is clearly visible inside; a brass collar ring at the neck; a short slate-grey canvas diving vest covering only the chest and belly, buckled at both sides so the shell stays bare; slate-grey trousers; heavy diving boots with brass toe caps. Hand prop: a large pale pink-and-cream spiral seashell held in one hand, the same hand in all four views.
Keep the outfit symmetrical: no air hose, no one-sided straps, ribbons, patches or badges. In the back view the helmet, the collar ring, the vest side buckles, the bare shell, the trousers and boots are all clearly visible.
Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat or any coat, tile-pattern trim, crimson or any long flowing scarf, leather satchel, rolled map or scroll, pocket compass, chain, anchor, brown leather boots, glasses, knife, harpoon or any weapon, water, bubbles, any text, letters, numbers, logos or emblems, any national, ethnic or religious costume element.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, helmet, shell, vest, each arm, each leg, tail, seashell), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. Reads as a clear silhouette at small size. All four views agree exactly on every outfit detail.
```

### 4.11 Squirrel A, vintage aviator → `sincap_a.png`
```
Character design sheet of a single anthropomorphic red squirrel, an acrobatic daring vintage aviator, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy the reference character's species or anything it wears.
Same squirrel shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the cap, ears and the tail, fits inside the frame with a generous empty margin above and below.
The squirrel: small and nimble, rich russet-red fur, cream-white belly and chest, small pointed ears with little dark tufts poking out through the cap, big shiny dark eyes, tiny pink nose, short whiskers made of thin black paper strips, and a very large fluffy tail rising behind the back in a tall S-curve, its fur cut as many layered feather-like paper strips.
Outfit: a snug tan leather aviator cap with two short ear flaps and the ear tufts poking out through two holes, round brass flying goggles resting on top of the cap; a short olive-green bomber jacket ending at the waist, zipped at the front centre, with a cream fleece collar and ribbed cuffs and hem; tan trousers; bare paws; the tail comes out freely below the jacket. Hand prop: a small wooden propeller-plane model with a red propeller, held in one hand, the same hand in all four views.
Keep the outfit symmetrical: no scarf, no one-sided straps, ribbons, patches or badges. In the back view the aviator cap, the goggles strap, the bomber jacket and trousers are all clearly visible, with the tail rising in front of them.
Must NOT appear: wide-brim felt hat, any hat with a buckle, acorn-cap hat, long buttoned coat or any coat reaching below the hip, tile-pattern trim, crimson or any long flowing scarf, leather satchel, rolled map or scroll, pocket compass, chain, brown leather boots, basket, hazelnuts, any text, letters, numbers, military insignia, logos or emblems, any weapon, any national, ethnic or religious costume element.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, cap, goggles, body, jacket, each arm, each leg, tail, plane), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. Reads as a clear silhouette at small size. All four views agree exactly on every outfit detail.
```

### 4.12 Squirrel B, builder → `sincap_b.png`
```
Character design sheet of a single anthropomorphic red squirrel, a busy hard-working little builder, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy the reference character's species or anything it wears.
Same squirrel shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the hard hat, ears and the tail, fits inside the frame with a generous empty margin above and below.
The squirrel: small and nimble, rich russet-red fur, cream-white belly and chest, small pointed ears with little dark tufts at the tips, big shiny dark eyes, tiny pink nose, short whiskers made of thin black paper strips, and a very large fluffy tail rising behind the back in a tall S-curve, its fur cut as many layered feather-like paper strips.
Outfit: a white construction hard hat with a short front brim, sitting between the ears, blank with no logo; a bright hi-vis orange safety vest with two horizontal silver reflective bands, closed at the front centre, worn over a short-sleeved grey T-shirt; a brown leather tool belt around the waist with small symmetrical pouches on both sides; khaki trousers; yellow work shoes; the tail is free behind. Hand prop: a small wooden toolbox held by its top handle in one hand, the same hand in all four views.
Keep the outfit symmetrical: no one-sided straps, ribbons, patches or badges. In the back view the hard hat, the hi-vis vest with reflective bands, the tool belt, the trousers and shoes are all clearly visible, with the tail rising in front of them.
Must NOT appear: wide-brim felt hat, any hat with a buckle, acorn-cap hat, long buttoned coat or any coat reaching below the hip, tile-pattern trim, crimson or any long flowing scarf, leather satchel, rolled map, blueprint or scroll, pocket compass, chain, brown leather boots, saw, axe, knife or any blade or weapon, any text, letters, numbers, logos or emblems, any national, ethnic or religious costume element.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, hard hat, body, vest, tool belt, each arm, each leg, tail, toolbox), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. Reads as a clear silhouette at small size. All four views agree exactly on every outfit detail.
```

### 4.13 Capybara A, beach vacationer → `kapibara_a.png`
```
Character design sheet of a single anthropomorphic capybara, a completely relaxed and unbothered beach vacationer, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy the reference character's species or anything it wears.
Same capybara shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the hat, fits inside the frame with a generous empty margin above and below.
The capybara: warm reddish-brown coarse fur, barrel-shaped body, big blunt square snout, small round ears, half-closed serene eyes, a peaceful little smile.
Outfit: a soft cream bucket hat; round dark sunglasses pushed up onto the hat brim; a loose hot-pink short-sleeved summer shirt with a simple pattern of small white five-petal flowers (generic, not a regional print), buttoned at the front centre; turquoise knee-length swim shorts; an inflatable swim ring with pink-and-white stripes worn around the waist like a big belt; simple turquoise flip-flops. Hand prop: a tall glass of pale yellow lemonade with a striped straw and a lemon slice, held in one hand, the same hand in all four views.
Keep the outfit symmetrical: no one-sided straps, ribbons, patches or badges. In the back view the bucket hat, the pink shirt, the swim ring, the shorts and flip-flops are all clearly visible.
Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat or any coat, tile-pattern trim, crimson or any long flowing scarf, leather satchel, rolled map or scroll, pocket compass, chain, brown leather boots, towel on the head, fruit on the head, any text, letters, numbers, logos or emblems, any weapon, any national, ethnic or religious costume element, no tropical-island print, no flower garland.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, hat, body, shirt, swim ring, each arm, each leg, glass), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. Reads as a clear silhouette at small size. All four views agree exactly on every outfit detail.
```

### 4.14 Capybara B, angler → `kapibara_b.png`
```
Character design sheet of a single anthropomorphic capybara, a calm endlessly patient angler (fisher), built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy the reference character's species or anything it wears.
Same capybara shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the hat and the whole fishing rod, fits inside the frame with a generous empty margin above and below.
The capybara: warm reddish-brown coarse fur, barrel-shaped body, big blunt square snout, small round ears, half-closed serene eyes, a peaceful little smile.
Outfit: a sunflower-yellow sou'wester rain hat with the wider brim at the back; a short sunflower-yellow rain jacket ending at the hip, with toggles down the front centre and two front pockets, one on each side; navy straight trousers; dark green rubber boots. Hand prop: a short fishing rod held upright in one hand, the same hand in all four views, its tip only a little above the hat, with a short line and one small silver paper fish dangling from it; the rod and line never touch the ground.
Keep the outfit symmetrical: no one-sided straps, ribbons, patches or badges. In the back view the sou'wester, the yellow rain jacket, the trousers and boots are all clearly visible.
Must NOT appear: wide-brim felt hat, any hat with a buckle, long buttoned coat or any coat reaching below the hip, tile-pattern trim, crimson or any long flowing scarf, leather satchel, rolled map or scroll, pocket compass, chain, brown leather boots, towel on the head, fruit on the head, hooks shown large, knife or any weapon, water, any text, letters, numbers, logos or emblems, any national, ethnic or religious costume element.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, hat, body, jacket, each arm, each leg, rod, fish), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. Reads as a clear silhouette at small size. All four views agree exactly on every outfit detail.
```

### 4.15 Gazelle A, tennis player → `ceylan_a.png`
```
Character design sheet of a single anthropomorphic gazelle, a graceful and swift tennis player, built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy the reference character's species or anything it wears.
Same gazelle shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the horns, ears and the racket, fits inside the frame with a generous empty margin above and below; the gazelle is about the same overall height as a cat-sized companion, so keep the horns short.
The gazelle: slender and graceful with a long elegant neck and slim legs ending in small dark hooves; sandy golden-tan fur, white throat and belly; a white stripe running from above each eye down to the muzzle, bordered by a thin dark line; large dark gentle eyes with long lashes; large long ears; a black nose; a short dark-tipped tail. Horns: two short, slender, dark ringed horns rising from the forehead in a gentle lyre curve, NOT branched antlers, no tines.
Outfit: a white tennis visor around the forehead, the horns rising above it; a plain mint-green short-sleeved polo shirt with a small collar, tucked in; cream full-length straight-leg trousers that clearly reach down to the hooves, with a visible waistband and a slim tan belt at the natural waist, loose and tailored like classic trousers, NOT leggings, NOT tight; the trousers fully cover the hips, rump and thighs, only the short tail pokes out through a small opening at the back of the waistband; bare dark hooves. Hand prop: a tennis racket held by its grip in one hand, the head pointing up, the same hand in all four views.
Keep the outfit symmetrical: no one-sided straps, ribbons, patches or badges. In the back view the visor strap, the mint polo shirt, the belt and the full cream trousers covering the whole rump are all clearly visible; no bare fur below the waist except the tail tip.
Must NOT appear: branched deer antlers, wide-brim felt hat, any hat with a buckle, long buttoned coat or any coat, tile-pattern trim, crimson or any long flowing scarf, leather satchel, rolled map or scroll, pocket compass, chain, brown leather boots, shorts, skirt, leggings, tights, bare rump, sweatband, tennis ball logos, any text, letters, numbers, logos or emblems, any weapon, any national, ethnic or religious costume element.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, horns, each ear, body, shirt, trousers, each arm, each leg, tail, racket), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. Reads as a clear silhouette at small size. All four views agree exactly on every outfit detail.
```

### 4.16 Gazelle B, painter → `ceylan_b.png`
```
Character design sheet of a single anthropomorphic gazelle, a graceful dreamy painter (artist), built entirely from cut paper pieces in a premium paper-craft diorama style. The attached reference image is ONLY a guide for paper material, paper thickness, cut-edge quality, lighting from the upper left, rendering finish, body proportions and the four-view sheet layout. Do NOT copy the reference character's species or anything it wears.
Same gazelle shown four times in one row, evenly spaced with wide empty gaps between them, all the same size and standing on the same invisible ground line: (1) full side view facing right; (2) three-quarter front view; (3) front view; (4) back view. The whole figure, including the horns and ears, fits inside the frame with a generous empty margin above and below; the gazelle is about the same overall height as a cat-sized companion, so keep the horns short.
The gazelle: slender and graceful with a long elegant neck and slim legs ending in small dark hooves; sandy golden-tan fur, white throat and belly; a white stripe running from above each eye down to the muzzle, bordered by a thin dark line; large dark gentle eyes with long lashes; large long ears; a black nose; a short dark-tipped tail. Horns: two short, slender, dark ringed horns rising from the forehead in a gentle lyre curve, NOT branched antlers, no tines. No hat: the horns are the head silhouette.
Outfit: a loose peach-apricot painter's smock with long sleeves rolled to the elbow, buttoned at the front centre, reaching exactly to the hip, with a few small colourful paint splashes spread evenly on both sides; chocolate-brown full-length loose straight-leg trousers that clearly reach down to the hooves, with a visible waistband and a narrow dark belt at the natural waist, NOT leggings, NOT tight; the trousers fully cover the hips, rump and thighs, only the short tail pokes out through a small opening at the back of the waistband; bare dark hooves. Hand prop: a wooden artist's palette with round dabs of bright paint and one brush resting on it, held flat in one hand, the same hand in all four views.
Keep the outfit symmetrical: no one-sided straps, ribbons, patches or badges. In the back view the peach smock, the belt and the full chocolate trousers covering the whole rump are all clearly visible; no bare fur below the waist except the tail tip.
Must NOT appear: branched deer antlers, beret or any hat, wide-brim felt hat, any hat with a buckle, long buttoned coat or any coat reaching below the hip, tile-pattern trim, crimson or any long flowing scarf, leather satchel, rolled map or scroll, pocket compass, chain, brown leather boots, easel, shorts, skirt, leggings, tights, bare rump, musical instrument, any text, letters, numbers, logos or emblems, any weapon, any national, ethnic or religious costume element.
Clean, polished, premium paper-craft quality, crisp separable paper parts (head, horns, each ear, body, smock, trousers, each arm, each leg, tail, palette), consistent lighting from the upper left. Transparent background, no floor, no cast shadow on a floor, no glow, no outline halo, no text, no numbers, no frame borders. Reads as a clear silhouette at small size. All four views agree exactly on every outfit detail.
```

## 5. Acceptance checks (per sheet)
Hard checks (fail = one retry, max 2 tries per sheet):
1. **No cat leftovers:** no wide felt/buckle hat, long buttoned coat, tile trim, long scarf, satchel, map roll,
   compass, chain or brown boots in any of the 4 views (this includes kedi_a / kedi_b).
4. **Layout:** exactly 4 views in one row, order side-right / three-quarter / front / back, equal size, same
   ground line, wide gaps (cuttable by `tools/paper/slice.js`), nothing cropped (ears, horns, hats, tail, rod, racket).
6. **Clean output:** transparent background, no floor, no shadow plate, no glow/halo/sparkle, no text, letters,
   numbers, logos or emblems anywhere (helmet shields, caps, shirts, books, parcel).
9. **Gazelle trousers (ceylan_a, ceylan_b):** full-length, loose, straight trousers with visible waistband at the
   natural waist in ALL four views; rump and thighs fully covered in the side and back views; not leggings-like.
   Gazelle anatomy: short ringed lyre horns (never branched antlers), white eye stripes.
10. **Global-safe:** no regional, national, ethnic or religious garment or motif; no weapon; no franchise look-alike
   (pirate has no skull/sword; magician no playing cards; detective no deerstalker/pipe).
Soft checks (note in report; retry only if the user asks):
2. **Pairing present:** headwear, outfit, prop, feet and main colour match section 3.
3. **Distinct set:** all 16 scaled to 120 px tall on grey: each readable by silhouette alone (grey-fill test);
   no two share headwear type, main colour or prop; A and B of the same animal clearly different.
5. **Consistency:** all 4 views agree on every detail; prop in the same hand in all views; back view shows every
   garment (vest ties, straps, belts, back brims).
7. **Animation-ready:** only feet touch the ground; props held, not dragged; tail, cape, smock do not hide the
   legs in the side view; outfit symmetrical (no one-sided items).
8. **Quality:** same paper material, cut-edge crispness and upper-left lighting as the cat reference sheet; cats
   keep the same face, tabby stripes and ringed tail as the reference.

## 6. Hand-off
Executor (Haiku/Sonnet subagent in the main Claude session; Higgsfield is MCP, not agy): run
`estimate_image_cost` for 16, report total, wait for approval, then submit the 16 jobs with section 2 settings
(batch), save to `v3/shots/ai_bg/karakterler/global/`, build `kontak_global.jpg` (8 rows x A|B), log credits in
`v3/rev/KREDI_KAYDI.md`, report hard-check pass/fail per sheet. The user then picks A or B per animal.
