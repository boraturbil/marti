# Alias audit notes (T3)
Fixed (pool + manual `!alias`): 0 cross-row collisions remain in fixed pools; C/C++/C# split (matcher normalize maps `+`->" plus ", `#`->" sharp " when attached to a letter/digit).
Removed generic aliases: BASIC@Casio BASIC, Zelda@BotW, Tekken@Tekken 1, Girl, Up@Yukari Bak, Dil@Dil peyniri, Ip, Salvia@Ada cayi, Aero, Muze@Bedri Rahmi.
UNSURE, left as is: brand-first-word aliases (United, Delta, Ford, Hyundai, THAI, LATAM, Firefox, Netscape, PSP, DOS); film single-title aliases (Jaws, Speed, Rambo, Paddington, Wicked, Gentlemen); `Microsoft Java` kept on C#.
Known matcher issue: normalize strips text after an apostrophe, so labels like L'Aquila, 's-Hertogenbosch, M'banza-Kongo, L'Atalante, D'Yrsan key as 1-letter strings (listed under [short]); single-letter languages (C, R, D...) are real.
[dups] = alias equal to label/alias after folding (harmless; diacritic variants).

# Alias denetimi (tools/alias_audit.js)

## ada  (cakisma 0, genel 0, kisa 0, tekrar 7)
- [dups] Kıbrıs <- Kibris
- [dups] Büyükada <- Buyukada
- [dups] Gökçeada <- Gokceada
- [dups] Grönland <- Gronland
- [dups] İzlanda <- Izlanda
- [dups] Küba <- Kuba
- [dups] Kınalıada <- Kinaliada

## ankara_ilce  (cakisma 0, genel 0, kisa 0, tekrar 15)
- [dups] Çankaya <- Cankaya
- [dups] Keçiören <- Kecioren
- [dups] Altındağ <- Altindag
- [dups] Gölbaşı <- Golbasi
- [dups] Polatlı <- Polatli
- [dups] Beypazarı <- Beypazari
- [dups] Kızılcahamam <- Kizilcahamam
- [dups] Çubuk <- Cubuk
- [dups] Elmadağ <- Elmadag
- [dups] Şereflikoçhisar <- Sereflikochisar
- [dups] Nallıhan <- Nallihan
- [dups] Ayaş <- Ayas
- [dups] Bala <- Balâ
- [dups] Çamlıdere <- Camlidere
- [dups] Güdül <- Gudul

## antik_kent_tr  (cakisma 0, genel 0, kisa 0, tekrar 3)
- [dups] Göbeklitepe <- Gobeklitepe
- [dups] Hattuşa <- Hattusa
- [dups] Çatalhöyük <- Catalhoyuk

## antik_uygarlik  (cakisma 0, genel 0, kisa 0, tekrar 4)
- [dups] Osmanlı İmparatorluğu <- Osmanli
- [dups] Sümerler <- Sumerler
- [dups] Göktürk Kağanlığı <- Gokturkler
- [dups] Moğol İmparatorluğu <- Mogol Imparatorlugu

## avrupa_kulubu  (cakisma 0, genel 0, kisa 0, tekrar 3)
- [dups] Barcelona <- Barca
- [dups] Fenerbahçe <- Fenerbahce
- [dups] Beşiktaş <- Besiktas

## baharat  (cakisma 0, genel 0, kisa 0, tekrar 5)
- [dups] Tarçın <- Tarcin
- [dups] İsot <- Isot
- [dups] Zerdeçal <- Zerdecal
- [dups] Köri <- Kori
- [dups] Çörek otu <- Corek otu

## bilgisayar_donanimi  (cakisma 0, genel 0, kisa 0, tekrar 9)
- [dups] İşlemci <- Islemci
- [dups] Ekran kartı <- Ekran karti
- [dups] Monitör <- Monitor
- [dups] Güç kaynağı <- Guc kaynagi
- [dups] Ses kartı <- Ses karti
- [dups] Ağ kartı <- Ag karti
- [dups] Kulaklık <- Kulaklik
- [dups] Hoparlör <- Hoparlor
- [dups] Yazıcı <- Yazici

## bilim_insani  (cakisma 0, genel 0, kisa 0, tekrar 3)
- [dups] İbn-i Sina <- Ibni Sina
- [dups] Arşimet <- Arsimet
- [dups] Ali Kuşçu <- Ali Kuscu

