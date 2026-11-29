# Share data v2: real sources only (2026-11-29)

User decision: no AI-estimated answer shares anywhere. Shares come from Google Trends (or the real A/B sources already used). Answers without a measurable real signal stay valid in the pool but are unranked (not listed). No AI tail, no kaynak_C proxies, no Wikipedia pageviews.

## Method

- Fetch: `v3/tools/harvest/92_trends_v2.js` (cache `out/cache/trends`, output `out/trends_v2.json`). Build/apply: `v3/tools/harvest/96_share_v2.js`.
- Candidates per question: names from the old list (used only as a candidate set, their numbers discarded) plus top pool rows by salience; cap 25 (open pools), all rows for closed pools up to 30, else 30.
- Text pools: Turkish term, geo TR, last 3 years. If too weak, English name (Trends autocomplete English title) in geo TR, then English name worldwide bridged to the TR scale through the anchor term measured in the same world batch.
- Ambiguous pools (capitals, fruit, vegetables, animals, brands, films, series, mountains, elements, ...) use Trends topic entities resolved from the Turkish label with an English type hint (e.g. Elma -> Apple [Fruit], Madrid -> capital, Brezilya -> Brazil national football team). Topics aggregate all languages; weak ones are retried worldwide (bridged). Topic and text values are never mixed in one list.
- Comparability: every batch = anchor + 4 terms. The anchor is a moderate term from the probe (smallest mean >= 15% of probe max). Terms with raw < 1.5 against it are re-measured against a weaker, well-measured secondary anchor (chain).
- "Too weak" = mean interest < 0.5 on the 0-100 batch scale against the anchor used. Such answers are unranked. A list needs >= 5 answers with signal, otherwise the question has no share (no yaygin/nadir modes).
- Shares are normalised relative search interest (ordering proxy for "what would most Turks answer"), not survey percentages.
- Engine/check: `engine.js` hasPop now accepts `share.real === true` and needs >= 5 positive entries (closed pools no longer need a full-length list). `tools/check.js` mirrors it.

## Coverage

- Questions: T2 (Trends) 16, A 5, B 1, no share 47.
- Answers with signal in T2 lists: tr 0, topic(TR) 345, en-TR 0, en-world 0, topic-world 114.
- No share: oyun_konsolu_01, prog_dili_01, video_oyunu_01, otomobil_markasi_01, havayolu_01, turk_filmi_01, film_01, turk_dizisi_01, sarki_01, super_lig_01, para_birimi_01, pixar_01, element_01, gezegen_01, osmanli_padisahi_01, cumhurbaskani_01, olimpiyat_sehri_01, icat_01, sinan_yapisi_01, ist_muze_01, ankara_ilce_01, turk_universitesi_01, antik_kent_tr_01, milli_park_tr_01, avrupa_kulubu_01, nba_takimi_01, f1_pilotu_01, spor_ekipmani_01, bilim_insani_01, insan_organi_01, degerli_tas_01, takimyildiz_01, turk_kebabi_01, peynir_cesidi_01, baharat_01, icecek_01, muzik_turu_01, turk_muzik_grubu_01, klasik_besteci_01, deniz_okyanus_01, dag_01, ada_01, antik_uygarlik_01, savas_antlasma_01, dunya_harikasi_01, dosya_uzantisi_01, bilgisayar_donanimi_01.

## Per question

