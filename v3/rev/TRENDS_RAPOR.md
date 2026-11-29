# Google Trends TR ranking layer: report (step 1, preview only)

Date: 2026-11-29. Scope: step 1 only (Trends script, cache, preview). Fallback research (step 2) skipped per coordinator instruction; it lives in `v3/rev/kaynak_A.json` / `kaynak_B.json` (not touched). Nothing applied to `data/share/`, no `--apply`, no commit, DEVIR_NOTU untouched.

## Files
- Script: `v3/tools/harvest/90_trends_tr.js` (cache-first, 3.5-5 s jitter, backoff 30/60/120/240 s on HTTP 429 / HTML / CAPTCHA; stops and keeps cache on persistent block).
- Dependency: `npm i --prefix v3/tools/harvest/lib google-trends-api` (version 4.9.2; `node_modules` is gitignored).
- Cache: `v3/tools/harvest/out/cache/trends/` (350 batch files).
- Preview output: `v3/tools/harvest/out/trends_tr.json` (72 questions, per-question ranking, share, flags, confidence). Rebuild from cache with `--emit`.

## Method
- Geo TR, last 5 years, 1 batch = anchor + 4 candidates (Google's 5-term cap), 19 remaining candidates per question in 5 batches.
- Candidates: top 20 pool rows by the static salience column `sl` (fewer where the pool is smaller).
- Batches are rebased to the batch-1 anchor level. Share = normalized mean interest. This is a search-interest proxy for ordering, not a survey share.

## Run result
- No block occurred in the final log (0 BLOCKED lines). Transient HTML responses were retried with backoff and recovered.
- Summary: 72 total, 42 `trends_ok: true`, 30 `trends_ok: false`, 0 incomplete.

## Known defect (needs a fix before use)
- About 12 questions have 0 signal across all candidates (corba, tatli, meyve, video_oyunu, hayvan, uzay_sondasi, sinan_yapisi, milli_park_tr, turk_kebabi, gezegen, bm_genel_sekreter, icat). Most likely cause, not yet verified: the batch-1 anchor (top `sl` term, e.g. generic "Çorba") returned 0, which zeroes the whole rebase. Fix: pick the anchor as the first candidate with non-zero interest, then re-run (the cache is per batch, so most batches are reusable only if the anchor is unchanged).
- These rows are flagged `trends_ok: false` via the zero-signal rule, but their zeros are a pipeline artifact, not evidence that Trends fails for them.

## Flagged questions (trends_ok: false)
- Abstract/ambiguous category (manual list from PAY_KAYNAKLARI s.2): meslek_01, hayvan_01, icat_01, insan_organi_01, element_01, takimyildiz_01, dosya_uzantisi_01, bilgisayar_donanimi_01, dag_01, deniz_okyanus_01.
- Ambiguous top-10 words: prog_dili_01 (Go, C, R, Swift, Ruby and similar letters/words).
- Low signal (genuine or anchor artifact, see above): corba_01, tatli_01, meyve_01, video_oyunu_01, uzay_sondasi_01, sinan_yapisi_01, milli_park_tr_01, turk_kebabi_01, gezegen_01, bm_genel_sekreter_01, para_birimi_01, tarayici_01, oyun_konsolu_01, sosyal_medya_01, pixar_01, osmanli_padisahi_01, gunes_uydu_01, f1_pilotu_01, klasik_besteci_01.

## Decisions for the user
1. Approve the anchor fix and a re-run (costs about 25-30 min of Trends queries, no paid service).
2. For the 30 flagged questions, choose the fallback: real sales/chart/box-office/StatCounter data (step 2 files), or `needs_player_data` (own anonymous player answers with a prior).
3. Decide whether 5-year or 12-month windows should be used for ranking (trending vs. stable recall).
4. Ambiguous labels (Elma/Apple, Go/C/R programming languages) need disambiguating search terms or a Trends category, which is not yet implemented.
