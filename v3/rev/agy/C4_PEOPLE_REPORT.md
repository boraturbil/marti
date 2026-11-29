# C4_PEOPLE Completeness Report (2026-11-29)

Script: `v3/tools/fix/C4_PEOPLE.js` (deterministic, verified idempotent across 2 consecutive runs).
Sources log: `v3/rev/agy/C4_PEOPLE_sources.json`.

## 1. Per-Pool Summary

| Pool | Rows Before -> After | Added Rows | Removed Rows | Aliases Added | File Size | Modes Before -> After | Coverage Before -> After |
|---|---|---:|---:|---:|---:|---|---|
| `cumhurbaskani` | 12 -> 12 | 0 | 0 | 1 | 1.6 KB | `[yaygin, nadir, eski, yeni]` -> `[yaygin, nadir, eski, yeni]` | 12/12 (1.000) -> 12/12 (1.000) |
| `f1_pilotu` | 18 -> 94 | 76 | 0 | 74 | 4.6 KB | `[yaygin, nadir]` -> `[]` | 17/18 (0.944) -> 17/94 (0.181) |
| `savas_antlasma` | 18 -> 78 | 60 | 0 | 104 | 5.9 KB | `[yaygin, nadir, eski, yeni]` -> `[eski, yeni]` | 18/18 (1.000) -> 18/78 (0.231) |
| `bilim_insani` | 18 -> 131 | 113 | 0 | 135 | 6.7 KB | `[yaygin, nadir]` -> `[]` | 18/18 (1.000) -> 18/131 (0.137) |
| `klasik_besteci` | 18 -> 89 | 71 | 0 | 81 | 4.7 KB | `[yaygin, nadir]` -> `[]` | 16/18 (0.889) -> 16/89 (0.180) |
| `spor_dali` | 282 -> 321 | 46 | 7 | 42 | 15.0 KB | `[]` -> `[]` | 40/282 (0.142) -> 40/321 (0.125) |
| `spor_ekipmani` | 18 -> 93 | 75 | 0 | 68 | 4.7 KB | `[yaygin, nadir]` -> `[]` | 16/18 (0.889) -> 16/93 (0.172) |

All 7 pool files remain well under the 245 KB cap (max 15.0 KB).

## 2. Notable Changes & Removals

- **`cumhurbaskani`** (closed, `expect: 12`): Verified current as of 2026-11 (Recep Tayyip Erdoğan remains the 12th president). Added alias `"Necdet Sezer"` to `Ahmet Necdet Sezer`.
- **`f1_pilotu`**: Added all 22 remaining World Drivers' Champions (1950–2026, including 2025 champion Lando Norris already present and 2026 champion Andrea Kimi Antonelli), all remaining 2024–2026 grid drivers including Cadillac's 2026 lineup (`Valtteri Bottas`, `Sergio Pérez`), `Arvid Lindblad`, `Isack Hadjar`, `Gabriel Bortoleto`, `Oliver Bearman`, `Franco Colapinto`, `Liam Lawson`, `Jack Doohan`, `Ryo Hirakawa`, plus 34 famous past F1 drivers. Omitted bare `"McLaren"` alias on `Bruce McLaren` because `"McLaren"` is an invalid-constructor alias in `f1_pilotu_01`.
- **`savas_antlasma`**: Added 32 Turkish/Ottoman/Republican treaties (1444 Edirne-Segedin through 1959 Zürih ve Londra) and 28 major world history treaties (628 Hudeybiye through 2015 Paris İklim Antlaşması), all with verified signing years and short/suffixless aliases.
- **`bilim_insani`**: Broadened head with 113 scientists across physics, astronomy, chemistry, biology/medicine, mathematics/CS, Islamic Golden Age/Ottoman scholars, modern Turkish scientists, and 2024 Nobel laureates (`Geoffrey Hinton`, `John Hopfield`, `Demis Hassabis`, `Daron Acemoğlu`).
- **`klasik_besteci`**: Broadened head with 71 Baroque, Classical, Romantic, Modern, and Turkish classical/polyphonic composers (Türk Beşleri, Dede Efendi, Itri).
- **`spor_dali`**: Added 46 missing common sports (`beyzbol`, `Amerikan futbolu`, `binicilik`, `dalış`, `dağcılık`, `maraton`, `koşu`, `pilates`, `yoga`, `fitness`, `crossfit`, `dart`, `snooker`, `kano`, `aikido`, `kung fu`, `Brezilya jiu-jitsu`, `karting`, `MotoGP`, `BMX`, `paten`, athletics disciplines, etc.) and 12 missing common aliases (`kitesurf`, `snowboard`, `squash`, `curling`, `cimnastik`, `su topu`, `atıcılık`, `parkur`, `F1`, `windsurf`, `salon futbolu`, `kickboxing`).
  - **Removed 7 non-sport Wikidata noise rows** (none had shares): `satranç tarihi` (history topic), `erkek sporları` (category), `Asya Oyunları sporları` (category), `Azerbaycan'da güreş` (regional topic), `çiftler` (match format), `Battle rap` (music battle), `hayvan yarışı` (category).
  - *Flagged for share agent*: `sanat` (Q735) is not a sport, kept untouched because it currently holds a measured share in `q_demo.js`.
