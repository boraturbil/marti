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

- Questions: T2 (Trends) 34, A 5, B 1, no share 29.
- Answers with signal in T2 lists: tr 0, topic(TR) 605, en-TR 0, en-world 0, topic-world 383.
- No share: sinan_yapisi_01, ist_muze_01, ankara_ilce_01, turk_universitesi_01, antik_kent_tr_01, milli_park_tr_01, avrupa_kulubu_01, nba_takimi_01, f1_pilotu_01, spor_ekipmani_01, bilim_insani_01, insan_organi_01, degerli_tas_01, takimyildiz_01, turk_kebabi_01, peynir_cesidi_01, baharat_01, icecek_01, muzik_turu_01, turk_muzik_grubu_01, klasik_besteci_01, deniz_okyanus_01, dag_01, ada_01, antik_uygarlik_01, savas_antlasma_01, dunya_harikasi_01, dosya_uzantisi_01, bilgisayar_donanimi_01.

## Per question

| id | layer | mode | listed / candidates | tr / topic / en-TR / world | top 5 (%) | notes |
|--|--|--|--|--|--|--|
| ist_ilce_01 | T2 | tr:topic | 30/30 | 0/28/0/2 | Kadıköy 9.22, Esenyurt 6.83, Beylikdüzü 6.4, Maltepe 6.3, Beşiktaş 5.91 | 2 flagged answers (see Flagged answers) |
| tr_il_01 | T2 | tr:topic | 30/30 | 0/30/0/0 | İstanbul 20.75, Ankara 15.04, İzmir 9.62, Bursa 6.98, Antalya 5.98 |  |
| ulke_01 | T2 | mixed:topic | 30/30 | 0/30/0/30 | Türkiye 11.98, Amerika Birleşik Devletleri 10.16, Hindistan 7.12, Japonya 5.9, Birleşik Krallık 5.66 | 1 flagged answers (see Flagged answers) |
| baskent_01 | T2 | mixed:topic | 30/30 | 0/27/0/33 | Ankara 12.51, Paris 10.81, Londra 10.4, Roma 6.56, Berlin 6.04 | 4 flagged answers (see Flagged answers) |
| dunya_sehri_01 | T2 | global:topic | 25/25 | 0/0/0/25 | New York 12.71, Londra 9.68, Singapur 7.79, Hong Kong 7.64, Dubai 7.54 |  |
| corba_01 | A | source | 7/7 | 7/0/0/0 | Paça çorbası 26.59, Mercimek çorbası 22.45, Tarhana çorbası 15.6, Ezogelin çorbası 14.93, Yayla çorbası 8.31 | kaynak_A Areda Survey, 'Türkiye'de En Çok Sevilen Çorba' (question: en sevdiğiniz çorba ç (2022 (article 19 Jan 2022; fieldwork date not stated)).  |
| kahvaltilik_01 | T2 | tr:topic | 21/25 | 0/21/0/0 | çay 22.38, yumurta 13.88, ekmek 13.39, domates 10.91, peynir 10.9 | no topic entity (unranked): yeşil zeytin, bal-kaymak, tereyağı, salatalık; 5 flagged answers (see Flagged answers) |
| tatli_01 | T2 | tr:topic | 22/25 | 0/23/0/0 | Çikolata 33.08, Çerez 25.76, Dondurma 15.71, Baklava 9.54, Sütlaç 3.89 | no topic entity (unranked): Bupyeon; 2 flagged answers (see Flagged answers) |
| meyve_01 | T2 | tr:topic | 24/25 | 0/24/0/0 | Limon 17.5, Elma 11.53, Üzüm 9.75, Muz 8.36, Karpuz 6.37 |  |
| sebze_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Patates 21.17, Domates 11.04, Soğan 9.24, Sarımsak 6.58, Nohut 6.25 |  |
| hayvan_01 | T2 | tr:topic | 24/25 | 0/24/0/0 | aslan 30.37, ayıgiller 28.77, Örümcek 16.04, fil 15.83, domuz 2.07 | no topic entity (unranked): Güney örümcek maymunu; 1 flagged answers (see Flagged answers) |
| meslek_01 | T2 | tr:topic | 18/25 | 0/18/0/0 | öğretmen 45.44, mühendis 22.79, şarkıcı 5.53, Aşçı 4.85, Berber 4.29 | no topic entity (unranked): pratisyen hekimlik, yazar, Elektrikçi, gazeteci, futbolcu, siyasetçi, bilim insanı; 7 flagged answers (see Flagged answers) |
| spor_dali_01 | T2 | tr:topic | 21/25 | 0/20/0/1 | futbol 29.26, basketbol 14.81, voleybol 13.31, satranç 6.92, Formula 1 6.69 | no topic entity (unranked): sanat, taekwondo, bisiklet sporu; 5 flagged answers (see Flagged answers) |
| turk_markasi_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Türkiye Cumhuriyeti Ziraat Bankası 11.6, Türk Telekom 10.33, BİM 10.32, Garanti BBVA 9.25, Turkcell 7.6 | 2 flagged answers (see Flagged answers) |
| tarayici_01 | A | source | 6/6 | 6/0/0/0 | Google Chrome 79.39, Safari 13.21, Opera 2.57, Samsung Internet 2.4, Microsoft Edge 1.49 | kaynak_A StatCounter Global Stats, browser market share Turkey, all platforms (web-traffi (Oct 2026).  |
| isletim_sistemi_01 | A | source | 5/5 | 5/0/0/0 | Android 61.61, iOS 18.66, Windows 17.62, Linux 1.2, macOS 0.91 | kaynak_A StatCounter Global Stats, OS market share Turkey, all platforms (web-traffic bas (Oct 2026).  |
| oyun_konsolu_01 | T2 | global:topic | 19/25 | 0/0/0/19 | Xbox One S 31.26, Xbox Series X ve Series S 31.11, Nintendo 3DS 31.11, PlayStation Portable 1.51, Wii 1.37 |  |
| prog_dili_01 | T2 | global:topic | 24/25 | 0/0/0/24 | Python 24.26, Java 13.52, JavaScript 12.53, C 9.4, SQL 9.36 |  |
| sosyal_medya_01 | A | source | 6/6 | 6/0/0/0 | Facebook 67.56, Instagram 15.04, YouTube 10.94, X 4.74, Pinterest 1.23 | kaynak_A StatCounter Global Stats, social media share Turkey (referral-traffic based) (Oct 2026).  |
| video_oyunu_01 | T2 | mixed:topic | 25/25 | 0/25/0/25 | Minecraft 28.52, Roblox 23.34, League of Legends 7.69, Valorant 7.52, Brawl Stars 6.2 |  |
| telefon_markasi_01 | A | source | 5/5 | 5/0/0/0 | Apple 53.94, Samsung 21.28, Xiaomi 20, Oppo 2.76, Tecno Mobile 2.02 | kaynak_A StatCounter Global Stats, mobile vendor share Turkey (UA-based) (Oct 2026).  |
| otomobil_markasi_01 | T2 | mixed:topic | 24/25 | 0/24/0/24 | Toyota 10.98, BMW 10.71, Mercedes 9.35, Honda 8.25, Volkswagen 6.48 |  |
| havayolu_01 | T2 | mixed:topic | 25/25 | 0/25/0/25 | Türk Hava Yolları 33.87, Pegasus Hava Yolları 21.6, AJet 10.51, Ryanair 4.06, Delta Air Lines 3.93 | 2 flagged answers (see Flagged answers) |
| turk_filmi_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Recep İvedik 18.72, Issız Adam 7.27, Organize İşler 7.11, G.O.R.A. 6.73, Kuru Otlar Üstüne 6.7 |  |
| film_01 | T2 | mixed:topic | 25/25 | 0/25/0/25 | Yıldızlararası 8.16, Titanik 7.79, Baba 6.25, Avatar 6.19, Oppenheimer 6 |  |
| turk_dizisi_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Kızılcık Şerbeti 18.52, Arka Sokaklar 10.94, Kurtlar Vadisi 8.13, Yalı Çapkını 7.96, Çukur 7.87 | 1 flagged answers (see Flagged answers) |
| sarki_01 | T2 | tr:topic | 24/25 | 0/24/0/0 | Gülümse 39.45, Bangaranga 13.16, Someone Like You 4.22, Summertime Sadness 3.74, Judas 3.42 | 2 flagged answers (see Flagged answers) |
| super_lig_01 | T2 | tr:topic | 16/18 | 0/16/0/0 | Beşiktaş 42.91, Trabzonspor 15.64, Amedspor 5.9, Samsunspor 5.17, Konyaspor 4.19 | no topic entity (unranked): Galatasaray, Fenerbahçe; 2 flagged answers (see Flagged answers) |
| para_birimi_01 | T2 | mixed:topic | 30/30 | 0/30/0/30 | Amerikan doları 29.83, Türk lirası 27.25, Euro 18.98, İngiliz sterlini 3.29, Hindistan rupisi 2.8 |  |
| pixar_01 | T2 | global:topic | 30/30 | 0/0/0/30 | Ters Yüz 13.08, Ters Yüz 2 13.07, Oyuncak Hikâyesi 12.07, Arabalar 8.06, Sevimli Canavarlar 6.09 | 1 flagged answers (see Flagged answers) |
| element_01 | T2 | global:topic | 30/30 | 0/0/0/30 | altın 30.54, magnezyum 10.19, gümüş 10.06, demir 7.94, alüminyum 5.15 | 1 flagged answers (see Flagged answers) |
| gezegen_01 | T2 | global:topic | 12/13 | 0/0/0/12 | Dünya 40.84, Mars 13.61, Jüpiter 9.5, Satürn 8.99, Venüs 8.89 | 1 flagged answers (see Flagged answers) |
| osmanli_padisahi_01 | T2 | tr:topic | 30/30 | 0/30/0/0 | II. Mehmed 27.84, Kanuni Sultan Süleyman 12.29, II. Abdülhamid 10.68, I. Selim 6.75, Osman Gazi 6.57 |  |
| cumhurbaskani_01 | T2 | tr:topic | 11/12 | 0/11/0/0 | Recep Tayyip Erdoğan 40.18, İsmet İnönü 13.39, Turgut Özal 11.4, Celâl Bayar 9.73, Süleyman Demirel 8.01 | no topic entity (unranked): Mustafa Kemal Atatürk; 2 flagged answers (see Flagged answers) |
| dk_sampiyon_01 | T2 | mixed:topic | 8/8 | 0/8/0/8 | İspanya 21.87, Arjantin 21.26, Brezilya 14.78, Fransa 14.34, İngiltere 13.01 |  |
| olimpiyat_sehri_01 | T2 | global:topic | 23/23 | 0/0/0/23 | Paris 12.35, Londra 12.12, Tokyo 7.19, Roma 7.03, Berlin 6.66 |  |
| icat_01 | T2 | tr:topic | 9/25 | 0/8/0/1 | Saat 50.49, madeni para 16.83, Çamaşır makinesi 13.76, tekerlek 8.54, kilit 6.68 | no topic entity (unranked): taş bıçak, ateş yakma, ot yatak, kemik iğne, ekmek, ip, kayık, kil fırın, obsidyen ayna, yelkenli, kamış kalem, ustura, sabun, sandalye, cam kap; 17 flagged answers (see Flagged answers) |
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
- **kahvaltilik_01**: yeşil zeytin (tr: no topic entity of the pool type, unranked (raw term not used)); bal-kaymak (tr: no topic entity of the pool type, unranked (raw term not used)); tereyağı (tr: no topic entity of the pool type, unranked (raw term not used)); tahin-pekmez (tr: entity "Tahini & Molasses [Food]" may be a different sense, check); salatalık (tr: no topic entity of the pool type, unranked (raw term not used))
- **tatli_01**: Bupyeon (tr: no topic entity of the pool type, unranked (raw term not used)); Tatlı (tr: label equals the category word, its interest is the whole category; unranked)
- **hayvan_01**: Güney örümcek maymunu (tr: no topic entity of the pool type, unranked (raw term not used))
- **meslek_01**: pratisyen hekimlik (tr: no topic entity of the pool type, unranked (raw term not used)); yazar (tr: no topic entity of the pool type, unranked (raw term not used)); Elektrikçi (tr: no topic entity of the pool type, unranked (raw term not used)); gazeteci (tr: no topic entity of the pool type, unranked (raw term not used)); futbolcu (tr: no topic entity of the pool type, unranked (raw term not used)); siyasetçi (tr: no topic entity of the pool type, unranked (raw term not used)); bilim insanı (tr: no topic entity of the pool type, unranked (raw term not used))
- **spor_dali_01**: sanat (tr: no topic entity of the pool type, unranked (raw term not used)); atletizm (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Bilardo (tr: entity "Cue sports [Sports]" may be a different sense, check); taekwondo (tr: no topic entity of the pool type, unranked (raw term not used)); bisiklet sporu (tr: no topic entity of the pool type, unranked (raw term not used))
- **turk_markasi_01**: ASELSAN (tr: entity "Aselsan [Arms manufacturers company]" may be a different sense, check); TUSAŞ (tr: entity "Turkish Aerospace Industries [Aerospace and defense company]" may be a different sense, check)
- **havayolu_01**: Türk Hava Yolları (tr: entity "Turkish Airlines [Airline]" may be a different sense, check); Türk Hava Yolları (global: entity "Turkish Airlines [Airline]" may be a different sense, check)
- **turk_dizisi_01**: Fatmagül'ün Suçu Ne? (tr: entity "What is Fatmagül's Fault? [Turkish television series]" may be a different sense, check)
- **sarki_01**: Dağlar Dağlar (tr: entity "Ses Verin Sesime Dağlar [Song by Sabahat Akkiraz]" may be a different sense, check); Gülümse (tr: dominance cap, 28.9x the runner-up, capped at 3x)
- **super_lig_01**: Galatasaray (tr: no topic entity of the pool type, unranked (raw term not used)); Fenerbahçe (tr: no topic entity of the pool type, unranked (raw term not used))
- **pixar_01**: Sevimli Canavarlar (global: entity "Monsters, Inc. [2001 film]" may be a different sense, check)
- **element_01**: altın (global: dominance cap, 4.0x the runner-up, capped at 3x)
- **gezegen_01**: Dünya (global: dominance cap, 10.0x the runner-up, capped at 3x)
- **cumhurbaskani_01**: Mustafa Kemal Atatürk (tr: no topic entity of the pool type, unranked (raw term not used)); Recep Tayyip Erdoğan (tr: dominance cap, 11.9x the runner-up, capped at 3x)
- **icat_01**: taş bıçak (tr: no topic entity of the pool type, unranked (raw term not used)); ateş yakma (tr: no topic entity of the pool type, unranked (raw term not used)); ot yatak (tr: no topic entity of the pool type, unranked (raw term not used)); kemik iğne (tr: no topic entity of the pool type, unranked (raw term not used)); çömlek (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); ekmek (tr: no topic entity of the pool type, unranked (raw term not used)); ip (tr: no topic entity of the pool type, unranked (raw term not used)); kayık (tr: no topic entity of the pool type, unranked (raw term not used)); kil fırın (tr: no topic entity of the pool type, unranked (raw term not used)); obsidyen ayna (tr: no topic entity of the pool type, unranked (raw term not used)); yelkenli (tr: no topic entity of the pool type, unranked (raw term not used)); kamış kalem (tr: no topic entity of the pool type, unranked (raw term not used)); ustura (tr: no topic entity of the pool type, unranked (raw term not used)); sabun (tr: no topic entity of the pool type, unranked (raw term not used)); sandalye (tr: no topic entity of the pool type, unranked (raw term not used)); cam kap (tr: no topic entity of the pool type, unranked (raw term not used)); Saat (tr: dominance cap, 9.1x the runner-up, capped at 3x)
- **nehir_01**: Amazon (tr: no topic entity of the pool type, unranked (raw term not used)); Ren (tr: no topic entity of the pool type, unranked (raw term not used)); Amazon (global: no topic entity of the pool type, unranked (raw term not used)); Ren (global: no topic entity of the pool type, unranked (raw term not used))

Mode: APPLIED to data/q_demo*.js and data/share/*
