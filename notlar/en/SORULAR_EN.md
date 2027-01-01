# English question set: classification and proposals
Generated from the built data, 2027-01-01. Sources and steps: `v3/tools/harvest/en/`.

GLOBAL 109, ADAPT 22, TR-ONLY 38, total 169. Shipped: 90 questions.
Questions per mode: COMMON 82, RARE 82, OLDEST 41, NEWEST 43, CLASSIC 29, TRENDING 31, ANTIQUE 29, DISCOVERY 31.

- Added rows: 1408 well-known answers that the Turkish pools do not have (Los Angeles, Toy Story, GMC, World of Warcraft), from Wikidata. List: v3/tools/harvest/en/extras.txt. CHOCOLATE BRAND, SOFTWARE PROGRAM, BOARD GAME and AI MODEL lost the time modes, because some added rows have no date on Wikidata.
- GLOBAL: the question works as is for a world audience. ADAPT: same idea, the pool must be rebuilt first. TR-ONLY: left out of the English edition.
- Popularity share is English Wikipedia page views inside the pool. It measures interest in an article, not what players answer. Replace it with real player answers when there are enough.

## Pools where page views mislead
COMMON, RARE and the four combined modes are off for these.
- WORLD CUP WINNING COUNTRY: country page views say nothing about World Cup wins
- WATCH BRAND: Apple, Chanel and Burberry lead: views are for the company, not its watches
- COSMETICS BRAND: Gucci, P&G and Louis Vuitton lead: views are for the company, not cosmetics
- MOTORCYCLE BRAND: BMW, Honda and Geely lead: views are for the car maker
- COMPUTER BRAND: Apple, Microsoft and Sony lead: views are for the whole company
- PHONE BRAND: Apple, Sony and AT&T lead: views are for the whole company
- ELECTRONICS BRAND: Nvidia alone has 37%: stock market news
- SUMMER OLYMPICS HOST CITY: city page views say nothing about the Olympics

