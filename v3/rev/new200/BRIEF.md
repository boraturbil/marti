# New question pools, round 3 (2027-01-01): shared worker brief
Repo: this folder is `v3/` of the Turkish daily game "Pusulla" (player types ONE answer to "Bir tane X söyle."). Players are ordinary people in Turkey.
Work only inside this repo. Do NOT delete files, do NOT run any git command, do NOT run Google Trends scripts (92_*, 90_*), no `--force` on existing raws.

## You may write ONLY
- tools/harvest/spec_<K>.json, tools/harvest/out/raw_<poolid>.json (your ids)
- data/manual/<poolid>.js (your ids)
- rev/new200/q_<K>.json, rev/new200/<K>_report.md, rev/new200/work_<K>/ (scratch scripts)
Never edit another existing file (shared: pools.json, _meta.js, config.js, q_*.js are wired later by the lead).

## Harvest
`cd tools/harvest && node 45_generic.js --spec spec_<K>.json --only <id>`. Read 45_generic.js (spec format {id, wd, cats, depth, expect, minSl, max, yearProps, yearKind, needYear}) and spec_W4.json / spec_W1.json as examples, and 50_merge.js + data/manual/gazli_icecek.js + data/manual/vitamin.js for the manual format (drop / add / alias / year fixes).
NEVER guess a Q-id: check its label through the Wikidata API first. Wikidata class queries first, Turkish Wikipedia categories second. Where no class fits (marked CURATE), write the list yourself in data/manual with a Wikidata Q-id + sitelink count per row fetched from the API (wbsearchentities / wbgetentities), not from memory.

## Quality bar (the point of this job)
- The ~30 rows with the most sitelinks (`sl`) decide whether the question is playable, because popularity is measured for them. They must be things a person in Turkey would really type. Drop rows that are famous abroad but meaningless here ONLY if they are wrong/out of category; otherwise keep them, but ADD every answer Turkish players would obviously type (Turkish brands, TV shows, foods, people...), even with few sitelinks.
- Out-of-category rows out: read the first 120 rows by eye. No parent companies, lists, genres, people in a brand pool, and so on.
- Labels: the common Turkish name, NFC, as players write it. Aliases: short, unambiguous, common spellings. No row may be a duplicate or sub-type that means the same answer.
- Open pools 30-250 rows. Closed sets: exact membership against a named authority; state count and source.
- Years only where the table says so. Year = the event named in the table. >=92% of rows need a year and every one of the 40 best known rows must have a CORRECT year: check them against Wikidata/Wikipedia and fix wrong ones (common bugs: parent company year, local release, remake, a later edition). Drop obscure rows with no year. Never invent a year.
- No alcohol brands, no sexual content, no slurs, no political-party content.

## Question objects: rev/new200/q_<K>.json (JSON array)
{"id":"<pool>_01","cat":"<see table>","subject":"<table, verbatim>","text":"Bir tane <SUBJECT> söyle.","pool":"<pool>","scene":"<table>","closed":bool,"yearKind":"<table, omit if none>","invalid":[{"aliases":[...],"reason":"<short Turkish sentence>"}, 2-3 groups]}
`invalid` = things players plausibly confuse with the category; an alias there must not equal any valid row.

## Check, then report
`node tools/harvest/50_merge.js --only <id> --out-dir rev/new200/work_<K>/merged` must pass for every pool.
rev/new200/<K>_report.md (English, short): per pool: rows, % with year, closed count + authority, the 30 best-known labels in one line, doubts. If a pool cannot reach the bar, say so and mark it DROP. Do not fake anything.