| id | layer | mode | listed / candidates | tr / topic / en-TR / world | top 5 (%) | notes |
|--|--|--|--|--|--|--|
| ist_ilce_01 | T2 | tr:topic | 30/30 | 0/28/0/2 | Kadıköy 9.22, Esenyurt 6.83, Beylikdüzü 6.4, Maltepe 6.3, Beşiktaş 5.91 | 2 flagged answers (see Flagged answers) |
| tr_il_01 | T2 | tr:topic | 30/30 | 0/30/0/0 | İstanbul 20.75, Ankara 15.04, İzmir 9.62, Bursa 6.98, Antalya 5.98 |  |
| ulke_01 | T2 | mixed:topic | 30/30 | 0/30/0/30 | Türkiye 11.98, Amerika Birleşik Devletleri 10.16, Hindistan 7.12, Japonya 5.9, Birleşik Krallık 5.66 | 1 flagged answers (see Flagged answers) |
| baskent_01 | T2 | mixed:topic | 30/30 | 0/27/0/33 | Ankara 12.51, Paris 10.81, Londra 10.4, Roma 6.56, Berlin 6.04 | 4 flagged answers (see Flagged answers) |
| dunya_sehri_01 | T2 | global:topic | 25/25 | 0/0/0/25 | New York 12.71, Londra 9.68, Singapur 7.79, Hong Kong 7.64, Dubai 7.54 |  |
| corba_01 | A | source | 7/7 | 7/0/0/0 | Paça çorbası 26.59, Mercimek çorbası 22.45, Tarhana çorbası 15.6, Ezogelin çorbası 14.93, Yayla çorbası 8.31 | kaynak_A Areda Survey, 'Türkiye'de En Çok Sevilen Çorba' (question: en sevdiğiniz çorba ç (2022 (article 19 Jan 2022; fieldwork date not stated)).  |
| kahvaltilik_01 | T2 | tr:topic | 24/25 | 0/24/0/0 | çay 30.44, yumurta 18.88, ekmek 18.07, bal 9.2, helva 5.38 | no topic entity (unranked): bal-kaymak; 2 flagged answers (see Flagged answers) |
| tatli_01 | T2 | tr:topic | 22/25 | 0/23/0/0 | Çikolata 33.12, Çerez 25.78, Dondurma 15.72, Baklava 9.55, Sütlaç 3.9 | no topic entity (unranked): Bupyeon; 2 flagged answers (see Flagged answers) |
| meyve_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Limon 17.42, Elma 11.47, Üzüm 9.7, Muz 8.31, Karpuz 6.33 |  |
| sebze_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Patates 21.52, Domates 11.21, Soğan 9.38, Sarımsak 6.68, Nohut 6.35 |  |
| hayvan_01 | T2 | tr:topic | 24/25 | 0/24/0/0 | aslan 30.65, ayıgiller 29.03, Örümcek 16.19, fil 15.97, domuz 2.09 | no topic entity (unranked): Güney örümcek maymunu; 2 flagged answers (see Flagged answers) |
| meslek_01 | T2 | tr:topic | 19/25 | 0/19/0/0 | öğretmen 46.22, mühendis 23.18, şarkıcı 5.62, Aşçı 4.93, Berber 4.37 | no topic entity (unranked): pratisyen hekimlik, Elektrikçi, gazeteci, futbolcu, siyasetçi, bilim insanı; 6 flagged answers (see Flagged answers) |
| spor_dali_01 | T2 | tr:topic | 23/25 | 0/23/0/0 | basketbol 21.78, voleybol 18.85, satranç 10.18, Formula 1 9.63, tenis 7.81 | no topic entity (unranked): sanat, taekwondo; 4 flagged answers (see Flagged answers) |
| turk_markasi_01 | T2 | tr:topic | 24/25 | 0/25/0/0 | Türkiye Cumhuriyeti Ziraat Bankası 11.65, Türk Telekom 10.37, BİM 10.35, Garanti BBVA 9.28, Turkcell 7.63 | 2 flagged answers (see Flagged answers) |
| tarayici_01 | A | source | 6/6 | 6/0/0/0 | Google Chrome 79.39, Safari 13.21, Opera 2.57, Samsung Internet 2.4, Microsoft Edge 1.49 | kaynak_A StatCounter Global Stats, browser market share Turkey, all platforms (web-traffi (Oct 2026).  |
| isletim_sistemi_01 | A | source | 5/5 | 5/0/0/0 | Android 61.61, iOS 18.66, Windows 17.62, Linux 1.2, macOS 0.91 | kaynak_A StatCounter Global Stats, OS market share Turkey, all platforms (web-traffic bas (Oct 2026).  |
| oyun_konsolu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| prog_dili_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| sosyal_medya_01 | A | source | 6/6 | 6/0/0/0 | Facebook 67.56, Instagram 15.04, YouTube 10.94, X 4.74, Pinterest 1.23 | kaynak_A StatCounter Global Stats, social media share Turkey (referral-traffic based) (Oct 2026).  |
| video_oyunu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| telefon_markasi_01 | A | source | 5/5 | 5/0/0/0 | Apple 53.94, Samsung 21.28, Xiaomi 20, Oppo 2.76, Tecno Mobile 2.02 | kaynak_A StatCounter Global Stats, mobile vendor share Turkey (UA-based) (Oct 2026).  |
| otomobil_markasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| havayolu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| turk_filmi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| film_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| turk_dizisi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| sarki_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| super_lig_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| para_birimi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| pixar_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| element_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| gezegen_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| osmanli_padisahi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| cumhurbaskani_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| dk_sampiyon_01 | T2 | mixed:topic | 8/8 | 0/8/0/8 | İspanya 21.31, Arjantin 21.24, Brezilya 15.1, Fransa 14.88, İngiltere 13 |  |
| olimpiyat_sehri_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| icat_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| sinan_yapisi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| ist_muze_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| ankara_ilce_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| turk_universitesi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| antik_kent_tr_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| milli_park_tr_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| avrupa_kulubu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| nba_takimi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| f1_pilotu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| spor_ekipmani_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| bilim_insani_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| insan_organi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| degerli_tas_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| takimyildiz_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| turk_kebabi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| peynir_cesidi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| baharat_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| icecek_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| muzik_aleti_01 | T2 | tr:topic | 18/18 | 0/18/0/0 | Gitar 21.7, Bağlama 19.31, Piyano 18.22, Davul 7.83, Keman 6.75 |  |
| muzik_turu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| turk_muzik_grubu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| klasik_besteci_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| deniz_okyanus_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| nehir_01 | T2 | mixed:topic | 16/18 | 0/16/0/16 | Tuna 19.86, Nil 16.84, Ganj 14.26, Fırat 10.37, Kızılırmak 7.87 | no topic entity (unranked): Amazon, Ren; 4 flagged answers (see Flagged answers) |
| dag_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| ada_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| antik_uygarlik_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| savas_antlasma_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| dunya_harikasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| yapay_zeka_01 | B | source | 5/5 | 5/0/0/0 | ChatGPT 76.29, Gemini 15.91, Claude 3.11, Copilot 2.98, Perplexity 1.71 | kaynak_B StatCounter AI Chatbot Market Share - Turkey (all platforms) (2026 (June)). unmapped source names: Phind |
| dosya_uzantisi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| bilgisayar_donanimi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |

## Flagged answers (ambiguity detector)

Raw search-term values are never used: every answer is measured as a Trends topic entity of the pool type (pool Wikidata QID -> Knowledge Graph mid, else autocomplete with an English type hint, else Wikidata label search with the hint). Answers that cannot be resolved stay unranked. Logged in `v3/tools/harvest/96_doubts.json`.

- **ist_ilce_01**: Tuzla (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Kartal (tr: no measurable TR signal; worldwide value capped below the weakest TR answer)
- **ulke_01**: Türkiye (tr: dominance cap, 9.2x the runner-up, capped at 3x)
- **baskent_01**: Ottawa (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Canberra (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Yeni Delhi (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Ankara (tr: dominance cap, 31.6x the runner-up, capped at 3x)
- **kahvaltilik_01**: bal-kaymak (tr: no topic entity of the pool type, unranked (raw term not used)); tahin-pekmez (tr: entity "Tahini & Molasses [Food]" may be a different sense, check)
- **tatli_01**: Bupyeon (tr: no topic entity of the pool type, unranked (raw term not used)); Tatlı (tr: label equals the category word, its interest is the whole category; unranked)
- **hayvan_01**: Güney örümcek maymunu (tr: no topic entity of the pool type, unranked (raw term not used)); Babun (tr: entity "Huntsman spider [Animal]" may be a different sense, check)
- **meslek_01**: pratisyen hekimlik (tr: no topic entity of the pool type, unranked (raw term not used)); Elektrikçi (tr: no topic entity of the pool type, unranked (raw term not used)); gazeteci (tr: no topic entity of the pool type, unranked (raw term not used)); futbolcu (tr: no topic entity of the pool type, unranked (raw term not used)); siyasetçi (tr: no topic entity of the pool type, unranked (raw term not used)); bilim insanı (tr: no topic entity of the pool type, unranked (raw term not used))
- **spor_dali_01**: sanat (tr: no topic entity of the pool type, unranked (raw term not used)); Bilardo (tr: entity "Cue sports [Sports]" may be a different sense, check); taekwondo (tr: no topic entity of the pool type, unranked (raw term not used)); güreş (tr: entity "Professional wrestling [Sports]" may be a different sense, check)
- **turk_markasi_01**: ASELSAN (tr: entity "Aselsan [Arms manufacturers company]" may be a different sense, check); TUSAŞ (tr: entity "Turkish Aerospace Industries [Aerospace and defense company]" may be a different sense, check)
- **nehir_01**: Amazon (tr: no topic entity of the pool type, unranked (raw term not used)); Ren (tr: no topic entity of the pool type, unranked (raw term not used)); Amazon (global: no topic entity of the pool type, unranked (raw term not used)); Ren (global: no topic entity of the pool type, unranked (raw term not used))

Mode: PREVIEW (nothing applied)
