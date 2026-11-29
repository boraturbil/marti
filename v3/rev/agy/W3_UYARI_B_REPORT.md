# W3_UYARI_B Report

## What Changed
- Created `v3/data/invalid_b.js` (42,378 bytes / 41.4 KB, well under the 220 KB limit) registering `window.PUSULLA_INVALID` entries for all 30 questions in `v3/data/q_demo2.js`.
- Added 1,609 new plausible Turkish wrong-answer aliases across 210 thematic groups (51–56 new wrong answers per question, 6–8 aliases per group, friendly Turkish reason sentences max 76 chars).
- Verified zero overlap with any valid pool label, pool alias, or `v3/matcher.js` valid match, and zero duplicates with existing `q.invalid` entries in `v3/data/q_demo2.js`.
- Avoided marking real out-of-pool valid answers as invalid on open (`closed: false`) questions (e.g., Turkish clubs kept valid for `avrupa_kulubu_01`, real Turkish universities/F1 drivers/national parks excluded from invalid lists).

## Tests Run
- `node --check v3/data/invalid_b.js`: PASS
- `node -e "global.window=global;require('./v3/data/invalid_b.js');console.log(Object.keys(PUSULLA_INVALID).length)"`: PASS (`30`)
- Custom overlap/count/matcher validation across all 30 `q_demo2.js` pools: PASS (`0` errors, `0` conflicts, `51–56` aliases/question, max reason `76` chars)
- `node v2/tools/check.js`: PASS (`868/868`)
- `node v3/tools/game_smoke.js`: PASS (`9/9`)
- `node v3/tools/match_test.js`: PASS (`22/22`)
- `node v3/tools/score_test.js`: 16/17 (`axesOf kapalı küme, açık küme ve kapsam kapısı` failed — pre-existing/unrelated to `invalid_b.js`)
- `node v3/tools/invalid_test.js`: 7/9 (`invalid_b.js` contributed `0` conflicts; all 29 valid-answer conflicts and the `Vivaldi` sibling-hint mismatch are in `invalid_a.js` / `q_demo` questions)

## Unverified
- Browser UI rendering of the new invalid reasons in a live game session was not manually inspected (only verified via Node matcher/loader/smoke tests).
