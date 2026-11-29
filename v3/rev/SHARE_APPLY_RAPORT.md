# Share apply report (2026-11-29)

Scope: 72 questions (q_demo.js 42 + q_demo2.js 30). Script: `v3/tools/harvest/95_share_apply.js`. Originals: `v3/tools/harvest/out/share_backup_20261129/`.

## Layer priority and contract

1. A: kaynak_A real ranking with share_pct (>= 3 mapped). 2. B: only yapay_zeka_01 (StatCounter share); other B rows are counts, excluded. 3. T: Google Trends TR 3y (trends_ok, manual sanity skips). 4. C: kaynak_C weak proxies (low confidence). 5. EST: old AI estimate kept as placeholder.
- Head = chosen layer normalised to 80% (or 100% when it already covers the old list length); when shorter than the old list, old AI names fill the tail to 20% (keeps list length for the closed-pool gate).
- `estimated` stays `true` on every list: `engine.js` hasPop and `v3/tools/check.js` require it. Real provenance is in `real`, `layer`, `confidence`, `by`.

## Layer counts

- T: 34
- EST: 15
- A: 5
- C: 13
- NONE: 4
- B: 1

## Per question

| id | layer | conf | mapped | unresolved | list len old/new | skipped earlier layers |
|--|--|--|--|--|--|--|
| ist_ilce_01 | T | medium | 20 | 0 | 39/39 | A:no-source; B:no-source |
| tr_il_01 | T | medium | 20 | 0 | 81/81 | A:no-source; B:no-source |
| ulke_01 | T | medium | 18 | 0 | 195/195 | A:no-source; B:no-source |
| baskent_01 | EST | placeholder | 0 | 0 | 195/195 | A:no-source; B:no-source; T:skip(Madrid 52% top, Ankara absent from top 3); C:no-source |
| dunya_sehri_01 | T | medium | 17 | 0 | 40/40 | A:no-source; B:no-source |
| corba_01 | A | med | 7 | 0 | 40/40 | - |
| kahvaltilik_01 | T | medium | 18 | 0 | 40/40 | A:no-source; B:no-source |
| tatli_01 | T | low | 11 | 0 | 40/40 | A:no-source; B:no-source |
| meyve_01 | EST | placeholder | 0 | 0 | 40/40 | A:no-source; B:no-source; T:skip(Uzum top, Elma absent from top 3; ambiguous Kayisi); C:no-source |
| sebze_01 | EST | placeholder | 0 | 0 | 39/39 | A:no-source; B:no-source; T:skip(generic "Sebze" and ambiguous "Filiz" in top; Domates absent); C:<3 mapped (1) |
| hayvan_01 | EST | placeholder | 0 | 1 | 40/40 | A:no-source; B:no-source; T:no-source; C:<3 mapped (2) |
| meslek_01 | EST | placeholder | 0 | 0 | 40/40 | A:no-source; B:no-source; T:no-source; C:no-source |
| spor_dali_01 | T | medium | 18 | 0 | 40/40 | A:no-source; B:no-source |
| turk_markasi_01 | C | low | 5 | 0 | 40/40 | A:no-source; B:no-source; T:skip(A101 top, Arcelik absent from top 3) |
| tarayici_01 | A | med | 6 | 0 | 38/38 | - |
| isletim_sistemi_01 | A | med | 5 | 0 | 39/39 | - |
| oyun_konsolu_01 | EST | placeholder | 0 | 1 | 40/40 | A:no-source; B:no-source; T:skip(Wii top, PlayStation absent from top 3); C:<3 mapped (2) |
| prog_dili_01 | C | low | 8 | 0 | 40/40 | A:no-source; B:no-source; T:no-source |
| sosyal_medya_01 | A | low | 6 | 0 | 40/40 | - |
| video_oyunu_01 | C | low | 4 | 4 | 40/40 | A:no-source; B:no-source; T:no-source |
| telefon_markasi_01 | A | low | 5 | 0 | 18/18 | - |
| otomobil_markasi_01 | T | medium | 18 | 0 | 40/40 | A:no-source; B:no-source |
| havayolu_01 | T | medium | 20 | 0 | 40/40 | A:no-source; B:no-source |
| turk_filmi_01 | EST | placeholder | 0 | 1 | 40/40 | A:no-source; B:no-source; T:skip(ambiguous word "Yol" 43% top); C:<3 mapped (0) |
| film_01 | T | medium | 20 | 0 | 40/40 | A:no-source; B:no-source |
| turk_dizisi_01 | EST | placeholder | 0 | 0 | 40/40 | A:no-source; B:no-source; T:skip(generic word "Gibi" 56% top); C:<3 mapped (2) |
| sarki_01 | T | medium | 19 | 0 | 40/40 | A:no-source; B:no-source |
| super_lig_01 | T | medium | 18 | 0 | 18/18 | A:no-source; B:no-source |
| para_birimi_01 | EST | placeholder | 0 | 0 | 158/158 | A:no-source; B:no-source; T:no-source; C:skip(Euro 97% / Dollar 0% (only 2 of 20 with signal)) |
| pixar_01 | C | low | 4 | 0 | 30/30 | A:no-source; B:no-source; T:skip(ambiguous word "Kirmizi" 63% top) |
| element_01 | NONE | - | 0 | 0 | 0/0 | A:no-source; B:no-source; T:no-source; C:skip(ambiguous common word "altin" 82%) |
| gezegen_01 | NONE | - | 0 | 0 | 0/0 | A:no-source; B:no-source; T:no-source; C:skip(Dunya 98% (3 of 13 with signal)) |
| osmanli_padisahi_01 | C | low | 8 | 1 | 0/8 | A:no-source; B:no-source; T:skip("Orhan" 80% top (ambiguous name)) |
| cumhurbaskani_01 | T | medium | 12 | 0 | 0/12 | A:no-source; B:no-source |
| bm_genel_sekreter_01 | C | low | 6 | 0 | 0/6 | A:no-source; B:no-source; T:no-source |
| dk_sampiyon_01 | NONE | - | 0 | 6 | 0/0 | A:no-source; B:no-source; T:skip(Brazil (most titles) at 7th place); C:<3 mapped (2) |
| olimpiyat_sehri_01 | T | medium | 19 | 0 | 0/19 | A:no-source; B:no-source |
| uzay_sondasi_01 | C | low | 9 | 1 | 40/40 | A:no-source; B:no-source; T:skip(Dawn top, Voyager/Hubble absent (implausible)) |
| gunes_uydu_01 | C | low | 8 | 0 | 0/8 | A:no-source; B:no-source; T:no-source |
| icat_01 | NONE | - | 0 | 0 | 0/0 | A:no-source; B:no-source; T:no-source; C:skip(generic word "Saat" 74%) |
| sinan_yapisi_01 | T | low | 13 | 0 | 40/40 | A:no-source; B:no-source |
| ist_muze_01 | T | medium | 18 | 0 | 40/40 | A:no-source; B:no-source |
| ankara_ilce_01 | T | medium | 20 | 0 | 25/25 | A:no-source; B:no-source |
| turk_universitesi_01 | T | medium | 18 | 0 | 12/18 | A:no-source; B:no-source |
| antik_kent_tr_01 | EST | placeholder | 0 | 0 | 12/12 | A:no-source; B:no-source; T:skip(ambiguous English word "Side" top); C:<3 mapped (1) |
| milli_park_tr_01 | T | medium | 17 | 0 | 12/17 | A:no-source; B:no-source |
| avrupa_kulubu_01 | T | medium | 17 | 0 | 12/17 | A:no-source; B:no-source |
| nba_takimi_01 | C | low | 5 | 0 | 30/30 | A:no-source; B:no-source; T:skip(Houston 33% (single-player search effect)) |
| f1_pilotu_01 | T | medium | 17 | 0 | 12/17 | A:no-source; B:no-source |
| spor_ekipmani_01 | T | medium | 16 | 0 | 12/16 | A:no-source; B:no-source |
| bilim_insani_01 | T | medium | 18 | 0 | 12/18 | A:no-source; B:no-source |
| insan_organi_01 | C | low | 4 | 0 | 12/12 | A:no-source; B:no-source; T:no-source |
| degerli_tas_01 | T | medium | 17 | 0 | 12/17 | A:no-source; B:no-source |
| takimyildiz_01 | C | low | 9 | 0 | 12/12 | A:no-source; B:no-source; T:no-source |
| turk_kebabi_01 | T | low | 11 | 0 | 12/12 | A:no-source; B:no-source |
| peynir_cesidi_01 | T | medium | 18 | 0 | 12/18 | A:no-source; B:no-source |
| baharat_01 | T | medium | 18 | 0 | 12/18 | A:no-source; B:no-source |
| icecek_01 | T | medium | 16 | 0 | 12/16 | A:no-source; B:no-source |
| muzik_aleti_01 | T | medium | 18 | 0 | 12/18 | A:no-source; B:no-source |
| muzik_turu_01 | EST | placeholder | 0 | 0 | 12/12 | A:no-source; B:no-source; T:skip(House/Metal above Pop (implausible)); C:no-source |
| turk_muzik_grubu_01 | EST | placeholder | 0 | 1 | 12/12 | A:no-source; B:no-source; T:skip(ambiguous words "Model" and "Kurban" top); C:<3 mapped (0) |
| klasik_besteci_01 | T | medium | 16 | 0 | 12/16 | A:no-source; B:no-source |
| deniz_okyanus_01 | C | low | 9 | 0 | 12/12 | A:no-source; B:no-source; T:no-source |
| nehir_01 | T | low | 15 | 0 | 12/15 | A:no-source; B:no-source |
| dag_01 | EST | placeholder | 0 | 0 | 12/12 | A:no-source; B:no-source; T:no-source; C:skip(Uludag 60% top, Everest 9% (implausible)) |
| ada_01 | T | medium | 18 | 0 | 12/18 | A:no-source; B:no-source |
| antik_uygarlik_01 | T | medium | 18 | 0 | 12/18 | A:no-source; B:no-source |
| savas_antlasma_01 | T | medium | 18 | 0 | 12/18 | A:no-source; B:no-source |
| dunya_harikasi_01 | EST | placeholder | 0 | 3 | 12/12 | A:no-source; B:no-source; T:skip(Anitkabir ranked as wonder (not a wonder list)); C:<3 mapped (0) |
| yapay_zeka_01 | B | med | 5 | 1 | 12/12 | A:no-source |
| dosya_uzantisi_01 | C | low | 15 | 3 | 12/15 | A:no-source; B:no-source; T:no-source |
| bilgisayar_donanimi_01 | EST | placeholder | 0 | 2 | 12/12 | A:no-source; B:no-source; T:no-source; C:<3 mapped (0) |

