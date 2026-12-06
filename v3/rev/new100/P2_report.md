# Phase 2 Report — Wiring + Google Trends (2026-12-06)

## 1. Questions & pools wired
- **100 new pools** added to `tools/harvest/pools.json` (total 142 contracts), merged via `50_merge.js --only <id>` (no `--force` re-harvest), and emitted via `60_emit.js --only <id>` to `data/pool/<id>.js` (**100/100**, 0 merge/emit errors).
- **100 new questions** (`q_W1..q_W4.json`) wired into `data/q_new100.js` (56.9 KB raw before shares; NFC-normalized; inline `invalid` groups preserved), loaded in `index.html`, and categorized in `data/_meta.js`.
- **Scenes**: all 100 use `scene = pool`, except `stadyum_01` -> `atletizm_stadyumu`. Verified **169/169** own plates in `plates72_test.js` (0 alias fallbacks).
- **Lazy loader**: regenerated `pool_registry.js` (169 pools, 169 questions, 21.9 KB). Start data size: **212.1 KB** (budget 1843 KB); lazy pools total: **2204.9 KB**.
- **Tool fixes**:
  - `tools/check.js`: recognized manually approved aliases from `data/manual/<id>.js` (`alias`/`aliases`) so `tablo[5]` and `tablo[18]` are not falsely flagged as suspicious.
  - `tools/harvest/92_trends_v2.js`: fixed `/^Q\d+$/` regex typo (was `/^Qd+$/`), enabling direct Wikidata `Q-id -> P646/P2671` Knowledge Graph MID resolution; added `q_new100.js` and `TOPIC` hints for new pools.
  - `tools/harvest/96_share_v2.js` & `97_entity_check.js`: added `q_new100.js`; `97_entity_check.js` accepts `[wikidata Q\d+]` curated Q-id resolutions for Turkish place pools.
  - Updated `plates72_test.js`, `pool_loader_test.js`, `daily_sim.js`, `tier_full_test.js` to include `q_new100.js`.

## 2. Questions per mode (169 total; 119 playable)
| Mode | Eligible | Daily legs | Repeats/cycle |
|---|---:|---:|---:|
| `yaygin` | 73 | 3 | 0 |
| `nadir` | 73 | 3 | 0 |
| `eski` | 59 | 3 | 0 |
| `yeni` | 60 | 3 | 0 |
| `klasik` | 12 | 3 | 0 |
| `gundem` | 13 | 3 | 0 |
| `antika` | 12 | 3 | 0 |
| `kesif` | 13 | 3 | 0 |

## 3. Cross-mode result (no daily repeats)
- Previously only 4 questions (`tarayici_01`, `sosyal_medya_01`, `film_01`, `sarki_01`) were cross-eligible, forcing all 4 cross legs (`klasik`, `gundem`, `antika`, `kesif`) to repeat them.
- Enabled cross modes in `config.js` `MODE_FIT` for:
  - **7 existing B-capable questions (all 4 cross modes)**: `otomobil_markasi_01`, `havayolu_01`, `osmanli_padisahi_01`, `para_birimi_01`, `sinan_yapisi_01`, `savas_antlasma_01`, `cumhurbaskani_01` (all have real shares + valid year axis + pass 5-tier check in all 4 cross modes).
  - **3 existing directional B-capable questions**: `antik_uygarlik_01` (`klasik`, `antika` — already `eski`-only), `element_01` and `gezegen_01` (`gundem`, `kesif` — already `yeni`-only).
  - **33 new `yearKind` questions** (works, media, tech, brands, sports) are pre-enabled for all 4 cross modes in `MODE_FIT` so they automatically join cross modes once measured on Trends; `tr_havalimani_01`, `dinozor_01`, `vitamin_01` are set to `['yaygin', 'nadir', 'eski', 'yeni']`.
  - Kept `olimpiyat_sehri_01` non-combo per existing `score_test.js` contract.
- Result: **14 distinct cross-eligible questions** today (`klasik` 12, `antika` 12, `gundem` 13, `kesif` 13), **0 repeats** across all 24 questions of a daily route (`daily_sim.js` PASS, `tier_full_test.js` 315/315).

## 4. Google Trends v2 (real data only, sequential)
- **Measured & applied (45 clean)**:
  - `ist_ilce_01` re-measured (30/30 topics via exact Wikidata Q-ids; fixed old Kartal/Tuzla/Ataşehir topic mismatches; entity check clean, applied).
  - **44 new non-`yearKind` questions applied** (passed `97_entity_check.js` + `96_share_v2.js` apply gate; share sums 99–101): `burc_01`, `market_zinciri_01`, `makarna_01`, `kahve_cesidi_01`, `ekmek_hamur_01`, `dunya_yemegi_01`, `kuruyemis_01`, `sos_01`, `zeytinyagli_01`, `meze_01`, `tr_unesco_01`, `cizgi_karakter_01`, `oyun_karakteri_01`, `hp_karakter_01`, `masal_01`, `dans_01`, `yabanci_sarkici_01`, `yonetmen_01`, `abd_eyaleti_01`, `alman_eyaleti_01`, `italya_bolgesi_01`, `kanada_eyalet_01`, `col_01`, `yanardag_01`, `gol_01`, `selale_01`, `dil_01`, `kus_01`, `kopek_irki_01`, `kedi_irki_01`, `balik_01`, `bocek_01`, `cicek_01`, `agac_01`, `olcu_birimi_01`, `ulasim_araci_01`, `izmir_ilce_01`, `antalya_ilce_01`, `bursa_ilce_01`, `ist_semti_01`, `tr_golu_01`, `tr_basbakan_01`, `tr_sairi_01`, `tr_sarkici_01`.
  - Note: of those 44, **42** now have active `yaygin`/`nadir` axes; `market_zinciri_01` (15/29 = 51.7%) and `dans_01` (10/25 = 40%) remain below the 60% `POP_MIN_COVERAGE` gate and stay out of pop modes (no faking).
