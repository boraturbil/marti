# MANTIK_DENETIM — logic audit of data, modes, scoring and display (2026-11-29)

Scope: 72 questions (`v3/data/q_demo.js`, `q_demo2.js`), 72 pools (`v3/data/pool/*.js`), engine `v3/engine.js` (scoring v2, commit 2cdf756), `daily.js`, `game.js`, `ui/tiers.js`, `ui/question.js`, `ui/charts.js`.
Method: Node dump of every pool (label:year[years]) + `engine.axesOf()` per question (modes that open today), then manual review with web checks.
Status legend: TODO / WIP(worker) / DONE / NEEDS-USER (needs user approval: UI text, rule change).

## 0. Verified facts (web, 2026-11-29)
| Fact | Source |
|---|---|
| Spain won the 2026 World Cup (1-0 vs Argentina, 19 Jul 2026, 2nd title after 2010) | https://www.npr.org/2026/07/19/nx-s1-5899071/spain-2026-world-cup-champion , https://www.espn.com/story/_/id/49397462 |
| 2026-27 Süper Lig: promoted Erzurumspor, Amedspor (first ever top flight), Çorum FK (first ever); relegated Antalyaspor, Kayserispor, Fatih Karagümrük | https://en.wikipedia.org/wiki/2026%E2%80%9327_S%C3%BCper_Lig , https://www.dailysabah.com/sports/football/diyarbakir-based-amedspor-seal-historic-super-lig-promotion |
| No new UN Secretary-General yet (Guterres to 31 Dec 2026; straw polls still running mid-Nov) | https://www.aljazeera.com/news/2026/11/15/secret-votes-and-vetoes-how-will-the-next-un-chief-be-picked |
| NBA still 30 teams in 2026-27 (Seattle/Las Vegas expansion targeted 2028-29) | https://africa.espn.com/nba/story/_/id/50079137/nba-expansion-las-vegas-seattle |
| Toy Story 5 released 19 Jun 2026 (missing from pixar pool) | https://au.variety.com/2026/film/box-office/toy-story-5-box-office-opening-weekend-record-franchise-37852/ |
| GTA VI release date 19 Nov 2026 (PS5/Xbox), missing from video_oyunu | https://www.fox10tv.com/2026/10/16/gta-6-locks-nov-19-release-date-after-delays/ , https://www.gamesradar.com/games/grand-theft-auto/gta-6-delayed-6-more-months-as-rockstar-commits-to-november-2026-and-says-sorry |

## 1. Root causes (the error class the user hit)
1. **One year per answer, usually the FIRST occurrence** (`yearKind` "ilk-..."), while the mode hint says "EN YENİ: En geç tarihli cevabı söyle". For recurring answers (champions, hosts, multi-reign rulers) YENİ scores the wrong year. Engine now supports `years` (ESKİ=min, YENİ=max<=asOf) — data must be filled.
2. **Stale closed rosters / current-state pools** (Süper Lig still 2025-26, World Cup ends 2010/2022, Pixar ends before Toy Story 5) and **stale open pools** (no 2025-26 games/films/songs/AI tools; GTA VI missing).
3. **Time modes opened on questions where the year is meaningless or unknown to players** (district / club / university / national park founding years; placeholder years -5000/-3000 with many ties). axesOf opens a mode whenever >=90% rows have a year; it has no notion of "does this year mean anything here".
4. **Year label mismatch**: `ui/charts.js` YEAR_KIND shows "ilk şampiyonluk"/"ilk ev sahipliği" next to the scored year, which becomes wrong once YENİ shows 2022/2024.
5. **Ties at the TAM boundary** in time modes: e.g. 6 classical planets all -3000, 11 inventions at -5000, 8 Istanbul districts at 2008, 12 video games at 2026 — same year, but only 1 gets TAM (tie broken by share/sl). Players see identical years scored differently.

