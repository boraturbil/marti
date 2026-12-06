# W1 report (28 pools, all produced; questions in q_W1.json)

Verify: `50_merge.js --only <id>` with scratch `--in-dir` and `--out-dir`. 0 alias collisions across all 28 pools; 0 invalid/valid overlaps across all 28 questions; 0 spot-check misses on famous Turkish and global answers. No Trends run, no shares.

| pool | rows | year % | distinct years | sl=0 | note |
|---|---:|---:|---:|---:|---|
| tr_gazete | 53 | 92.5 | 41 | 3 | WD P31=Q11032 + curated TR papers; 8 years verified from trwiki intros |
| tr_tv_kanali | 86 | 95.3 | 30 | 2 | WD P31=Q1616075 + trwiki cat; foreign channels dropped; 9 years verified from trwiki |
| tr_banka | 60 | 98.3 | 46 | 1 | WD P31=Q22687 + trwiki cat; non-bank noise (sports clubs, buildings, museums) dropped |
| market_zinciri | 29 | - | - | 11 | no yearKind (44.8% years); WD + curated TR supermarket chains |
| fast_food | 79 | 91.1 | 52 | 5 | WD P31=Q18509232 + trwiki cat + curated TR/global chains |
| motosiklet_markasi | 135 | 94.8 | 83 | 3 | WD P31=Q15081030 + trwiki cat + curated TR/global brands |
| saat_markasi | 88 | 93.2 | 64 | 5 | WD P452=horology/watchmaking + trwiki cat; fixed vandalized Q645984 ("4w2" -> TAG Heuer) & Chanel 1910 |
| kozmetik_markasi | 105 | 90.5 | 69 | 7 | WD P452=Q12752882 + trwiki cat; dropped Umbrella Corp, generic/retail noise; Chanel 1910, Flormar 1950 |
| oyuncak_markasi | 53 | 90.6 | 42 | 1 | trwiki cat + curated global/TR toy brands; Digimon/Transformers anime series noise dropped |
| cikolata_markasi | 80 | 90.0 | 59 | 7 | trwiki cat + curated TR/global brands; pet food/person/arena noise dropped; Milka 1901 |
| spor_markasi | 65 | 90.8 | 51 | 1 | trwiki cat + curated sportswear brands |
| moda_markasi | 115 | 92.2 | 68 | 4 | WD fashion house/label/chain + trwiki cat + curated TR/global brands; Chanel 1910 |
| gazli_icecek | 66 | 90.9 | 51 | 7 | WD P31=Q114392939 + trwiki cat + curated TR sodas; generic/cocktail/company noise dropped; Thums Up 1977 |
| teknoloji_sirketi | 108 | 100.0 | 67 | 0 | WD P31=Q18388277 + trwiki cat + curated; pharma/glass/consulting noise dropped; Dell 1984 |
| bilgisayar_markasi | 61 | 96.7 | 44 | 3 | WD P31=Q1055701 + trwiki cat + curated TR/global PC brands; component/software noise dropped; Dell 1984 |
| elektronik_markasi | 164 | 97.0 | 93 | 3 | WD P452=Q73768396 + trwiki cat + curated TR/global consumer electronics |
| uygulama | 135 | 92.6 | 27 | 3 | WD P31=Q620615 + curated TR/global mobile apps; dropped desktop/system tools & duplicate Max; Taobao 2003 |
| web_sitesi | 124 | 93.5 | 30 | 4 | WD P31=Q35127 + curated TR/global sites; dropped print magazines/cities |
| yazilim | 112 | 91.1 | 35 | 0 | WD P31=Q166142 + curated desktop/pro software |
| makarna | 55 | - | - | 0 | curated pasta shapes/types with WD Q-ids & sitelinks |
| kahve_cesidi | 45 | - | - | 5 | curated coffee drinks/types incl. Turkish regional coffees |
| ekmek_hamur | 70 | - | - | 3 | curated Turkish & world breads/pastries |
| dunya_yemegi | 108 | - | - | 1 | curated non-Turkish world dishes; Turkish dishes rejected in invalid |
| kuruyemis | 38 | - | - | 2 | curated nuts, seeds, dried fruits |
| sos | 57 | - | - | 4 | curated sauces & condiments |
| zeytinyagli | 42 | - | - | 3 | curated Turkish olive-oil dishes |
| meze | 51 | - | - | 2 | curated Turkish/Eastern Med mezes |
| bakliyat | 30 | - | - | 3 | curated legumes; grains rejected in invalid |

## Doubts
1. `market_zinciri` has only 29 rows and 11 sl=0 (many Turkish regional supermarket chains have no Wikidata/trwiki page); `yearKind` omitted because only 44.8% have sourced founding years.
2. In `uygulama`, `web_sitesi`, and `yazilim`, Wikidata `P571`/`P577` sometimes mixes company founding year with app/site launch year (e.g., Netflix 2007 streaming vs 1997 company; Amazon 1994). Checked major outliers (`Taobao` 2003, `Dell` 1984, `Chanel` 1910, `Milka` 1901, `Thums Up` 1977), but tails were only sampled.
3. Some Turkish regional foods (`Kervansaray kahvesi`, `Cilveli kahve`, `Cibes`, `Girit ezmesi`, `Hibeş`, etc.) and smaller Turkish local brands (`Patiswiss`, `Zafer Gazozu`, `Beyoğlu Gazozu`, `Hometech`, `Momentus`) have no Wikidata item (`sl=0`).
4. In `zeytinyagli` and `bakliyat`, some dishes/varieties map to the parent vegetable/legume Wikidata item (duplicate Q-ids set to `src: "m"` to prevent `50_merge` from collapsing distinct rows, while retaining sitelinks).
