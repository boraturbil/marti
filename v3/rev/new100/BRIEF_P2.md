# Phase 2 brief — wiring + Trends (agy gemini-4-neon-medium, single worker)
Read first: D:\martı\v3\rev\new100\PLAN_FINISH.md (decisions), N1_report.md, N2_report.md, W1..W4_report.md, q_W1..q_W4.json (same folder), notlar/2026-12-06_lazy_pool_loading.md, notlar/2026-12-03_trends_v2_uygulama.md, D:\martı\DEVIR_NOTU.md top 25 lines. Working dir D:\martı\v3. You are now the only worker; you may edit any v3 file needed, except: no UI look changes, no image quality changes, no git, no deleting files.

## Task 1 — wire the 100 new questions
- Add the 100 new pools to the harvest contracts (tools/harvest/pools.json / _meta as 50_merge expects) and run 50_merge for them into the real data/pool output. Do NOT --force re-harvest any pool (raws are curated).
- Register them in the lazy loader (tools/gen_pool_registry.js -> pool_registry.js) and add their invalid data the same way existing pools do.
- Add the 100 questions from q_W1..q_W4.json to the game's question data (same file layout/format as existing questions; check data/_meta.js cat ids and category pool lists). Scenes: plate id = pool id, except the stadium question uses `atletizm_stadyumu`. Check every scene id exists in the plate registry.
- Decisions: "Dünya ..." pools accept Turkish names (keep as is). ballon_dor is men only. satranc_sampiyon: note in report that the 2026 match ends 12 Dec (recheck later).
- Questions must obey the game's mode rules (axes: year axis needs yearKind + >=90% years + >=4 distinct; share axis needs Trends shares). Every mode a question appears in must fill all 5 layers. A question with no valid axis yet stays out of the daily route / modes it cannot serve (do what the game already does for such questions; check how check.js "gecerli eksen yok" questions are handled in game.js and keep that behaviour).
- Cross modes (tarayıcı, sosyal medya, film, şarkı share the same 4 questions today; see game.js planDayQids and DEVIR_NOTU 2026-12-02): with the new questions, give the cross modes enough suitable distinct questions so a daily route has no repeats. Explain in the report which questions became cross-eligible and why.

## Task 2 — Google Trends shares (real data only)
- Shares come ONLY from Google Trends TR (Turkish term; if no signal, the English name, TR first then world, mapped back to the Turkish answer). NEVER estimate or invent a share, not even for tail rows. Rows without data keep an empty share.
- Use the existing pipeline (tools/harvest/92_trends_v2.js, 96_share_v2.js --only/--dump + apply gate, 97_entity_check.js topic check). First a small test run (1 question). Google blocks sometimes: on block, wait (e.g. 20-40 min) and resume; run sequentially, never parallel.
- Order: new questions without yearKind first (they have no axis otherwise), then ist_ilce re-measure (old Beşiktaş topic data: Kartal/Tuzla/Ataşehir were wrong topics), then the existing "gecerli eksen yok" questions that check.js lists, if time allows.
- Apply only shares that pass the entity check and the apply gate; share sums must be 99-101 as check.js requires.
- If Google keeps blocking for hours, stop and report exactly which questions still lack shares. Do not fake.

## Task 3 — tests + browser check
Run: node ../v2/tools/check.js (868/868), node tools/check.js (report HATA count: it was 30 before your work, all pre-existing axis/share issues; it must not grow because of the new questions), all v3/tools/*_test.js, game_smoke, tier_full, daily_sim, walk_sync, plates72, scene_pick, invalid, match, countdown, pool_loader. If possible open the game in headless Edge with ?scene=<id> or a forced question for 3-4 new questions at 1280x784 and 375x812 and save screenshots to v3/shots/new100/ (check the walkway/answer area looks right).

## Report
v3/rev/new100/P2_report.md (English, short): questions wired (count), questions per mode, cross-mode result, Trends: done / blocked list, check.js HATA before/after, test results, screenshots, open items.
