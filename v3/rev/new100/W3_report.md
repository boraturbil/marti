# W3 report (31 pools, 31 questions in q_W3.json)
## Verify
New pools are not in tools/harvest/pools.json, so with the default --in-dir `50_merge --only <id>` processes nothing. Verified on a scratch copy of the raws with `--in-dir`. Integrator: add contracts or pass --in-dir.
Merge result: 0 key collisions; 0 invalid/valid alias overlaps; closed counts match expect.

## Rows (year% only where yearKind)
Closed: abd_eyaleti 50, alman_eyaleti 16, italya_bolgesi 20, kanada_eyalet 13, burc 12, izmir_ilce 30, antalya_ilce 19, bursa_ilce 17, tr_basbakan 27, vitamin 13 (years 100%, 10 distinct).
Geo: col 61, yanardag 128, gol 249, selale 52, dil 128.
Nature etc.: kus 98, kopek_irki 129, kedi_irki 46, balik 83, bocek 48, cicek 75, agac 87, dinozor 124 (years 100%, 76 distinct), olcu_birimi 92, ulasim_araci 68 (no yearKind: years not sourced).
Turkey: ist_semti 109, tr_golu 156, tr_sairi 179, tr_sarkici 320, tr_oyuncu 377, tr_halk_oyunu 31.
Rows with sl=0 (no suitable Q-id found, or item has 0 sitelinks; some may still have an item): ist_semti 11, tr_halk_oyunu 9, olcu_birimi 3 (Karis, Milisaniye, Dirhem), ulasim_araci 2 (Jip, Uzay mekigi), tr_sarkici 1 (Zara), agac 1.

## Doubts
- District lists: curated from knowledge, matched to Wikidata items; counts not re-checked against an Interior Ministry list (raw SPARQL gave 33/17/18 rows incl. duplicates/gaps). PM 27 = Wikidata P39 minus Ataturk and Ali Bozer (acting); trwiki list page links 25 of the 27 by exact title (Okyar and Saracoglu not matched by title); distinct names on that page were not independently counted. State/region/province authorities are named, not re-fetched.
- dinozor years = taxon naming year (Wikidata P574, else en.wikipedia taxobox), shown as "Kesif yili". Gryposaurus dropped (no year). Vitamin years = en.wikipedia Vitamin table, Discovery column.
- Nature, unit, transport, semt, dance and language pools are hand-picked name lists (Q-id/sitelinks via trwiki/wbsearch): coverage is limited, well under 400. Descriptions were checked by eye, not by a P31 filter. Some tree/flower rows point to the fruit/spice/genus item, so sl is approximate.
- tr_halk_oyunu is WEAK (list from knowledge, not from a named source; some items are not Turkey-specific). Do not treat as final.
- tr_sarkici / tr_oyuncu / tr_sairi: noise removed by eye mostly in the high-sitelink head; the a trwiki-category pass on all rows with a trwiki page removed more (prose writers dropped from poets); some unflagged or no-trwiki rows may still be people not primarily singers/actors/poets, and names are missing. Bands are excluded (invalid group).
- ist_semti: district names are rejected (product decision may differ). Some Q-ids are the mahalle/square item.
- tr_golu: ponds and minor reservoirs dropped; reservoirs with sl>=3 kept. gol also got Turkish lakes with sl>=5; data/manual/gol.js was patched directly.
- Scene = pool id (plates do not exist yet). New pools are not in data/_meta.js category pool lists.
- Also: abbreviation aliases removed from state/region raws (107); ilce names are an invalid group in ist_semti (this supersedes the ist_semti note above; Arnavutkoy stays valid). Ataturk is invalid for tr_basbakan.
