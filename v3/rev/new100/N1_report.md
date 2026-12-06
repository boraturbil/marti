# N1 Report (2026-12-06)

## Task 1 — `mul` label/alias bug fix
- Patched `tools/harvest/lib/open_util.js`:
  - `getP31Distribution` and `fetchEntitiesDetails` now query `tr`, `mul`, and `en` labels (`?lt`, `?lm`, `?le`) and include `mul` aliases (`FILTER(LANG(?a) IN ("tr","mul"))` or `("tr","mul","en")`).
  - `buildRawRows` resolves labels in order `tr -> mul -> (latinFallback ? en : null)`, includes `mulAliases`, and adds `mulLabel` as a candidate alias when distinct from `trLabel`.
- Patched `tools/harvest/45_generic.js`:
  - Added optional `--out-dir` flag for safe scratch dry-runs.
  - Allowed explicit `latin: true` on `wd`-only specs (`s.latin === true || (s.latin !== false && !!s.cats)`).
- Verification: dry harvest of 4 `mul`-only items (`Q1426`, `Q36153`, `Q19848`, `Q25191`) to scratch returned all 4 rows (`Lady Gaga`, `Beyoncé`, `Roger Federer`, `Christopher Nolan`) with aliases and identical JSON schema.

## Task 2 — 28 new W1 pools (`spec_W1.json`, `q_W1.json`, `W1_report.md`)
- All 28 pools harvested/curated, cleaned in `data/manual/<id>.js`, and verified via `50_merge.js --only <id> --in-dir <scratch> --out-dir <scratch>`.
- Results: **0 alias collisions**, **0 invalid/valid overlaps**, **0 spot-check misses** on famous Turkish/global answers. All 28 scene plates exist (`assets/paper/bg_<id>.webp`). No Trends runs, no shares.

| pool | rows | year % | distinct yr | sl=0 | note |
|---|---:|---:|---:|---:|---|
| tr_gazete | 53 | 92.5 | 41 | 3 | WD P31=Q11032 + curated TR papers; 8 years from trwiki |
| tr_tv_kanali | 86 | 95.3 | 30 | 2 | WD P31=Q1616075 + trwiki; foreign channels dropped |
| tr_banka | 60 | 98.3 | 46 | 1 | WD P31=Q22687 + trwiki; non-bank noise dropped |
| market_zinciri | 29 | - | - | 11 | no `yearKind` (44.8% years); TR supermarket chains |
| fast_food | 79 | 91.1 | 52 | 5 | WD P31=Q18509232 + trwiki + curated |
| motosiklet_markasi | 135 | 94.8 | 83 | 3 | WD P31=Q15081030 + trwiki + curated |
| saat_markasi | 88 | 93.2 | 64 | 5 | fixed vandalized Q645984 (`4w2` -> `TAG Heuer`), Chanel 1910 |
| kozmetik_markasi | 105 | 90.5 | 69 | 7 | dropped Umbrella Corp/retail noise; Chanel 1910, Flormar 1950 |
| oyuncak_markasi | 53 | 90.6 | 42 | 1 | dropped Digimon/Transformers anime series noise |
| cikolata_markasi | 80 | 90.0 | 59 | 7 | dropped pet-food/person/arena noise; Milka 1901 |
| spor_markasi | 65 | 90.8 | 51 | 1 | trwiki + curated sportswear brands |
| moda_markasi | 115 | 92.2 | 68 | 4 | WD + trwiki + curated TR/global; Chanel 1910 |
| gazli_icecek | 66 | 90.9 | 51 | 7 | dropped generic/cocktail/company noise; Thums Up 1977 |
| teknoloji_sirketi | 108 | 100.0 | 67 | 0 | dropped pharma/glass/consulting noise; Dell 1984 |
| bilgisayar_markasi | 61 | 96.7 | 44 | 3 | dropped component/software noise; Dell 1984 |
| elektronik_markasi | 164 | 97.0 | 93 | 3 | WD + trwiki + curated TR/global |
| uygulama | 135 | 92.6 | 27 | 3 | dropped desktop tools & duplicate `Max`; Taobao 2003 |
| web_sitesi | 124 | 93.5 | 30 | 4 | dropped print magazines/cities |
| yazilim | 112 | 91.1 | 35 | 0 | WD + curated desktop/pro software |
| makarna | 55 | - | - | 0 | curated + WD Q-id/sl |
| kahve_cesidi | 45 | - | - | 5 | curated + WD Q-id/sl |
| ekmek_hamur | 70 | - | - | 3 | curated + WD Q-id/sl |
| dunya_yemegi | 108 | - | - | 1 | curated non-Turkish dishes (Turkish dishes in invalid) |
| kuruyemis | 38 | - | - | 2 | curated + WD Q-id/sl |
| sos | 57 | - | - | 4 | curated + WD Q-id/sl |
| zeytinyagli | 42 | - | - | 3 | curated + WD Q-id/sl |
| meze | 51 | - | - | 2 | curated + WD Q-id/sl |
| bakliyat | 30 | - | - | 3 | curated + WD Q-id/sl (grains in invalid) |