- **`spor_ekipmani`**: Broadened head with 75 common Turkish sports equipment items (gym/fitness, combat, ball sports, water/winter/outdoor, athletics, fencing), avoiding collisions with existing aliases (`File`, `Bone`, `Beyzbol eldiveni`, `Paten`, `Raket`, `Top`, `Eldiven`, `İp`, `Yay`).

## 3. Authoritative Sources

- F1 Champions (1950–2025): https://en.wikipedia.org/wiki/List_of_Formula_One_World_Drivers%27_Champions
- F1 2024 Grid: https://en.wikipedia.org/wiki/2024_Formula_One_World_Championship
- F1 2025 Grid: https://en.wikipedia.org/wiki/2025_Formula_One_World_Championship
- F1 2026 Grid & Cadillac: https://en.wikipedia.org/wiki/2026_Formula_One_World_Championship
- Presidents of Turkey (2026-11): https://en.wikipedia.org/wiki/List_of_presidents_of_Turkey
- Ottoman/Turkish Treaties: https://tr.wikipedia.org/wiki/Osmanl%C4%B1_%C4%B0mparatorlu%C4%9Fu%27nun_antla%C5%9Fmalar%C4%B1_listesi
- World Treaties: https://en.wikipedia.org/wiki/List_of_treaties
- Scientists: https://en.wikipedia.org/wiki/List_of_scientists
- Classical Composers: https://en.wikipedia.org/wiki/List_of_classical_music_composers_by_era
- Sports & Equipment: https://en.wikipedia.org/wiki/List_of_sports , https://en.wikipedia.org/wiki/Sports_equipment

## 4. Mode Changes & Labels Needing Shares (for Share Agent)

Completeness additions lowered `known/rows` below `POP_MIN_COVERAGE` (0.60) on 5 open pools (`f1_pilotu`, `savas_antlasma`, `bilim_insani`, `klasik_besteci`, `spor_ekipmani`), temporarily closing `yaygin`/`nadir` until Google Trends shares are measured (per C_COMMON Rule 6, additions were not capped):

