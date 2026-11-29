# M2_DATA Report — Pool Logic Fixes (2026-11-29)

All edits are performed deterministically and idempotently by `v3/tools/fix/mantik_data_fix.js` (run 1: `20/20` pools modified; run 2: `0/20` modified). Full source log (121 entries) is in `v3/rev/mantik_kaynak.json`.

## 1. Changes per Pool

| Pool | Changes |
|---|---|
| `dk_sampiyon.js` | Appended `"years"` to `cols`; populated multi-title `years` for all 8 winners (kept `year` = first title), including Spain's 2026 title `[2010,2026]`. |
| `super_lig.js` | Updated roster to 2026–27 season (`expect: 18`): dropped `Antalyaspor`, `Kayserispor`, `Fatih Karagümrük`; added `Erzurumspor` (2005), `Amedspor` (1972), `Çorum FK` (1997) with aliases; fixed `İstanbul Başakşehir` founding year `2014 -> 1990`; added `modesOff: ["eski","yeni","klasik","gundem","antika","kesif"]`. |
| `osmanli_padisahi.js` | Appended `"years"` to `cols`; added multi-reign `years` for `II. Mehmed` `[1444,1451]`, `II. Murat` `[1421,1446]`, `I. Mustafa` `[1617,1622]`; other rows omit the 7th column (`olimpiyat_sehri.js` format). |
| `pixar.js` | Added `["Oyuncak Hikâyesi 5",["Toy Story 5"],2026,"m",0,0]` (released 2026-06-19); updated `expect: 30 -> 31`. |
| `para_birimi.js` | Deleted `"Yatırım olarak gümüş"` (`-3000`, commodity, not a currency); updated `expect: 158 -> 157`. |
| `sinan_yapisi.js` | Removed `"Aksungur Camii"` (1347 Bahri Mamluk Mosque of Aqsunqur in Cairo, predates Mimar Sinan b. ~1488). |
| `hayvan.js` | Added 13 missing common Turkish animals (`Martı`, `Horoz`, `Ördek`, `Kaz`, `Güvercin`, `Karga`, `Şahin`, `Baykuş`, `Sincap`, `Fare`, `Ahtapot`, `Karınca`, `Sinek`); removed 23 over-broad single-word aliases. |
| `havayolu.js` | Removed 50 over-broad single-word / generic / place / nationality / colliding aliases (all 9 `alias_audit` generic hits eliminated). |
| `ist_ilce.js`, `ankara_ilce.js`, `avrupa_kulubu.js`, `turk_universitesi.js`, `milli_park_tr.js`, `nba_takimi.js`, `turk_muzik_grubu.js`, `icat.js`, `ist_muze.js` | Added `modesOff: ["eski","yeni","klasik","gundem","antika","kesif"]`. |
| `element.js`, `gezegen.js` | Added `modesOff: ["eski","klasik","antika"]`. |
| `antik_uygarlik.js` | Added `modesOff: ["yeni","gundem","kesif"]`. |

## 2. Final 2026–27 Süper Lig 18 Clubs

| # | Club | Year | Aliases |
|---|---|---|---|
| 1 | Beşiktaş | 1903 | B.Jimnastik, Beşiktaş Futbol Takımı, Beşiktaş J.K, Besiktas Jimnastik Kulubu, Beşiktaş Kulübü, BeşiktaşJK, BJK, Karakartal |
| 2 | Eyüpspor | 1919 | — |
| 3 | Trabzonspor | 1967 | Trabzon Spor, Trabzonspor Futbol Takımı, Trabzonspor Kulübü |
| 4 | Galatasaray | 1905 | Galatasaray Profosyonel Takımı, Galatasaray 1905, Galatasaray S.K. |
| 5 | Kocaelispor | 1966 | — |
| 6 | Konyaspor | 1922 | Atiker Konyaspor, İttifak Holding Konyaspor, Torku Konyaspor, Tümosan Konyaspor |
| 7 | Çaykur Rizespor | 1953 | Atmacalar, Ç.Rizespor, Çaykur Rize, Rizespor |
| 8 | Samsunspor | 1965 | Reeder Samsunspor, Samsunspor Futbol Kulübü, Yılport Samsunspor |
| 9 | Gaziantep FK | 1988 | Gaziantep Futbol Kulübü, Gaziantep |
| 10 | Alanyaspor | 1948 | — |
| 11 | Fenerbahçe | 1907 | Fenerbahçe Futbol |
| 12 | Kasımpaşa | 1921 | — |
| 13 | Göztepe | 1925 | — |
| 14 | Gençlerbirliği | 1923 | — |
| 15 | İstanbul Başakşehir | 1990 | Başakşehir |
| 16 | Erzurumspor | 2005 | Erzurum FK, BB Erzurumspor |
| 17 | Amedspor | 1972 | Amed SFK, Amed Sportif, Amed |
| 18 | Çorum FK | 1997 | Çorumspor, Çorum |

