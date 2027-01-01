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

- Questions: T2 (Trends) 76, A 5, B 1, no share 123.
- Answers with signal in T2 lists: tr 0, topic(TR) 1517, en-TR 0, en-world 0, topic-world 415.
- No share: sinan_yapisi_01, ist_muze_01, ankara_ilce_01, turk_universitesi_01, antik_kent_tr_01, milli_park_tr_01, avrupa_kulubu_01, nba_takimi_01, f1_pilotu_01, spor_ekipmani_01, bilim_insani_01, insan_organi_01, degerli_tas_01, turk_kebabi_01, peynir_cesidi_01, baharat_01, icecek_01, muzik_turu_01, turk_muzik_grubu_01, klasik_besteci_01, deniz_okyanus_01, dag_01, ada_01, antik_uygarlik_01, savas_antlasma_01, dunya_harikasi_01, dosya_uzantisi_01, bilgisayar_donanimi_01, tr_gazete_01, tr_tv_kanali_01, tr_banka_01, cikolata_markasi_01, spor_markasi_01, uygulama_01, web_sitesi_01, teknoloji_sirketi_01, bilgisayar_markasi_01, yazilim_01, elektronik_markasi_01, fast_food_01, moda_markasi_01, gazli_icecek_01, motosiklet_markasi_01, saat_markasi_01, kozmetik_markasi_01, oyuncak_markasi_01, disney_filmi_01, marvel_filmi_01, oscar_filmi_01, anime_01, yabanci_dizi_01, super_kahraman_01, kutu_oyunu_01, dunya_muzesi_01, eurovision_tr_01, tablo_01, dunya_romani_01, tr_romani_01, tr_havalimani_01, dinozor_01, vitamin_01, tr_oyuncu_01, tr_halk_oyunu_01, filozof_01, ressam_01, kasif_01, muharebe_01, yunan_tanri_01, dunya_yazari_01, tr_futbolcu_01, tr_olimpiyat_01, futbolcu_01, tenisci_01, nba_oyuncusu_01, ballon_dor_01, f1_takimi_01, sl_sampiyon_01, stadyum_01, alisveris_sitesi_01, mesajlasma_01, yemek_uygulamasi_01, kahve_zinciri_01, otel_zinciri_01, polisiye_dizi_01, komedi_dizisi_01, animasyon_filmi_01, korku_filmi_01, biyografi_filmi_01, tv_yarismasi_01, cocuk_kitabi_01, oto_modeli_01, yabanci_grup_01, nisanci_oyunu_01, strateji_oyunu_01, spor_oyunu_01, spor_turnuvasi_01, devlet_01, bilim_kurgu_filmi_01, ask_filmi_01, muzikal_film_01, soygun_filmi_01, hapishane_filmi_01, film_serisi_01, cizgi_dizi_01, rpg_oyunu_01, dovus_oyunu_01, insa_oyunu_01, mario_oyunu_01, dondurma_markasi_01, pizza_zinciri_01, parfum_markasi_01, giyim_magazasi_01, operator_01, canta_markasi_01, asci_01, dovuscu_01, komedyen_01, manken_01, yabanci_oyuncu_01, bilimsel_kesif_01, tarihi_olay_01, kale_sur_01, bulut_depolama_01.

## Per question