## Year conflicts (110 rows; 2027-01-02: all corrected by `year_fixes.json` except early access games and a few correct ones)
The year is copied from the Turkish pool; the second year is the one in the Wikipedia title or Wikidata description of the same item. Most movies look like the year of an older work with the same name. The same years are in the Turkish edition. Rows with a share matter most: in the combined modes they pair the views of one work with the year of another. This is a lower bound: it only finds rows whose title or description states a year, more than 2 years apart. Not all are errors: early access games (Factorio, Subnautica, Valheim) and rebuilt stadiums can have two valid years.
| subject | row | year in pool | year of the item | QID | share % |
|---|---|---|---|---|---|
| VIDEO GAME | Marvel's Spider-Man | 2000 | 2018 | Q25340029 |  |
| VIDEO GAME | Factorio | 2016 | 2020 | Q16972008 |  |
| VIDEO GAME | Fable | 2007 | 2004 | Q944752 |  |
| VIDEO GAME | Subnautica | 2014 | 2018 | Q21039915 |  |
| VIDEO GAME | Star Wars Battlefront II | 2005 | 2017 | Q29154231 |  |
| VIDEO GAME | 2010 FIFA World Cup South Africa | 2007 | 2010 | Q586736 |  |
| VIDEO GAME | Cabal Online | 2008 | 2005 | Q495263 |  |
| VIDEO GAME | Valheim | 2021 | 2026 | Q105100327 |  |
| VIDEO GAME | A Hat in Time | 2014 | 2017 | Q15934711 |  |
| VIDEO GAME | Brawlhalla | 2014 | 2017 | Q22262001 |  |
| VIDEO GAME | OpenArena | 2005 | 2012 | Q1469533 |  |
| VIDEO GAME | Unturned | 2014 | 2017 | Q17501827 |  |
| VIDEO GAME | Astroneer | 2016 | 2019 | Q28044889 |  |
| VIDEO GAME | Might and Magic Book One: The Secret of the Inner Sanctum | 1990 | 1986 | Q636411 |  |
| VIDEO GAME | The Thing | 2024 | 2002 | Q1753454 |  |
| VIDEO GAME | Raft | 2018 | 2022 | Q55084497 |  |
| VIDEO GAME | Lost Ark | 2018 | 2022 | Q21029108 |  |
| VIDEO GAME | Mario Tennis | 1995 | 2000 | Q2397985 |  |
| VIDEO GAME | Fat Princess | 2013 | 2009 | Q2311180 |  |
| VIDEO GAME | Punch-Out!! | 1984 | 1987 | Q2705496 |  |
| VIDEO GAME | The Fruit of Grisaia | 2015 | 2011 | Q5362695 |  |
| VIDEO GAME | Widelands | 2006 | 2021 | Q1443443 |  |
| VIDEO GAME | Squad | 2015 | 2020 | Q19792993 |  |
| VIDEO GAME | GunBound | 2007 | 2002 | Q372083 |  |
| VIDEO GAME | Mr. Do! | 1995 | 1982 | Q1557589 |  |
| VIDEO GAME | Shinobi III: Return of the Ninja Master | 2008 | 1993 | Q2638825 |  |
| VIDEO GAME | Mad Dog McCree | 1993 | 1990 | Q2747251 |  |
| VIDEO GAME | Gyruss | 1988 | 1983 | Q917503 |  |
| VIDEO GAME | Harvest Moon 3 GBC | 2012 | 2000 | Q2758082 |  |
| VIDEO GAME | Grim Dawn | 2013 | 2016 | Q5609186 |  |
| VIDEO GAME | Dr. Jekyll and Mr. Hyde | 1988 | 1998 | Q638828 |  |
| VIDEO GAME | Hillsfar | 1993 | 1989 | Q2306270 |  |
| VIDEO GAME | Harvest Moon 2 GBC | 2012 | 1999 | Q2758074 |  |
| VIDEO GAME | Slime Rancher 2 | 2022 | 2025 | Q107215354 |  |
| VIDEO GAME | Imperia Online | 2016 | 2005 | Q17375746 |  |
| VIDEO GAME | Gang Beasts | 2014 | 2017 | Q18668465 |  |
| VIDEO GAME | Batman | 1986 | 1989 | Q245863 |  |
| VIDEO GAME | Harvest Moon GB | 2012 | 1997 | Q2758069 |  |
| VIDEO GAME | OpenCity | 2009 | 2004 | Q3141653 |  |
| CAR BRAND | Alba | 1906 | 1952 | Q1478659 |  |
| AIRLINE | Eastern Airlines | 2010 | 2018 | Q17109272 |  |
| MOVIE | The Departed | 1997 | 2006 | Q172975 | 0.8 |
| MOVIE | Scarface | 1932 | 1983 | Q47075 | 0.72 |
| MOVIE | Casino Royale | 1967 | 2006 | Q151904 | 1.48 |
| MOVIE | The Mummy | 1932 | 1999 | Q202508 | 0.47 |
| MOVIE | Eternal Sunshine of the Spotless Mind | 1981 | 2004 | Q208269 |  |
| MOVIE | Vertigo | 1953 | 1958 | Q202548 |  |
| MOVIE | Unforgiven | 1960 | 1992 | Q104137 |  |
| MOVIE | Crash | 1996 | 2004 | Q188000 |  |
| MOVIE | Star Trek | 1979 | 2009 | Q213081 |  |
| MOVIE | War of the Worlds | 1953 | 2005 | Q202028 |  |
| MOVIE | A Star Is Born | 1937 | 2018 | Q3286391 |  |
| MOVIE | Cape Fear | 1962 | 1991 | Q501995 |  |
| MOVIE | The Italian Job | 1969 | 2003 | Q648312 |  |
| MOVIE | Clash of the Titans | 1981 | 2010 | Q192979 |  |
| MOVIE | Planet of the Apes | 1968 | 2001 | Q469624 |  |
| MOVIE | Obsession | 1996 | 2025 | Q136163067 |  |
| MOVIE | The Karate Kid | 1984 | 2010 | Q327685 |  |
| MOVIE | Godzilla | 1954 | 2014 | Q7731172 |  |
| MOVIE | The Ten Commandments | 1923 | 1956 | Q746733 |  |
| MOVIE | Little Women | 1949 | 2019 | Q56881140 |  |
| MOVIE | Volver | 2003 | 2006 | Q209667 |  |
| MOVIE | The Wrestler | 1979 | 2008 | Q139326 |  |
| MOVIE | Knowing | 1976 | 2009 | Q244296 |  |
| MOVIE | The Fly | 1958 | 1986 | Q468700 |  |
| MOVIE | My Left Foot | 1979 | 1989 | Q746574 |  |
| MOVIE | Battle Royale | 1968 | 2000 | Q864592 |  |
| MOVIE | Cleopatra | 1934 | 1963 | Q4430 |  |
| MOVIE | Manchester by the Sea | 2007 | 2016 | Q19864603 |  |
| MOVIE | Invictus | 1956 | 2009 | Q689842 |  |
| MOVIE | Doubt | 1941 | 2008 | Q640450 |  |
| MOVIE | The Day the Earth Stood Still | 1951 | 2008 | Q187154 |  |
| MOVIE | Mongol | 1965 | 2007 | Q733059 |  |
| MOVIE | The Accountant | 2003 | 2016 | Q18883455 |  |
| MOVIE | Romeo and Juliet | 1936 | 1968 | Q517265 |  |
| MOVIE | Remember Me | 2002 | 2010 | Q632680 |  |
| MOVIE | Cyrano de Bergerac | 1950 | 1990 | Q128982 |  |
| MOVIE | Supergirl | 1984 | 2026 | Q116921951 |  |
| MOVIE | Pet Sematary | 1989 | 2019 | Q55102449 |  |
| MOVIE | Bombshell | 2006 | 2019 | Q58814589 |  |
| MOVIE | A Man Called Otto | 2015 | 2022 | Q111608782 |  |
| MOVIE | The Postman Always Rings Twice | 1946 | 1981 | Q36739 |  |
| MOVIE | Mortal Kombat II | 1997 | 2026 | Q117830073 |  |
| MOVIE | Failure to Launch | 2006 | 1997 | Q228936 |  |
| MOVIE | Imitation of Life | 1934 | 1959 | Q373774 |  |
| MOVIE | Dead Silence | 1989 | 2007 | Q543403 |  |
| MOVIE | Companion | 2025 | 2013 | Q125933907 |  |
| MOVIE | Stalingrad | 1993 | 2013 | Q552725 |  |
| MOVIE | Anna Karenina | 1935 | 1997 | Q84147 |  |
| MOVIE | The Hound of the Baskervilles | 1939 | 1959 | Q1194469 |  |
| MOVIE | Trap | 1997 | 2024 | Q124077893 |  |
| MOVIE | Splice | 2001 | 2009 | Q377043 |  |
| MOVIE | The Guilty | 2016 | 2021 | Q101666960 |  |
| MOVIE | Alfie | 1966 | 2004 | Q1356395 |  |
| MOVIE | The Mark of Zorro | 1920 | 1940 | Q1541847 |  |
| MOVIE | Emma | 1996 | 2020 | Q65091224 |  |
| CLASSIC NOVEL | Harry Potter and the Philosopher's Stone | 1990 | 1997 | Q43361 | 1.7 |
| CLASSIC NOVEL | Dead Souls | 1835 | 1842 | Q647379 | 0.14 |
| CLASSIC NOVEL | On the Road | 1951 | 1957 | Q743180 | 0.31 |
| CLASSIC NOVEL | The Mysterious Affair at Styles | 1916 | 1920 | Q472228 |  |
| CLASSIC NOVEL | And Quiet Flows the Don | 1925 | 1928 | Q75840 |  |
| CLASSIC NOVEL | Mother | 1890 | 1907 | Q169632 |  |
| CLASSIC NOVEL | Perfume | 1949 | 1985 | Q459303 |  |
| CLASSIC NOVEL | One Day in the Life of Ivan Denisovich | 1959 | 1962 | Q27321 |  |
| CLASSIC NOVEL | Foundation | 1942 | 1951 | Q753894 |  |
| CLASSIC NOVEL | Oblomov | 1847 | 1859 | Q842074 |  |
| CLASSIC NOVEL | Max Havelaar | 1940 | 1860 | Q919067 |  |
| CLASSIC NOVEL | Stranger in a Strange Land | 1951 | 1961 | Q929821 |  |
| FOOTBALL STADIUM | San Mamés Stadium | 1913 | 2013 | Q182864 | 0.45 |
| FOOTBALL STADIUM | Workers' Stadium | 2023 | 1959 | Q627250 |  |