## 3. Factual Sources

- World Cup winners & 2026 winner (Spain 1–0 Argentina, 2026-07-19): `https://en.wikipedia.org/wiki/FIFA_World_Cup`, `https://en.wikipedia.org/wiki/2026_FIFA_World_Cup`
- 2026–27 Süper Lig roster & clubs: `https://en.wikipedia.org/wiki/2026%E2%80%9327_S%C3%BCper_Lig`, `https://en.wikipedia.org/wiki/%C4%B0stanbul_Ba%C5%9Fak%C5%9Fehir_F.K.`, `https://en.wikipedia.org/wiki/Erzurumspor_F.K.`, `https://en.wikipedia.org/wiki/Amed_S.K.`, `https://en.wikipedia.org/wiki/%C3%87orum_F.K.`
- Ottoman multi-reign sultans: `https://en.wikipedia.org/wiki/Mehmed_II`, `https://en.wikipedia.org/wiki/Murad_II`, `https://en.wikipedia.org/wiki/Mustafa_I`
- Toy Story 5 (2026-06-19): `https://au.variety.com/2026/film/box-office/toy-story-5-box-office-opening-weekend-record-franchise-37852/`
- Silver as an investment (non-currency): `https://en.wikipedia.org/wiki/Silver_as_an_investment`
- Mosque of Aqsunqur (1347 Cairo, Bahri Mamluk, not Sinan): `https://en.wikipedia.org/wiki/Mosque_of_Aqsunqur`
- Common Turkish animals: Turkish Wikipedia entries logged in `v3/rev/mantik_kaynak.json`.

## 4. Over-Broad Alias Removals

- **`hayvan.js` (23 removed):** `burç`, `Gökçe` (@ Ökse otu); `Ergen` (@ Kızılcık); `Yumak` (@ Festuca); `İberya` (@ Iberis); `İspir` (@ Spiraea); `Aşkın` (@ Işgın); `Manas` (@ Polyphylla Fullo); `bindallı` (@ Epipactis helleborine); `Brom` (@ Bromus); `Kala` (@ Zantedeschia); `Karabaş` (@ Karabaş otu); `Dalya` (@ Yıldız çiçeği); `Sakarca` (@ Çiğdem); `Çapak` (@ Çapak balığı); `Çemen` (@ Çemen otu); `Kafur` (@ Kafur ağacı); `salep` (@ Orchis); `Koka` (@ Koka ağacı); `Ötleğen` (@ Sylvia); `Kazayağı` (@ Chenopodium); `Ape` (@ İnsansılar); `Çim` (@ Lolium).
- **`havayolu.js` (50 removed):** `Aero` (@ Finnair); `United`, `Continental` (@ United Airlines); `Delta` (@ Delta Air Lines); `THAI` (@ Thai Airways International); `VietJet` (@ VietJet Air); `ASL` (@ Air Serbia); `TUI` (@ TUI fly Deutschland); `LATAM` (@ LATAM Airlines Paraguay); `TAM` (@ Transporte Aéreo Militar); `DHL` (@ DHL de Guatemala); `Dana` (@ Dana Air); `Ser` (@ Aserca Airlines); `Arik` (@ Arik Air); `Daily` (@ Daily Air); `Peach` (@ Peach Aviation); `GIANT` (@ Atlas Air); `JOY` (@ Joy Air); `ECO` (@ EcoJet); `HOP`, `HOPǃ` (@ Air France Hop); `CAT` (@ Air Algérie); `ICE` (@ Icelandair); `TAR` (@ Tunisair); `Dynasty` (@ China Airlines); `REGENT` (@ Regent Airways); `Austrian` (@ Austrian Airlines); `Swiss` (@ Swiss International Air Lines); `Ethiopian` (@ Ethiopian Airlines); `Southwest` (@ Southwest Airlines); `Aegean` (@ Aegean Airlines); `Ural` (@ Ural Airlines); `Xiamen` (@ Xiamen Air); `Sichuan` (@ Sichuan Airlines); `Shandong` (@ Shandong Airlines); `Mandarin` (@ Mandarin Airlines); `Rossiya` (@ Rossiya Airlines); `Cubana` (@ Cubana de Aviación); `UZBEK` (@ Özbekistan Hava Yolları); `QATARI` (@ Qatar Airways); `CASPIAN` (@ Caspian Airlines); `Portugalia`, `Portugália` (@ Portugália Airlines); `Middle East` (@ Middle East Airlines); `CityLine` (@ Lufthansa CityLine); `Hahn` (@ Hahn Air); `Lauda`, `BEAUFORT` (@ Lauda Europe Ltd); `CONNIE` (@ Kalitta Air); `AZUL` (@ Azul Brezilyalı Havayolları); `Copa` (@ Copa Airlines).

