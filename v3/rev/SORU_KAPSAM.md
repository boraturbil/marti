# Question scope (TR vs global) — 2026-11-29

Source: `SORU_KAPSAM.json` (72 questions). Counts: **tr 36, global 18, mixed 18**.

## Rules
- **tr**: Turkish terms, geo=TR. Turkish-culture topics, plus universal topics answered with Turkish common nouns (fruit, animal, organ) where TR geo creates no local-item bias.
- **global**: English terms / Trends topic entities, geo=worldwide, results mapped to the Turkish answer names (EN->TR map hints in pitfalls).
- **mixed**: fetch both, normalise each list to 100, combine with `blend` weights (share = g*global + tr*TR). Where TR self-search inflates a local item (Türkiye in ulke, Ankara in baskent, Turkish clubs in avrupa_kulubu, Kıbrıs in ada, Aziz Sancar in bilim_insani), cap it or take its share from the global fetch only.
- Everywhere: prefer Trends topic entities over bare keywords; many bare words are unqueryable (su, ay, dünya, dil, top, X, C, kanun, baba, amazon).

## Table
| id | scope | geo | lang | blend |
|---|---|---|---|---|
| ist_ilce_01 | tr | TR | tr |  |
| tr_il_01 | tr | TR | tr |  |
| ulke_01 | mixed | WORLD+TR | en+tr | g0.6/tr0.4 |
| baskent_01 | mixed | WORLD+TR | en+tr | g0.6/tr0.4 |
| dunya_sehri_01 | global | WORLD | en |  |
| corba_01 | tr | TR | tr |  |
| kahvaltilik_01 | tr | TR | tr |  |
| tatli_01 | tr | TR | tr |  |
| meyve_01 | tr | TR | tr |  |
| sebze_01 | tr | TR | tr |  |
| hayvan_01 | tr | TR | tr |  |
| meslek_01 | tr | TR | tr |  |
| spor_dali_01 | tr | TR | tr |  |
| turk_markasi_01 | tr | TR | tr |  |
| tarayici_01 | global | WORLD | en |  |
| isletim_sistemi_01 | global | WORLD | en |  |
| oyun_konsolu_01 | global | WORLD | en |  |
| prog_dili_01 | global | WORLD | en |  |
| sosyal_medya_01 | mixed | WORLD+TR | en | g0.5/tr0.5 |
| video_oyunu_01 | mixed | WORLD+TR | en | g0.6/tr0.4 |
| telefon_markasi_01 | mixed | WORLD+TR | en | g0.4/tr0.6 |
| otomobil_markasi_01 | mixed | WORLD+TR | en | g0.4/tr0.6 |
| havayolu_01 | mixed | WORLD+TR | en+tr | g0.3/tr0.7 |
| turk_filmi_01 | tr | TR | tr |  |
| film_01 | mixed | WORLD+TR | en+tr | g0.5/tr0.5 |
| turk_dizisi_01 | tr | TR | tr |  |
| sarki_01 | tr | TR | tr |  |
| super_lig_01 | tr | TR | tr |  |
| para_birimi_01 | mixed | WORLD+TR | en+tr | g0.4/tr0.6 |
| pixar_01 | global | WORLD | en |  |
| element_01 | global | WORLD | en |  |
| gezegen_01 | global | WORLD | en |  |
| osmanli_padisahi_01 | tr | TR | tr |  |
| cumhurbaskani_01 | tr | TR | tr |  |
| bm_genel_sekreter_01 | global | WORLD | en |  |
| dk_sampiyon_01 | mixed | WORLD+TR | en+tr | g0.6/tr0.4 |
| olimpiyat_sehri_01 | global | WORLD | en |  |
| uzay_sondasi_01 | global | WORLD | en |  |
| gunes_uydu_01 | global | WORLD | en |  |
| icat_01 | tr | TR | tr |  |
| sinan_yapisi_01 | tr | TR | tr |  |
| ist_muze_01 | tr | TR | tr |  |
| ankara_ilce_01 | tr | TR | tr |  |
| turk_universitesi_01 | tr | TR | tr |  |
| antik_kent_tr_01 | tr | TR | tr |  |
| milli_park_tr_01 | tr | TR | tr |  |
| avrupa_kulubu_01 | mixed | WORLD+TR | en+tr | g0.5/tr0.5 |
| nba_takimi_01 | global | WORLD | en |  |
| f1_pilotu_01 | global | WORLD | en |  |
| spor_ekipmani_01 | tr | TR | tr |  |
| bilim_insani_01 | mixed | WORLD+TR | en+tr | g0.6/tr0.4 |
| insan_organi_01 | tr | TR | tr |  |
| degerli_tas_01 | tr | TR | tr |  |
| takimyildiz_01 | global | WORLD | en |  |
| turk_kebabi_01 | tr | TR | tr |  |
| peynir_cesidi_01 | tr | TR | tr |  |
| baharat_01 | tr | TR | tr |  |
| icecek_01 | tr | TR | tr |  |
| muzik_aleti_01 | tr | TR | tr |  |
| muzik_turu_01 | tr | TR | tr |  |
| turk_muzik_grubu_01 | tr | TR | tr |  |
| klasik_besteci_01 | mixed | WORLD+TR | en+tr | g0.7/tr0.3 |
| deniz_okyanus_01 | mixed | WORLD+TR | en+tr | g0.3/tr0.7 |
| nehir_01 | mixed | WORLD+TR | en+tr | g0.5/tr0.5 |
| dag_01 | mixed | WORLD+TR | en+tr | g0.4/tr0.6 |
| ada_01 | mixed | WORLD+TR | en+tr | g0.4/tr0.6 |
| antik_uygarlik_01 | mixed | WORLD+TR | en+tr | g0.4/tr0.6 |
| savas_antlasma_01 | tr | TR | tr |  |
| dunya_harikasi_01 | global | WORLD | en |  |
| yapay_zeka_01 | global | WORLD | en |  |
| dosya_uzantisi_01 | global | WORLD | en |  |
| bilgisayar_donanimi_01 | tr | TR | tr |  |

## Flagged wordings (suggest, not edited)
- **cumhurbaskani_01**: list is Turkish presidents only -> "Bir tane TÜRKİYE CUMHURBAŞKANI söyle."
- **dunya_sehri_01**: "world city" vs any city; Edirne/Ankara rank only via TR geo -> global data, or "ÜNLÜ DÜNYA ŞEHRİ (Türkiye dışı)".
- **avrupa_kulubu_01**: do Turkish clubs count? -> add "(Türkiye dışı)" (then scope=global) or allow explicitly.
- **dk_sampiyon_01**: specify the men football World Cup (other sports have World Cups too).
- **dunya_harikasi_01**: "veya ANIT" admits local monuments (Anıtkabir) -> "ÜNLÜ DÜNYA ANITI" or accept mixed 0.7/0.3.
- **takimyildiz_01**: zodiac names collide with horoscope searches; decide if zodiac constellations count.
- **spor_ekipmani_01**: too vague, shopping-intent data; reword or drop.
- **sarki_01**: song titles too ambiguous (Dağlar Dağlar 39%); query title + artist.

## Worst data artefacts to fix in refetch
kanun (law) in muzik_aleti, Amazon (company) in nehir, Baba (father) in film, İnci (name) in degerli_tas, Makedonya in tatli, sanat/golf in spor_dali, Su 61% in icecek, Türkiye 49% in ulke, Fazıl Say 38% in klasik_besteci, Turkish clubs 80% in avrupa_kulubu. 4 questions have no share yet (element, gezegen, dk_sampiyon, icat); EST AI placeholders still in several (see JSON pitfalls).
