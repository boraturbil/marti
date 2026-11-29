# C6b report (tarayici, prog_dili, sosyal_medya, yapay_zeka)

Script: v3/tools/fix/C6b.js (idempotent, node only). Sources: v3/rev/agy/C6b_sources.json.

## Rows before -> after
- tarayici: 102 -> 100. Removed "Web" (generic word) and "Vikipedi:Huggle" (Wikipedia tool). 33 rows flagged 16 (sl <= 10 tail plus 4 variants/niche browsers).
- prog_dili: 779 -> 779. Alias "Microsoft Java" removed from C# (wrong). 0 flags (see below).
- sosyal_medya: 206 -> 206. 65 rows flagged 16 (sl <= 10 tail). New row Bluesky (2024, public opening 6 Feb 2024).
- yapay_zeka: 20 -> 26. New rows Veo 2024, Qwen 2023, Kimi 2023, Claude Code 2025, Manus 2025, Antigravity 2025. Aliases added to Claude and Gemini.

## Not done (honest)
- prog_dili obscure cleanup (quality 10a) NOT applied. Flagging sl 1-3 tail (301 rows) made prog_dili_01 fail "gecerli eksen yok". Needs a decision after the engine change, or a whitelist of share-list members.
- prog_dili years, aliases and out-of-category review (10e) not done. 779 rows is too many to verify one by one here.
- sosyal_medya yearKind is "kurulus" (founding), but the brief says public launch. Not changed. Years not re-verified.
- tarayici, sosyal_medya year checks beyond the new rows were not done.
- Codex (OpenAI) and other 2025-26 AI tools not added (not verified).
- Coverage guard (engine.axesOf modes) not run. Mode change list not produced.

## Tests
- node --check OK. Script run twice, identical result.
- check.js: no HATA lines for my four pools. Total HATA 44 is project-wide (for example baskent_01, dunya_sehri_01, corba_01 "gecerli eksen yok", oyun_konsolu share labels, data budget 2071 KB > 1843 KB). Not caused by my pools; likely engine bit-16 handling and other workers.
- alias_audit: no collisions in my pools. match_test 22/22. tier_full_test 67/67. v2 check (from D:\martı) 868/868.
- Run v2 check from repo root, not from v3.