## 5. `film.js` Offenders (Not Edited — Owned by Another Worker)

Top over-broad single-word / colliding aliases in `v3/data/pool/film.js`:
- `alias_audit` generic hits (8): `"Jaws"` (@ Denizin Dişleri), `"Speed"` (@ Hız Tuzağı), `"Rambo"` (@ Rambo 4), `"Paddington"` (@ Ayı Paddington), `"Wicked"` (@ Wicked: Part One), `"Gentlemen"` (@ The Gentlemen), `"Dhoom"` (@ Dhoom Maçali), `"If...."` (@ Eğer, 1968 filmi).
- High-collision single common words: `"Black"` (@ Siyah, in 13 labels), `"Her"` (@ Aşk, 9), `"War"` (@ Suikastçı, 6), `"Spy"` (@ Ajan, 5), `"Wild"` (@ Yaban, 5), `"Home"` (@ Yuva, 4), `"Thing"` (@ Şey, 4), `"Halloween"` (@ Yabancı, 4), `"Sürücü"` (@ Sürüş, 3), `"Duel"` (@ Bela, 2), `"Wolf"` (@ Kurt, 2), `"Drive"` (@ Sürüş, 2), `"Giant"` (@ Devlerin Aşkı, 2), `"Flight"` (@ Uçuş, 2), `"Monster"` (@ Cani, 2), `"Unknown"` (@ Kimliksiz, 2), `"Missing"` (@ Kayıp, 2), `"Covenant"` (@ Yaratık: Covenant, 2), `"Cinderella"` (@ Sindirella, 2).

## 6. Test Outputs & Deltas

- `node --check` on all 21 JS files (20 edited pools + `v3/tools/fix/mantik_data_fix.js`): **21/21 PASS**.
- `node v2/tools/check.js`: **868/868 PASS** (`MATCHER 205 | INVALID-ALIAS 610 | NFC 5 | YAKIN-INVALID 48`).
- `node v3/tools/game_smoke.js`: **9/9 PASS**.
- `node v3/tools/match_test.js`: **22/22 PASS**.
- `node v3/tools/score_test.js`: **16/17** — pre-existing failure in `axesOf kapalı küme, açık küme ve kapsam kapısı` (`fixtures/ilce_39.js`, `false !== true`), untouched by M2_DATA (owned by M1_ENG).
- `node v3/tools/alias_audit.js`:
  - Before: `{"collisions":21,"generic":37,"short":28,"dups":165}`
  - After: `{"collisions":21,"generic":28,"short":28,"dups":165}` (**-9 generic hits**, all 9 in `havayolu.js` cleared).
- `node v3/tools/check.js`:
  - Before: `Havuz: 69, HATA: 21, UYARI: 4`
  - After: `Havuz: 69, HATA: 31, UYARI: 4` (**+10 expected errors**, all in `q_demo*.js` / pending share data not owned by M2_DATA):
    - +3 `super_lig_01` `share.list` still lists relegated clubs (`Kayserispor`, `Antalyaspor`, `Fatih Karagümrük`).
    - +2 `para_birimi_01` `q_demo*.js` still has `expect: 158` and `"Yatırım olarak gümüş"` in `share.list`.
    - +1 `pixar_01` `q_demo*.js` still has `expect: 30`.
    - +4 `gecerli eksen yok` on `icat_01`, `ist_muze_01`, `nba_takimi_01`, `turk_muzik_grubu_01` (time modes disabled by `modesOff`; pop modes await share agent).

## 7. Unverified / Pending Other Workers

- `q_demo*.js` string/expect/share updates (`dk_sampiyon_01` scope `1930–2026`, `super_lig_01` `2026-27` + new promoted shares, `pixar_01` `expect: 31`, `para_birimi_01` `expect: 157` + remove silver from share list) are intentionally deferred until the share agent finishes.
- `score_test.js` 16/17 failure on `fixtures/ilce_39.js` awaits M1_ENG.
