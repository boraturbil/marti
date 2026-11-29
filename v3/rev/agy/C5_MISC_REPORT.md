# C5_MISC Completeness Pass Report (2026-11-29)

## Summary of Pool Changes

Script: `v3/tools/fix/C5_MISC.js` (deterministic, idempotent; verified with two consecutive runs — 0 changes on second run).
Sources log: `v3/rev/agy/C5_MISC_sources.json`.

| Pool | Rows Before | Rows After | Rows Added | Rows Removed | Extra Aliases (Existing Rows) | Size (KB) |
|---|---:|---:|---:|---:|---:|---:|
| `meslek` | 888 | 980 | +92 | 0 | +23 | 54.2 |
| `insan_organi` | 18 | 76 | +58 | 0 | +20 | 4.2 |
| `muzik_aleti` | 18 | 88 | +70 | 0 | +14 | 4.2 |
| `muzik_turu` | 18 | 100 | +82 | 0 | +6 | 4.7 |
| `turk_markasi` | 116 | 373 | +263 | -6 | +17 | 17.4 |
| `degerli_tas` | 18 | 74 | +56 | 0 | +10 | 3.8 |
| `dosya_uzantisi` | 18 | 149 | +131 | 0 | +23 | 6.3 |
| `bilgisayar_donanimi` | 18 | 68 | +50 | 0 | +20 | 4.5 |

All 8 open pools are well below the 245 KB cap (largest is `meslek.js` at 54.2 KB).
All `dosya_uzantisi` entries (existing and new) now include both non-dotted labels (e.g. `PDF`, `WEBP`) and dotted aliases (e.g. `.pdf`, `.webp`, `.tar.gz`).
`turk_markasi` retains `Togg` (with `TOGG` alias) and adds major Turkish brands across food, retail, fashion, furniture, tech, logistics, energy, banking, health, and media, including 2025–2026 Brand Finance Turkey 125 entrants (e.g. `Karaca`, `Koçtaş`, `e-Bebek`, `Karel`, `Çelebi Havacılık`, `Ray Sigorta`, `Alfa Solar`, `Besler`, `Yudum`, `Astor Enerji`, `Altınkılıç`, `Big Chefs`, `Oba Makarna`, `Reeder`, `Sasa`, `Suwen`, `TV8`).

## Rows Removed (and Why)

Only 6 clearly non-Turkish / non-brand entries in `turk_markasi.js` (none referenced in `share.list`):
- `Legoland Discovery Centre` — British theme park brand (Merlin Entertainments), not a Turkish brand.
- `Caffe Nero` — British coffeehouse chain, not a Turkish brand.
- `Cos` — Swedish fashion brand (H&M Group), not a Turkish brand.
- `Mavi Akım` — Russia–Turkey underwater gas pipeline, not a brand.
- `CJ ENM Türkiye` — South Korean conglomerate subsidiary, not a Turkish brand.
- `HSBC` — British multinational bank, not a Turkish brand.

No existing labels were renamed; no `share` values were written.

## Coverage Guard & Mode Changes

| Question | Modes Before | Coverage Before | Modes After | Coverage After | Mode Change | Unmeasured Labels (Need Shares) |
|---|---|---|---|---|---|---|
| `meslek_01` | `[]` | 0.0000 | `[]` | 0.0000 | None | 940 total (incl. +92 added) |
| `insan_organi_01` | `[]` | 0.0000 | `[]` | 0.0000 | None | 64 total (incl. +58 added) |
| `muzik_aleti_01` | `["yaygin","nadir"]` | 1.0000 | `[]` | 0.2045 | Lost `yaygin`, `nadir` (coverage < 0.6) | 70 added labels (see below) |
| `muzik_turu_01` | `[]` | 0.0000 | `[]` | 0.0000 | None | 88 total (incl. +82 added) |
| `turk_markasi_01` | `[]` | 0.0000 | `[]` | 0.0000 | None | 333 total (incl. +263 added) |
| `degerli_tas_01` | `["yaygin","nadir"]` | 0.9444 | `[]` | 0.2297 | Lost `yaygin`, `nadir` (coverage < 0.6) | 57 total (incl. +56 added, see below) |
| `dosya_uzantisi_01` | `[]` | 0.0000 | `[]` | 0.0000 | None | 134 total (incl. +131 added) |
| `bilgisayar_donanimi_01` | `[]` | 0.0000 | `[]` | 0.0000 | None | 56 total (incl. +50 added) |

