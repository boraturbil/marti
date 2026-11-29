# Google Trends TR ranking layer: report (preview only)

Date: 2026-11-29. Preview only: `v3/tools/harvest/out/trends_tr.json`. Not applied to `v3/data/share`, no commit, DEVIR_NOTU untouched.

## Method (current)
- Geo TR, last 3 years (startTime = now - 3y; accepted by endpoint).
- Anchor = first probe candidate with non-zero interest (probe batches of 5); fixes the old zeroing of ~12 questions.
- Batch = anchor + 4 candidates; rebased to the first batch anchor. Top-20 pool rows by `sl`.
- Ambiguous labels (Elma, Go, C, R, Java, Su, ...) resolved via Trends autoComplete topic type where a type hint exists; unmatched ones are flagged.
- Share = normalized mean interest (ordering proxy, not a survey share).

## Run result
- Re-run finished, exit 0, 0 BLOCKED, 8 transient backoffs recovered.
- Trends: 55 `trends_ok: true`, 17 `trends_ok: false`.

## Fallback layer (`source_layer`, `fallback_layer` per question)
- google_trends_tr_3y: 55
- kaynak_A: 1 (sosyal_medya_01)
- kaynak_B: 1 (bilgisayar_donanimi_01)
- kaynak_C (weak proxy, population/reach-type ordering): 14
- needs_player_data (no usable real source): 1 (meslek_01)

## Still not usable
- meslek_01 (abstract category, no real source): needs_player_data.
- Weak proxy only (kaynak_C): hayvan_01, prog_dili_01, video_oyunu_01, para_birimi_01, element_01, gezegen_01, bm_genel_sekreter_01, gunes_uydu_01, icat_01, insan_organi_01, takimyildiz_01, deniz_okyanus_01, dag_01, dosya_uzantisi_01.
- Ambiguity still open: prog_dili_01 (Go/C/R/Java/Swift etc. not all resolved to topics).

## Open items
- Ambiguous labels without a matching topic type (e.g. Kayısı in meyve_01, Su in icecek_01) remain as plain text search.
- kaynak_C rows are weak; decide whether to keep them or mark needs_player_data.
