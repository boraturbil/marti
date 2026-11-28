# Task: merge "generic parent" vs "specific variant" duplicates in answer pools

Project: D:\martı\v3 (browser quiz game, static JS). Pool file format: `data/pool/<pool>.js`, rows `[label, [aliases], year, src, sl, f]`. Per-question share list (what players typically answer, with %): `data/share/<question_id>.js` (question id = `<pool>_01`). The rare-answer mode picks TARGET answers from pool rows that are NOT in the share list.

## Problem
A screenshot showed: question KAHVALTILIK, player answers "peynir" (#1 in share list), but targets were "tulum peyniri", "örgü peyniri", "çeçil peyniri". Those are just kinds of "peynir", so the target is unfair. Same pattern in other pools: a generic parent answer exists (in share list / pool) and the pool also has sub-variants that are merely a specific type/brand/model of that parent (e.g. "Elma" vs "Amasya elması", "Pizza" vs "Karışık pizza", "Çay" vs "Ihlamur çayı"?).

## Rule (apply to YOUR assigned pools only)
For each assigned pool: read the pool file (use grep -n / sed -n ranges, not whole huge files) and its share list. Find rows that are a pure subtype/variant of a generic parent that is itself a valid answer (parent appears in share list or as a pool row). For each such variant row:
1. DELETE the variant row from the pool, and
2. ADD its label to the PARENT row's aliases array (so typing it still scores as the parent), unless that label is already an alias.
Do NOT merge when the variant is a distinct well-known thing a player would consider a different answer (e.g. "Ankara" vs "Ankara kedisi" fine to keep; "Kaşar" vs "Beyaz peynir" are different peynir types but neither is the generic parent — keep). Only collapse true generic-parent -> subtype. When unsure, keep and list it in your report as "UNSURE: ...". Never delete rows that are in the share list. Never edit q_demo.js/q_demo2.js, matcher.js, or any pool/share file outside your assigned pools. Keep file line endings and JS syntax intact (edit with node scripts or exact-string Edit; Python is NOT installed). Do not touch `tools/harvest/out`.
Also: if a variant label contains the parent word as head/tail ("tulum peyniri" contains "peynir"), that is a strong hint, but check meaning.

## Verify after your edits (must pass)
`cd D:\martı\v3 && node tools/match_test.js` -> 19/19, and `node -e "global.window=global;require('./data/pool/<pool>.js')"` loads without error for each pool you edited.

## Report (max 12 lines, English): per pool, how many rows merged (parent <- variants), plus UNSURE list. Write the full list also to `D:\martı\v3\rev\generic_merge_report_<GROUP>.md`.