- **`cumhurbaskani`**: 0 unmeasured (no mode change).
- **`f1_pilotu`** (77 unmeasured; lost `yaygin, nadir`): Juan Manuel Fangio, Giuseppe Farina, Alberto Ascari, Mike Hawthorn, Jack Brabham, Phil Hill, Graham Hill, Jim Clark, John Surtees, Denny Hulme, Jackie Stewart, Jochen Rindt, Emerson Fittipaldi, James Hunt, Mario Andretti, Jody Scheckter, Alan Jones, Nelson Piquet, Keke Rosberg, Nigel Mansell, Damon Hill, Jacques Villeneuve, Andrea Kimi Antonelli, Oscar Piastri, Valtteri Bottas, Pierre Gasly, Nico Hülkenberg, Yuki Tsunoda, Lance Stroll, Esteban Ocon, Kevin Magnussen, Alexander Albon, Daniel Ricciardo, Oliver Bearman, Franco Colapinto, Zhou Guanyu, Liam Lawson, Logan Sargeant, Jack Doohan, Isack Hadjar, Gabriel Bortoleto, Arvid Lindblad, Ryo Hirakawa, Stirling Moss, Gilles Villeneuve, Rubens Barrichello, Felipe Massa, David Coulthard, Mark Webber, Juan Pablo Montoya, Gerhard Berger, Jean Alesi, Ralf Schumacher, Mick Schumacher, Robert Kubica, Romain Grosjean, Giancarlo Fisichella, Jarno Trulli, Nick Heidfeld, Eddie Irvine, Heinz-Harald Frentzen, Ronnie Peterson, Jacky Ickx, Bruce McLaren, Clay Regazzoni, Carlos Reutemann, Riccardo Patrese, Jules Bianchi, Kamui Kobayashi, Pastor Maldonado, Nicholas Latifi, Nikita Mazepin, Antonio Giovinazzi, Daniil Kvyat, Nyck de Vries, Heikki Kovalainen, Takuma Sato.
- **`savas_antlasma`** (60 unmeasured; lost `yaygin, nadir`, kept `eski, yeni`): Edirne-Segedin Antlaşması, İstanbul Antlaşması (1533), Amasya Antlaşması, Ferhat Paşa Antlaşması, Zitvatorok Antlaşması, Nasuh Paşa Antlaşması, Serav Antlaşması, Hotin Antlaşması, Kasr-ı Şirin Antlaşması, Vasvar Antlaşması, Bucaş Antlaşması, Bahçesaray Antlaşması, Prut Antlaşması, Belgrad Antlaşması, Kerden Antlaşması, Aynalıkavak Tenkihnamesi, Ziştovi Antlaşması, Kale-i Sultaniye Antlaşması, Bükreş Antlaşması, Edirne Antlaşması, Hünkar İskelesi Antlaşması, Kütahya Antlaşması, Baltalimanı Ticaret Antlaşması, Londra Boğazlar Sözleşmesi, Paris Antlaşması (1856), Londra Antlaşması (1913), Atina Antlaşması, Brest-Litovsk Antlaşması, 1926 Ankara Antlaşması, Balkan Antantı, Sadabat Paktı, Zürih ve Londra Antlaşmaları, Hudeybiye Antlaşması, Verdun Antlaşması, Magna Carta, Tordesillas Antlaşması, Vestfalya Antlaşması, Utrecht Antlaşması, Paris Antlaşması (1783), Viyana Kongresi, Cenevre Sözleşmesi, Frankfurt Antlaşması, Sykes-Picot Antlaşması, Saint-Germain Antlaşması, Neuilly Antlaşması, Trianon Antlaşması, Münih Antlaşması, Molotov-Ribbentrop Paktı, Kuzey Atlantik Antlaşması, Varşova Paktı, Roma Antlaşması, Camp David Antlaşması, Schengen Antlaşması, Maastricht Antlaşması, Oslo Antlaşmaları, Dayton Antlaşması, Kyoto Protokolü, Lizbon Antlaşması, Minsk Antlaşması, Paris İklim Antlaşması.
- **`bilim_insani`** (113 unmeasured; lost `yaygin, nadir`): all 113 added scientists in `v3/tools/fix/C4_PEOPLE.js`.
- **`klasik_besteci`** (73 unmeasured; lost `yaygin, nadir`): Georg Friedrich Händel, Sergei Rahmaninov + all 71 added composers in `v3/tools/fix/C4_PEOPLE.js`.
- **`spor_ekipmani`** (77 unmeasured; lost `yaygin, nadir`): Kaykay/etc. (all 75 added items + 2 previously unmeasured existing rows).
- **`spor_dali`** (281 unmeasured; already `[]` before edit): 46 newly added sports + 235 previously unmeasured rows.

## 5. Verification & Test Outputs

- `node --check v3/tools/fix/C4_PEOPLE.js` + all 7 edited pool files: **PASS** (0 syntax errors).
- Idempotency (`node v3/tools/fix/C4_PEOPLE.js` run twice): **PASS** (2nd run: 0 added rows, 0 removed rows, 0 added aliases, identical byte counts).
- `node v2/tools/check.js`: **PASS** (`TEST 868/868 | TAKVİM ok`).
- `node v3/tools/game_smoke.js`: **PASS** (`game_smoke: 9/9`).
- `node v3/tools/score_test.js`: **PASS** (`22/22 test geçti`).
- `node v3/tools/match_test.js`: **PASS** (`22/22 test geçti`).
- `node v3/tools/alias_audit.js --pool f1_pilotu,spor_dali,spor_ekipmani,bilim_insani,klasik_besteci,cumhurbaskani,savas_antlasma`: **PASS** (`collisions: 0, generic: 3, short: 0, dups: 16`; 0 new collisions, 0 new dups; 2 new generic notices are on pre-existing aliases `"Schumacher" @ Michael Schumacher` and `"Kayak" @ Kayak takımı` due to adding sibling rows).
- `node v3/tools/check.js` (lines for owned pools):
  - `UYARI: Soru cumhurbaskani_01: kapali kumede NADIR kuyrukta share<=1.0 aday sayisi < 5 (3)` (pre-existing).
  - `HATA: Soru spor_dali_01 / f1_pilotu_01 / spor_ekipmani_01 / bilim_insani_01 / klasik_besteci_01: gecerli eksen yok` (expected until share agent measures new rows).
  - 0 invalid-alias collisions, 0 schema/size errors on owned pools.

## 6. Unverified / Pending

- Google Trends shares for the newly added open-pool rows must be measured by the share agent to re-open `yaygin`/`nadir` on `f1_pilotu`, `savas_antlasma`, `bilim_insani`, `klasik_besteci`, and `spor_ekipmani`.
- `spor_dali` still contains `sanat` (Q735) because it is referenced in `q_demo.js` shares; share agent should drop it from shares before removing it from the pool.