## dag  (cakisma 0, genel 0, kisa 0, tekrar 7)
- [dups] Ağrı Dağı <- Agri Dagi
- [dups] Uludağ <- Uludag
- [dups] Kaçkar Dağı <- Kackar Dagi
- [dups] Süphan Dağı <- Suphan Dagi
- [dups] Palandöken <- Palandoken
- [dups] Hasan Dağı <- Hasan Dagi
- [dups] Kazdağı <- Kazdagi

## degerli_tas  (cakisma 0, genel 0, kisa 0, tekrar 6)
- [dups] Elmas <- Pirlanta
- [dups] Zümrüt <- Zumrut
- [dups] İnci <- Inci
- [dups] Yeşim <- Yesim
- [dups] Oltutaşı <- Oltu tasi
- [dups] Lületaşı <- Lule tasi

## deniz_okyanus  (cakisma 0, genel 0, kisa 0, tekrar 5)
- [dups] Büyük Okyanus <- Buyuk Okyanus
- [dups] Kızıldeniz <- Kizildeniz
- [dups] Baltık Denizi <- Baltik Denizi
- [dups] Güney Okyanusu <- Guney Okyanusu
- [dups] Manş Denizi <- Mans Denizi

## dunya_harikasi  (cakisma 0, genel 0, kisa 0, tekrar 6)
- [dups] Çin Seddi <- Cin Seddi
- [dups] Özgürlük Heykeli <- Ozgurluk Heykeli
- [dups] Artemis Tapınağı <- Artemis Tapinagi
- [dups] Anıtkabir <- Anitkabir
- [dups] İskenderiye Feneri <- Iskenderiye Feneri
- [dups] Kurtarıcı İsa Heykeli <- Kurtarici Isa Heykeli

## dunya_sehri  (cakisma 0, genel 0, kisa 3, tekrar 0)
- [short] L'Aquila
- [short] 's-Hertogenbosch
- [short] M'banza-Kongo

## film  (cakisma 0, genel 8, kisa 5, tekrar 0)
- [generic] "Jaws" @ Denizin Dişleri (baska 2 etikette gecer)
- [generic] "Speed" @ Hız Tuzağı (baska 2 etikette gecer)
- [generic] "Rambo" @ Rambo 4 (baska 3 etikette gecer)
- [generic] "Paddington" @ Ayı Paddington (baska 2 etikette gecer)
- [generic] "Wicked" @ Wicked: Part One (baska 2 etikette gecer)
- [generic] "Gentlemen" @ The Gentlemen (baska 2 etikette gecer)
- [generic] "Dhoom" @ Dhoom Maçali (baska 2 etikette gecer)
- [generic] "If...." @ Eğer, 1968 filmi (baska 1 etikette gecer)
- [short] O
- [short] Z
- [short] L'Atalante
- [short] X
- [short] W.

## havayolu  (cakisma 0, genel 9, kisa 0, tekrar 0)
- [generic] "VietJet" @ VietJet Air (baska 2 etikette gecer)
- [generic] "United" @ United Airlines (baska 7 etikette gecer)
- [generic] "Delta" @ Delta Air Lines (baska 2 etikette gecer)
- [generic] "THAI" @ Thai Airways International (baska 7 etikette gecer)
- [generic] "ASL" @ Air Serbia (baska 2 etikette gecer)
- [generic] "TUI" @ TUI fly Deutschland (baska 4 etikette gecer)
- [generic] "LATAM" @ LATAM Airlines Paraguay (baska 4 etikette gecer)
- [generic] "TAM" @ Transporte Aéreo Militar (baska 2 etikette gecer)
- [generic] "DHL" @ DHL de Guatemala (baska 3 etikette gecer)

## icecek  (cakisma 0, genel 0, kisa 0, tekrar 4)
- [dups] Çay <- Cay
- [dups] Türk kahvesi <- Turk kahvesi
- [dups] Şalgam suyu <- Salgam
- [dups] Süt <- Sut

## insan_organi  (cakisma 0, genel 0, kisa 0, tekrar 6)
- [dups] Akciğer <- Akciger
- [dups] Karaciğer <- Karaciger
- [dups] Böbrek <- Bobrek
- [dups] Göz <- Goz
- [dups] İnce bağırsak <- Bagirsak
- [dups] Mesane <- Idrar kesesi