- **Measured but held at entity check (1)**:
  - `bakliyat_01`: failed `97_entity_check.js` (duplicate KG topics: `Kırmızı mercimek` = `Yeşil mercimek` -> Lentil; `Meksika fasulyesi` = `Barbunya` -> Kidney bean). Not applied.
- **Blocked by Google Trends rate limit (19 new non-`yearKind` + existing `gecerli eksen yok` queue)**:
  - Google blocked `interestOverTime` starting at `tr_oyuncu_01` and stayed blocked across 25m + 15m + 35m (~75m total) cooldowns. Stopped cleanly without faking.
  - Still lacking shares (19): `tr_oyuncu_01`, `tr_halk_oyunu_01`, `abd_baskani_01`, `filozof_01`, `ressam_01`, `kasif_01`, `muharebe_01`, `yunan_tanri_01`, `nobel_edebiyat_01`, `dunya_yazari_01`, `firavun_01`, `tr_futbolcu_01`, `tr_olimpiyat_01`, `futbolcu_01`, `tenisci_01`, `nba_oyuncusu_01`, `ballon_dor_01`, `dk_ev_sahibi_01`, `satranc_sampiyon_01`.

## 5. `tools/check.js` HATA before / after
- **Before**: 30 HATA (28 pre-existing `gecerli eksen yok` + 2 pre-existing share-sum errors `spor_dali_01` 92.95, `super_lig_01` 98.00), 5 UYARI.
- **After**: 52 HATA, 11 UYARI:
  - **0** structural, schema, NFC, alias, invalid-overlap, closed-count, year, or budget errors across all 169 pools/questions.
  - **30** pre-existing HATA (unchanged).
  - **22** new `gecerli eksen yok` HATA (the 19 Trends-blocked questions + `bakliyat_01` held at entity check + `market_zinciri_01`/`dans_01` below 60% coverage). All 22 stay safely out of daily routes and free play (`modes: []`).

## 6. Test results
| Test | Result |
|---|---|
| `node ../v2/tools/check.js` | **868/868** (TAKVİM ok) |
| `node tools/check.js` | 169 pools, start data 212.1 KB, lazy 2204.9 KB, 52 HATA (30 pre-existing + 22 unmeasured/low-cov new), 11 UYARI |
| `node tools/game_smoke.js` | **11/11** |
| `node tools/tier_full_test.js` | **315/315** (169 questions) |
| `node tools/daily_sim.js` | **PASS** (119 playable, 0 repeats/cycle across 8 modes) |
| `node tools/walk_sync_test.js` | **3/3** (headless Edge CDP) |
| `node tools/plates72_test.js` | **PASS** (169/169 own plate, 172 registered) |
| `node tools/scene_pick_test.js` | **46/46** |
| `node tools/invalid_test.js` | **9/9** |
| `node tools/match_test.js` | **24/24** |
| `node tools/countdown_test.js` | **6/6** |
| `node tools/pool_loader_test.js` | **6/6** |
| `node tools/score_test.js` | **24/24** |
| `node tools/spin_test.js` | **20/20** |
| `node tools/blind_test.js` | 42 q, 1260 answers -> 1125 valid, 11 fuzzy, 0 invalid, 124 none (exit 0) |

## 7. Browser screenshots (`v3/shots/new100/`)
Captured 8 headless Edge CDP screenshots at `1280x784` and `375x812` with forced active questions:
- `atletizm_stadyumu_1280.png`, `atletizm_stadyumu_375.png` (`stadyum_01`, EN ESKİ)
- `anime_1280.png`, `anime_375.png` (`anime_01`, EN YENİ)
- `tr_unesco_1280.png`, `tr_unesco_375.png` (`tr_unesco_01`, YAYGIN)
- `kahve_cesidi_1280.png`, `kahve_cesidi_375.png` (`kahve_cesidi_01`, YAYGIN)
Visually verified: question cards, cat placement on walkways, background plates, and answer input areas render cleanly at both desktop and mobile viewports.

## 8. Open items
- Resume `92_trends_v2.js` later (when Google Trends unblocks) for the 19 remaining new non-`yearKind` questions, then the pre-existing `gecerli eksen yok` questions and the 33 new cross-eligible `yearKind` questions.
- Resolve duplicate KG topics in `bakliyat_01` (`Kırmızı mercimek`/`Yeşil mercimek`, `Meksika fasulyesi`/`Barbunya`) before applying its share.
- `satranc_sampiyon_01`: 2026 World Chess Championship match ends **12 Dec 2026** — recheck closed count afterwards (if Sindarov wins, count becomes 23).
- Decisions preserved: "Dünya ..." pools accept Turkish names; `ballon_dor_01` is men only; no git commands run, no files deleted, no UI/image quality changes.
