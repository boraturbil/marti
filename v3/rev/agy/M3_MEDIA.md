# M3_MEDIA — media pools currency pass (owner: this worker only)
Read first: v3/rev/MANTIK_DENETIM.md sections 0, 3, 7 (Coverage guard, Source guard, Acceptance).
Exception to COMMON.md: you MAY edit only v3/data/pool/video_oyunu.js, film.js, turk_filmi.js, turk_dizisi.js, sarki.js. New files: v3/tools/fix/cur_media.js (one re-runnable Node script doing all edits), v3/rev/mantik_kaynak_media.json (log [{pool,label,year,url}]). Nothing else.

## Tasks
1. Currency pass as of 2026-11-29: per pool add ~15-30 notable 2024-2026 entries Turkish players would name that are MISSING (compare labels+aliases case-insensitively, tr-TR). Turkish release title as label when one exists, original title as alias. Row [label, aliases[], year, "m", 0, 0] (match each file's cols). Every row needs a fetched source URL in the log. Your own knowledge may be outdated: search the web.
2. video_oyunu: "Grand Theft Auto VI" (aliases "GTA 6","GTA VI","GTA6","GTA 6 oyunu" no — keep the first three) year 2026 — only if a source dated after 2026-11-19 confirms it actually released; otherwise do not add and say so.
3. Size cap: tools/check.js caps open pools at 250 KB; video_oyunu is ~252.6 KB, film ~242 KB. After additions bring each file under 245 KB by trimming lowest-`sl` rows, but never remove a row whose label is in any share list (grep v3/data/q_demo.js, q_demo2.js, v3/data/share/*) or in an invalid list, nor rows above the 20th sl percentile. Log trimmed count.
4. film.js over-broad aliases: remove aliases that are a single common Turkish word or place name (e.g. "Güneş", "Avrupa") that would steal other answers; keep labels. Log removals.
5. Coverage guard: before/after, a Node snippet loading v3/config.js, v3/engine.js, the pool and q_demo*.js prints engine.axesOf(q,pool).modes per owned question — report any change (must be none).
Acceptance: node v3/tools/check.js (report your pools' lines), node v3/tools/alias_audit.js, node v3/tools/match_test.js, node v2/tools/check.js 868/868.
Report: v3/rev/agy/M3_MEDIA_REPORT.md — rows added per pool, GTA VI decision + URL, trims, sizes, alias removals, modes before/after, tests.