## isletim_sistemi  (cakisma 0, genel 1, kisa 0, tekrar 0)
- [generic] "DOS" @ MS-DOS (baska 9 etikette gecer)

## klasik_besteci  (cakisma 0, genel 0, kisa 0, tekrar 2)
- [dups] Pyotr İliç Çaykovski <- Caykovski
- [dups] Fazıl Say <- Fazil Say

## milli_park_tr  (cakisma 0, genel 0, kisa 0, tekrar 10)
- [dups] Uludağ Milli Parkı <- Uludag
- [dups] Yedigöller Milli Parkı <- Yedigoller
- [dups] Kazdağı Milli Parkı <- Kazdagi
- [dups] Kaçkar Dağları Milli Parkı <- Kackar
- [dups] Köprülü Kanyon Milli Parkı <- Koprulu Kanyon
- [dups] Kuşcenneti Milli Parkı <- Kuscenneti
- [dups] Saklıkent Milli Parkı <- Saklikent
- [dups] İğneada Longoz Ormanları Milli Parkı <- Igneada
- [dups] Küre Dağları Milli Parkı <- Kure Daglari
- [dups] Yozgat Çamlığı Milli Parkı <- Yozgat Camligi

## muzik_aleti  (cakisma 0, genel 0, kisa 0, tekrar 4)
- [dups] Bağlama <- Baglama
- [dups] Flüt <- Flut
- [dups] Çello <- Cello
- [dups] Kemençe <- Kemence

## nehir  (cakisma 0, genel 0, kisa 0, tekrar 6)
- [dups] Fırat <- Firat
- [dups] Kızılırmak <- Kizilirmak
- [dups] Yeşilırmak <- Yesilirmak
- [dups] Meriç <- Meric
- [dups] Büyük Menderes <- Buyuk Menderes
- [dups] Çoruh <- Coruh

## otomobil_markasi  (cakisma 0, genel 4, kisa 1, tekrar 0)
- [generic] "Ford" @ Ford Motor Company (baska 15 etikette gecer)
- [generic] "Hyundai" @ Hyundai Motor Company (baska 5 etikette gecer)
- [generic] "Daimler" @ Daimler AG (baska 4 etikette gecer)
- [generic] "Austin" @ Austin Motor Company (baska 3 etikette gecer)
- [short] D’Yrsan

## oyun_konsolu  (cakisma 0, genel 1, kisa 0, tekrar 0)
- [generic] "PSP" @ PlayStation Portable (baska 2 etikette gecer)

## peynir_cesidi  (cakisma 0, genel 1, kisa 0, tekrar 3)
- [generic] "Dil" @ Dil peyniri (baska 0 etikette gecer)
- [dups] Kaşar peyniri <- Kasar
- [dups] Çeçil peyniri <- Cecil
- [dups] Örgü peyniri <- Orgu peyniri

## prog_dili  (cakisma 0, genel 4, kisa 10, tekrar 5)
- [generic] "assembly" @ assembly dili (baska 2 etikette gecer)
- [generic] ".el" @ Emacs Lisp (baska 0 etikette gecer)
- [generic] ".nb" @ Wolfram Dili (baska 0 etikette gecer)
- [generic] ".wl" @ Wolfram Dili (baska 0 etikette gecer)
- [short] C
- [short] R
- [short] D
- [short] B
- [short] S
- [short] E
- [short] V
- [short] T
- [short] M
- [short] ///
- [dups] C++ <- c plus plus
- [dups] C# <- c sharp
- [dups] C++/CLI <- C plus plus/CLI
- [dups] Sing# <- Sing-Sharp
- [dups] Polyphonic C# <- Polyphonic C Sharp

## savas_antlasma  (cakisma 0, genel 0, kisa 0, tekrar 8)
- [dups] Karlofça Antlaşması <- Karlofca
- [dups] Kadeş Antlaşması <- Kades Antlasmasi
- [dups] Küçük Kaynarca Antlaşması <- Kucuk Kaynarca
- [dups] Montrö Boğazlar Sözleşmesi <- Montro
- [dups] Gümrü Antlaşması <- Gumru Antlasmasi
- [dups] Pasarofça Antlaşması <- Pasarofca
- [dups] Uşi Antlaşması <- Usi Antlasmasi
- [dups] Yaş Antlaşması <- Yas Antlasmasi