### Labels Needing Shares (for Mode-Changed Pools)
- **`muzik_aleti_01` (70 new labels):** Bas gitar, Ukulele, Banjo, Mandolin, Arp, Viyola, Kontrbas, Lavta, Tanbur, Cümbüş, Kopuz, Tar, Santur, Sitar, Balalayka, Buzuki, Rebab, Lir, Çeng, Koto, Erhu, Klavsen, Org, Klavye, Melodika, Çelesta, Obua, Fagot, Korno, Trombon, Tuba, Pikolo, Mızıka, Kaval, Mey, Duduk, Tulum, Gayda, Sipsi, Pan flüt, Okarina, Didgeridoo, Kornet, Vuvuzela, Kazoo, Def, Bendir, Erbane, Kudüm, Zil, Trampet, Timpani, Ksilofon, Marimba, Vibrafon, Metalofon, Çan, Üçgen, Kastanyet, Marakas, Bongo, Konga, Cajon, Djembe, Gong, Kaşık, Kalimba, Handpan, Teremin, Şeykır.
- **`degerli_tas_01` (56 new labels):** Granat, Sitrin, Peridot, Tanzanit, Aleksandrit, Turmalin, Zirkon, Oniks, Aytaşı, Güneş taşı, Malakit, Mercan, Sedef, Kalsedon, Krizokol, Krizopraz, Labradorit, Amazonit, Rodokrozit, Rodonit, Sodalit, Azurit, Hematit, Kan taşı, Pirit, Flüorit, Kiyanit, Spinel, Morganit, Kunzit, Beril, Kedi gözü, Kaplan gözü, Şahin gözü, Aventurin, Jasper, Karnelyan, Ametrin, Dumanlı kuvars, Selenit, Apatit, Moldavit, Sultanit, Larimar, Çaroit, Sugilit, Nefrit, Jadeit, Korindon, İyolit, Kalsit, Havlit, Unakit, Necef taşı, Şungit, Jet.
- Full lists of added labels for all 8 pools are stored in `v3/rev/agy/C5_MISC_sources.json`.

## Source URLs
- `meslek`: https://tr.wikipedia.org/wiki/Meslekler_listesi , https://en.wikipedia.org/wiki/List_of_occupations
- `insan_organi`: https://tr.wikipedia.org/wiki/Organ , https://tr.wikipedia.org/wiki/Organ_sistemi , https://en.wikipedia.org/wiki/List_of_organs_of_the_human_body
- `muzik_aleti`: https://tr.wikipedia.org/wiki/M%C3%BCzik_%C3%A7alg%C4%B1lar%C4%B1_listesi , https://en.wikipedia.org/wiki/List_of_musical_instruments
- `muzik_turu`: https://tr.wikipedia.org/wiki/M%C3%BCzik_tarzlar%C4%B1_ve_stilleri_listesi , https://tr.wikipedia.org/wiki/Elektronik_m%C3%BCzik_t%C3%BCrleri_listesi
- `turk_markasi`: https://brandirectory.com/rankings/turkey/ , https://tr.wikipedia.org/wiki/T%C3%BCrkiye%27deki_%C5%9Firketler_listesi
- `degerli_tas`: https://tr.wikipedia.org/wiki/De%C4%9Ferli_ta%C5%9F , https://tr.wikipedia.org/wiki/T%C3%BCrlerine_g%C3%B6re_de%C4%9Ferli_ta%C5%9Flar_listesi , https://en.wikipedia.org/wiki/List_of_gemstones_by_species
- `dosya_uzantisi`: https://en.wikipedia.org/wiki/Lists_of_filename_extensions , https://tr.wikipedia.org/wiki/Dosya_bi%C3%A7imleri_listesi
- `bilgisayar_donanimi`: https://tr.wikipedia.org/wiki/Bilgisayar_donan%C4%B1m%C4%B1 , https://en.wikipedia.org/wiki/Computer_hardware

## Test Outputs
- `node --check` on `v3/tools/fix/C5_MISC.js` and all 8 edited pool files: **PASS** (0 errors).
- Idempotency (`node v3/tools/fix/C5_MISC.js` run twice): **PASS** (`changed=false` on all 8 pools on second run).
- `node v3/tools/alias_audit.js --pool meslek,insan_organi,muzik_aleti,muzik_turu,turk_markasi,degerli_tas,dosya_uzantisi,bilgisayar_donanimi`: **0 new collisions** (15 pre-existing in `meslek`), **0 generic**, **0 short** (155 dotted-form `dups` in `dosya_uzantisi` are intentional per brief `.pdf`/`pdf`).
- `node v3/tools/check.js`: no format/size/share-reference errors on our 8 pools (only expected `gecerli eksen yok` for unmeasured open pools, including `muzik_aleti_01` and `degerli_tas_01` after expansion).
- `node v3/tools/match_test.js`: **22/22 PASS**.
- `node v3/tools/score_test.js`: **22/22 PASS**.
- `node v3/tools/game_smoke.js`: **9/9 PASS**.
- `node v2/tools/check.js`: **868/868 PASS**.

## Unverified
- New rows have no Google Trends share measurements yet; the data agent needs to measure them (especially `muzik_aleti` and `degerli_tas` to restore `yaygin`/`nadir`).
