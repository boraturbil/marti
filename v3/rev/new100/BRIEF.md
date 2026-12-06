# New-100 question pools: shared worker brief (2026-11-30)
Repo D:\martı\v3 (Turkish game "Pusulla"). Your prompt gives your worker id (W1..W4) and your pool list.

## You may write ONLY
- tools/harvest/spec_<W>.json (your harvest spec) and tools/harvest/out/raw_<poolid>.json for YOUR ids
- data/manual/<poolid>.js for YOUR ids (new files)
- rev/new100/q_<W>.json (question objects) and rev/new100/<W>_report.md
Never edit any other existing file. Never run C*/Q_*/FINAL_FIX/f4_* scripts. Never touch the 69 existing pools. No git commands. Do NOT run Google Trends scripts (Google is blocking). No AI-estimated shares or invented data.

## Harvest
tools/harvest/45_generic.js --spec spec_<W>.json [--only a,b] [--force] (run from tools/harvest). Spec: {id, wd:"SPARQL where body binding ?i", cats:[trwiki category names], depth, expect, minSl, max, yearProps, yearKind, needYear, latin}. Prefer Wikidata class queries (e.g. "?i wdt:P31/wdt:P279* wd:Q8514 ." for deserts; people: "?i wdt:P106 wd:Qxxx ; wdt:P31 wd:Q5 ." with minSl). trwiki categories are noisy (countries among volcanoes): clean them. NEVER guess a Q-id: verify its label first (query rdfs:label, or take P31 of a known member). You may extend your own raw files with small scripts kept in your session scratchpad. Lists with no good source may be curated in data/manual with a Q-id and sitelinks (wbgetentities) per row; rows need sl>0 whenever a Wikidata item exists.
Existing already-good raw files (reuse, then clean): col, yanardag, selale, gol, kopek_irki, kedi_irki, abd_eyaleti (49/50, fix), alman_eyaleti, italya_bolgesi, filozof, ressam (noisy). raw_dil has only 10 rows (redo).

## Quality
Read tools/harvest/50_merge.js for the data/manual format (drop / add / alias ...; example data/manual/pixar.js). Remove out-of-category rows (check the top 150 by sl by eye, and filter the tail by P31). Turkish labels (NFC), common names; aliases short and unambiguous. Closed sets: exact member count vs a named authority. Famous answers a Turkish player would type must be present. Cap open pools at ~400 rows (~40 KB).
Years: only for yearKind "kurulus" (brand = first product/brand founding as appropriate, not a wrong parent-company year), "vizyon" (first release), "kesif" (discovery). A year-capable question needs years on >=90% of rows and >=4 distinct years; fix wrong/missing years from sources or drop obscure rows. Other pools have no yearKind.

## Output
rev/new100/q_<W>.json = array of question objects like those in data/q_demo2.js (read ONE as the model; no "share" field): id "<pool>_01", cat (existing cat ids only: grep data/_meta.js), subject (UPPERCASE Turkish, verbatim from your prompt), text "Bir tane <SUBJECT> söyle.", pool, scene (new plate id = pool id), closed, yearKind if any, invalid (2-3 groups of sibling confusions with a Turkish reason; aliases must not equal any valid row).
Verify without touching shared outputs: node tools/harvest/50_merge.js --only <id> --out-dir <your scratchpad dir>.
Report (English, short): per pool rows, % with year, closed count vs expect, doubts, pools you could not do properly (say so; do not fake).
