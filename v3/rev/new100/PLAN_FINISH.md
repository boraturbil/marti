# Finish plan: 100 new questions + open items (2026-12-06)
Repo D:\martı (branch entegrasyon; work branch `claude/new100-finish`). Game = v3 ("Pusulla"). Agents: agy `gemini-4-neon-medium`, max 2 at once.

## User decisions (2026-12-06, final)
- Answer pools load ON DEMAND (lazy), not all at start. Keep the start fast.
- "Dünya ..." pools (futbolcu, dunya_yazari, ...) accept Turkish names too.
- Shares (%) ONLY from Google Trends TR (Turkish term; else English term, TR then world, mapped back). NEVER AI-estimated or invented shares. A row without data keeps share empty.
- Every question/mode must have answers in all 5 layers. A question that cannot satisfy a mode stays out of that mode (report it); never fake data.
- Do not change UI look without asking. Do not lower background image quality.

## Phase 1 (parallel, disjoint files)
### N1 — data (brief: BRIEF_N1.md)
1. Fix the `mul` label bug in the shared harvester (tools/harvest/lib/open_util.js and/or 45_generic.js): read labels/aliases in tr, en AND mul. Never re-harvest existing W2/W3/W4 pools with --force (their raws are curated/final).
2. Build the 28 missing pools (W1 = manifest ids with no question) + rev/new100/q_W1.json + W1_report.md, under BRIEF.md rules.
3. Re-check W3 people pools (tr_sarkici, tr_oyuncu, tr_sairi, tr_basbakan) and other W3 pools for rows lost to the mul bug; add missing famous names via data/manual adds (with Q-id + sitelinks).
4. Fix sl=0 rows where a Wikidata item exists.
Writes ONLY: tools/harvest/lib/open_util.js, tools/harvest/45_generic.js, tools/harvest/spec_W1.json, tools/harvest/new100.json, tools/harvest/out/raw_<new ids>.json, data/manual/<the 100 new ids>.js, rev/new100/*.

### N2 — engine + tools (brief: BRIEF_N2.md)
1. On-demand pool loading: index.html stops loading every pool file; the game fetches a question's pool (and invalid/share data it needs) when needed, with prefetch of the next question(s) so play never waits. Daily route, free play, result screen, share card, matcher, warmAxes, tests must still work. Existing 69 pools first; design so the 100 new ones plug in by data only.
2. tools/check.js (v3): count only what index.html (+ lazy pools on first screen) really loads; teach it the "kaş" case (invalid alias equal to a pool row under folding is OK when matcher strictInvalid handles it).
3. Matcher normFold: fold foreign accents (é, ć, ü->u for non-Turkish? NO: keep Turkish letters ç ğ ı ö ş ü as they are today; only fold non-Turkish diacritics like é è ê á à ä ñ ć č ø å). match_test must stay green; add cases (Pelé/Pele, Kaká/Kaka, Djoković/Djokovic).
4. game_smoke EPOCH test: make it date-independent (fake clock).
Writes ONLY: v3/index.html, v3/game.js, v3/engine.js, v3/ui/*.js, v3/matcher*.js, v3/tools/*.js (not tools/harvest), new v3/lib or loader files. Never edits pool data.

## Phase 2 (one worker, after both): wiring (brief written later)
- Add the 100 pools to tools/harvest/pools.json/_meta contracts, run 50_merge, move questions into the game's question file(s) with the lazy scheme, set scenes (stadium = atletizm_stadyumu), cats.
- Cross modes: add questions so the 4 cross modes stop sharing the same 4 questions.
- Trends: run 92_trends_v2.js / 96_share_v2.js for new questions (sequential, background; Google blocks sometimes: small test first, retry later). Questions without shares are kept out of share-based modes.
- Full tests: node v2/tools/check.js (868/868), v3 check, tier_full, daily_sim, walk_sync, plates72, scene_pick, invalid, match, game_smoke, countdown_test. Browser check of a few new questions at 1280 and 375.

## Not in scope / later
- ist_ilce re-measure (Trends) — in Phase 2 Trends batch.
- Phone performance measurement (needs a device).
- satranc_sampiyon: 2026 match ends 12 Dec; recheck count (Sindarov win -> 23).