## All 169 questions
| id | Turkish subject | English subject | class | note |
|---|---|---|---|---|
| ist_ilce_01 | İSTANBUL İLÇESİ |  | TR-ONLY | Turkish geography or sites |
| tr_il_01 | TÜRKİYE İLİ |  | TR-ONLY | Turkish geography or sites |
| ulke_01 | ÜLKE | COUNTRY | GLOBAL | Shipped, 195 rows, COMMON, RARE |
| baskent_01 | BAŞKENT | CAPITAL CITY | GLOBAL | Shipped, 195 rows, COMMON, RARE |
| dunya_sehri_01 | DÜNYA ŞEHRİ | CITY | GLOBAL | Shipped, 3712 rows, COMMON, RARE |
| corba_01 | ÇORBA |  | ADAPT | Mostly Turkish soups, no QIDs. Rebuild from a Wikidata soup list |
| kahvaltilik_01 | KAHVALTILIK |  | ADAPT | Turkish breakfast table, no QIDs. New pool: BREAKFAST FOOD |
| tatli_01 | TATLI |  | ADAPT | Mostly Turkish desserts, no QIDs. New world dessert pool |
| meyve_01 | MEYVE |  | ADAPT | Idea is global, but no QIDs and local names. Rebuild with QIDs and US/UK names (eggplant/aubergine) |
| sebze_01 | SEBZE |  | ADAPT | Idea is global, but no QIDs and local names. Rebuild with QIDs and US/UK names (eggplant/aubergine) |
| hayvan_01 | HAYVAN |  | ADAPT | Famous animals are manual rows without QIDs (cat, dog, horse). Needs a common-name list |
| meslek_01 | MESLEK |  | ADAPT | Job names do not map one to one from Turkish; needs an English job list with synonyms |
| spor_dali_01 | SPOR DALI |  | ADAPT | 48 manual rows without QIDs, among them baseball and American football. Map by hand first |
| turk_markasi_01 | TÜRK MARKASI |  | TR-ONLY | Turkish companies and institutions |
| tarayici_01 | TARAYICI | WEB BROWSER | GLOBAL | Shipped, 91 rows, all 8 modes |
| isletim_sistemi_01 | İŞLETİM SİSTEMİ | OPERATING SYSTEM | GLOBAL | Shipped, 405 rows, all 8 modes |
| oyun_konsolu_01 | OYUN KONSOLU | GAME CONSOLE | GLOBAL | Shipped, 244 rows, all 8 modes |
| prog_dili_01 | PROGRAMLAMA DİLİ | PROGRAMMING LANGUAGE | GLOBAL | Shipped, 787 rows, COMMON, RARE, OLDEST, NEWEST |
| sosyal_medya_01 | SOSYAL MEDYA PLATFORMU | SOCIAL MEDIA PLATFORM | GLOBAL | Shipped, 199 rows, all 8 modes |
| video_oyunu_01 | VİDEO OYUNU | VIDEO GAME | GLOBAL | Shipped, 4618 rows, all 8 modes |
| telefon_markasi_01 | TELEFON MARKASI | PHONE BRAND | GLOBAL | Shipped, 90 rows, OLDEST, NEWEST |
| otomobil_markasi_01 | OTOMOBİL MARKASI | CAR BRAND | GLOBAL | Shipped, 1023 rows, all 8 modes |
| havayolu_01 | HAVAYOLU ŞİRKETİ | AIRLINE | GLOBAL | Shipped, 1310 rows, all 8 modes |
| turk_filmi_01 | TÜRK FİLMİ |  | TR-ONLY | Turkish culture |
| film_01 | FİLM | MOVIE | GLOBAL | Shipped, 4399 rows, all 8 modes |
| turk_dizisi_01 | TÜRK DİZİSİ |  | TR-ONLY | Turkish culture |
| sarki_01 | ŞARKI |  | ADAPT | Large part is Turkish songs. Needs a world hit list; yearly page views of songs also follow the charts |
| super_lig_01 | SÜPER LİG TAKIMI |  | TR-ONLY | Turkish sport |
| para_birimi_01 | PARA BİRİMİ | CURRENCY | GLOBAL | Shipped, 162 rows, all 8 modes |
| pixar_01 | PIXAR FİLMİ | PIXAR MOVIE | GLOBAL | Shipped, 31 rows, COMMON, RARE, OLDEST, NEWEST |
| element_01 | ELEMENT | ELEMENT | GLOBAL | Shipped, 118 rows, COMMON, RARE, NEWEST, TRENDING, DISCOVERY |
| gezegen_01 | GEZEGEN veya CÜCE GEZEGEN | PLANET OR DWARF PLANET | GLOBAL | Shipped, 13 rows, COMMON, RARE, NEWEST, TRENDING, DISCOVERY |
| osmanli_padisahi_01 | OSMANLI PADİŞAHI |  | TR-ONLY | Turkish history and Istanbul |
| cumhurbaskani_01 | CUMHURBAŞKANI |  | TR-ONLY | Turkish history and Istanbul |
| dk_sampiyon_01 | DÜNYA KUPASI ŞAMPİYONU | WORLD CUP WINNING COUNTRY | GLOBAL | Shipped, 8 rows, OLDEST, NEWEST |
| olimpiyat_sehri_01 | YAZ OLİMPİYATI EV SAHİBİ ŞEHİR | SUMMER OLYMPICS HOST CITY | GLOBAL | Shipped, 23 rows, OLDEST, NEWEST |
| icat_01 | İCAT |  | GLOBAL | Works as is. Not built: no QIDs, and the years are rough |
| sinan_yapisi_01 | MİMAR SİNAN YAPISI |  | TR-ONLY | Turkish history and Istanbul |
| ist_muze_01 | İSTANBUL MÜZESİ |  | TR-ONLY | Turkish history and Istanbul |
| ankara_ilce_01 | ANKARA İLÇESİ |  | TR-ONLY | Turkish geography or sites |
| turk_universitesi_01 | TÜRKİYE ÜNİVERSİTESİ |  | TR-ONLY | Turkish companies and institutions |
| antik_kent_tr_01 | TÜRKİYE ANTİK KENTİ |  | TR-ONLY | Turkish geography or sites |
| milli_park_tr_01 | TÜRKİYE MİLLİ PARKI |  | TR-ONLY | Turkish geography or sites |
| avrupa_kulubu_01 | AVRUPA FUTBOL KULÜBÜ |  | ADAPT | 30 clubs, 3 of them Turkish. Needs about 150 clubs |
| nba_takimi_01 | NBA TAKIMI | NBA TEAM | GLOBAL | Shipped, 30 rows, COMMON, RARE |
| f1_pilotu_01 | FORMULA 1 PİLOTU |  | GLOBAL | Works as is. Not built: pool has no QIDs, every row must be mapped first |
| spor_ekipmani_01 | SPOR EKİPMANI |  | GLOBAL | Works as is. Not built: pool has no QIDs, every row must be mapped first |
| bilim_insani_01 | BİLİM İNSANI |  | GLOBAL | Works as is. Not built: pool has no QIDs, every row must be mapped first |
| insan_organi_01 | İNSAN ORGANI |  | GLOBAL | Works as is. Not built: pool has no QIDs, every row must be mapped first |
| degerli_tas_01 | DEĞERLİ TAŞ veya MİNERAL |  | GLOBAL | Works as is. Not built: pool has no QIDs, every row must be mapped first |
| takimyildiz_01 | TAKIMYILDIZ |  | GLOBAL | Works as is. Not built: pool has no QIDs, every row must be mapped first |
| turk_kebabi_01 | KEBAP veya ET YEMEĞİ |  | TR-ONLY | Turkish kitchen |
| peynir_cesidi_01 | PEYNİR ÇEŞİDİ |  | ADAPT | Turkish cheeses lead, no QIDs. Rebuild around world cheeses |
| baharat_01 | BAHARAT |  | ADAPT | Local names, no QIDs. Rebuild as SPICE OR HERB and SOFT DRINK |
| icecek_01 | ALKOLSÜZ İÇECEK |  | ADAPT | Local names, no QIDs. Rebuild as SPICE OR HERB and SOFT DRINK |
| muzik_aleti_01 | MÜZİK ALETİ |  | GLOBAL | Works as is. Not built: pool has no QIDs, every row must be mapped first |
| muzik_turu_01 | MÜZİK TÜRÜ |  | GLOBAL | Works as is. Not built: pool has no QIDs, every row must be mapped first |
| turk_muzik_grubu_01 | TÜRK MÜZİK GRUBU |  | TR-ONLY | Turkish culture |
| klasik_besteci_01 | KLASİK MÜZİK BESTECİSİ |  | GLOBAL | Works as is. Not built: pool has no QIDs, every row must be mapped first |
| deniz_okyanus_01 | DENİZ veya OKYANUS |  | GLOBAL | Works as is. Not built: pool has no QIDs, every row must be mapped first |
| nehir_01 | NEHİR |  | GLOBAL | Works as is. Not built: pool has no QIDs, every row must be mapped first |
| dag_01 | DAĞ |  | GLOBAL | Works as is. Not built: pool has no QIDs, every row must be mapped first |
| ada_01 | ADA |  | GLOBAL | Works as is. Not built: pool has no QIDs, every row must be mapped first |
| antik_uygarlik_01 | TARİHİ DEVLET veya UYGARLIK |  | ADAPT | 40 rows from Turkish schoolbooks. Needs a wider list of empires and civilizations |
| savas_antlasma_01 | TARİHİ ANTLAŞMA |  | ADAPT | 78 treaties, mostly Ottoman and Turkish. New world treaty pool |
| dunya_harikasi_01 | DÜNYA HARİKASI veya ANIT |  | GLOBAL | Works as is. Not built: pool has no QIDs, every row must be mapped first |
| yapay_zeka_01 | YAPAY ZEKA MODELİ veya ARACI | AI MODEL OR TOOL | GLOBAL | Shipped, 42 rows, COMMON, RARE |
| dosya_uzantisi_01 | DOSYA FORMATI veya UZANTISI |  | GLOBAL | Works as is. Not built: pool has no QIDs, every row must be mapped first |
| bilgisayar_donanimi_01 | BİLGİSAYAR DONANIM PARÇASI |  | GLOBAL | Works as is. Not built: pool has no QIDs, every row must be mapped first |
| tr_gazete_01 | TÜRK GAZETESİ |  | TR-ONLY | Turkish companies and institutions |
| tr_tv_kanali_01 | TÜRK TELEVİZYON KANALI |  | TR-ONLY | Turkish companies and institutions |
| tr_banka_01 | TÜRKİYE BANKASI |  | TR-ONLY | Turkish companies and institutions |
| market_zinciri_01 | TÜRKİYE MARKET ZİNCİRİ |  | TR-ONLY | Turkish companies and institutions |
| makarna_01 | MAKARNA ÇEŞİDİ |  | ADAPT | QIDs exist, but the choice follows the Turkish market; short lists would reject common English answers |
| kahve_cesidi_01 | KAHVE ÇEŞİDİ |  | ADAPT | QIDs exist, but the choice follows the Turkish market; short lists would reject common English answers |
| ekmek_hamur_01 | EKMEK YA DA HAMUR İŞİ |  | ADAPT | QIDs exist, but the choice follows the Turkish market; short lists would reject common English answers |
| dunya_yemegi_01 | DÜNYA MUTFAĞINDAN YEMEK |  | ADAPT | QIDs exist, but the choice follows the Turkish market; short lists would reject common English answers |
| kuruyemis_01 | KURUYEMİŞ |  | ADAPT | QIDs exist, but the choice follows the Turkish market; short lists would reject common English answers |
| sos_01 | SOS |  | ADAPT | QIDs exist, but the choice follows the Turkish market; short lists would reject common English answers |
| zeytinyagli_01 | ZEYTİNYAĞLI YEMEK |  | TR-ONLY | Turkish kitchen |
| meze_01 | MEZE |  | TR-ONLY | Turkish kitchen |
| bakliyat_01 | BAKLİYAT |  | ADAPT | QIDs exist, but the choice follows the Turkish market; short lists would reject common English answers |
| cikolata_markasi_01 | ÇİKOLATA MARKASI | CHOCOLATE BRAND | GLOBAL | Shipped, 101 rows, COMMON, RARE |
| spor_markasi_01 | SPOR GİYİM MARKASI | SPORTSWEAR BRAND | GLOBAL | Shipped, 69 rows, all 8 modes |
| uygulama_01 | MOBİL UYGULAMA | MOBILE APP | GLOBAL | Shipped, 156 rows, all 8 modes |
| web_sitesi_01 | WEB SİTESİ | WEBSITE | GLOBAL | Shipped, 154 rows, all 8 modes |
| teknoloji_sirketi_01 | TEKNOLOJİ ŞİRKETİ | TECH COMPANY | GLOBAL | Shipped, 119 rows, all 8 modes |
| bilgisayar_markasi_01 | BİLGİSAYAR MARKASI | COMPUTER BRAND | GLOBAL | Shipped, 68 rows, OLDEST, NEWEST |
| yazilim_01 | YAZILIM PROGRAMI | SOFTWARE PROGRAM | GLOBAL | Shipped, 129 rows, COMMON, RARE |
| elektronik_markasi_01 | ELEKTRONİK MARKASI | ELECTRONICS BRAND | GLOBAL | Shipped, 179 rows, OLDEST, NEWEST |
| fast_food_01 | FAST FOOD ZİNCİRİ | FAST FOOD CHAIN | GLOBAL | Shipped, 97 rows, all 8 modes |
| moda_markasi_01 | MODA MARKASI | FASHION BRAND | GLOBAL | Shipped, 140 rows, all 8 modes |
| gazli_icecek_01 | GAZLI İÇECEK MARKASI | SODA BRAND | GLOBAL | Shipped, 95 rows, all 8 modes |
| motosiklet_markasi_01 | MOTOSİKLET MARKASI | MOTORCYCLE BRAND | GLOBAL | Shipped, 130 rows, OLDEST, NEWEST |
| saat_markasi_01 | SAAT MARKASI | WATCH BRAND | GLOBAL | Shipped, 89 rows, OLDEST, NEWEST |
| kozmetik_markasi_01 | KOZMETİK MARKASI | COSMETICS BRAND | GLOBAL | Shipped, 112 rows, OLDEST, NEWEST |
| oyuncak_markasi_01 | OYUNCAK MARKASI | TOY BRAND | GLOBAL | Shipped, 81 rows, all 8 modes |
| disney_filmi_01 | DISNEY ANİMASYON FİLMİ | DISNEY ANIMATED MOVIE | GLOBAL | Shipped, 65 rows, all 8 modes |
| marvel_filmi_01 | MARVEL SİNEMATİK EVREN FİLMİ | MARVEL CINEMATIC UNIVERSE MOVIE | GLOBAL | Shipped, 38 rows, all 8 modes |
| oscar_filmi_01 | EN İYİ FİLM OSCAR'LI FİLM | BEST PICTURE OSCAR WINNER | GLOBAL | Shipped, 98 rows, all 8 modes |
| anime_01 | ANİME | ANIME | GLOBAL | Shipped, 391 rows, all 8 modes |
| yabanci_dizi_01 | YABANCI DİZİ | TV SERIES | GLOBAL | Shipped, 422 rows, all 8 modes |
| super_kahraman_01 | SÜPER KAHRAMAN | SUPERHERO | GLOBAL | Shipped, 104 rows, all 8 modes |
| kutu_oyunu_01 | KUTU OYUNU | BOARD GAME | GLOBAL | Shipped, 127 rows, COMMON, RARE |
| dunya_muzesi_01 | DÜNYA MÜZESİ | MUSEUM | GLOBAL | Shipped, 152 rows, all 8 modes |
| eurovision_tr_01 | TÜRKİYE'NİN EUROVISION ŞARKISI |  | TR-ONLY | Turkish culture |
| tablo_01 | ÜNLÜ TABLO | FAMOUS PAINTING | GLOBAL | Shipped, 213 rows, all 8 modes |
| dunya_romani_01 | DÜNYA KLASİĞİ ROMAN | CLASSIC NOVEL | GLOBAL | Shipped, 311 rows, all 8 modes |
| tr_romani_01 | TÜRK ROMANI |  | TR-ONLY | Turkish culture |
| tr_havalimani_01 | TÜRKİYE HAVALİMANI |  | TR-ONLY | Turkish geography or sites |
| tr_unesco_01 | TÜRKİYE'DEKİ UNESCO DÜNYA MİRASI |  | TR-ONLY | Turkish geography or sites |
| cizgi_karakter_01 | ÇİZGİ FİLM KARAKTERİ | CARTOON CHARACTER | GLOBAL | Shipped, 393 rows, COMMON, RARE |
| oyun_karakteri_01 | VİDEO OYUNU KARAKTERİ | VIDEO GAME CHARACTER | GLOBAL | Shipped, 127 rows, COMMON, RARE |
| hp_karakter_01 | HARRY POTTER KARAKTERİ | HARRY POTTER CHARACTER | GLOBAL | Shipped, 128 rows, COMMON, RARE |
| masal_01 | MASAL | FAIRY TALE | GLOBAL | Shipped, 79 rows, COMMON, RARE |
| dans_01 | DANS TÜRÜ |  | GLOBAL | Not built: many rows are music styles, so the page views belong to the music article |
| yabanci_sarkici_01 | YABANCI ŞARKICI veya GRUP | SINGER OR BAND | GLOBAL | Shipped, 417 rows, COMMON, RARE |
| yonetmen_01 | FİLM YÖNETMENİ | FILM DIRECTOR | GLOBAL | Shipped, 255 rows, COMMON, RARE |
| abd_eyaleti_01 | ABD EYALETİ | US STATE | GLOBAL | Shipped, 50 rows, COMMON, RARE |
| alman_eyaleti_01 | ALMANYA EYALETİ | GERMAN STATE | GLOBAL | Shipped, 16 rows, COMMON, RARE |
| italya_bolgesi_01 | İTALYA BÖLGESİ | REGION OF ITALY | GLOBAL | Shipped, 20 rows, COMMON, RARE |
| kanada_eyalet_01 | KANADA EYALETİ veya BÖLGESİ | CANADIAN PROVINCE OR TERRITORY | GLOBAL | Shipped, 13 rows, COMMON, RARE |
| col_01 | ÇÖL | DESERT | GLOBAL | Shipped, 63 rows, COMMON, RARE |
| yanardag_01 | YANARDAĞ | VOLCANO | GLOBAL | Shipped, 141 rows, COMMON, RARE |
| gol_01 | GÖL | LAKE | GLOBAL | Shipped, 271 rows, COMMON, RARE |
| selale_01 | ŞELALE | WATERFALL | GLOBAL | Shipped, 78 rows, COMMON, RARE |
| dil_01 | DİL | LANGUAGE | GLOBAL | Shipped, 145 rows, COMMON, RARE |
| kus_01 | KUŞ | BIRD | GLOBAL | Shipped, 154 rows, COMMON, RARE |
| kopek_irki_01 | KÖPEK IRKI | DOG BREED | GLOBAL | Shipped, 150 rows, COMMON, RARE |
| kedi_irki_01 | KEDİ IRKI | CAT BREED | GLOBAL | Shipped, 61 rows, COMMON, RARE |
| balik_01 | BALIK | FISH | GLOBAL | Shipped, 138 rows, COMMON, RARE |
| bocek_01 | BÖCEK | INSECT | GLOBAL | Shipped, 78 rows, COMMON, RARE |
| cicek_01 | ÇİÇEK | FLOWER | GLOBAL | Shipped, 108 rows, COMMON, RARE |
| agac_01 | AĞAÇ | TREE | GLOBAL | Shipped, 133 rows, COMMON, RARE |
| dinozor_01 | DİNOZOR | DINOSAUR | GLOBAL | Shipped, 125 rows, COMMON, RARE, OLDEST, NEWEST |
| vitamin_01 | VİTAMİN | VITAMIN | GLOBAL | Shipped, 13 rows, COMMON, RARE, OLDEST, NEWEST |
| olcu_birimi_01 | ÖLÇÜ BİRİMİ | UNIT OF MEASUREMENT | GLOBAL | Shipped, 132 rows, COMMON, RARE |
| burc_01 | BURÇ | ZODIAC SIGN | GLOBAL | Shipped, 12 rows, COMMON, RARE |
| ulasim_araci_01 | ULAŞIM ARACI | VEHICLE | GLOBAL | Shipped, 107 rows, COMMON, RARE |
| izmir_ilce_01 | İZMİR İLÇESİ |  | TR-ONLY | Turkish geography or sites |
| antalya_ilce_01 | ANTALYA İLÇESİ |  | TR-ONLY | Turkish geography or sites |
| bursa_ilce_01 | BURSA İLÇESİ |  | TR-ONLY | Turkish geography or sites |
| ist_semti_01 | İSTANBUL SEMTİ |  | TR-ONLY | Turkish geography or sites |
| tr_golu_01 | TÜRKİYE GÖLÜ |  | TR-ONLY | Turkish geography or sites |
| tr_basbakan_01 | TÜRKİYE BAŞBAKANI |  | TR-ONLY | Turkish history and Istanbul |
| tr_sairi_01 | TÜRK ŞAİRİ |  | TR-ONLY | Turkish culture |
| tr_sarkici_01 | TÜRK ŞARKICI |  | TR-ONLY | Turkish culture |
| tr_oyuncu_01 | TÜRK OYUNCU |  | TR-ONLY | Turkish culture |
| tr_halk_oyunu_01 | TÜRK HALK OYUNU |  | TR-ONLY | Turkish culture |
| abd_baskani_01 | ABD BAŞKANI | US PRESIDENT | GLOBAL | Shipped, 45 rows, COMMON, RARE |
| filozof_01 | FİLOZOF | PHILOSOPHER | GLOBAL | Shipped, 292 rows, COMMON, RARE |
| ressam_01 | RESSAM | PAINTER | GLOBAL | Shipped, 275 rows, COMMON, RARE |
| kasif_01 | KAŞİF | EXPLORER | GLOBAL | Shipped, 324 rows, COMMON, RARE |
| muharebe_01 | TARİHİ SAVAŞ veya MUHAREBE | HISTORICAL WAR OR BATTLE | GLOBAL | Shipped, 409 rows, COMMON, RARE |
| yunan_tanri_01 | YUNAN MİTOLOJİSİ TANRISI | GREEK GOD OR GODDESS | GLOBAL | Shipped, 126 rows, COMMON, RARE |
| nobel_edebiyat_01 | NOBEL EDEBİYAT ÖDÜLLÜ YAZAR | NOBEL PRIZE WINNER IN LITERATURE | GLOBAL | Shipped, 123 rows, COMMON, RARE |
| dunya_yazari_01 | DÜNYA EDEBİYATI YAZARI | WRITER | GLOBAL | Shipped, 374 rows, COMMON, RARE |
| firavun_01 | MISIR FİRAVUNU | EGYPTIAN PHARAOH | GLOBAL | Shipped, 199 rows, COMMON, RARE |
| tr_futbolcu_01 | TÜRK FUTBOLCU |  | TR-ONLY | Turkish sport |
| tr_olimpiyat_01 | OLİMPİYAT MADALYALI TÜRK SPORCU |  | TR-ONLY | Turkish sport |
| futbolcu_01 | DÜNYA FUTBOLCUSU | FOOTBALL PLAYER (SOCCER) | GLOBAL | Shipped, 338 rows, COMMON, RARE |
| tenisci_01 | TENİSÇİ | TENNIS PLAYER | GLOBAL | Shipped, 404 rows, COMMON, RARE |
| nba_oyuncusu_01 | NBA OYUNCUSU | NBA PLAYER | GLOBAL | Shipped, 372 rows, COMMON, RARE |
| ballon_dor_01 | BALLON D'OR KAZANAN FUTBOLCU | BALLON D'OR WINNER | GLOBAL | Shipped, 48 rows, COMMON, RARE |
| f1_takimi_01 | FORMULA 1 TAKIMI | FORMULA 1 TEAM | GLOBAL | Shipped, 55 rows, all 8 modes |
| sl_sampiyon_01 | ŞAMPİYONLAR LİGİ ŞAMPİYONU KULÜP | CHAMPIONS LEAGUE WINNER | GLOBAL | Shipped, 24 rows, all 8 modes |
| dk_ev_sahibi_01 | DÜNYA KUPASI EV SAHİBİ ÜLKE |  | GLOBAL | Not built: country page views say nothing about World Cup hosts, and the pool has no other axis |
| stadyum_01 | FUTBOL STADYUMU | FOOTBALL STADIUM | GLOBAL | Shipped, 401 rows, all 8 modes |
| satranc_sampiyon_01 | DÜNYA SATRANÇ ŞAMPİYONU | WORLD CHESS CHAMPION | GLOBAL | Shipped, 22 rows, COMMON, RARE |

