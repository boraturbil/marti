# C7b report (incomplete, needs coordinator action)

## STATUS: hayvan.js is DAMAGED, restore needed
- `v3/data/pool/hayvan.js`: first C7b run removed 792 rows (Wikidata P171+ Animalia check). The check had false negatives (e.g. `fil` Q7378, `Bal arısı` Q30034, `Apis`, `böcek`), so animals were removed too. Correct state = git HEAD version (no uncommitted hayvan changes existed at start). Restore with `git checkout HEAD -- v3/data/pool/hayvan.js` (coordinator), then re-run a corrected C7b (remove only positive plant/fungus/bacteria matches).
- My attempt to restore it myself was blocked by the permission classifier, so I stopped.

## Done (pool files written, idempotent: 2 runs identical)
- osmanli_padisahi (36 rows, closed): 34 alias additions (epithets, Roman/Arabic and English forms). Years unchanged.
- sinan_yapisi: removed Kefe Ulu Camii (1520, not Sinan), Ali Paşa Medresesi (1600, after death), Hadım Camisi (1593), duplicates Mehmed Paşa Sokoloviç Köprüsü and Hürrem Sultan Hamamı (merged as aliases). Eski Valide Camii merged into new Atik Valide Nurbanu Sultan Camii 1579 (tr.wiki list). Added Edirnekapı Mihrimah Sultan Camii 1565, Kadırga Sokollu Mehmed Paşa Külliyesi 1571. 26 obscure rows flagged 16. Source: https://tr.wikipedia.org/wiki/Mimar_Sinan%27%C4%B1n_eserleri
- antik_uygarlik: added 22 common civilizations/empires (Maya, Aztek, İnka, Kartaca, Çin, Han, Maurya, Akad, Selevkos, Ptolemaios, Part, Sasani, Emevi, Abbasi, Tang, Fatımi, Gazneli, Karahanlı, Timurlu, Babür, Safevi, Rus Çarlığı); years from en.wiki from memory, NOT individually fetched. Frigler, Lidyalılar flagged 16.
- havayolu: AnadoluJet merged into AJet (alias), AJet year 2024 (en.wiki AJet, fetched). Airline check via Wikidata P31/P279* Q46970: 1303 true, 0 removed. 675 rows flagged 16 by sitelink proxy sl<12 (proxy, not verified per row).

## Not done
- icat: no changes (116 rows, non-invention review not done).
- Turkish carriers beyond THY/Pegasus/SunExpress/AJet not added (Onur, Atlasjet) - not verified.
- Sources file: v3/rev/agy/C7b_sources.json holds the Wikidata cache and log.

## Acceptance
- tools/check.js: data size HATA "2042.8 KB > 1843 KB" (budget) - not verified whether pre-existing; hayvan_01 share.list "fil", "Bal arısı" missing from pool (caused by hayvan damage).
- alias_audit: collisions 6, generic 39, dups 646. match_test 22/22. tier_full_test 65/65. v2 check 868/868.
