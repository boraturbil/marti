# Q_RESTc report (C_COMMON section 10 quality pass)

Scope: dunya_sehri, degerli_tas, dosya_uzantisi, bilgisayar_donanimi, ada, dag, nehir, deniz_okyanus, dunya_harikasi (v3/data/pool/).
Script: v3/tools/fix/Q_RESTc.js (node, idempotent, `--dry` supported). Runs twice with identical result.

## Method and limits
- Flag 16 (bit `f |= 16`) was set by judgment on the row labels. No web source or population data was fetched, so the flags are not source-backed. Rows are never deleted for obscurity.
- Rows were re-serialized one per line (CRLF kept). dunya_sehri shows a large raw diff because multi-line rows were normalized; the only content change there is the flag bit and 2 aliases.
- No out-of-category rows found in these 9 pools.
- Year rule (10b) does not apply: none of these pools has a year sense change (yearKind null, year null everywhere).
- No shares, labels or question files were touched.

## Per pool (rows before -> after, flag 16 before -> after)
| pool | rows | flag16 | aliases added | notes |
|---|---|---|---|---|
| dunya_sehri | 3708 -> 3708 | 0 -> 2537 | 2 (New York +Nyu York, Hong Kong +Hongkong) | Perth alias skipped (label exists). Head rows 0-1249: 220 flagged (small towns). Tail rows 1250+: 2317 of 2458 flagged, except 196 names kept (well-known cities and Turkish centres/resorts). Rio alias was tried and removed as generic. |
| degerli_tas | 74 -> 74 | 0 -> 44 | 1 (Kiyanit +Disten) | rare gems/minerals flagged |
| dosya_uzantisi | 149 -> 149 | 0 -> 131 | 0 | all f=0 extensions flagged (tail); PDF/MP3/JPG/DOCX-level head kept |
| bilgisayar_donanimi | 68 -> 68 | 0 -> 28 | 0 | f=0 items flagged except 22 common devices (router, switch, webcam, etc.) |
| ada | 132 -> 132 | 0 -> 67 | 19 (Manhattan +Manhetn, Long Island +Long Aylend, etc.) | micro/Aegean/Pacific islands flagged |
| dag | 133 -> 133 | 0 -> 86 | 0 | f=0 peaks flagged except 29 known ranges/peaks |
| nehir | 112 -> 112 | 0 -> 63 | 0 | f=0 rivers flagged except 32 known rivers |
| deniz_okyanus | 76 -> 76 | 0 -> 45 | 0 | f=0 seas/gulfs flagged except 13 known |
| dunya_harikasi | 91 -> 91 | 0 -> 11 | 6 (Big Ben +Büyük Ben, Taipei 101 +Taypey 101, Stonehenge +Stonehenç, Tower Bridge +Tover Köprüsü, Westminster Sarayı +Parlamento Binası, Golden Gate Köprüsü +Altın Kapı Köprüsü) | |

Row removals: none. "Trakya Denizi" (deniz_okyanus) is not a standard sea name, but it was added by C2_GEO (tools/fix/C2_GEO.js line 1016). The pass therefore keeps it accepted and flags it 16 instead of deleting it. Coordinator decision: delete or keep.

## Checks
- node v3/tools/tier_full_test.js: 65/65 pass.
- node v3/tools/match_test.js: 22/22 pass.
- node v2/tools/check.js: 868/868 pass.
- node v3/tools/alias_audit.js: no collisions involve the new aliases. Overall count changed from 21 to 7 during this session, which is not from this pass.
- node v3/tools/check.js: 46 HATA, 4 UYARI. The "gecerli eksen yok" errors also appear on untouched pools (baskent, corba, kahvaltilik), so they are pre-existing and not caused by this pass.
- Coverage guard (rule 6): axesOf returned empty for all 9 questions both at HEAD and now, so no mode change was observed. This check is weak (empty output) and is not a proof of coverage.
- node --check on the script: OK.

## Labels needing shares
None. No new rows were added, and no existing label was renamed.

## Not done / unverified
- No authoritative sources, so no sources file was written.
- Flags are judgment-based. Expect some false positives in the dunya_sehri tail and dag/nehir tail.
- git: no write command was run. Changed files: the 9 pool files above, v3/tools/fix/Q_RESTc.js, this report.
