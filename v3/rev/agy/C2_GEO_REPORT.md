# C2_GEO Report — Geography & Constellations Completeness Pass (2026-11-29)

## Summary of Changes
Script: `v3/tools/fix/C2_GEO.js` (deterministic, re-runnable, verified idempotent on 2nd run).
Sources log: `v3/rev/agy/C2_GEO_sources.json`.

| Pool | Rows Before -> After | New Rows | New Aliases | File Size | Closed / Expect |
|---|---|---:|---:|---:|---|
| `ulke` | 195 -> 195 | +0 | +171 | 12.1 KB | `true` / `195` |
| `baskent` | 195 -> 195 | +0 | +84 | 9.9 KB | `true` / `195` |
| `dunya_sehri` | 3602 -> 3708 | +106 | +68 | 168.1 KB (< 245 KB) | `false` / `3000` |
| `ada` | 18 -> 132 | +114 | +87 | 5.7 KB | `false` / `null` |
| `dag` | 18 -> 133 | +115 | +90 | 6.3 KB | `false` / `null` |
| `nehir` | 18 -> 112 | +94 | +95 | 5.3 KB | `false` / `null` |
| `deniz_okyanus` | 18 -> 76 | +58 | +45 | 4.0 KB | `false` / `null` |
| `dunya_harikasi` | 18 -> 91 | +73 | +58 | 5.0 KB | `false` / `null` |
| `takimyildiz` | 18 -> 88 | +70 | +77 | 5.7 KB | `true` / `88` |

## Notes on Rows Fixed / Omitted
- No existing rows were deleted and no existing labels were modified.
- `ulke`: 195 sovereign states verified (193 UN members + Palestine + Vatican City). Did NOT add `"Amerika"` as an alias for `Amerika Birleşik Devletleri` because `ulke_01` explicitly lists `"Amerika"` in `invalid` as a continent name (caught by `v3/tools/check.js`). Added `"USA"`, `"United States"`, `"US"`, `"İngiltere"`, `"UK"`, `"Turkey"`, `"Côte d'Ivoire"`, `"Ivory Coast"`, and common English/ASCII spellings.
- `baskent`: 195 capitals verified current to 2026-11:
  - Indonesia remains `Cakarta` (Jakarta) — Presidential Decree (Keppres) formally moving legal capital to Nusantara has not been signed as of 2026.
  - Equatorial Guinea officially moved its capital to `Ciudad de la Paz` on 2026-01-02 (already label; added `Djibloho` and former capital `Malabo` as aliases).
  - Added common English and non-Turkish-diacritic ASCII aliases (e.g. `Brasilia`, `Asuncion`, `San Jose`, `Sao Tome`, `Lome`, `Male`, `Beijing`, `Moscow`, `London`, `Kyiv`, `Kolombo`/`Colombo`, `Sana`).
