# C6a report (2026-11-29)

Scope: telefon_markasi, otomobil_markasi, oyun_konsolu, isletim_sistemi. Script: v3/tools/fix/C6a.js (idempotent, node --check ok). Sources: v3/rev/agy/C6a_sources.json.

## Rows before -> after
- telefon_markasi: 81 -> 81. Years changed 3 (Motorola 1928 -> 1983, Nokia 1865 -> 1982, Samsung 1938 -> 1988). Flag 16 on 12 rows.
- otomobil_markasi: 1017 -> 1011. Removed 6 (Carvana, Baja Bug, Locost, Yes! Roadster, Barabus TKR, Chevrolet El Morocco: dealer/variant/model names). Flag 16 on 50 null-year makers (Aston Martin kept unflagged).
- oyun_konsolu: 252 -> 239. Removed 13 (generic phrases "taşınabilir oyun konsolu", "Ev oyun konsolu", "Taşınabilir oyun konsolu oyunları", "microconsole", "dedicated console"; variants/accessories "Game Boy family", "Super Game Boy", "Nintendo DS family", "Odyssey series", "XGP", "Nintendo Entertainment System hardware clone"). Flag 16 on 8 (incl. "PSP Slim", "Xbox 360 S", which are kept because they are share keys in oyun_konsolu_01; removing them broke check.js).
- isletim_sistemi: 408 -> 404. Removed 4 (Microsoft Forefront, openMosix, Windows XP Media Center Edition, Windows Home Server 2011). Flag 16 on 29 obscure/prototype/versions.

## Year sources (telefon, rule 10b)
- Motorola: DynaTAC unveiled 1983, commercial 1984; 1983 used per brief. https://en.wikipedia.org/wiki/Motorola_DynaTAC
- Nokia: Mobira Senator car phone 1982. https://www.phonearena.com/news/Did-you-know-what-was-the-first-Nokia-phone-ever_id61638
- Samsung: SH-100 1988 (SCH-100 1996 is not first). https://news.samsung.com/us/samsung-history-innovation/1988-samsung-phone-sh-100

## Not done / open
- Other brand years in all four pools are still the old founding/release values; only the 3 phone brands above were re-sourced. yearKind for telefon still reads "kurulus" (not changed; engine may depend on it).
- No new rows and no new aliases were added; no full re-verification of the 1017-row car list or the 252/408 row lists against current sources.
- Obscure flags are judgement-based (rule of thumb), not sourced per row.
- check.js: "gecerli eksen yok" HATA lines (37) are not from these pools; not investigated. Data budget warning (2071 KB > 1843 KB) is outside this scope.

## Tests
- node tools/check.js: HATA 44 (was 46 before the Xbox/PSP fix); no HATA mentions removed labels now.
- alias_audit: no new collisions in my pools.
- match_test: 22/22.
- tier_full_test: 0 failing; 67 scored question-mode pairs (was 69 on one intermediate run), no tier gaps.
- v2 check: 868/868.
- Share values: none written.