- Doubts: `market_zinciri` is small (29 rows, 11 `sl=0`) and has no `yearKind`; tail founding years in `uygulama`/`web_sitesi`/`yazilim` were only sampled and sometimes reflect company founding rather than product launch. Full details in `W1_report.md`.

## Task 3 — W3 `mul` recheck & W2/W3 `sl=0` fixes
- Re-harvested W3 class specs to scratch with the fixed lib (never touched W2/W3/W4 raw files):
  - `tr_basbakan`, `tr_sairi`, `tr_oyuncu`: 0 missing real rows (`kus` was hand-curated by W3, not class-harvested).
  - `tr_sarkici`: 1 obscure row (`Cadyer`, sl=7) skipped.
  - Added **19 real rows** via `data/manual/<id>.js` `add` (with Q-id + sitelinks):
    - `kopek_irki` (+2): Rough Collie (`Q38650`, sl 31), Maremma Çoban Köpeği (`Q21074`, sl 33)
    - `kedi_irki` (+9): Snowshoe (`Q42633`, 28), British Longhair (`Q29268`, 22), Australian Mist (`Q7989`, 21), Dragon Li (`Q7334`, 17), Tiffanie (`Q7986`, 17), Chantilly-Tiffany (`Q392693`, 14), Ojos Azules (`Q42640`, 14), Raas (`Q17517549`, 10), Aphrodite's Giant (`Q5200515`, 10)
    - `dil` (+4): Karadağca (`Q8821`, 104), Leonca (`Q34108`, 93), Minangkabau dili (`Q13324`, 82), Alemannik (`Q131339`, 77)
    - `gol` (+2): Managua Gölü (`Q272380`, 50), Winnipegosis Gölü (`Q934638`, 36)
    - `yanardag` (+2): Sangay Yanardağı (`Q14052`, 41), Batur Yanardağı (`Q43876`, 31) — excluded `Syrtis Major Planum` (Mars) and `Española` (island).
- W2/W3 `sl=0` backfill: fixed **51 of 82** `sl=0` rows via `data/manual/<id>.js` (`eurovision_tr` 27/31, `ist_semti` 6/11, `oyun_karakteri` 5/6, `olcu_birimi` 3/3, `tr_romani` 2/7, `cizgi_karakter` 2/3, `super_kahraman` 1/1, `dunya_romani` 1/1, `yonetmen` 1/1, `agac` 1/2, `ulasim_araci` 1/2, `tr_halk_oyunu` 1/9).
- All 17 modified W2/W3 pools verified with `50_merge.js`: **0 collisions**, `eurovision_tr` remains 34/34.
- Remaining 31 `sl=0` rows not filled (honestly left as `sl=0`): either no distinct Wikidata item found (`tr_romani` 5, `tr_halk_oyunu` 8, `eurovision_tr` 4, `dans` 3, `ist_semti` 5 disambiguation/missing, `ulasim_araci` `Jip`), or the Wikidata Q-id already belongs to another row in the same pool (`Road Runner`, `Alex`, `Hip Hop`, `Muşmula`, `Zara` — skipped to avoid Q-id merge collisions).