- `dunya_sehri`: Verified all 195 capitals and all 81 Turkish provincial capitals are accepted; cross-checked against Wikipedia's `List of largest cities` and `List of cities with over 1 million inhabitants`, adding 106 missing major million-plus cities and popular Turkish/world tourist cities + 68 aliases. Size is 168.1 KB (well below the 245 KB cap).
- `takimyildiz`: Completed all 88 official IAU constellations from Turkish Wikipedia (`Modern_takımyıldızlar_listesi`) with Turkish names, spaced variants, and Latin names; set `closed: true`, `expect: 88`. Kept existing label `Kanatlı At` and added `Kanatlıat` as alias.
- `dunya_harikasi`: Verified all 7 Ancient Wonders and all 7 New7Wonders are present; broadened with 73 world and Turkish man-made monuments (excluded natural formations like Pamukkale/Kapadokya to align with `dunya_harikasi_01`'s invalid rule).
- `ada`, `dag`, `nehir`, `deniz_okyanus`: Broadened common head with major Turkish and world islands, mountains/ranges, rivers, and seas/gulfs.

## Authoritative Sources
- UN Member States (193 + 2 observers = 195): `https://www.un.org/en/about-us/member-states`, `https://en.wikipedia.org/wiki/Member_states_of_the_United_Nations`
- Capitals (2026 status): `https://en.wikipedia.org/wiki/List_of_national_capitals`, `https://en.wikipedia.org/wiki/Ciudad_de_la_Paz`, `https://jakartaglobe.id/`
- World Cities (>1M): `https://en.wikipedia.org/wiki/List_of_largest_cities`, `https://en.wikipedia.org/wiki/List_of_cities_with_over_one_million_inhabitants`
- 88 IAU Constellations: `https://www.iau.org/public/themes/constellations/`, `https://tr.wikipedia.org/wiki/Modern_tak%C4%B1my%C4%B1ld%C4%B1zlar_listesi`
- Geography & Wonders: Wikipedia lists for islands, mountains, rivers, seas, Seven Wonders of the Ancient World, New7Wonders of the World, and UNESCO World Heritage (`https://whc.unesco.org/en/list/`).

## Coverage Guard & Mode Changes (`engine.axesOf`)
| Pool | Modes Before -> After | Coverage Before -> After | Labels Needing Shares |
|---|---|---|---|
| `ulke` | `["yaygin","nadir"]` -> `["yaygin","nadir"]` | 1.0000 -> 1.0000 | 0 |
| `baskent` | `[]` -> `[]` | 0.0000 -> 0.0000 | 195 (EST placeholder) |
| `dunya_sehri` | `[]` -> `[]` | 0.0111 -> 0.0108 | 3668 (incl. +106 new) |
| `ada` | `["yaygin","nadir"]` -> `[]` | 1.0000 -> 0.1364 | 114 new rows |
| `dag` | `[]` -> `[]` | 0.0000 -> 0.0000 | 121 (incl. +115 new) |
| `nehir` | `["yaygin","nadir"]` -> `[]` | 0.8333 -> 0.1339 | 97 (3 existing + 94 new) |
| `deniz_okyanus` | `[]` -> `[]` | 0.0000 -> 0.0000 | 64 (incl. +58 new) |
| `dunya_harikasi` | `[]` -> `[]` | 0.0000 -> 0.0000 | 79 (incl. +73 new) |
| `takimyildiz` | `[]` -> `[]` | 0.0000 -> 0.0000 | 76 (incl. +70 new) |

### New Labels Needing Shares on Mode-Changed Pools
- **`ada` (114)**: Marmara Adası, Avşa Adası, Paşalimanı Adası, Ekinlik Adası, Sedef Adası, Yassıada, Sivriada, Kaşık Adası, Tavşan Adası, Cunda Adası, Uzunada, Akdamar Adası, Kekova, Giresun Adası, Kefken Adası, Çarpanak Adası, Adır Adası, Sedir Adası, Karaada, Orak Adası, Gemiler Adası, Şövalye Adası, Midilli, Sakız Adası, Sisam, İstanköy, Meis, Santorini, Mikonos, Korfu, Eğriboz, Taşoz, Semadirek, Limni, Naksos, Paros, Zakintos, Kefalonya, Patmos, Simi, Malta, Gozo, Mayorka, Minorka, İbiza, Kapri, Elba, Cerbe, Yeni Gine, Borneo, Sumatra, Java, Sulawesi, Honşu, Hokkaido, Kyushu, Shikoku, Okinawa, Baffin Adası, Victoria Adası, Ellesmere Adası, Newfoundland, Vancouver Adası, İrlanda, Tazmanya, Kuzey Adası, Güney Adası, Sri Lanka, Tayvan, Luzon, Mindanao, Hainan, Sahalin, Hispanyola, Jamaika, Porto Riko, Trinidad, Barbados, Aruba, Curaçao, Hawaii, Oahu, Maui, Tahiti, Bora Bora, Viti Levu, Paskalya Adası, Galapagos Adaları, Tenerife, Gran Canaria, Lanzarote, Madeira, Zanzibar, Mauritius, Réunion, Sokotra, Phuket, Manhattan, Long Island, Alcatraz, Robben Adası, Saint Helena, Falkland Adaları, Tierra del Fuego, Svalbard, Faroe Adaları, Gotland, Man Adası, Wight Adası, Skye Adası, Maldivler, Seyşeller, Bahamalar, Singapur Adası.
- **`nehir` (97)**: Sakarya Nehri, Ganj, Büyük Menderes, Küçük Menderes, Bakırçay, Susurluk Çayı, Gönen Çayı, Ergene Nehri, Filyos Çayı, Bartın Çayı, Harşit Çayı, Melet Irmağı, Kelkit Çayı, Aras Nehri, Kura Nehri, Zap Suyu, Botan Çayı, Batman Çayı, Murat Nehri, Karasu Nehri, Göksu Nehri, Asi Nehri, Manavgat Çayı, Köprüçay, Aksu Çayı, Dalaman Çayı, Eşen Çayı, Porsuk Çayı, Ankara Çayı, Delice Irmağı, Tunca Nehri, Arda Nehri, Zamantı Irmağı, Munzur Çayı, Dim Çayı, Yangtze, Sarı Irmak, Mekong, İndus, Brahmaputra, İravadi, Salween, Amur, Obi, Yenisey, Lena, Amuderya, Siriderya, Ural Nehri, Kongo Nehri, Nijer Nehri, Zambezi, Limpopo, Orange Nehri, Senegal Nehri, Missouri, Colorado Nehri, Rio Grande, Yukon, Mackenzie, St. Lawrence, Ohio Nehri, Hudson Nehri, Potomac, Columbia Nehri, Paraná, Orinoco, São Francisco, Uruguay Nehri, Paraguay Nehri, Sen Nehri, Loire, Rhône, Garonne, Thames, Elbe, Oder, Vistül, Po Nehri, Tiber, Arno, Tajo, Ebro, Duero, Guadalquivir, Dinyeper, Dinyester, Don Nehri, Sava, Drava, Vardar, Drina, Neretva, Şeria Nehri, Murray Nehri, Darling Nehri, Waikato.

## Test Outputs
- `node --check` on `v3/tools/fix/C2_GEO.js` and all 9 edited pool files: **PASS**
- Idempotency (`node v3/tools/fix/C2_GEO.js` run twice): **PASS** (`changed=false` on all 9 pools on 2nd run)
- `node v3/tools/alias_audit.js --pool ulke,baskent,dunya_sehri,ada,dag,nehir,deniz_okyanus,dunya_harikasi,takimyildiz`: **PASS** (`{"collisions":0,"generic":0,"short":3,"dups":42}` — identical to baseline, 0 new issues)
- `node v3/tools/check.js`: 0 size/alias/invalid errors in C2_GEO pools (reports `gecerli eksen yok` for the 8 unmeasured/low-coverage pools awaiting share agent, and pre-existing repo-wide `data/` budget warning)
- `node v3/tools/match_test.js`: **22/22 passed**
- `node v3/tools/score_test.js`: **22/22 passed**
- `node v3/tools/game_smoke.js`: **9/9 passed**
- `node v2/tools/check.js`: **868/868 passed**

## Unverified / Pending Other Agents
- Share measurement (Google Trends) for all newly added rows in `dunya_sehri`, `ada`, `dag`, `nehir`, `deniz_okyanus`, `dunya_harikasi`, `takimyildiz` (and `baskent` real shares) is owned by the data/share agent; `ada` and `nehir` pop modes are closed until shares are measured or the coverage gate is updated.
- `q_demo2.js` (`takimyildiz_01`) still has `closed: false` (not our file; data agent / lead may sync `closed: true, expect: 88` if desired).