| id | layer | mode | listed / candidates | tr / topic / en-TR / world | top 5 (%) | notes |
|--|--|--|--|--|--|--|
| ist_ilce_01 | T2 | tr:topic | 30/30 | 0/30/0/0 | Kadıköy 8.21, Esenyurt 6.09, Kartal 5.73, Beylikdüzü 5.71, Maltepe 5.65 |  |
| tr_il_01 | T2 | tr:topic | 30/30 | 0/30/0/0 | İstanbul 20.75, Ankara 15.04, İzmir 9.62, Bursa 6.98, Antalya 5.98 |  |
| ulke_01 | T2 | mixed:topic | 30/30 | 0/30/0/30 | Türkiye 11.98, Amerika Birleşik Devletleri 10.16, Hindistan 7.12, Japonya 5.9, Birleşik Krallık 5.66 | 1 flagged answers (see Flagged answers) |
| baskent_01 | T2 | mixed:topic | 30/30 | 0/27/0/33 | Ankara 12.51, Paris 10.81, Londra 10.4, Roma 6.56, Berlin 6.04 | 4 flagged answers (see Flagged answers) |
| dunya_sehri_01 | T2 | global:topic | 25/25 | 0/0/0/25 | New York 12.71, Londra 9.68, Singapur 7.79, Hong Kong 7.64, Dubai 7.54 |  |
| corba_01 | A | source | 7/7 | 7/0/0/0 | Paça çorbası 26.59, Mercimek çorbası 22.45, Tarhana çorbası 15.6, Ezogelin çorbası 14.93, Yayla çorbası 8.31 | kaynak_A Areda Survey, 'Türkiye'de En Çok Sevilen Çorba' (question: en sevdiğiniz çorba ç (2022 (article 19 Jan 2022; fieldwork date not stated)).  |
| kahvaltilik_01 | T2 | tr:topic | 17/25 | 0/17/0/0 | çay 28.67, yumurta 17.78, ekmek 17.15, bal 8.68, zeytin 7.76 | no topic entity (unranked): yeşil zeytin, bal-kaymak, tereyağı, salatalık; 9 flagged answers (see Flagged answers) |
| tatli_01 | T2 | tr:topic | 20/25 | 0/20/0/0 | Çikolata 44.86, Dondurma 21.31, Baklava 12.94, Sütlaç 5.28, Tiramisu 5.28 | no topic entity (unranked): Bupyeon; 4 flagged answers (see Flagged answers) |
| meyve_01 | T2 | tr:topic | 30/32 | 0/30/0/0 | Limon 15.05, Elma 9.81, Üzüm 8.43, Muz 7.28, Karpuz 5.45 | 2 flagged answers (see Flagged answers) |
| sebze_01 | T2 | tr:topic | 25/32 | 0/25/0/0 | Patates 19.75, Domates 10.49, Soğan 8.65, Sarımsak 6.18, Fasulye 6.02 | no topic entity (unranked): Mantar; 6 flagged answers (see Flagged answers) |
| hayvan_01 | T2 | tr:topic | 29/32 | 0/29/0/0 | Kedi 20.99, Köpek 13.74, Balık 13.5, Tavuk 12.66, Kuş 8.34 | no topic entity (unranked): At; 3 flagged answers (see Flagged answers) |
| meslek_01 | T2 | tr:topic | 15/25 | 0/15/0/0 | öğretmen 46.65, mühendis 23.4, şarkıcı 5.67, Aşçı 4.98, Berber 4.41 | no topic entity (unranked): pratisyen hekimlik, yazar, Elektrikçi, gazeteci, futbolcu, siyasetçi, bilim insanı; 10 flagged answers (see Flagged answers) |
| spor_dali_01 | T2 | tr:topic | 22/25 | 0/20/0/2 | futbol 29.07, basketbol 14.7, voleybol 13.21, satranç 6.88, Formula 1 6.65 | no topic entity (unranked): taekwondo, bisiklet sporu; 5 flagged answers (see Flagged answers) |
| turk_markasi_01 | T2 | tr:topic | 24/25 | 0/24/0/0 | Türkiye Cumhuriyeti Ziraat Bankası 11.65, Türk Telekom 10.37, BİM 10.35, Garanti BBVA 9.28, Turkcell 7.63 | 3 flagged answers (see Flagged answers) |
| tarayici_01 | A | source | 6/6 | 6/0/0/0 | Google Chrome 79.39, Safari 13.21, Opera 2.57, Samsung Internet 2.4, Microsoft Edge 1.49 | kaynak_A StatCounter Global Stats, browser market share Turkey, all platforms (web-traffi (Oct 2026).  |
| isletim_sistemi_01 | A | source | 5/5 | 5/0/0/0 | Android 61.61, iOS 18.66, Windows 17.62, Linux 1.2, macOS 0.91 | kaynak_A StatCounter Global Stats, OS market share Turkey, all platforms (web-traffic bas (Oct 2026).  |
| oyun_konsolu_01 | T2 | global:topic | 19/25 | 0/0/0/19 | Xbox One S 31.26, Xbox Series X ve Series S 31.11, Nintendo 3DS 31.11, PlayStation Portable 1.51, Wii 1.37 |  |
| prog_dili_01 | T2 | global:topic | 24/25 | 0/0/0/24 | Python 24.26, Java 13.52, JavaScript 12.53, C 9.4, SQL 9.36 |  |
| sosyal_medya_01 | A | source | 6/6 | 6/0/0/0 | Facebook 67.56, Instagram 15.04, YouTube 10.94, X 4.74, Pinterest 1.23 | kaynak_A StatCounter Global Stats, social media share Turkey (referral-traffic based) (Oct 2026).  |
| video_oyunu_01 | T2 | mixed:topic | 21/25 | 0/21/0/21 | Minecraft 30.04, Roblox 24.58, League of Legends 8.06, Valorant 7.86, Brawl Stars 6.47 | 8 flagged answers (see Flagged answers) |
| telefon_markasi_01 | A | source | 5/5 | 5/0/0/0 | Apple 53.94, Samsung 21.28, Xiaomi 20, Oppo 2.76, Tecno Mobile 2.02 | kaynak_A StatCounter Global Stats, mobile vendor share Turkey (UA-based) (Oct 2026).  |
| otomobil_markasi_01 | T2 | mixed:topic | 24/25 | 0/24/0/24 | Toyota 10.98, BMW 10.71, Mercedes 9.35, Honda 8.25, Volkswagen 6.48 |  |
| havayolu_01 | T2 | mixed:topic | 25/25 | 0/14/0/35 | Türk Hava Yolları 39.54, Pegasus Hava Yolları 25.14, Ryanair 4.12, Delta Air Lines 4.02, American Airlines 3.6 | 12 flagged answers (see Flagged answers) |
| turk_filmi_01 | T2 | tr:topic | 24/25 | 0/24/0/0 | Recep İvedik 18.8, Issız Adam 7.3, Organize İşler 7.13, G.O.R.A. 6.75, Kuru Otlar Üstüne 6.72 | 1 flagged answers (see Flagged answers) |
| film_01 | T2 | mixed:topic | 23/25 | 0/23/0/23 | Yıldızlararası 8.47, Titanik 8.09, Baba 6.48, Avatar 6.42, Oppenheimer 6.24 | 4 flagged answers (see Flagged answers) |
| turk_dizisi_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Kızılcık Şerbeti 18.52, Arka Sokaklar 10.94, Kurtlar Vadisi 8.13, Yalı Çapkını 7.96, Çukur 7.87 | 1 flagged answers (see Flagged answers) |
| sarki_01 | T2 | tr:topic | 21/25 | 0/21/0/0 | Bangaranga 22.49, Someone Like You 7.5, Summertime Sadness 6.64, Judas 6.09, Lose Yourself 5.1 | 5 flagged answers (see Flagged answers) |
| super_lig_01 | T2 | tr:topic | 16/18 | 0/16/0/0 | Beşiktaş 42.91, Trabzonspor 15.64, Amedspor 5.9, Samsunspor 5.17, Konyaspor 4.19 | no topic entity (unranked): Galatasaray, Fenerbahçe; 2 flagged answers (see Flagged answers) |
| para_birimi_01 | T2 | mixed:topic | 30/30 | 0/30/0/30 | Amerikan doları 29.83, Türk lirası 27.25, Euro 18.98, İngiliz sterlini 3.29, Hindistan rupisi 2.8 |  |
| pixar_01 | T2 | global:topic | 26/30 | 0/0/0/26 | Ters Yüz 15.9, Oyuncak Hikâyesi 14.68, Arabalar 9.81, Sevimli Canavarlar 7.41, Coco 6.27 | 5 flagged answers (see Flagged answers) |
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
| tr_gazete_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| tr_tv_kanali_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| tr_banka_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| market_zinciri_01 | T2 | tr:topic | 15/25 | 0/13/0/2 | BİM 30.88, A101 26.94, Migros 19.6, ŞOK 12.67, CarrefourSA 4.52 | no topic entity (unranked): Pehlivanoğlu, File Market, DiaSA, Hakmar, Onur Market, Kim Market, Çağrı Market, Happy Center; 10 flagged answers (see Flagged answers) |
| makarna_01 | T2 | tr:topic | 24/25 | 0/23/0/1 | Noodle 20.78, Lazanya 14.43, Arpa şehriye 10.22, Spagetti 7.39, Kuskus 6.42 | 2 flagged answers (see Flagged answers) |
| kahve_cesidi_01 | T2 | tr:topic | 25/25 | 0/24/0/1 | Türk kahvesi 20.5, Espresso 18.33, Latte 16.12, Soğuk kahve 10.12, Cappuccino 9.55 | 1 flagged answers (see Flagged answers) |
| ekmek_hamur_01 | T2 | tr:topic | 24/25 | 0/24/0/0 | Somun ekmek 34.41, Börek 19.86, Pankek 10.84, Mantı 8.48, Waffle 8.18 |  |
| dunya_yemegi_01 | T2 | tr:topic | 24/25 | 0/24/0/0 | Pizza 46.27, Hamburger 20.18, Suşi 8.28, Lazanya 5.09, Taco 3.11 |  |
| kuruyemis_01 | T2 | tr:topic | 19/25 | 0/19/0/0 | Fındık 19.88, Badem 15.44, Hurma 10.96, Kestane 10.61, Antep fıstığı 10.6 | 6 flagged answers (see Flagged answers) |
| sos_01 | T2 | tr:topic | 22/25 | 0/22/0/0 | Beşamel sos 20.44, Pesto 13.95, Mayonez 12.91, Hardal 11.76, Ketçap 9.12 | 3 flagged answers (see Flagged answers) |
| zeytinyagli_01 | T2 | tr:topic | 24/25 | 0/24/0/0 | Zeytinyağlı kuru fasulye pilaki 14.3, Zeytinyağlı ıspanak 11.98, Zeytinyağlı karnabahar 10.65, Zeytinyağlı mantar 10.07, Zeytinyağlı enginar 7.38 |  |
| meze_01 | T2 | tr:topic | 20/25 | 0/20/0/0 | Çiğ köfte 35.61, İçli köfte 15.7, Biber dolması 9.72, Havuç tarator 6.37, Rus salatası 4.5 | 4 flagged answers (see Flagged answers) |
| bakliyat_01 | T2 | tr:topic | 20/25 | 0/20/0/0 | Kırmızı mercimek 33.4, Nohut 20.83, Kuru fasulye 13.09, Çalı fasulyesi 8.76, Bezelye 8.7 | 3 flagged answers (see Flagged answers) |
| cikolata_markasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| spor_markasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| uygulama_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| web_sitesi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| teknoloji_sirketi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| bilgisayar_markasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| yazilim_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| elektronik_markasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| fast_food_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| moda_markasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| gazli_icecek_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| motosiklet_markasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| saat_markasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| kozmetik_markasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| oyuncak_markasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| disney_filmi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| marvel_filmi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| oscar_filmi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| anime_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| yabanci_dizi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| super_kahraman_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| kutu_oyunu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| dunya_muzesi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| eurovision_tr_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| tablo_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| dunya_romani_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| tr_romani_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| tr_havalimani_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| tr_unesco_01 | T2 | tr:topic | 22/22 | 0/22/0/0 | Safranbolu 28.45, Efes 13.52, Göreme Millî Parkı ve Kapadokya 11.61, Göbeklitepe 9.94, Nemrut Dağı 5.69 |  |
| cizgi_karakter_01 | T2 | tr:topic | 24/25 | 0/24/0/0 | Maşa ve Koca Ayı 16.59, Hello Kitty 16.4, Batman 11.87, Superman 7.41, Pikachu 7.4 |  |
| oyun_karakteri_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Pikachu 30.85, Kirpi Sonic 20.04, Lara Croft 5.77, Kirpi Shadow 5.67, Angry Birds 5.28 |  |
| hp_karakter_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Lord Voldemort 13.99, Hermione Granger 10.12, Albus Dumbledore 8.65, Severus Snape 8.01, Draco Malfoy 7.8 |  |
| masal_01 | T2 | tr:topic | 25/25 | 0/24/0/1 | Külkedisi 15.48, Pamuk Prenses ve Yedi Cüceler 15.44, Kırmızı Başlıklı Kız 11.04, Rapunzel 10.37, Binbir Gece Masalları 4.79 | 1 flagged answers (see Flagged answers) |
| dans_01 | T2 | tr:topic | 10/25 | 0/4/0/6 | Tango 29.15, Bale 18.49, Oryantal dans 10.01, Breakdance 8.67, Flamenko 7.76 | 6 flagged answers (see Flagged answers) |
| yabanci_sarkici_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Michael Jackson 11.26, Taylor Swift 9.98, Shakira 8.93, Rihanna 8.53, Eminem 8.4 |  |
| yonetmen_01 | T2 | tr:topic | 20/25 | 0/20/0/0 | Quentin Tarantino 14.4, Charlie Chaplin 13.34, Clint Eastwood 10.18, Stanley Kubrick 9.18, David Lynch 7.59 | 5 flagged answers (see Flagged answers) |
| col_01 | T2 | tr:topic | 24/25 | 0/21/0/3 | Arabistan Çölü 22.26, Karakum Çölü 14.27, Sahra 10.45, Gobi Çölü 4.57, Suriye Çölü 4.21 | 4 flagged answers (see Flagged answers) |
| yanardag_01 | T2 | tr:topic | 25/25 | 0/24/0/1 | Ağrı Dağı 29.04, Santorini 28.74, Etna Yanardağı 8.02, Fuji Dağı 4.81, Olympus Mons 3.43 | 1 flagged answers (see Flagged answers) |
| gol_01 | T2 | tr:topic | 25/25 | 0/23/0/2 | Van Gölü 28.35, Hazar Denizi 9.45, Como Gölü 7.56, Titikaka Gölü 7.37, Lut Gölü 6.81 | 3 flagged answers (see Flagged answers) |
| selale_01 | T2 | tr:topic | 25/25 | 0/14/0/11 | Niagara Şelalesi 15.42, Angel Şelalesi 10.85, Iguazú Şelalesi 7.55, Gullfoss 7.44, Goðafoss 7.39 | 11 flagged answers (see Flagged answers) |
| dil_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Türkçe 61.67, İngilizce 21.85, Arapça 4, Rusça 2.68, Almanca 2.3 |  |
| kus_01 | T2 | tr:topic | 25/25 | 0/24/0/1 | Tavuk 43.1, Papağan 14.37, Kartal 9.32, Penguen 5.9, Baykuş 5.84 | 2 flagged answers (see Flagged answers) |
| kopek_irki_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Kaniş 17.63, Pomeranian 11.19, Doberman 8.23, Golden Retriever 7.81, Buldog 7.63 |  |
| kedi_irki_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | British Shorthair 29.43, Scottish Fold 17.32, Fars kedisi 8.27, Siyam kedisi 6.73, Maine Coon 5.98 |  |
| balik_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Somon 21.71, Köpek balığı 20.3, Levrek 9.29, Alabalık 6.96, Beta 6.53 |  |
| bocek_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Karınca 26.6, Bit 17.32, Sivrisinek 12.21, Pire 11.47, Çekirge 5.09 |  |
| cicek_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Gül 28.35, Manolya 9.44, Orkide 8.4, Lavanta 7.48, Safran 6.35 | 1 flagged answers (see Flagged answers) |
| agac_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Limon 17.34, Zeytin 13.4, Elma 11.34, Muz 8.27, Badem 6.99 |  |
| dinozor_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| vitamin_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| olcu_birimi_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Gün 23.49, Gram 21.04, Kilometre 16.68, Ay 7.58, Kilogram 6.9 |  |
| burc_01 | T2 | tr:topic | 12/12 | 0/12/0/0 | Akrep 9.7, Boğa 9.18, Oğlak 9.18, Kova 9.01, Başak 8.77 |  |
| ulasim_araci_01 | T2 | tr:topic | 25/25 | 0/23/0/2 | Otomobil 36.75, Otobüs 15.98, Uçak 12.48, Motosiklet 7.87, Tren 4.12 | 2 flagged answers (see Flagged answers) |
| izmir_ilce_01 | T2 | tr:topic | 30/30 | 0/30/0/0 | Buca 10.19, Çeşme 9.01, Karşıyaka 7.24, Bornova 5.09, Çiğli 4.75 |  |
| antalya_ilce_01 | T2 | tr:topic | 19/19 | 0/19/0/0 | Alanya 34.56, Manavgat 15.36, Kemer 7.58, Kaş 6.63, Kepez 5.98 |  |
| bursa_ilce_01 | T2 | tr:topic | 17/17 | 0/17/0/0 | İnegöl 23.51, Nilüfer 13.59, Gemlik 11.76, Osmangazi 10.22, Yıldırım 7.3 |  |
| ist_semti_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Taksim 21.1, Nişantaşı 12.86, Karaköy 11.63, Eminönü 11.27, Maslak 9.14 |  |
| tr_golu_01 | T2 | tr:topic | 25/25 | 0/25/0/0 | Abant Gölü 15.51, Van Gölü 14.32, Uzungöl 13.11, Salda Gölü 10.03, Tuz Gölü 9.3 |  |
| tr_basbakan_01 | T2 | tr:topic | 27/27 | 0/26/0/1 | Recep Tayyip Erdoğan 26.12, İsmet İnönü 8.71, Necmettin Erbakan 8.48, Turgut Özal 7.47, Adnan Menderes 7.38 | 2 flagged answers (see Flagged answers) |
| tr_sairi_01 | T2 | tr:topic | 23/25 | 0/23/0/0 | Mevlânâ 16.19, Yunus Emre 12.24, Mehmet Âkif Ersoy 11.9, Nazım Hikmet 9.75, Necip Fazıl Kısakürek 6.16 | 2 flagged answers (see Flagged answers) |
| tr_sarkici_01 | T2 | tr:topic | 25/25 | 0/24/0/1 | İbrahim Tatlıses 10.79, Ferdi Tayfur 10.11, Sezen Aksu 9.73, Ahmet Kaya 9.57, Tarkan 8.57 | 1 flagged answers (see Flagged answers) |
| tr_oyuncu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| tr_halk_oyunu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| filozof_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| ressam_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| kasif_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| muharebe_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| yunan_tanri_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| dunya_yazari_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| tr_futbolcu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| tr_olimpiyat_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| futbolcu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| tenisci_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| nba_oyuncusu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| ballon_dor_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| f1_takimi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| sl_sampiyon_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| dk_ev_sahibi_01 | T2 | tr:topic | 19/19 | 0/19/0/0 | Amerika Birleşik Devletleri 16.76, Almanya 14.46, Japonya 10.52, Rusya 9.14, Fransa 9.03 |  |
| stadyum_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| alisveris_sitesi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| mesajlasma_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| yemek_uygulamasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| kahve_zinciri_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| otel_zinciri_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| polisiye_dizi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| komedi_dizisi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| animasyon_filmi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| korku_filmi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| biyografi_filmi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| tv_yarismasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| cocuk_kitabi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| oto_modeli_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| yabanci_grup_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| nisanci_oyunu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| strateji_oyunu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| spor_oyunu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| spor_turnuvasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| devlet_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| bilim_kurgu_filmi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| ask_filmi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| muzikal_film_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| soygun_filmi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| hapishane_filmi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| film_serisi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| cizgi_dizi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| rpg_oyunu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| dovus_oyunu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| insa_oyunu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| mario_oyunu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| dondurma_markasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| pizza_zinciri_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| parfum_markasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| giyim_magazasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| operator_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| canta_markasi_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| asci_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| dovuscu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| komedyen_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| manken_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| yabanci_oyuncu_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| bilimsel_kesif_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| tarihi_olay_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| kale_sur_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |
| bulut_depolama_01 | NONE | - | 0/0 | 0/0/0/0 | - | not fetched (trends_v2 missing) |

## Flagged answers (ambiguity detector)

Raw search-term values are never used: every answer is measured as a Trends topic entity of the pool type (pool Wikidata QID -> Knowledge Graph mid, else autocomplete with an English type hint, else Wikidata label search with the hint). Answers that cannot be resolved stay unranked. Logged in `v3/tools/harvest/96_doubts.json`.

- **tr_sairi_01**: II. Mehmed (share_drop.json: topic is not this answer, unranked); Bülent Ecevit (share_drop.json: topic is not this answer, unranked)
- **yonetmen_01**: Andy Warhol (share_drop.json: topic is not this answer, unranked); Jackie Chan (share_drop.json: topic is not this answer, unranked); George Clooney (share_drop.json: topic is not this answer, unranked); Sylvester Stallone (share_drop.json: topic is not this answer, unranked); Mel Gibson (share_drop.json: topic is not this answer, unranked)
- **makarna_01**: Soba (share_drop.json: topic is not this answer, unranked); Orecchiette (tr: no measurable TR signal; worldwide value capped below the weakest TR answer)
- **meze_01**: Atom (share_drop.json: topic is not this answer, unranked); Yoğurtlu semizotu (share_drop.json: topic is not this answer, unranked); Levrek marin (share_drop.json: topic is not this answer, unranked); Hamsi marin (share_drop.json: topic is not this answer, unranked)
- **sos_01**: Karamel sosu (share_drop.json: topic is not this answer, unranked); Tahin sos (share_drop.json: topic is not this answer, unranked); Trüf sosu (share_drop.json: topic is not this answer, unranked)
- **kuruyemis_01**: Karpuz çekirdeği (share_drop.json: topic is not this answer, unranked); Kuru ananas (share_drop.json: topic is not this answer, unranked); Kuru mango (share_drop.json: topic is not this answer, unranked); Kuru yaban mersini (share_drop.json: topic is not this answer, unranked); Kavun çekirdeği (share_drop.json: topic is not this answer, unranked); Hindistan cevizi cipsi (share_drop.json: topic is not this answer, unranked)
- **col_01**: Antarktika (share_drop.json: topic is not this answer, unranked); Libya Çölü (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Kevir Çölü (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Patagonya Çölü (tr: no measurable TR signal; worldwide value capped below the weakest TR answer)
- **tatli_01**: Tatlı (share_drop.json: topic is not this answer, unranked); Çerez (share_drop.json: topic is not this answer, unranked); Kompot (share_drop.json: topic is not this answer, unranked); Bupyeon (tr: no topic entity of the pool type, unranked (raw term not used))
- **meyve_01**: Vişne (share_drop.json: topic is not this answer, unranked); Hurma (share_drop.json: topic is not this answer, unranked)
- **sebze_01**: Biber (share_drop.json: topic is not this answer, unranked); Patlıcan (share_drop.json: topic is not this answer, unranked); Kabak (share_drop.json: topic is not this answer, unranked); Roka (share_drop.json: topic is not this answer, unranked); Yeşil fasulye (share_drop.json: topic is not this answer, unranked); Mantar (tr: no topic entity of the pool type, unranked (raw term not used))
- **hayvan_01**: Kelebek (share_drop.json: topic is not this answer, unranked); Deve (share_drop.json: topic is not this answer, unranked); At (tr: no topic entity of the pool type, unranked (raw term not used))
- **turk_markasi_01**: Paşabahçe (share_drop.json: topic is not this answer, unranked); ASELSAN (tr: entity "Aselsan [Arms manufacturers company]" may be a different sense, check); TUSAŞ (tr: entity "Turkish Aerospace Industries [Aerospace and defense company]" may be a different sense, check)
- **bakliyat_01**: Şeker fasulye (share_drop.json: topic is not this answer, unranked); Yeşil mercimek (share_drop.json: topic is not this answer, unranked); Meksika fasulyesi (share_drop.json: topic is not this answer, unranked)
- **meslek_01**: oyuncu (share_drop.json: topic is not this answer, unranked); pilot (share_drop.json: topic is not this answer, unranked); itfaiye (share_drop.json: topic is not this answer, unranked); pratisyen hekimlik (tr: no topic entity of the pool type, unranked (raw term not used)); yazar (tr: no topic entity of the pool type, unranked (raw term not used)); Elektrikçi (tr: no topic entity of the pool type, unranked (raw term not used)); gazeteci (tr: no topic entity of the pool type, unranked (raw term not used)); futbolcu (tr: no topic entity of the pool type, unranked (raw term not used)); siyasetçi (tr: no topic entity of the pool type, unranked (raw term not used)); bilim insanı (tr: no topic entity of the pool type, unranked (raw term not used))
- **film_01**: Terminatör (share_drop.json: topic is not this answer, unranked); Joker (share_drop.json: topic is not this answer, unranked); Terminatör (share_drop.json: topic is not this answer, unranked); Joker (share_drop.json: topic is not this answer, unranked)
- **pixar_01**: Soul (share_drop.json: topic is not this answer, unranked); Ters Yüz 2 (share_drop.json: topic is not this answer, unranked); İnanılmaz Aile 2 (share_drop.json: topic is not this answer, unranked); Kırmızı (share_drop.json: topic is not this answer, unranked); Sevimli Canavarlar (global: entity "Monsters, Inc. [2001 film]" may be a different sense, check)
- **turk_filmi_01**: Yol (share_drop.json: topic is not this answer, unranked)
- **video_oyunu_01**: Grand Theft Auto V (share_drop.json: topic is not this answer, unranked); The Sims (share_drop.json: topic is not this answer, unranked); Assassin's Creed (share_drop.json: topic is not this answer, unranked); God of War (share_drop.json: topic is not this answer, unranked); Grand Theft Auto V (share_drop.json: topic is not this answer, unranked); The Sims (share_drop.json: topic is not this answer, unranked); Assassin's Creed (share_drop.json: topic is not this answer, unranked); God of War (share_drop.json: topic is not this answer, unranked)
- **sarki_01**: Gülümse (share_drop.json: topic is not this answer, unranked); Dağlar Dağlar (share_drop.json: topic is not this answer, unranked); Happy (share_drop.json: topic is not this answer, unranked); Dağlar Dağlar (tr: entity "Ses Verin Sesime Dağlar [Song by Sabahat Akkiraz]" may be a different sense, check); Bangaranga (tr: dominance cap, 3.1x the runner-up, capped at 3x)
- **kahvaltilik_01**: peynir (share_drop.json: topic is not this answer, unranked); beyaz peynir (share_drop.json: topic is not this answer, unranked); siyah zeytin (share_drop.json: topic is not this answer, unranked); domates (share_drop.json: topic is not this answer, unranked); yeşil zeytin (tr: no topic entity of the pool type, unranked (raw term not used)); bal-kaymak (tr: no topic entity of the pool type, unranked (raw term not used)); tereyağı (tr: no topic entity of the pool type, unranked (raw term not used)); tahin-pekmez (tr: entity "Tahini & Molasses [Food]" may be a different sense, check); salatalık (tr: no topic entity of the pool type, unranked (raw term not used))
- **ulke_01**: Türkiye (tr: dominance cap, 9.2x the runner-up, capped at 3x)
- **baskent_01**: Ottawa (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Canberra (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Yeni Delhi (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Ankara (tr: dominance cap, 31.6x the runner-up, capped at 3x)
- **spor_dali_01**: atletizm (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Bilardo (tr: entity "Cue sports [Sports]" may be a different sense, check); taekwondo (tr: no topic entity of the pool type, unranked (raw term not used)); alpinizm (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); bisiklet sporu (tr: no topic entity of the pool type, unranked (raw term not used))
- **havayolu_01**: Türk Hava Yolları (tr: entity "Turkish Airlines [Airline]" may be a different sense, check); Air France (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); VietJet Air (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); United Airlines (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Norwegian (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); American Airlines (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Qantas (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Air Canada (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Malaysia Airlines (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Austrian Airlines (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Singapore Airlines (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Türk Hava Yolları (global: entity "Turkish Airlines [Airline]" may be a different sense, check)
- **turk_dizisi_01**: Fatmagül'ün Suçu Ne? (tr: entity "What is Fatmagül's Fault? [Turkish television series]" may be a different sense, check)
- **super_lig_01**: Galatasaray (tr: no topic entity of the pool type, unranked (raw term not used)); Fenerbahçe (tr: no topic entity of the pool type, unranked (raw term not used))
- **element_01**: altın (global: dominance cap, 4.0x the runner-up, capped at 3x)
- **gezegen_01**: Dünya (global: dominance cap, 10.0x the runner-up, capped at 3x)
- **cumhurbaskani_01**: Mustafa Kemal Atatürk (tr: no topic entity of the pool type, unranked (raw term not used)); Recep Tayyip Erdoğan (tr: dominance cap, 11.9x the runner-up, capped at 3x)
- **icat_01**: taş bıçak (tr: no topic entity of the pool type, unranked (raw term not used)); ateş yakma (tr: no topic entity of the pool type, unranked (raw term not used)); ot yatak (tr: no topic entity of the pool type, unranked (raw term not used)); kemik iğne (tr: no topic entity of the pool type, unranked (raw term not used)); çömlek (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); ekmek (tr: no topic entity of the pool type, unranked (raw term not used)); ip (tr: no topic entity of the pool type, unranked (raw term not used)); kayık (tr: no topic entity of the pool type, unranked (raw term not used)); kil fırın (tr: no topic entity of the pool type, unranked (raw term not used)); obsidyen ayna (tr: no topic entity of the pool type, unranked (raw term not used)); yelkenli (tr: no topic entity of the pool type, unranked (raw term not used)); kamış kalem (tr: no topic entity of the pool type, unranked (raw term not used)); ustura (tr: no topic entity of the pool type, unranked (raw term not used)); sabun (tr: no topic entity of the pool type, unranked (raw term not used)); sandalye (tr: no topic entity of the pool type, unranked (raw term not used)); cam kap (tr: no topic entity of the pool type, unranked (raw term not used)); Saat (tr: dominance cap, 9.1x the runner-up, capped at 3x)
- **nehir_01**: Amazon (tr: no topic entity of the pool type, unranked (raw term not used)); Ren (tr: no topic entity of the pool type, unranked (raw term not used)); Amazon (global: no topic entity of the pool type, unranked (raw term not used)); Ren (global: no topic entity of the pool type, unranked (raw term not used))
- **market_zinciri_01**: Pehlivanoğlu (tr: no topic entity of the pool type, unranked (raw term not used)); File Market (tr: no topic entity of the pool type, unranked (raw term not used)); DiaSA (tr: no topic entity of the pool type, unranked (raw term not used)); Seç Market (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Hakmar (tr: no topic entity of the pool type, unranked (raw term not used)); Onur Market (tr: no topic entity of the pool type, unranked (raw term not used)); Kim Market (tr: no topic entity of the pool type, unranked (raw term not used)); Çağrı Market (tr: no topic entity of the pool type, unranked (raw term not used)); Happy Center (tr: no topic entity of the pool type, unranked (raw term not used)); Yunus Market (tr: no measurable TR signal; worldwide value capped below the weakest TR answer)
- **kahve_cesidi_01**: Frappuccino (tr: no measurable TR signal; worldwide value capped below the weakest TR answer)
- **masal_01**: Parmak Kız (tr: no measurable TR signal; worldwide value capped below the weakest TR answer)
- **dans_01**: Flamenko (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Vals (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Capoeira (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Polka (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Haka dansı (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Salsa (tr: no measurable TR signal; worldwide value capped below the weakest TR answer)
- **yanardag_01**: Popocatépetl Yanardağı (tr: no measurable TR signal; worldwide value capped below the weakest TR answer)
- **gol_01**: Huron Gölü (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Albert Gölü (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Van Gölü (tr: dominance cap, 4.5x the runner-up, capped at 3x)
- **selale_01**: Dettifoss (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Seljalandsfoss (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Kaieteur Şelalesi (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Skógafoss (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Murchison Şelaleleri (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Huangguoshu Şelalesi (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Jägala Şelalesi (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Marmore Şelalesi (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Keila Şelalesi (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Ban Gioc-Detian Şelalesi (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Gocta Şelaleleri (tr: no measurable TR signal; worldwide value capped below the weakest TR answer)
- **kus_01**: Doğan (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Tavuk (tr: dominance cap, 7.7x the runner-up, capped at 3x)
- **cicek_01**: Gül (tr: dominance cap, 3.5x the runner-up, capped at 3x)
- **ulasim_araci_01**: Zeplin (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Troleybüs (tr: no measurable TR signal; worldwide value capped below the weakest TR answer)
- **tr_basbakan_01**: Suat Hayri Ürgüplü (tr: no measurable TR signal; worldwide value capped below the weakest TR answer); Recep Tayyip Erdoğan (tr: dominance cap, 12.1x the runner-up, capped at 3x)
- **tr_sarkici_01**: Serhat Hacıpaşalıoğlu (tr: no measurable TR signal; worldwide value capped below the weakest TR answer)

Mode: APPLIED to data/q_demo*.js and data/share/*