## 30 proposals for new English questions (not built)
| # | subject | note |
|---|---|---|
| 1 | SOUP | Replaces corba; world list |
| 2 | DESSERT | Replaces tatli |
| 3 | BREAKFAST FOOD | Replaces kahvaltilik |
| 4 | CHEESE | Replaces peynir_cesidi |
| 5 | SANDWICH | Replaces turk_kebabi |
| 6 | COCKTAIL | Alcohol: check the store age rating first |
| 7 | BEER BRAND | Alcohol: check the store age rating first |
| 8 | CEREAL BRAND | Launch years exist |
| 9 | ICE CREAM BRAND | Founding years exist |
| 10 | US CITY | Replaces tr_il; take cities above a fixed population |
| 11 | ENGLISH CITY OR TOWN | Replaces ist_ilce |
| 12 | COUNTRY IN AFRICA | Closed list of 54; independence years |
| 13 | US NATIONAL PARK | Replaces milli_park_tr; closed list of 63, founding years |
| 14 | LONDON UNDERGROUND STATION | Replaces ist_semti; closed list, opening years |
| 15 | UNESCO WORLD HERITAGE SITE | Replaces tr_unesco; inscription years |
| 16 | INTERNATIONAL AIRPORT | Replaces tr_havalimani; opening years; accept IATA codes |
| 17 | BRITISH PRIME MINISTER | Replaces tr_basbakan; closed list, years in office |
| 18 | BRITISH MONARCH | Replaces osmanli_padisahi; closed list, accession years |
| 19 | ROMAN EMPEROR | Accession years; good for OLDEST |
| 20 | US VICE PRESIDENT | Replaces cumhurbaskani; closed list |
| 21 | AMERICAN UNIVERSITY | Replaces turk_universitesi; founding years |
| 22 | BRITISH NEWSPAPER | Replaces tr_gazete; founding years |
| 23 | SUPERMARKET CHAIN | Replaces market_zinciri; founding years |
| 24 | PREMIER LEAGUE CLUB | Replaces super_lig; all clubs since 1992, founding years |
| 25 | NFL TEAM | Closed list of 32, founding years |
| 26 | MLB TEAM | Closed list of 30, founding years |
| 27 | JAMES BOND MOVIE | Closed list, release years |
| 28 | NETFLIX ORIGINAL SERIES | Replaces turk_dizisi; release years |
| 29 | SHAKESPEARE PLAY | Replaces tr_romani; closed list, approximate years |
| 30 | BROADWAY MUSICAL | Replaces tr_halk_oyunu; opening years |

Priority: the closed lists with years (national parks, prime ministers, monarchs, NFL, MLB, Bond movies, US vice presidents, African countries). They have a firm source, and every one of them can fill OLDEST and NEWEST.
