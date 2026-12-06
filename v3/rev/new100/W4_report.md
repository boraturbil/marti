# W4 report (2026-11-30)

Verified with 50_merge.js `--in-dir <scratch copy of my 20 raw files> --out-dir <scratch>`.
Plain `--only <id>` merges 0 pools because these ids are not in pools.json.
Questions: rev/new100/q_W4.json (20). Stadium scene = `atletizm_stadyumu`.

## ISSUE FOR ALL WORKERS
Wikidata keeps many person names only under language `mul`. 45_generic.js / lib/open_util.js read only tr/en,
so rows are silently lost (Federer, Djokovic, Michael Jordan, Kobe Bryant were missing).
I fixed this for my harvest with a scratchpad wrapper (no shared file edited). A plain re-harvest brings the bug back.
Check other people pools, and patch the lib.

## Pools (merged rows)
Closed, count equals expect: abd_baskani 45; nobel_edebiyat 123 (incl. 2026 Anne Carson per api.nobelprize.org; Handke was
missing from the harvest and was added); ballon_dor 48 (men; 2026 Harry Kane, web search incl. UEFA);
sl_sampiyon 24 (years 100%); dk_ev_sahibi 19; satranc_sampiyon 22.
Only the Nobel and the Ballon d'Or/UCL-final updates were checked online. The other closed counts are from curated knowledge.
T pools: sl_sampiyon 24 (100%), f1_takimi 50 (100% years, open), stadyum 394 (99.5% years).
muharebe 395: no yearKind (the treaty question uses ilk-yayin).
Open: filozof 285, ressam 256, kasif 310, yunan_tanri 122, dunya_yazari 320, firavun 199, tr_futbolcu 294,
tr_olimpiyat 92, futbolcu 308, tenisci 400, nba_oyuncusu 359.

## Method
Filtered by Wikidata English description (people, stadiums), a whitelist (yunan_tanri), eye-checked top rows and drop lists;
curated adds carry Q-id and sitelinks. A spot list of famous answers passes (exact normalised label/alias),
except foreigners expected to be rejected in tr_futbolcu.

## Doubts / not fully done
- Tails were only sampled. Category noise is likely (writers in filozof, multi-talents in ressam, non-explorers in kasif).
- muharebe: capped at 400 by sitelinks; ongoing conflicts dropped; a few English labels may remain; policy for recent wars (2006-2020 kept) is a judgement call.
- firavun: Persian and Macedonian rulers kept (formally pharaohs); consorts dropped; obscure tail labels are not all Turkish.
- dunya_yazari: harvest covers only poet/novelist/playwright occupations with >=100 sitelinks (the generic "writer" query times out); famous gaps curated. More gaps likely.
- tr_olimpiyat: source is the 3 trwiki medal categories; not reconciled against an official medal table (completeness unverified).
- Years: f1_takimi are curated team-founding years (Mercedes 2010, Lotus 1954, Aston Martin 2021, Racing Bulls 2006);
  entries without Wikidata P571 are unverified. sl_sampiyon club years are curated (Man City 1880 vs WD 1894).
  stadyum years come from P1619 and were only eye-checked; curated adds are unverified against a source.
  Bursa and Ankara 19 Mayis stadiums are not included.
- satranc_sampiyon includes FIDE champions 1999-2006. The 2026 Gukesh-Sindarov match (scheduled 24 Nov-12 Dec) had no result found: recheck; if Sindarov wins, count = 23.
- ballon_dor is men only (women are listed as invalid with a reason).
- Matcher/alias filter limitation: matcher.normFold does not fold foreign accents (é, ć), but the harvest filter treats
  accented and plain aliases as duplicates. I stored plain surname aliases and plain short one-word labels (Pele, Kaka).
- Auto surname aliases (unique within the pool) were added to people pools.
- raw_<id>.json files of my pools were edited by script (label normalisation, extra aliases, k mode); drops/adds/aliases are in data/manual.
- Do NOT `--force` re-harvest W4 pools: the raw files are final. They carry the `mul` fix, renames and curated closed sets
  that spec_W4.json cannot reproduce (curated sets are not in it; the dunya_yazari entry times out).
- "Dünya" pools (futbolcu, dunya_yazari) are inclusive: Turkish names are accepted. Change if "dünya" should mean foreign only.
- No Trends runs, no shares.

## Sources for online checks
- https://www.uefa.com/uefachampionsleague/news/02aa-21ec47378e70-b29defb43769-1000--harry-kane-wins-2026-mens-ballon-d-or/
- https://euronews.com/my-europe/2026/05/30/paris-saint-germain-wins-the-champions-league-after-penalty-shootout-victory-against-arsen
- https://api.nobelprize.org/2.1/laureates?nobelPrizeCategory=lit&limit=200
- https://en.wikipedia.org/wiki/World_Chess_Championship_2026
