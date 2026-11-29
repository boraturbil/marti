# Q_MEDIA report (C_COMMON section 10, a-e)

Script: v3/tools/fix/Q_MEDIA.js (idempotent; second run writes nothing). Sources: v3/rev/agy/Q_MEDIA_sources.json.
Pools touched: video_oyunu, turk_filmi, turk_dizisi. film.js and sarki.js NOT changed (see gaps).

## Per pool (rows before -> after, bytes after)
- video_oyunu: 4598 -> 4598 rows; 443 rows flagged f|=16; 249258 bytes (243.4 KB, under 245 KB).
- turk_filmi: 782 -> 771 rows (11 foreign removed); Araf 2006 -> 2012; 43101 bytes.
- turk_dizisi: 556 -> 556; Aşk-ı Memnu 1975 -> 2008; Doktorlar 1989 -> 2006; 29364 bytes.
- film, sarki: unchanged (film is 249051 bytes, sits at the cap; no headroom for aliases).

## (a) Obscure flag 16
- video_oyunu: rows with 1 <= sl <= 10, minus a franchise keep-list (Football Manager, Pokémon, Mario, FIFA/FC, Call of Duty, WWE, NBA 2K, F1/Formula One, Sonic, Battle Cats, Marvel, Suika, Tetris, Yo-kai, Minecraft, Yandere). sl 0 rows (new/manual) are never flagged. Rows with sl > 10 are not flagged, so "Cathode ray tube amusement device" (sl 18) is flagged only through the manual label list in the script. Turochamp is also in the manual list.
- Heuristic, not a per-row review. Lists of the flagged rows can be regenerated with the script logic. Expect some known-but-niche titles to be flagged.
- turk_filmi, turk_dizisi, sarki, film: no flags. The sl floor would flag about 40% of Yeşilçam rows, so it was not applied without review.

## (b) Years
- Fixed (web): Aşk-ı Memnu (dizi) 1975 -> 2008 (Kanal D, 4 Eylül 2008); Doktorlar 1989 -> 2006 (Show TV, 28 Aralık 2006; no TRT 1989 found).
- Araf 2006 -> 2012 (Cineuropa and Venice 2012). The Turkish release year was NOT verified; flagged for review.
- Çalıkuşu kept at 1986 (TRT version confirmed). The row's Q-id may point to the 2013 Kanal D remake. Not resolved.
- Not checked: the other pool years of video_oyunu, sarki, film against first release. Only the three above and Çalıkuşu were web-checked.

## (c) English-only labels
- Not done. No new rows and no aliases added. film needs a Wikidata tr-label pass, which did not fit the 1.8 KB headroom.

## (d) Tier test
- tot count went 67/67 -> 65/65 (69 soru). The failure list is empty, so every tier passes. The denominator change was not explained.

## (e) Out-of-category
- turk_filmi: 11 foreign-language films removed (Wikidata original-language check; see sources json). Two borderline German/Turkish co-productions kept.
- Not done: video_oyunu, sarki, turk_dizisi scans for products/derivatives (no removals).

## Tests
- node --check: OK. Script run twice: idempotent.
- v3 tools/check.js: 69 pools, HATA 47, UYARI 4; none reference my pools (not compared with a baseline).
- alias_audit: collisions 7, generic 42, short 27, dups 625 (no new collision reported for my pools, but baseline not captured).
- match_test: 22/22. tier_full_test: 65/65, bad list empty.
- v2/tools/check.js: TEST 868/868.
- Rule 6 coverage snippet (engine.axesOf modes before/after): NOT run.

## Gaps / for coordinator
- Rule c, rule e for games/songs, the film pool, and the rule-6 mode check are not done.
- Engine bit-16 honouring is another worker's job; the 443 flags have no effect until that lands.
- No share values written. No git write done.
