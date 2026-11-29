# Source B: questions 37-72 (combined order)

Date: 2026-11-29. Machine-readable data: `v3/rev/kaynak_B.json`.

## Summary
- 36 questions in slice (olimpiyat_sehri_01 to bilgisayar_donanimi_01).
- Real numbers recorded for 9 questions: 7 usable (needs_player_data false) and 2 partial (ist_muze_01, ankara_ilce_01, flagged true). All values come from search summaries; primary pages were not fetched.
- 29 questions are flagged `needs_player_data: true` (2 partial above plus 27 with no real source found).

## Questions with real data
| id | Source | Year | Top values (metric) | Conf. |
|---|---|---|---|---|
| olimpiyat_sehri_01 | IOC host list (via Wikipedia/Topend summaries) | 2026 | London 3, Paris 3, Athens 2, LA 2 (hostings) | med |
| antik_kent_tr_01 | Ministry of Culture site visits via press | 2025 | Efes 2,552,734 visitors; rank 2 number not seen | med |
| ist_muze_01 | Ministry via press | 2025 | Only Istanbul aggregate 18,307,485; no per-museum data | low, flagged |
| ankara_ilce_01 | TÜİK ADNKS via press | 2025/2024 | Çankaya 952,198; Keçiören 931,722; Yenimahalle 714,866 (2024) | low, flagged |
| avrupa_kulubu_01 | UEFA honours board (summaries) | 2026 | Real Madrid 15, AC Milan 7, Liverpool 6, Bayern 6 (titles) | med |
| nba_takimi_01 | NBA.com / SI (summaries) | 2026 | Celtics 18, Lakers 17, Warriors 7, Bulls 6 (titles) | med |
| f1_pilotu_01 | crash.net / Planet F1 (summaries) | 2026 | Hamilton 106, Schumacher 91, Verstappen ~71, Vettel 53 (wins) | med |
| yapay_zeka_01 | StatCounter AI chatbot, Turkey | Jun 2026 | ChatGPT 76.2%, Gemini 15.89%, Claude 3.11% (traffic share) | med |
| bilgisayar_donanimi_01 | Steam Hardware Survey (global GPU only) | Oct 2026 | RTX 3060 3.62%, RTX 5070 3.56% | low |

## Caveats
- Titles, wins, hosting counts and population are reference orderings, not top-of-mind recall. Do not treat them as player-answer shares without a check.
- F1 and UEFA counts vary by update date; confirm on formula1.com and uefa.com before publishing.
- Steam data is global and GPU-only; it does not cover the general hardware question.
- Efes figure came from a press summary; verify on the Ministry table.
- Not searched (flagged, real sources exist but not pulled): YÖK Atlas (turk_universitesi_01), Spotify/YouTube TR charts (music), Coca-Cola İçecek reports (icecek_01), Ministry milli park data (milli_park_tr_01).
- Remaining flagged questions have no real source found: uzay_sondasi, gunes_uydu, icat, sinan_yapisi, spor_ekipmani, bilim_insani, insan_organi, degerli_tas, takimyildiz, turk_kebabi, peynir_cesidi, baharat, muzik_aleti, muzik_turu, turk_muzik_grubu, klasik_besteci, deniz_okyanus, nehir, dag, ada, antik_uygarlik, savas_antlasma, dunya_harikasi, dosya_uzantisi.
