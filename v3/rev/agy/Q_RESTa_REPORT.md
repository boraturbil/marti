# Q_RESTa report (C_COMMON section 10 quality pass)

Script: `v3/tools/fix/Q_RESTa.js` (deterministic; second run changes nothing). No web sources were fetched; all removals and flags are label-based judgements, to be reviewed by the coordinator. No share values written, no labels or years changed.

## Per pool (rows before -> after, flag16 rows after, removed, aliases)

| pool | before | after | flag16 (after) | removed | aliases added |
|---|---|---|---|---|---|
| corba | 194 | 183 | 60 | 11 (brands, a stew, instant noodles, dishes, Kissel) | 0 |
| kahvaltilik | 110 | 110 | 7 | 0 | 0 |
| tatli | 752 | 645 | 253 | 107 (companies, shops, savoury yogurt/cracker items, ice-cream equipment) | 3 |
| meyve | 478 | 258 | 130 | 220 (wines, drinks, juices, dishes, nuts, topics, people, companies) | 0 |
| sebze | 403 | 200 | 101 | 203 (oils, sauces, dishes, lilies, soy products, brands); Dolma biber restored | 0 |
| turk_kebabi | 93 | 86 | 37 | 7 (non-Turkish dishes) | 0 |
| peynir_cesidi | 74 | 74 | 24 | 0 | 0 |
| baharat | 67 | 63 | 10 | 4 (salts) | 0 |
| icecek | 85 | 82 | 17 | 3 | 1 |
| turk_markasi | 373 | 372 | 81 | 1 (Mars Entertainment Group) | 6 (ASCII variants: Ulker, Koc Holding, Sisecam, Arcelik, Is Bankasi, Yapi Kredi) |

Specific rules applied:
- meyve: Ayçekirdeği removed (and every other non-fruit, incl. Hindistan cevizi sütü/suyu/yağı, wines, juices, nuts such as Ceviz, Badem, Fındık, Antep fıstığı, Kaju, Makadamya). Cultivars (Mabroom, Ajwa, Medjool, apple and olive cultivars, etc.) flagged 16 and kept accepted. Coordinator should decide whether Ceviz, Badem, Fındık (widely typed) should be kept as nut answers; they were removed under the "every other non-fruit" rule.
- Removed rows were not renamed; their labels are gone, so shares for them will be lost. Nothing else was merged.
- Flag 16 was set for Latin-only labels, cultivars, wild species and obscure local items (not for any closed set; no pool here is closed).
- Dolma biber was removed in the first run by mistake (sebze_01 share list uses it). It was restored with its original aliases (row now at the end of the pool).

## Not done / open
- Rule 10c (Turkish aliases for English-only labels) was applied only in the few alias additions listed; no broad pass.
- No year changes (all pools have yearKind null).
- Rule 6 coverage: `engine.axesOf` returns empty modes for all 10 pool questions (corba_01, kahvaltilik_01, tatli_01, meyve_01, sebze_01, turk_markasi_01, turk_kebabi_01, peynir_cesidi_01, baharat_01, icecek_01) both before and after; check.js reports "gecerli eksen yok" for them, and the same lines appear in the HEAD copy of check.js output, so this predates this pass. No mode changes, so no share list needed.
- A removed label can still be a share-list candidate in other questions; only sebze_01 was found by check.js (fixed).

## Test outputs (after the final run)
- `node --check` on the script: OK. Script run twice: second run reports changed=false for every pool.
- `node v3/tools/check.js`: total HATA 46 in the working tree (HEAD copy 43). The new differences come from other workers' pools (para_birimi, spor_dali, turk_universitesi, avrupa_kulubu), not from these 10 pools; the sebze_01 share-list error is resolved.
- `node v3/tools/alias_audit.js`: total collisions 7 (no new collisions in these pools); the new "dups" entries are the deliberate ASCII spellings.
- `node v3/tools/match_test.js`: 22/22.
- `node v3/tools/tier_full_test.js`: 65/65.
- `node v2/tools/check.js`: TEST 868/868.
- Not run: separate coverage/share measurements (no mode change to report).

## Files touched
- v3/data/pool/corba.js, kahvaltilik.js, tatli.js, meyve.js, sebze.js, turk_kebabi.js, peynir_cesidi.js, baharat.js, icecek.js, turk_markasi.js
- v3/tools/fix/Q_RESTa.js (new)
- v3/rev/agy/Q_RESTa_REPORT.md (this file)