## 2. Top fixes in priority order
| # | Fix | Owner | Status |
|---|---|---|---|
| 1 | `dk_sampiyon`: append `years` to `cols` and fill (verify each on Wikipedia "FIFA World Cup" winners table): Uruguay [1930,1950], İtalya [1934,1938,1982,2006], Almanya [1954,1974,1990,2014], Brezilya [1958,1962,1970,1994,2002], İngiltere [1966], Arjantin [1978,1986,2022], Fransa [1998,2018], İspanya [2010,2026]. yearKind rename: NOTE the question dk_sampiyon_01 sets its own `yearKind` (question wins in axesOf) -> rename only in the after-share-agent queue (#7); it is cosmetic (see #8) | W-DATA | TODO |
| 2 | `super_lig`: roster -> 2026-27 (drop Antalyaspor, Kayserispor, Fatih Karagümrük; add Erzurumspor, Amedspor, Çorum FK with aliases); fix İstanbul Başakşehir year 2014 -> 1990 (founding as İstanbul BB Spor); time modes OFF until user picks a year meaning (see §5) | W-DATA | TODO |
| 3 | Engine: honour data flag `modesOff` (array of mode ids, on pool or question; question wins) inside `axesOf` so nonsensical modes never open; daily route follows automatically | W-ENG | TODO |
| 4 | Set `modesOff` per §3 table (time modes off for ~14 questions; ESKİ-side off where placeholders tie) | W-DATA | TODO |
| 5 | Currency pass over all open pools: add notable 2024-2026 answers (GTA VI 2026, Toy Story 5 2026, etc.) so they are at least ACCEPTED; no shares invented | W-CUR-A/B/C | TODO |
| 6 | Multi-year rows: `osmanli_padisahi` (II. Mehmed [1444,1451], II. Murad [1421,1446], I. Mustafa [1617,1622]) | W-DATA | TODO |
| 7 | Question scope strings stale: dk_sampiyon_01 "(1930–2022)" -> "(1930–2026)"; pixar_01 "30 film" -> "31 film" + expect 31; super_lig_01 "2025-26" -> "2026-27". q_demo*.js are being edited by the share agent -> apply after its commit (string-only replace) | W-DATA (after share agent) | TODO |
| 8 | (downgraded: `d.yearKind` is never passed to `ui/charts.js` by game.js/question.js, so YEAR_KIND labels are dead code today — no user-visible bug) YEAR_KIND labels: add "sampiyonluk":"şampiyonluk", "ev-sahipligi":"ev sahipliği", "imza":"imza" in `ui/charts.js` and switch olimpiyat_sehri/dk_sampiyon/savas_antlasma kinds. UI text -> needs user OK | — | NEEDS-USER |
| 9 | Tie rule at TAM boundary in pure time modes (all rows with the TAM year = TAM). Conflicts with the fixed TAM count rule -> user decision. Data-side mitigation now: modesOff where ties are placeholders | — | NEEDS-USER |
| 10 | Engine/game small bugs (§6) incl. date regex (live once rows get `date`), then add `date` (YYYY-MM-DD) to 2025-26 rows in media/tech pools to break YENİ ties without touching the TAM rule | W-ENG + W-CUR | TODO |
| 11 | Pool size: video_oyunu 252.6 KB > 250 KB cap, film 242 KB near cap -> trim lowest-sl tail rows that have no share and no alias hit (keep every row named in any share list / invalid list); budget new rows | W-CUR-A | TODO |
| 12 | Share data issues (data agent's area, flagged only): avrupa_kulubu shares are TR-geo biased (TR clubs 79%, PSG 0.05%) although SORU_KAPSAM says global; new rows (Amedspor, Erzurumspor, Çorum FK, GTA VI, Toy Story 5...) have no share -> pinned until measured | share agent | FLAGGED |

## 3. Per-question audit: year meaning and mode sense
Modes = what `axesOf` opens today. "Sense" = my verdict whether the time axis is meaningful for players. Pop modes (yaygın/nadir) depend only on real shares (share agent).

| Question / pool | n | Year meaning (yearKind) | Modes open now | Time sense | Problem | Fix |
|---|---|---|---|---|---|---|
| ist_ilce | 39 | district founding (kurulus) | all 8 | NO | obscure; 1926 x7, 2008 x8 ties | modesOff all time + combos |
| tr_il | 81 | none | pop | — | ok | — |
| ulke | 195 | year present, no kind | pop | — | ok (time correctly closed) | — |
| baskent | 195 | none | NONE (no share) | — | no mode (share agent) | — |
| dunya_sehri | 3602 | none | NONE | — | coverage 1% | share agent |
| corba, tatli, meyve, sebze, hayvan, meslek, spor_dali, turk_markasi | — | none | NONE | — | no usable share | share agent; turk_markasi has years but no kind: keep time closed |
| kahvaltilik | 59 | none | pop | — | ok | — |
| tarayici | 100 | first public release | eski,yeni | YES | 2026 x4 tie | currency pass (Comet/Atlas etc. if real) |
| isletim_sistemi | 407 | first release | eski,yeni | YES | 2026 x4 tie | currency pass |
| oyun_konsolu | 250 | market release | eski,yeni | YES | max 2024; Nintendo Switch 2 (2025) must exist | currency pass |
| prog_dili | 778 | first release | eski,yeni | YES (weak) | max 2022 | currency pass (Mojo 2023, etc.) |
| sosyal_medya | 205 | founding | eski,yeni | YES | max 2025 | currency pass |
| video_oyunu | 4781 | first release | eski,yeni | YES | GTA VI missing; 2026 x12 ties; file over size cap | currency pass + trim |
| telefon_markasi | 81 | founding | eski,yeni | weak | max 2025 | currency pass (Nothing 2020 present?) |
| otomobil_markasi | 1017 | founding | eski,yeni | weak | TOGG must exist | currency pass |
| havayolu | 1305 | founding | eski,yeni | weak | ajet (2024, THY Ajet) must exist | currency pass |
| turk_filmi | 757 | release | eski,yeni | YES | 2025-26 releases | currency pass |
| film | 4390 | release | eski,yeni | YES | 2025-26 releases; 242 KB near cap | currency pass + trim |
| turk_dizisi | 540 | first broadcast | eski,yeni | YES | 2025-26 series | currency pass |
| sarki | 926 | first release | eski,yeni | YES | 2025-26 hits | currency pass |
| super_lig | 18 | founding (kurulus) | all 8 | NO as founding (user: "new" = newly promoted) | roster 2025-26 stale; Başakşehir 2014 wrong | roster 2026-27; time OFF until §5 decision |
| para_birimi | 158 | first issue | eski,yeni | weak | "Yatırım olarak gümüş" -3000 is not a current currency (placeholder) -> ESKİ TAM is nonsense | delete the row (not a currency); expect 158 -> 157 (question expect/scope after share agent) |
| pixar | 30 | release | eski,yeni | YES | Toy Story 5 (2026) missing | add row `Oyuncak Hikâyesi 5`:2026 aliases ["Toy Story 5"] |
| element | 118 | discovery | eski,yeni | YENİ yes, ESKİ no | 5 ancient metals -5000 placeholder tie | modesOff eski,klasik,antika |
| gezegen | 13 | discovery | eski,yeni | YENİ yes, ESKİ no | 6 classical planets -3000 tie | modesOff eski,klasik,antika |
| osmanli_padisahi | 36 | accession | eski,yeni | YES | multi-reign sultans | years (see #6) |
| cumhurbaskani | 12 | taking office | all 8 | YES | ok (Erdoğan 2014 latest) | — |
| bm_genel_sekreter | 9 | taking office | eski,yeni | YES | ok until 1 Jan 2027 (new SG) | recheck in Jan 2027 |
| dk_sampiyon | 8 | FIRST title | eski,yeni | YES with years | the reported bug; Spain 2026 missing | years (#1) |
| olimpiyat_sehri | 23 | first hosting + years | all 8 | YES | years present; LA 2028 future (not added, fine) | label (#8) |
| uzay_sondasi | 154 | launch | eski,yeni | YES | 1958 x4 tie | currency pass |
| gunes_uydu | 141 | discovery | eski,yeni | YENİ weak | max 2023; Ay -5000 placeholder (single, ok) | optional |
| icat | 116 | invention approx | eski,yeni | NO | 11 rows at -5000 placeholder; max 1989 (no smartphone etc.) | modesOff all time |
| sinan_yapisi | 74 | construction | eski,yeni | YES | "Aksungur Camii" 1347 predates Sinan (b. ~1490) — verify/remove | verify row |
| ist_muze | 81 | founding | eski,yeni | NO (mixed) | Ayasofya/Aya İrini/Yerebatan 532 = building year, not museum founding | modesOff all time (or recode to museum opening) |
| ankara_ilce | 25 | district founding | all 8 | NO | 1923 x9 tie, marked DOĞRULANMALI | modesOff all time |
| turk_universitesi | 18 | founding | all 8 | NO (inconsistent) | İTÜ 1773 (roots) vs İstanbul Üni 1933 (reform); open pool of 18 | modesOff all time |
| antik_kent_tr | 18 | none | NONE | — | no share | share agent |
| milli_park_tr | 18 | declaration | all 8 | NO | obscure; open pool 18 of 49 parks | modesOff all time |
| avrupa_kulubu | 18 | founding | all 8 | NO | user report (KEŞİF TAM = PSG 1970); all 1878-1970 | modesOff all time; share bias -> share agent |
| nba_takimi | 30 | franchise founding | eski,yeni | NO | relocations make "founding" ambiguous | modesOff all time |
| f1_pilotu, spor_ekipmani, bilim_insani, degerli_tas, turk_kebabi, peynir_cesidi, baharat, icecek, muzik_aleti, klasik_besteci, nehir, ada | 18 | none | pop | — | 18-row open pools; f1: check 2026 grid (Cadillac drivers, rookies) accepted | currency pass for f1_pilotu |
| (every listed question in this row and in the corba/tatli row: all 8 modes closed today — no pop data, no time kind) insan_organi, takimyildiz, muzik_turu, deniz_okyanus, dag, dunya_harikasi, dosya_uzantisi, bilgisayar_donanimi | 18 | none | NONE | — | no share | share agent |
| turk_muzik_grubu | 18 | founding | eski,yeni | NO | open 18; newer bands not in pool | modesOff all time |
| antik_uygarlik | 18 | founding approx | all 8 | weak | YENİ TAM = Osmanlı 1299 in an open 18-row pool | modesOff yeni,gundem,kesif |
| savas_antlasma | 18 | signing (mislabeled "ilk-yayin") | all 8 | YES | label wrong | kind "imza" + label (#8) |
| yapay_zeka | 18 | first public release | all 8 | YES but stale | max 2024 (Sora); 2025-26 tools missing | currency pass; if not expanded, modesOff time |

## 4. Display vs scoring
- `engine.scoreAnswer` now returns `player.year`, `best[].year`, `dots[].year` = scored (effective) year. `ui/question.js:325` and `:349`, `ui/tiers.js:52-53,77,106`, `ui/charts.js:65,119,139,195` all read these -> they show the scored year. OK after 2cdf756.
- `ui/charts.js:22-27,67`: YEAR_KIND label "ilk şampiyonluk"/"ilk ev sahipliği" printed next to a non-first year -> wrong (fix #8, NEEDS-USER).
- `ui/charts.js:71`: share badge "tahmini" still shown in info card although user removed 'tahmini pay' labels elsewhere (5a0b171) -> inconsistency, NEEDS-USER.
- `ui/question.js:327`: "listede yok: çok nadir" for pinned rows in nadir mode — fine; but in kesif/antika pinned rows get UZAK (PIN_TIER) with no explanation.

## 5. Decisions needed from the user (do not implement without OK)
1. Süper Lig "yeni/eski" meaning: (a) founding year (current, players don't know it), (b) start of current Süper Lig spell (YENİ = newly promoted Amedspor/Çorum/Erzurumspor 2026, ESKİ = GS/FB/BJK 1959 tie), (c) time modes off. Proposed: (b); until then (c).
2. TAM tie rule in time modes (see §1.5).
3. YEAR_KIND label edits (#8) and the leftover "tahmini" badge.
4. PIN_TIER for rare combos: rows without a measured share (e.g. Atlético) get UZAK in KEŞİF while measured popular rows get ZAYIF -> missing data is rewarded. Proposed: pin to ZAYIF in all modes, or exclude unmeasured rows from rare-mode tiers.

## 6. Other logic errors (file:line at 2cdf756)
| Where | Issue | Fix |
|---|---|---|
| engine.js:305 | regex `/^-?d{1,4}-(d{2})/` lacks backslashes -> `date` month never parsed (no pool has `date` today, latent) | `/^-?\d{1,4}-(\d{2})/` |
| engine.js:98-103 | `filterPool` min/maxYear uses `r.year` only, ignores `years` | use rowYears (any year in range) |
| engine.js:196 | distinct-year count uses first year only | count all years |
| engine.js:201 | time axis opens on any yearKind; no data flag to veto | `modesOff` (#3) |
| engine.js:564-567 | `best` sorted by points then sl, not by rankAll -> "Hedef" may not be the rank-1 row among several TAM | sort by points, then rankAll asc |
| game.js:~845-900 | silent fallback scorer when engine throws: old rules (combos 70 pts without share, time 3%/10%/30% bands) -> different scores with no log | remove fallback or `console.error` + score via engine only |
| tools/daily_sim.js | own axis logic, not `engine.axesOf().modes` -> sim disagrees with game | call engine.axesOf |
| tools/check.js (--demo) | reports "geçerli eksen yok" with the old gating for 10 questions | switch rule to axesOf().modes; file has data agent's uncommitted edits -> after its commit |
| daily route | 19 questions have no mode (axis N, dropped); combo legs need 12/day but only 11 qualify (one repeats). After modesOff, combo-eligible drops further (ist_ilce, ankara_ilce, avrupa_kulubu, milli_park_tr, turk_universitesi, super_lig, antik_uygarlik lose combos) -> combos then only cumhurbaskani, olimpiyat_sehri, savas_antlasma, yapay_zeka(?) | daily.js must allow fewer combo legs (fill with pop/time legs) instead of repeating; measure with daily_sim |
| q_demo2 dk_sampiyon_01 | scope "(1930–2022)" stale | #7 |

## 7. Work chunks (Node scripts only, no Python; each worker owns its files)
- **W-ENG** (owns engine.js, daily.js, tools/score_test.js, tools/daily_sim.js, game.js fallback block): daily.js must fill missing combo legs with other legs instead of repeating, report combo legs/day after modesOff via daily_sim; `modesOff` support in axesOf (pool or question; filter `modes`, recompute axis: combo only if a combo mode remains, time only if eski or yeni remains); §6 engine fixes; tests in score_test.js for modesOff and years; daily_sim via engine.
- **W-DATA** (owns pool files dk_sampiyon, super_lig, osmanli_padisahi, pixar, para_birimi, sinan_yapisi + `modesOff` lines in ist_ilce, ankara_ilce, avrupa_kulubu, turk_universitesi, milli_park_tr, nba_takimi, turk_muzik_grubu, antik_uygarlik, icat, ist_muze, element, gezegen): one Node script `v3/tools/fix/mantik_data_fix.js` that edits pool files deterministically (re-runnable).
- **W-CUR-A** media (video_oyunu, film, turk_filmi, turk_dizisi, sarki): add notable 2024-2026 titles with year + aliases, trim video_oyunu/film under 245 KB.
- **W-CUR-B** tech (yapay_zeka, tarayici, isletim_sistemi, oyun_konsolu, sosyal_medya, telefon_markasi, otomobil_markasi, prog_dili, havayolu, uzay_sondasi, gunes_uydu, bilgisayar_donanimi, dosya_uzantisi).
- **W-CUR-C** other (f1_pilotu 2026 grid, turk_markasi, turk_muzik_grubu, ist_muze, milli_park_tr, nba_takimi check, cumhurbaskani/bm check, remaining small pools) — must not touch W-DATA's `modesOff` lines in shared pools: W-CUR-C runs after W-DATA.
**Coverage guard (blocking):** pop modes need `known/rows >= 0.6` (POP_MIN_COVERAGE). Adding unmeasured rows lowers coverage: yapay_zeka 12/18=0.67, turk_kebabi 0.67, kahvaltilik 0.68, olimpiyat_sehri 0.83 are near the edge. Each worker runs `engine.axesOf` before/after on its pools and reports any change of the mode set; if a pool would lose modes, cap additions and list the new labels for the share agent instead. Also: unmeasured new rows are pinned (nadir -> YAKIN), see §5.4.
**Source guard:** every added row needs a fetched source URL in `v3/rev/mantik_kaynak.json` (agy knowledge may predate 2025-26). GTA VI only if a post-19-Nov-2026 source confirms release. Süper Lig roster from the full Wikipedia 2026-27 page. Lead spot-checks ~10% with web search.
**Acceptance:** `node v3/tools/check.js`, `node v3/tools/score_test.js`, `node v3/tools/alias_audit.js`, `node v3/tools/match_test.js`, `node v2/tools/check.js` (868/868).
Rules for all: new rows `[label, aliases, year, "m" or "tr:Title", 0, 0]` (+ years when recurring), source URL per added row logged to `v3/rev/mantik_kaynak.json`; never write share values; keep closed-pool `expect` in sync; run `node v3/tools/check.js` and v3 tests.

## 9. Mode allow-list (user decision 2026-11-29: every mode must be explicitly approved per question)
Implemented as `MODE_FIT` (question id -> allowed modes) in v3/config.js; engine.axesOf intersects it with data gating (missing id = pop modes only). Source of truth: v3/rev/agy/mode_fit.json. Removed questions (bm_genel_sekreter_01, uzay_sondasi_01, gunes_uydu_01) excluded; 69 questions.
Rules: yaygın/nadir allowed everywhere (data decides). ESKİ/YENİ only where the year is meaningful to a player. Combos only for media/tech products where "popular x old/new" is a natural question (film, Türk filmi, dizi, şarkı, video oyunu, yapay zeka, sosyal medya, oyun konsolu, tarayıcı, işletim sistemi). olimpiyat_sehri: no combos (user: a rare city in KEŞİF makes no sense).
Daily-route impact: with today's shares only yapay_zeka_01 passes pop+time gates among combo-allowed questions -> combo legs ~0-1/day until media shares are measured; daily.js must fill missing combo legs with other legs (M1_ENG).

| Question | Allowed modes | Denied (reason) |
|---|---|---|
| ist_ilce_01 | yaygin, nadir | eski/yeni: district founding year is obscure; 1926/2008 multi-way ties; combos: no meaningful time axis |
| tr_il_01 | yaygin, nadir | combos: no meaningful time axis |
| ulke_01 | yaygin, nadir | combos: no meaningful time axis |
| baskent_01 | yaygin, nadir | combos: no meaningful time axis |
| dunya_sehri_01 | yaygin, nadir | combos: no meaningful time axis |
| corba_01 | yaygin, nadir | combos: no meaningful time axis |
| kahvaltilik_01 | yaygin, nadir | combos: no meaningful time axis |
| tatli_01 | yaygin, nadir | combos: no meaningful time axis |
| meyve_01 | yaygin, nadir | combos: no meaningful time axis |
| sebze_01 | yaygin, nadir | combos: no meaningful time axis |
| hayvan_01 | yaygin, nadir | combos: no meaningful time axis |
| meslek_01 | yaygin, nadir | combos: no meaningful time axis |
| spor_dali_01 | yaygin, nadir | combos: no meaningful time axis |
| turk_markasi_01 | yaygin, nadir | combos: no meaningful time axis |
| tarayici_01 | yaygin, nadir, eski, yeni, klasik, gundem, antika, kesif |  |
| isletim_sistemi_01 | yaygin, nadir, eski, yeni, klasik, gundem, antika, kesif |  |
| oyun_konsolu_01 | yaygin, nadir, eski, yeni, klasik, gundem, antika, kesif |  |
| prog_dili_01 | yaygin, nadir, eski, yeni | combos: popularity x age is not a natural question for this subject |
| sosyal_medya_01 | yaygin, nadir, eski, yeni, klasik, gundem, antika, kesif |  |
| video_oyunu_01 | yaygin, nadir, eski, yeni, klasik, gundem, antika, kesif |  |
| telefon_markasi_01 | yaygin, nadir, eski, yeni | combos: popularity x age is not a natural question for this subject |
| otomobil_markasi_01 | yaygin, nadir, eski, yeni | combos: popularity x age is not a natural question for this subject |
| havayolu_01 | yaygin, nadir, eski, yeni | combos: popularity x age is not a natural question for this subject |
| turk_filmi_01 | yaygin, nadir, eski, yeni, klasik, gundem, antika, kesif |  |
| film_01 | yaygin, nadir, eski, yeni, klasik, gundem, antika, kesif |  |
| turk_dizisi_01 | yaygin, nadir, eski, yeni, klasik, gundem, antika, kesif |  |
| sarki_01 | yaygin, nadir, eski, yeni, klasik, gundem, antika, kesif |  |
| super_lig_01 | yaygin, nadir | eski/yeni: founding year is not what players mean by new (newly promoted); pending user decision; combos: no meaningful time axis |
| para_birimi_01 | yaygin, nadir, eski, yeni | combos: popularity x age is not a natural question for this subject |
| pixar_01 | yaygin, nadir, eski, yeni | combos: popularity x age is not a natural question for this subject |
| element_01 | yaygin, nadir, yeni | eski: ancient metals share placeholder -5000 (ESKİ only); combos: popularity x age is not a natural question for this subject |
| gezegen_01 | yaygin, nadir, yeni | eski: 6 classical planets tie at -3000 (ESKİ only); combos: popularity x age is not a natural question for this subject |
| osmanli_padisahi_01 | yaygin, nadir, eski, yeni | combos: popularity x age is not a natural question for this subject |
| cumhurbaskani_01 | yaygin, nadir, eski, yeni | combos: popularity x age is not a natural question for this subject |
| dk_sampiyon_01 | yaygin, nadir, eski, yeni | combos: popularity x age is not a natural question for this subject |
| olimpiyat_sehri_01 | yaygin, nadir, eski, yeni | combos: popularity x age is not a natural question for this subject |
| icat_01 | yaygin, nadir | eski/yeni: 11 rows share placeholder -5000; no post-1989 inventions; combos: no meaningful time axis |
| sinan_yapisi_01 | yaygin, nadir, eski, yeni | combos: popularity x age is not a natural question for this subject |
| ist_muze_01 | yaygin, nadir | eski/yeni: mixes building year (532) with museum founding; combos: no meaningful time axis |
| ankara_ilce_01 | yaygin, nadir | eski/yeni: district founding year obscure; 1923 x9 tie; combos: no meaningful time axis |
| turk_universitesi_01 | yaygin, nadir | eski/yeni: founding years inconsistent (roots vs university status); combos: no meaningful time axis |
| antik_kent_tr_01 | yaygin, nadir | combos: no meaningful time axis |
| milli_park_tr_01 | yaygin, nadir | eski/yeni: declaration year obscure; combos: no meaningful time axis |
| avrupa_kulubu_01 | yaygin, nadir | eski/yeni: all clubs 1878-1970; founding year unknown to players; combos: no meaningful time axis |
| nba_takimi_01 | yaygin, nadir | eski/yeni: franchise founding ambiguous (relocations); combos: no meaningful time axis |
| f1_pilotu_01 | yaygin, nadir | combos: no meaningful time axis |
| spor_ekipmani_01 | yaygin, nadir | combos: no meaningful time axis |
| bilim_insani_01 | yaygin, nadir | combos: no meaningful time axis |
| insan_organi_01 | yaygin, nadir | combos: no meaningful time axis |
| degerli_tas_01 | yaygin, nadir | combos: no meaningful time axis |
| takimyildiz_01 | yaygin, nadir | combos: no meaningful time axis |
| turk_kebabi_01 | yaygin, nadir | combos: no meaningful time axis |
| peynir_cesidi_01 | yaygin, nadir | combos: no meaningful time axis |
| baharat_01 | yaygin, nadir | combos: no meaningful time axis |
| icecek_01 | yaygin, nadir | combos: no meaningful time axis |
| muzik_aleti_01 | yaygin, nadir | combos: no meaningful time axis |
| muzik_turu_01 | yaygin, nadir | combos: no meaningful time axis |
| turk_muzik_grubu_01 | yaygin, nadir | eski/yeni: band founding years obscure; open 18-row pool; combos: no meaningful time axis |
| klasik_besteci_01 | yaygin, nadir | combos: no meaningful time axis |
| deniz_okyanus_01 | yaygin, nadir | combos: no meaningful time axis |
| nehir_01 | yaygin, nadir | combos: no meaningful time axis |
| dag_01 | yaygin, nadir | combos: no meaningful time axis |
| ada_01 | yaygin, nadir | combos: no meaningful time axis |
| antik_uygarlik_01 | yaygin, nadir, eski | yeni: open pool; YENİ would be Osmanlı 1299 (YENİ only); combos: popularity x age is not a natural question for this subject |
| savas_antlasma_01 | yaygin, nadir, eski, yeni | combos: popularity x age is not a natural question for this subject |
| dunya_harikasi_01 | yaygin, nadir | combos: no meaningful time axis |
| yapay_zeka_01 | yaygin, nadir, eski, yeni, klasik, gundem, antika, kesif |  |
| dosya_uzantisi_01 | yaygin, nadir | combos: no meaningful time axis |
| bilgisayar_donanimi_01 | yaygin, nadir | combos: no meaningful time axis |

## 8. Status log
- 2026-11-29: audit written (this file). Workers dispatched next.
- 2026-11-29: W-CUR-B tech currency pass committed (333d4fd). Earlier gemini-yardimci launches of W-ENG/W-DATA/W-CUR-A died silently; replaced by agy neon workers M1_ENG (engine+MODE_FIT+daily), M2_DATA (pool fixes, martı, broad aliases), M3_MEDIA (media currency + size trim) — briefs in v3/rev/agy/.
- 2026-11-29: user requirement "pools incomplete" -> completeness pass for every pool: C1_TR (universities YÖK ~208, iller, müzeler, milli parklar, antik kentler), C2_GEO, C3_FOOD, C4_PEOPLE, C5_MISC, C6_TECH, C7_REST (pools M2 touched, runs after M2). Shared rules v3/rev/agy/C_COMMON.md. Queue: v3/rev/agy/queue.sh (max 6 agy at once).
- OPEN CONFLICT (needs decision): completeness adds many unmeasured rows -> pop coverage gate (known/rows >= 0.6, engine POP_MIN_COVERAGE) will close yaygın/nadir on pools like turk_universitesi (18 -> ~208 rows). Options: (a) data agent measures new rows via Trends; (b) change gate to coverage of the sl-head (e.g. top-N rows by sl) instead of all rows. Workers list labels needing shares.
- 2026-11-29: M1_ENG committed 0b1994b (MODE_FIT, modesOff, regex/filter/bestList fixes, daily shortfall fill; daily_sim: yaygın 26, nadir 26, eski 23, yeni 24 eligible; combos 1 each -> ~1 combo leg/day; game.js still pads the fixed 8-leg DAILY_ROUTE -> owner of game.js). M2_DATA committed 676a6d9 (years dk_sampiyon/osmanli, Süper Lig 2026-27 with Amedspor/Çorum FK/Erzurumspor, Toy Story 5, martı + 12 animals, 73 over-broad aliases removed, modesOff flags). check.js HATA 21 -> 31 (question expect/scope strings in q_demo* pending share agent).
- 2026-11-29: user feedback on obscure rows/wrong year sense -> rule set C_COMMON.md §10: row flag `f & 16` = obscure (accepted, never ranked/shown, answer pinned ZAYIF) via M4_ENG; year sense per pool (phone brand = first phone, airline = first flight of current company, game = release, currency = current unit); Turkish aliases. Q_MEDIA and Q_REST apply §10 to pools whose completeness worker had already started. Queue: v3/rev/agy/queue2.sh.
