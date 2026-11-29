# M1_ENG — engine gating + small engine fixes (owner: this worker only)
Read first: v3/rev/MANTIK_DENETIM.md sections 2, 6, 9; v3/rev/PUANLAMA_V2.md.
YOUR FILES (edit only these): v3/engine.js, v3/config.js, v3/daily.js, v3/tools/score_test.js, v3/tools/daily_sim.js.
NOT yours: v3/game.js, v3/index.html, ui/*, data/*, tools/check.js (other workers). No UI text/layout change.

## Tasks
1. config.js: add `MODE_FIT` = exact content of v3/rev/agy/mode_fit.json (question id -> array of allowed mode ids). Comment: user decision 2026-11-29, every mode must be approved per question.
2. engine.js axesOf(q, pool): after computing data gating, intersect `modes` with (a) CFG.MODE_FIT[q.id] if CFG.MODE_FIT exists (question missing from map => only ['yaygin','nadir']), (b) `modesOff` arrays on pool and on question (remove listed ids). Then recompute: time = eski||yeni open, pop = yaygin||nadir open, combo = any of klasik/gundem/antika/kesif open; axis = combo?'B':(time?'T':(pop?'P':null)). Return the filtered values. Keep all existing gates and the fixed TAM counts / 4-band split untouched.
3. engine.js:305 regex `/^-?d{1,4}-(d{2})/` -> `/^-?\d{1,4}-(\d{2})/`. Ensure normalizeRow maps a `date` column from `cols`.
4. filterPool min/maxYear: a row passes if any value of rowYears(row) is in range.
5. axesOf distinct years: count every year from rowYears, not only the first.
6. scoreAnswer bestList sort: points desc, then rankAll asc (null last), then sl desc.
7. daily.js: when fewer combo-eligible questions exist than combo legs needed per day, fill the shortfall with time/pop legs of eligible questions instead of repeating a question within the cycle. Eligibility source = engine.axesOf(q,pool).modes only.
8. tools/daily_sim.js: use engine.axesOf().modes; print per mode: eligible question count, legs/day, repeats per cycle.
9. score_test.js: tests for MODE_FIT intersection (olimpiyat_sehri_01 has no kesif/antika; avrupa_kulubu_01 has no time modes; dk_sampiyon_01 has eski/yeni), modesOff, years (YENİ uses max<=asOf), regex month, bestList order.

## Report (v3/rev/agy/M1_ENG_REPORT.md)
Changed files, test outputs, and the daily_sim table (mode -> eligible questions, legs/day, repeats).
