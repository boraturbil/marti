# Generic merge report, GROUP=A

## Merged (parent <- variant), variant label and its aliases moved to parent aliases
- kahvaltilik: peynir <- tulum peyniri, örgü peyniri, çeçil peyniri, lor peyniri, mihaliç peyniri, van otlu peyniri (6)
- corba: Çorba <- Hazır çorba; Ekşili çorba <- Maraş ekşili çorba; Paça çorbası <- Kelle paça çorbası; Mantar çorbası <- Kremalı mantar çorbası; Şehriye çorbası <- Tel şehriye çorbası (5)
- meyve: Domates <- Kurutulmuş domates; Kavun <- Kanarya kavun; Misket limonu <- Kurutulmuş misket limonu; Kiraz <- Beyaz kiraz; Ahududu <- Amerika ahududu (5)
- sebze: Hindiba <- Beyaz hindiba; Enginar <- Yabani enginar; Bezelye <- Sultani bezelye; Patlıcan <- Kırmızı patlıcan; Soğan <- Kırmızı soğan; Fasulye <- Kuru fasulye; Domates <- Kurutulmuş domates (7)
- tatli: 23 merges (Kek x7, Bisküvi x3, Kurabiye x3, Dondurma, Çörek x2, Tart x2, Yoğurt, Turta, Muhallebi, Cheesecake, Tatlı). Only the first ~717 candidate lines were reviewed by hand.
- meslek: 20 merges (satıcı, işçi x2, iş insanı, tasarımcı, Denetçi x2, Temizlikçi, Sekreter, Model x3, oyuncu x2, astronot, biyolog x2, arkeolog, ajan, müşavir).

## Not merged, kept (UNSURE / class decisions)
- Product or dish of a parent (kept): Kavun reçeli, Kayısı reçeli/likörü/çekirdeği, Domates sosu/salçası/suyu, Konserve domates, Salatalık turşusu, Hindistan cevizi yağı, Üzüm suyu, Elma şarabı, Sütlaç keki, Bisküvi kutusu, Karnabahar-type dishes.
- Cheese/food kinds kept as UNSURE: krem peynir, hellim, çökelek, zeytin ezmesi, Havalandırılmış/Lolipop çikolata, Donmuş yoğurt, Tuzlu yoğurt, Krem karamel, Kalıp şeker, Şeker hamuru, Dondurmalı pasta, Fudge Rounds, Chocodile Twinkie.
- Sebze kept as UNSURE: Yabani havuç, Cin biber, Pul biber, Sonchus oleraceus (species).
- Meslek kept as UNSURE: Yaratıcı yönetmen, Yönetmen Yardımcısı, Sous şef, Siyasi komiser, Iç mimar, Veteriner eczacı, Gönüllü Editör, Çekiç atıcı, As pilot, Yardımcı hakem, Oyuncu koçluğu.
- Class kept (versions, models, sequels, species, brands, cities): Windows x/Android x/Mac OS x, Game Boy/Xbox/PlayStation models, Recep İvedik 2-7 sequels, Hababam/Eyyvah sequels, Gözlüklü ayı / Yünlü maymun style species in hayvan, havayolu subsidiaries (AirAsia X, Lufthansa CityLine), otomobil subsidiaries (Fiat Serbia, Volkswagen Slovakia), Prunus/Vitis/Capsicum species, dunya_sehri compounds (New York, Porto Alegre, Santiago de Cuba).
- ulke / baskent: Papua Yeni Gine, Güney Sudan, Kongo Demokratik Cumhuriyeti, Ciudad de la Paz kept (distinct states or names).

## No merges (reviewed by candidate scan only, no clear generic->subtype pair)
ist_ilce, tr_il, ulke, baskent, tarayici, telefon_markasi, turk_markasi, sosyal_medya, spor_dali, oyun_konsolu, prog_dili.

## Not fully reviewed (large pools, candidate scan only)
video_oyunu (4781 rows, ~1340 candidate pairs), havayolu (~1305), otomobil_markasi (~1017), hayvan (~1246), isletim_sistemi (~407), dunya_sehri (~3602), turk_filmi (~757). Candidate pairs were listed by a head-word scan; they are mostly versions/sequels/subsidiaries, which were kept per the class decision above. Row-by-row review still needed if you want these pools merged.
