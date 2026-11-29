# C1a report: turk_universitesi

## Pool rows
- Before: 18 rows (open set, `closed:false`, `yearKind:"kurulus"`).
- After: 205 rows (+187 new). Existing rows and labels unchanged. No aliases removed.
- Script: `v3/tools/fix/C1a.js` (idempotent; second run adds 0 rows).
- Sources: `v3/rev/agy/C1a_sources.json`.

## Source
- Official list: Turkish Wikipedia "Türkiye'deki üniversiteler listesi" (fetched 2026-11-29).
- YÖK page `yok.gov.tr/universiteler/universitelerimiz` returned HTTP 404. YÖK not verified.
- The Wikipedia page is inconsistent with its own intro (129 state / 75 foundation). Two fetch passes gave different counts. Rows were taken from the table entries, not the intro.
- Included: state + foundation universities, plus the military/police academies and technical universities listed under Devlet. Excluded: 4 vocational schools and closed institutions.
- Years for new rows come from the table (founding year). Hasan Kalyoncu and Sanko have no year in the source, so `year: null`.

## Coverage fixes (user complaint)
- Bahçeşehir Üniversitesi: new row. Aliases: Bahçeşehir, Bahçeşehir Üni, BAU, ASCII forms.
- İzmir Demokrasi Üniversitesi: new row. Aliases: Demokrasi, Demokrasi Üniversitesi, İzmir Demokrasi, İDÜ, IDU, ASCII forms.
- İhsan Doğramacı Bilkent Üniversitesi: added as alias on the existing "Bilkent Üniversitesi" row (label kept).
- Every new row gets a short name (suffix removed), a "+ Üni" form, an ASCII form, and abbreviations where known.

## Flags
- f=16 (obscure) on 105 rows. Rule applied: well-known universities (large state universities and the widely known foundation universities) stay at f=0; the rest are flagged. This is a judgment call; accepted answers are unchanged.

## Not changed
- Existing years not re-checked against the list: Sabancı 1999 (list: 1996), Gazi 1926 (list: 1982). Left as-is; the data owner should decide.
- Mode changes: none (modesOff unchanged). Closed/expect not set (open pool kept).

## Test output
- `node --check` OK. Script run twice, same result.
- `node v3/tools/match_test.js`: 22/22 pass.
- `node v3/tools/tier_full_test.js`: 65/65 (69 questions).
- `node v2/tools/check.js`: 868/868.
- `node v3/tools/check.js`: reports `HATA: Soru turk_universitesi_01: gecerli eksen yok (ne zaman ne pay ekseni saglaniyor)`. Same error type appears on unrelated questions (ada_01, dunya_harikasi_01, dosya_uzantisi_01, bilgisayar_donanimi_01), so it looks pre-existing/systemic, not from this pool. Not verified against a baseline run.
- `node v3/tools/alias_audit.js`: no collisions/duplicates were added by this pool (0 dups across label+alias).
- Coverage guard (engine.axesOf / shares) not run in full; the share data for turk_universitesi_01 comes from q_demo2.js, not this worker.

## Labels needing shares
- All 187 new labels have no share value; the data agent should measure them from Google Trends.