## Before / after top 3

- **ist_ilce_01** [T] before: Kadıköy 14.07, Beşiktaş 10.87, Üsküdar 8.54 | after: Beşiktaş 25.29, Fatih 8.88, Üsküdar 6.34 | by: google_trends_tr_3y (2026-11-29); head 80% + old AI tail 20% (19 names)
- **tr_il_01** [T] before: İstanbul 16.74, Ankara 13.51, İzmir 9.78 | after: İstanbul 19.21, Ankara 14.83, İzmir 10.1 | by: google_trends_tr_3y (2026-11-29); head 80% + old AI tail 20% (61 names)
- **ulke_01** [T] before: Türkiye 11.59, Almanya 7.36, Amerika Birleşik Devletleri 6.58 | after: Türkiye 48.81, Almanya 4.99, İspanya 4.46 | by: google_trends_tr_3y (2026-11-29); head 80% + old AI tail 20% (177 names)
- **baskent_01** [EST] before: Ankara 13.07, Paris 8.72, Londra 8 | after: Ankara 13.07, Paris 8.72, Londra 8 | by: EST placeholder: agy-persona AI estimate (no real source; A:no-source; B:no-source; T:skip(Madrid 52% top, Ankara absent from top 3); C:no-source)
- **dunya_sehri_01** [T] before: İstanbul 16.36, Londra 12.79, New York 10.74 | after: İstanbul 69.89, Edirne 3.52, Ankara 3.46 | by: google_trends_tr_3y (2026-11-29); head 80% + old AI tail 20% (23 names)
- **corba_01** [A] before: Mercimek çorbası 24.5, Ezogelin çorbası 16.68, Tarhana çorbası 14.23 | after: Paça çorbası 21.26, Mercimek çorbası 17.96, Tarhana çorbası 12.48 | by: kaynak_A Areda Survey, 'Türkiye'de En Çok Sevilen Çorba' (question: en sevdiğin (2022 (article 19 Jan 2022; fieldwork date not stated)); head 80% + old AI tail 20% (33 names)
- **kahvaltilik_01** [T] before: peynir 13.8, zeytin 11.83, yumurta 10.35 | after: bal 20.35, zeytin 18.86, peynir 14 | by: google_trends_tr_3y (2026-11-29); head 80% + old AI tail 20% (22 names)
- **tatli_01** [T] before: Baklava 22.92, Künefe 15.29, Sütlaç 11.47 | after: Çikolata 35.47, Dondurma 25.76, Makedonya 5.5 | by: google_trends_tr_3y (2026-11-29); head 80% + old AI tail 20% (29 names)
- **meyve_01** [EST] before: Elma 12.36, Muz 11.85, Karpuz 9.79 | after: Elma 12.36, Muz 11.85, Karpuz 9.79 | by: EST placeholder: agy-persona AI estimate (no real source; A:no-source; B:no-source; T:skip(Uzum top, Elma absent from top 3; ambiguous Kayisi); C:no-source)
- **sebze_01** [EST] before: Domates 15.73, Patates 13.31, Salatalık 10.35 | after: Domates 15.73, Patates 13.31, Salatalık 10.35 | by: EST placeholder: agy-persona AI estimate (no real source; A:no-source; B:no-source; T:skip(generic "Sebze" and ambiguous "Filiz" in top; Domates absent); C:<3 mapped (1))
- **hayvan_01** [EST] before: aslan 13.91, fil 10.97, kuzey zürafası 7.48 | after: aslan 13.91, fil 10.97, kuzey zürafası 7.48 | by: EST placeholder: agy-persona AI estimate (no real source; A:no-source; B:no-source; T:no-source; C:<3 mapped (2))
- **meslek_01** [EST] before: öğretmen 14.81, mühendis 11.64, polis memuru 8.99 | after: öğretmen 14.81, mühendis 11.64, polis memuru 8.99 | by: EST placeholder: agy-persona AI estimate (no real source; A:no-source; B:no-source; T:no-source; C:no-source)
- **spor_dali_01** [T] before: futbol 23.71, basketbol 14.34, voleybol 11.38 | after: futbol 25.36, voleybol 12.41, basketbol 10.33 | by: google_trends_tr_3y (2026-11-29); head 80% + old AI tail 20% (22 names)
- **turk_markasi_01** [C] before: Turkcell 13.91, Arçelik 11.92, Ülker 10.93 | after: Türk Hava Yolları 28.44, Arçelik 19.62, Türkiye İş Bankası 12.26 | by: kaynak_C weak proxy (brand value (not recall), 2026-11-29); head 80% + old AI tail 20% (35 names)
- **tarayici_01** [A] before: Google Chrome 30.99, Safari 14.54, Mozilla Firefox 13.09 | after: Google Chrome 63.53, Safari 10.56, Mozilla Firefox 8.55 | by: kaynak_A StatCounter Global Stats, browser market share Turkey, all platforms ( (Oct 2026); head 80% + old AI tail 20% (32 names)
- **isletim_sistemi_01** [A] before: Windows 10 21.29, Windows 7 13.55, Windows 8 7.74 | after: Android 49.29, iOS 14.93, Windows 14.1 | by: kaynak_A StatCounter Global Stats, OS market share Turkey, all platforms (web-t (Oct 2026); head 80% + old AI tail 20% (34 names)
- **oyun_konsolu_01** [EST] before: Xbox Series X ve Series S 17.45, Xbox One S 13.6, Xbox 360 S 11.66 | after: Xbox Series X ve Series S 17.45, Xbox One S 13.6, Xbox 360 S 11.66 | by: EST placeholder: agy-persona AI estimate (no real source; A:no-source; B:no-source; T:skip(Wii top, PlayStation absent from top 3); C:<3 mapped (2))
- **prog_dili_01** [C] before: Python 16.94, JavaScript 15.05, Java 11.76 | after: Python 33.39, Java 14.23, C++ 13.37 | by: kaynak_C weak proxy (popularity index (global, not Turkey), 2026-11-29); head 80% + old AI tail 20% (32 names)
- **sosyal_medya_01** [A] before: YouTube 23.01, TikTok 18.21, X 15.34 | after: Facebook 54.08, Instagram 12.03, YouTube 8.75 | by: kaynak_A StatCounter Global Stats, social media share Turkey (referral-traffic  (Oct 2026); head 80% + old AI tail 20% (34 names)
- **video_oyunu_01** [C] before: Minecraft 13.89, Grand Theft Auto V 11.43, League of Legends 8.94 | after: Counter-Strike 2 41.21, Dota 2 27.23, Apex Legends 7.93 | by: kaynak_C weak proxy (concurrent players snapshot (global, undated), 2026-11-29); head 80% + old AI tail 20% (36 names)
- **telefon_markasi_01** [A] before: Samsung 34.93, Honor 17.96, Motorola 13.97 | after: Apple 43.14, Samsung 17.02, Xiaomi 16 | by: kaynak_A StatCounter Global Stats, mobile vendor share Turkey (UA-based) (Oct 2026); head 80% + old AI tail 20% (13 names)
- **otomobil_markasi_01** [T] before: BMW 10.92, Mercedes 10.46, Audi 8.08 | after: Honda 9.85, BMW 9.65, Toyota 9.62 | by: google_trends_tr_3y (2026-11-29); head 80% + old AI tail 20% (22 names)
- **havayolu_01** [T] before: Türk Hava Yolları 26.91, Pegasus Hava Yolları 17.29, Lufthansa 8.64 | after: Türk Hava Yolları 34.56, Pegasus Hava Yolları 12.61, AnadoluJet 9.66 | by: google_trends_tr_3y (2026-11-29); head 80% + old AI tail 20% (20 names)
- **turk_filmi_01** [EST] before: Hababam Sınıfı 15.52, G.O.R.A. 10.65, Babam ve Oğlum 9.2 | after: Hababam Sınıfı 15.52, G.O.R.A. 10.65, Babam ve Oğlum 9.2 | by: EST placeholder: agy-persona AI estimate (no real source; A:no-source; B:no-source; T:skip(ambiguous word "Yol" 43% top); C:<3 mapped (0))
- **film_01** [T] before: Titanik 11.44, Esaretin Bedeli 9.06, Baba 8.11 | after: Baba 43.96, Avatar 11.6, Matrix 7.58 | by: google_trends_tr_3y (2026-11-29); head 80% + old AI tail 20% (20 names)
- **turk_dizisi_01** [EST] before: Kurtlar Vadisi 12.64, Aşk-ı Memnu 11.23, Ezel 9.83 | after: Kurtlar Vadisi 12.64, Aşk-ı Memnu 11.23, Ezel 9.83 | by: EST placeholder: agy-persona AI estimate (no real source; A:no-source; B:no-source; T:skip(generic word "Gibi" 56% top); C:<3 mapped (2))
- **sarki_01** [T] before: Bad Romance 9.47, Lose Yourself 8.53, Uptown Funk 7.11 | after: Dağlar Dağlar 38.73, Gülümse 8.09, Yesterday 6.2 | by: google_trends_tr_3y (2026-11-29); head 80% + old AI tail 20% (21 names)
- **super_lig_01** [T] before: Galatasaray 28, Fenerbahçe 26, Beşiktaş 18 | after: Galatasaray 32.24, Fenerbahçe 31.36, Beşiktaş 16.35 | by: google_trends_tr_3y (2026-11-29); head 100%
- **para_birimi_01** [EST] before: Türk lirası 17.82, Amerikan doları 16.18, Euro 14.56 | after: Türk lirası 17.82, Amerikan doları 16.18, Euro 14.56 | by: EST placeholder: agy-persona AI estimate (no real source; A:no-source; B:no-source; T:no-source; C:skip(Euro 97% / Dollar 0% (only 2 of 20 with signal)))
- **pixar_01** [C] before: Oyuncak Hikâyesi 14.9, Kayıp Balık Nemo 12.44, Arabalar 10.95 | after: Ters Yüz 2 26.58, İnanılmaz Aile 2 20.38, Oyuncak Hikâyesi 4 17.6 | by: kaynak_C weak proxy (box office worldwide (reference ordering), 2026-11-29); head 80% + old AI tail 20% (26 names)
- **element_01** [NONE] before: - | after:  | by: no share (no real source, no original estimate)
- **gezegen_01** [NONE] before: - | after:  | by: no share (no real source, no original estimate)
- **osmanli_padisahi_01** [C] before: - | after: II. Mehmed 46.39, II. Murat 18.55, Osman Gazi 13.92 | by: kaynak_C weak proxy (TS Corpus word frequency (LexiTR) of candidate answers; usage proxy, weak for recall, 2026-11-29); head 100%
- **cumhurbaskani_01** [T] before: - | after: Recep Tayyip Erdoğan 30.17, Turgut Özal 18.64, Mustafa Kemal Atatürk 16.29 | by: google_trends_tr_3y (2026-11-29); head 100%
- **bm_genel_sekreter_01** [C] before: - | after: Ban Ki-mun 41.15, Kofi Annan 36.35, António Guterres 19.98 | by: kaynak_C weak proxy (TS Corpus word frequency (LexiTR) of candidate answers; usage proxy, weak for recall, 2026-11-29); head 100%
- **dk_sampiyon_01** [NONE] before: - | after:  | by: no share (no real source, no original estimate)
- **olimpiyat_sehri_01** [T] before: - | after: Paris 25.85, Roma 16.27, Berlin 11.04 | by: google_trends_tr_3y (2026-11-29); head 100%
- **uzay_sondasi_01** [C] before: Juno 14.13, Mars Reconnaissance Orbiter 10.1, Mars 2020 8.59 | after: Galileo 24.62, Viking 1 20.59, Voyager 1 8.53 | by: kaynak_C weak proxy (TS Corpus word frequency (LexiTR) of candidate answers; usage proxy, weak for recall, 2026-11-29); head 80% + old AI tail 20% (31 names)
- **gunes_uydu_01** [C] before: - | after: Europa 38.5, Titan 33.2, Ganymede 12.5 | by: kaynak_C weak proxy (TS Corpus word frequency (LexiTR) of candidate answers; usage proxy, weak for recall, 2026-11-29); head 100%
- **icat_01** [NONE] before: - | after:  | by: no share (no real source, no original estimate)
- **sinan_yapisi_01** [T] before: Süleymaniye Camii 21.87, Selimiye Camii 19.91, Şehzade Camii 9.95 | after: Selimiye Camii 30.1, Süleymaniye Camii 22.48, Mihrimah Sultan Camii 7.32 | by: google_trends_tr_3y (2026-11-29); head 80% + old AI tail 20% (27 names)
- **ist_muze_01** [T] before: Topkapı Sarayı 22.34, Ayasofya 18.25, Galata Kulesi 12.17 | after: Ayasofya 17.79, Masumiyet Müzesi 15.11, Topkapı Sarayı 11.86 | by: google_trends_tr_3y (2026-11-29); head 80% + old AI tail 20% (22 names)
- **ankara_ilce_01** [T] before: Çankaya 18.5, Keçiören 14.2, Yenimahalle 11.4 | after: Sincan 10.18, Çankaya 9.39, Keçiören 7.28 | by: google_trends_tr_3y (2026-11-29); head 80% + old AI tail 20% (5 names)
- **turk_universitesi_01** [T] before: Orta Doğu Teknik Üniversitesi 22.5, Boğaziçi Üniversitesi 17.2, İstanbul Teknik Üniversitesi 13.4 | after: İstanbul Üniversitesi 20.38, Anadolu Üniversitesi 17.84, Ankara Üniversitesi 13.93 | by: google_trends_tr_3y (2026-11-29); head 100%
- **antik_kent_tr_01** [EST] before: Efes 22.5, Göbeklitepe 17.2, Troya 13.4 | after: Efes 22.5, Göbeklitepe 17.2, Troya 13.4 | by: EST placeholder: agy-persona AI estimate (no real source; A:no-source; B:no-source; T:skip(ambiguous English word "Side" top); C:<3 mapped (1))
- **milli_park_tr_01** [T] before: Uludağ Milli Parkı 22.5, Yedigöller Milli Parkı 17.2, Kazdağı Milli Parkı 13.4 | after: Yedigöller Milli Parkı 11.32, Kaçkar Dağları Milli Parkı 9.69, Nemrut Dağı Milli Parkı 8.36 | by: google_trends_tr_3y (2026-11-29); head 100%
- **avrupa_kulubu_01** [T] before: Real Madrid 22.5, Barcelona 17.2, Manchester United 13.4 | after: Galatasaray 32.04, Fenerbahçe 31.16, Beşiktaş 16.19 | by: google_trends_tr_3y (2026-11-29); head 100%
- **nba_takimi_01** [C] before: Los Angeles Lakers 16.5, Golden State Warriors 13.8, Chicago Bulls 11.2 | after: Boston Celtics 27.18, Los Angeles Lakers 25.68, Golden State Warriors 10.56 | by: kaynak_C weak proxy (reference ordering (NBA titles), 2026-11-29); head 80% + old AI tail 20% (25 names)
- **f1_pilotu_01** [T] before: Michael Schumacher 22.5, Lewis Hamilton 17.2, Max Verstappen 13.4 | after: Lewis Hamilton 15.43, Max Verstappen 14.31, Charles Leclerc 10.05 | by: google_trends_tr_3y (2026-11-29); head 100%
- **spor_ekipmani_01** [T] before: Futbol topu 22.5, Tenis raketi 17.2, Dambıl 13.4 | after: Krampon 30.8, Buz pateni 17.36, Halter 11.49 | by: google_trends_tr_3y (2026-11-29); head 100%
- **bilim_insani_01** [T] before: Albert Einstein 22.5, Isaac Newton 17.2, Nikola Tesla 13.4 | after: Aziz Sancar 20.8, Ali Kuşçu 9.56, Pisagor 9.05 | by: google_trends_tr_3y (2026-11-29); head 100%
- **insan_organi_01** [C] before: Kalp 22.5, Beyin 17.2, Akciğer 13.4 | after: Böbrek 51.85, Karaciğer 27.11, Beyin 7.63 | by: kaynak_C weak proxy (transplant counts (Ministry, press), 2026-11-29); head 80% + old AI tail 20% (8 names)
- **degerli_tas_01** [T] before: Elmas 22.5, Zümrüt 17.2, Yakut 13.4 | after: İnci 39.48, Elmas 15.97, Safir 7.25 | by: google_trends_tr_3y (2026-11-29); head 100%
- **takimyildiz_01** [C] before: Büyük Ayı 22.5, Küçük Ayı 17.2, Avcı 13.4 | after: Balıklar 23.98, Koç 16.7, Aslan 11.83 | by: kaynak_C weak proxy (TS Corpus word frequency (LexiTR) of candidate answers; usage proxy, weak for recall, 2026-11-29); head 80% + old AI tail 20% (3 names)
- **turk_kebabi_01** [T] before: Adana kebabı 22.5, İskender kebap 17.2, Döner 13.4 | after: Döner 61.36, Adana kebabı 20, Tantuni 8.85 | by: google_trends_tr_3y (2026-11-29); head 80% + old AI tail 20% (1 names)
- **peynir_cesidi_01** [T] before: Beyaz peynir 22.5, Kaşar peyniri 17.2, Ezine peyniri 13.4 | after: Labne 15.5, Beyaz peynir 13.31, Kaşar peyniri 12.82 | by: google_trends_tr_3y (2026-11-29); head 100%
- **baharat_01** [T] before: Karabiber 22.5, Pul biber 17.2, Kimyon 13.4 | after: Zencefil 10.64, Karanfil 10.65, Biberiye 9.66 | by: google_trends_tr_3y (2026-11-29); head 100%
- **icecek_01** [T] before: Çay 22.5, Türk kahvesi 17.2, Ayran 13.4 | after: Su 61.53, Çay 11.62, Süt 11.24 | by: google_trends_tr_3y (2026-11-29); head 100%
- **muzik_aleti_01** [T] before: Gitar 22.5, Piyano 17.2, Keman 13.4 | after: Kanun 27.22, Gitar 15.9, Bağlama 12.53 | by: google_trends_tr_3y (2026-11-29); head 100%
- **muzik_turu_01** [EST] before: Pop 22.5, Rock 17.2, Rap 13.4 | after: Pop 22.5, Rock 17.2, Rap 13.4 | by: EST placeholder: agy-persona AI estimate (no real source; A:no-source; B:no-source; T:skip(House/Metal above Pop (implausible)); C:no-source)
- **turk_muzik_grubu_01** [EST] before: Duman 22.5, Mor ve Ötesi 17.2, maNga 13.4 | after: Duman 22.5, Mor ve Ötesi 17.2, maNga 13.4 | by: EST placeholder: agy-persona AI estimate (no real source; A:no-source; B:no-source; T:skip(ambiguous words "Model" and "Kurban" top); C:<3 mapped (0))
- **klasik_besteci_01** [T] before: Wolfgang Amadeus Mozart 22.5, Ludwig van Beethoven 17.2, Johann Sebastian Bach 13.4 | after: Fazıl Say 38.3, Pyotr İliç Çaykovski 6.74, Ludwig van Beethoven 6.07 | by: google_trends_tr_3y (2026-11-29); head 100%
- **deniz_okyanus_01** [C] before: Akdeniz 22.5, Karadeniz 17.2, Ege Denizi 13.4 | after: Ege Denizi 20.24, Akdeniz 18.48, Karadeniz 14 | by: kaynak_C weak proxy (TS Corpus word frequency (LexiTR) of candidate answers; usage proxy, weak for recall, 2026-11-29); head 80% + old AI tail 20% (3 names)
- **nehir_01** [T] before: Nil 22.5, Amazon 17.2, Fırat 13.4 | after: Amazon 44.33, Fırat 12.34, Tuna 7.38 | by: google_trends_tr_3y (2026-11-29); head 100%
- **dag_01** [EST] before: Everest 22.5, Ağrı Dağı 17.2, Uludağ 13.4 | after: Everest 22.5, Ağrı Dağı 17.2, Uludağ 13.4 | by: EST placeholder: agy-persona AI estimate (no real source; A:no-source; B:no-source; T:no-source; C:skip(Uludag 60% top, Everest 9% (implausible)))
- **ada_01** [T] before: Kıbrıs 22.5, Büyükada 17.2, Gökçeada 13.4 | after: Kıbrıs 43.57, Bali 11.25, İzlanda 7.15 | by: google_trends_tr_3y (2026-11-29); head 100%
- **antik_uygarlik_01** [T] before: Osmanlı İmparatorluğu 22.5, Roma İmparatorluğu 17.2, Sümerler 13.4 | after: Sümerler 14.65, Osmanlı İmparatorluğu 10.89, Roma İmparatorluğu 10.3 | by: google_trends_tr_3y (2026-11-29); head 100%
- **savas_antlasma_01** [T] before: Lozan Antlaşması 22.5, Sevr Antlaşması 17.2, Mondros Ateşkes Antlaşması 13.4 | after: Lozan Antlaşması 15.5, Mondros Ateşkes Antlaşması 11.95, Sevr Antlaşması 10.45 | by: google_trends_tr_3y (2026-11-29); head 100%
- **dunya_harikasi_01** [EST] before: Keops Piramidi 22.5, Çin Seddi 17.2, Tac Mahal 13.4 | after: Keops Piramidi 22.5, Çin Seddi 17.2, Tac Mahal 13.4 | by: EST placeholder: agy-persona AI estimate (no real source; A:no-source; B:no-source; T:skip(Anitkabir ranked as wonder (not a wonder list)); C:<3 mapped (0))
- **yapay_zeka_01** [B] before: ChatGPT 22.5, Gemini 17.2, Claude 13.4 | after: ChatGPT 61.03, Gemini 12.73, Midjourney 5.05 | by: kaynak_B StatCounter AI Chatbot Market Share - Turkey (all platforms) (2026 (June)); head 80% + old AI tail 20% (7 names)
- **dosya_uzantisi_01** [C] before: PDF 22.5, MP3 17.2, MP4 13.4 | after: MP3 23.73, PDF 20.57, HTML 19.73 | by: kaynak_C weak proxy (TS Corpus word frequency (LexiTR) of candidate answers; usage proxy, weak for recall, 2026-11-29); head 100%
- **bilgisayar_donanimi_01** [EST] before: İşlemci 22.5, Ekran kartı 17.2, Anakart 13.4 | after: İşlemci 22.5, Ekran kartı 17.2, Anakart 13.4 | by: EST placeholder: agy-persona AI estimate (no real source; A:no-source; B:no-source; T:no-source; C:<3 mapped (0))

## Unresolved names (logged, not invented; dropped from head)

- hayvan_01 C:Sığır (cattle)
- oyun_konsolu_01 C:Microsoft (Xbox)
- video_oyunu_01 C:PUBG: BATTLEGROUNDS
- video_oyunu_01 C:GTA V Enhanced
- video_oyunu_01 C:Phantom Blade Zero
- video_oyunu_01 C:Slay the Spire 2
- turk_filmi_01 C:D.I.S.C.O.
- osmanli_padisahi_01 C:süleyman
- dk_sampiyon_01 C:Brazil
- dk_sampiyon_01 C:Germany
- dk_sampiyon_01 C:Argentina
- dk_sampiyon_01 C:France
- dk_sampiyon_01 C:Spain
- dk_sampiyon_01 C:England
- uzay_sondasi_01 C:apollo
- turk_muzik_grubu_01 C:BLOK3 (4 tracks in top 15, sum of weekly streams)
- dunya_harikasi_01 C:Efes Ören Yeri
- dunya_harikasi_01 C:Hierapolis (Pamukkale)
- dunya_harikasi_01 C:Göbeklitepe
- yapay_zeka_01 B:Phind
- dosya_uzantisi_01 C:avi
- dosya_uzantisi_01 C:wav
- dosya_uzantisi_01 C:mkv
- bilgisayar_donanimi_01 C:NVIDIA RTX 3060
- bilgisayar_donanimi_01 C:NVIDIA RTX 5070

## Manual sanity skips

- T baskent_01: Madrid 52% top, Ankara absent from top 3
- T meyve_01: Uzum top, Elma absent from top 3; ambiguous Kayisi
- T sebze_01: generic "Sebze" and ambiguous "Filiz" in top; Domates absent
- T oyun_konsolu_01: Wii top, PlayStation absent from top 3
- T corba_01: generic category word "Corba" 77% top
- T turk_markasi_01: A101 top, Arcelik absent from top 3
- T tarayici_01: generic word "Web" 95% top
- T turk_dizisi_01: generic word "Gibi" 56% top
- T turk_filmi_01: ambiguous word "Yol" 43% top
- T pixar_01: ambiguous word "Kirmizi" 63% top
- T osmanli_padisahi_01: "Orhan" 80% top (ambiguous name)
- T uzay_sondasi_01: Dawn top, Voyager/Hubble absent (implausible)
- T turk_muzik_grubu_01: ambiguous words "Model" and "Kurban" top
- T muzik_turu_01: House/Metal above Pop (implausible)
- T dunya_harikasi_01: Anitkabir ranked as wonder (not a wonder list)
- T antik_kent_tr_01: ambiguous English word "Side" top
- T nba_takimi_01: Houston 33% (single-player search effect)
- T dk_sampiyon_01: Brazil (most titles) at 7th place
- C para_birimi_01: Euro 97% / Dollar 0% (only 2 of 20 with signal)
- C element_01: ambiguous common word "altin" 82%
- C gezegen_01: Dunya 98% (3 of 13 with signal)
- C icat_01: generic word "Saat" 74%
- C dag_01: Uludag 60% top, Everest 9% (implausible)
- DROP: tatli_01 Tatlı; prog_dili_01 C,Go

## Notes for the main session

- `estimated` is `true` on all 68 lists because `engine.js` (hasPop) and `v3/tools/check.js` (line 209) require it. Real provenance lives in `real`/`layer`/`confidence`/`by`. Changing it to `false` would silently remove yaygin/nadir modes.
- 4 questions have no share at all (no real source, no original estimate): element_01, gezegen_01, icat_01, dk_sampiyon_01. The share key is removed for them.
- sosyal_medya_01 (kaynak_A, StatCounter referral traffic, confidence low): Facebook 67% in the source, which the source itself says is overstated vs usage. Applied as recorded; review.
- yapay_zeka_01 (kaynak_B StatCounter): values are normalised over the mapped platforms (Phind unresolved), so ChatGPT shows about 61 rather than the raw 76.
- v3 tools/check.js still reports 2 errors that predate this change: video_oyunu pool is 252.6 KB (cap 250 KB) and the data/ total is over 1843 KB. The apply adds about 12 KB to q_demo.js and q_demo2.js.
- data/share/*_01.js (legacy store, not loaded by the game) were updated to the same share object for consistency.

Mode: APPLIED
