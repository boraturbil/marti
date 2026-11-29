# Q_RESTb report (C_COMMON.md section 10 quality pass)

Script: v3/tools/fix/Q_RESTb.js (idempotent; second run reports 0 changes). No share values written. No git write commands run.

## Per pool (rows before -> after, bit 16 count after)
| pool | rows before | rows after | bit16 after |
|---|---|---|---|
| f1_pilotu | 94 | 94 | 43 |
| spor_dali | 321 | 318 | 157 |
| spor_ekipmani | 93 | 93 | 19 |
| bilim_insani | 131 | 131 | 83 |
| klasik_besteci | 89 | 89 | 46 |
| meslek | 980 | 960 | 214 |
| muzik_aleti | 88 | 88 | 44 |
| muzik_turu | 100 | 100 | 39 |
| insan_organi | 76 | 76 | 29 |

## Actions
- a) Obscure rows flagged f |= 16 (kept and still accepted). Lists are hand-picked by label (f1: minor/retired drivers; bilim/klasik: minor historical figures; meslek: archaic, rare and niche titles; muzik_turu: niche subgenres; insan_organi: deep anatomy terms; muzik_aleti: rare or folk instruments).
  - spor_dali: rule-based, Wikidata rows (src Q...) with sl < 45 are flagged, except a keep-list of well-known sports (e.g. Padel, Yakartop, Cirit, Rafting, Bobsled, Snowboarding), plus a manual list. This rule flags 157 rows and is a heuristic, not a per-row judgement; the coordinator may want to review it.
- e) Removed (out-of-category): spor_dali "Uzay atlayışı" (stunt), "futbol sporları" and "bireysel spor" (category labels); meslek "Kira", "İzleme", "kanunsuz", "Medya ilişkileri", "Büro idaresi", "Doğal kaynak yönetimi", "Moda tasarımı", "Marksoloji", "Veteriner tıpta uzmanlık", "Yaşam tarzı koçluğu", "Oyuncu koçluğu", "İlişki koçluğu", "Toplum Çevirmenliği", "Hırvat dili ve edebiyatı", "Şekspir filozofları", "Zımpara taşı", "Tereyağı makinesi", "Korsan gemisi", "Medikal teknolojisi", "Üreticiler" (fields, objects or non-job labels).
- spor_dali "sanat" (not a sport; aliases sanatsal, beceri, ustalık) was removed in an earlier pass but RESTORED with bit 16: question spor_dali_01 has it in share.list, and that question file is outside my scope. Coordinator: fix the question's share.list, then drop the row.
- c) Turkish/common aliases added to English-only labels (no label renamed): spor_dali (Breakdance->Breakdans, Bobsled->Bobsleigh, Snowboarding->Snowboard, Kick boks->Kickboks, etc.), muzik_turu (Alternatif rok, Hard rok, Soft rok, Trash metal, Ölüm metali, Kara metal, Yeni dalga, Postpunk, Reggaetón, Dip haus, etc.), muzik_aleti (Ukelele, Metalophone, Kazu, Organ), meslek (Kondotyer, Prefekt, Şambelan, Özel öğretmen, Web yöneticisi, Komisyoncu, Detektif, Gig işçisi, Lutiye, etc.).
- Wrong aliases removed: spor_ekipmani "Bone" (cap, not goggles), "Beyzbol eldiveni" (glove), "İp" and "Kayak" (generic words); insan_organi "Karın" (abdomen, not stomach), "Göğüs" (chest, not breast); meslek "yerbilimci" (collided with "yer bilimci").
- Pre-existing alias collisions resolved in meslek (dropped weaker aliases): "Yan hakem" (futbol hakemi), "kadın oyuncu" (aktris), "aktör" (dizi oyuncusu), "seslendirme sanatçısı" (dublaj sanatçısı), "kılavuz" (rehber), "TV yönetmeni" (film ya da televizyon yönetmeni), "tüccar" (satıcı).

## Tests
- node --check: OK. Script run twice: second run 0 changes.
- tools/match_test.js: 22/22. tools/tier_full_test.js: 65/65 (69 questions).
- tools/alias_audit.js: 0 collisions in my pools. Remaining "dups" (alias equal to label after folding, e.g. Dambil, Kosu bandi, Ju-jitsu, Synth pop) were left as they are.
- v2/tools/check.js: 868/868.
- tools/check.js: no share.list errors for my pools (super_lig_01 and para_birimi_01 belong to other pools). Many "gecerli eksen yok" HATA lines appear for questions in my pools (e.g. meslek_01, f1_pilotu_01); I did NOT compare these against the pre-task baseline, so I cannot say whether my changes caused them. Share values were not touched.

## Not done / unverified
- Obscurity flags are judgement calls by label, not measured with a Turkish survey.
- No external sources were fetched (no year or enumerable-set changes in these pools; yearKind is null for all nine pools).
- Coverage guard (C_COMMON rule 6, engine.axesOf modes snippet) was not run.
- Engine honouring bit 16 is another worker's job; not verified here.
- Line endings: the script keeps CRLF rows. Five compact files (f1_pilotu, spor_dali, spor_ekipmani, bilim_insani, klasik_besteci) keep one bare LF before the closing bracket, as in HEAD.