## sosyal_medya  (cakisma 0, genel 0, kisa 1, tekrar 0)
- [short] X

## spor_ekipmani  (cakisma 0, genel 1, kisa 0, tekrar 3)
- [generic] "İp" @ Atlama ipi (baska 0 etikette gecer)
- [dups] Dambıl <- Dambil
- [dups] Koşu bandı <- Kosu bandi
- [dups] Sörf tahtası <- Sorf tahtasi

## takimyildiz  (cakisma 0, genel 0, kisa 0, tekrar 11)
- [dups] Büyük Ayı <- Buyuk Ayi
- [dups] Küçük Ayı <- Kucuk Ayi
- [dups] Avcı <- Avci
- [dups] Boğa <- Boga
- [dups] İkizler <- Ikizler
- [dups] Kraliçe <- Kralice
- [dups] Başak <- Basak
- [dups] Koç <- Koc
- [dups] Yengeç <- Yengec
- [dups] Oğlak <- Oglak
- [dups] Balıklar <- Balik

## tarayici  (cakisma 0, genel 3, kisa 0, tekrar 0)
- [generic] "Firefox" @ Mozilla Firefox (baska 2 etikette gecer)
- [generic] "IE" @ Internet Explorer (baska 0 etikette gecer)
- [generic] "Netscape" @ Netscape Navigator (baska 3 etikette gecer)

## turk_filmi  (cakisma 0, genel 0, kisa 2, tekrar 0)
- [short] L'Immortelle
- [short] 9

## turk_kebabi  (cakisma 0, genel 0, kisa 0, tekrar 10)
- [dups] İskender kebap <- Iskender
- [dups] Döner <- Doner
- [dups] Cağ kebabı <- Cag kebabi
- [dups] İnegöl köfte <- Inegol kofte
- [dups] Şiş kebap <- Sis kebap
- [dups] Çökertme kebabı <- Cokertme
- [dups] Hünkarbeğendi <- Hunkarbegendi
- [dups] Patlıcanlı kebap <- Patlican kebabi
- [dups] Ciğer kebabı <- Ciger kebabi
- [dups] Kokoreç <- Kokorec

## turk_muzik_grubu  (cakisma 0, genel 0, kisa 0, tekrar 10)
- [dups] Mor ve Ötesi <- Mor ve Otesi
- [dups] maNga <- Manga
- [dups] MFÖ <- MFO
- [dups] Moğollar <- Mogollar
- [dups] Yüksek Sadakat <- Yuksek Sadakat
- [dups] Pinhani <- Pinhâni
- [dups] Seksendört <- Seksendort
- [dups] Yüzyüzeyken Konuşuruz <- Yuzyuzeyken Konusuruz
- [dups] Yeni Türkü <- Yeni Turku
- [dups] Ezginin Günlüğü <- Ezginin Gunlugu

## turk_universitesi  (cakisma 0, genel 2, kisa 0, tekrar 10)
- [generic] "İÜ" @ İstanbul Üniversitesi (baska 0 etikette gecer)
- [generic] "AÜ" @ Ankara Üniversitesi (baska 0 etikette gecer)
- [dups] Orta Doğu Teknik Üniversitesi <- ODTU
- [dups] Boğaziçi Üniversitesi <- Bogazici
- [dups] İstanbul Teknik Üniversitesi <- ITU
- [dups] Koç Üniversitesi <- Koc Universitesi
- [dups] Yıldız Teknik Üniversitesi <- YTU
- [dups] Sabancı Üniversitesi <- Sabanci Universitesi
- [dups] Galatasaray Üniversitesi <- GSU
- [dups] Dokuz Eylül Üniversitesi <- DEU
- [dups] Atatürk Üniversitesi <- Ataturk Universitesi
- [dups] Karadeniz Teknik Üniversitesi <- KTU

## video_oyunu  (cakisma 0, genel 1, kisa 2, tekrar 0)
- [generic] "Neverwinter" @ Dungeon & Dragon Neverwinter (baska 2 etikette gecer)
- [short] N
- [short] D

TOPLAM: {"collisions":0,"generic":35,"short":24,"dups":165} (63 havuz)
