# Rakip listesi: oyuna giren, bekleyen ve puanlanamayan sorular

Kaynak: 2-10 Aralık 2026 takibi, 315 farklı soru.

## 3. parti (2027-01-01): 48 yeni konu oyunda
Kullanıcı: "bunlara da bak, verileri çek, mümkün olduğunca soruları ekle". Toplam 253 soru, 213'ü oynanabilir, 40'ı arama oranı bekliyor.

- Yılla oynanan konular: ayakkabı/kulaklık/Amerikan/Avrupa markaları, Netflix dizisi, animasyon kötüsü, dövüş filmi, aşk şarkısı, Tom Hanks/Cruise filmi, yılbaşı filmi, astronot, tarihe geçmiş kadın, Nobel, çocuk kanalı, çevrim içi oyun, Nintendo, uyarlama oyun, kadın oyun karakteri, Disney prensesi, anime karakteri, kurgusal ikili/aile/hayvan/robot/uzaylı/büyücü/ekip/yer, güçsüz kahraman, havalimanı, olimpiyat sporu, atletizm branşı, ev aleti, tıbbi icat, ölçüm aleti, bağlantı, müzik cihazı, uçan araç, ofis malzemesi, akıllı cihaz; 8 ülke konusu.
- Ülke konularında yıl = BM'ye katılış (AB ülkesi: AB'ye katılış, Amerika: bağımsızlık). Soru adı bunu söylüyor ("BM ÜYESİ ADA ÜLKESİ"). Vatikan, Kosova, KKTC, Filistin BM üyesi olmadığı için bu konularda uyarı verir.
- Eski ucunda 5+ cevap aynı yılda olan 9 konu (8 ülke konusundan 7'si, atletizm, olimpiyat sporu) yalnız EN YENİ.
- Yılı kaynakta bulunamayan cevap ya atıldı ya yılsız bırakıldı (havuzun en çok ~%9'u, TAM olamaz). Yıl uydurulmadı.
- Çıkarılan: kumaş, turnuva şarkısı (belirsiz/çok zor), imparatorluk (devlet_01 ile aynı).
- Zincir: `cekirdek3.txt` -> `dogrula.js`, `vikipedi.js`, `eser_dogrula.js`, `en_dogrula.js` -> `derle3.js` + `ulkeler3.js` -> `bagla3.js` -> `bash rev/new200/yayimla3.sh`.

## 46 konu arama oranı bekliyor (oyunda değil)
`v3/rev/new200/cekirdek_pay.txt` -> `bekleyen_kur.js` -> `rev/new200/bekleyen/`. Yalnız `92_trends_v2.js` okur, oyun yüklemez. Ölçülünce havuzu `data/pool`'a, soruyu `q_new100.js`'e taşı; 97/96'dan sonra MODE_FIT'e ekle.

## Takma ad hatası (eski, tüm oyun)
`f & 8` olan satırda motor bütün takma adları kapatıyordu: 1168 cevapta "Mourinho", "Dali", "Kapadokya" gibi adlar reddediliyordu. Artık yalnız elenen ad yok; kalanlar çalışıyor (`matcher.js`, `game.js`). Elle yazılmış listelerde `raw.onay: true` uzun/İngilizce adları da geçirir.

## Aşağıdaki gruplar ilk sınıflamadır
Yukarıdaki 48 konu bunların içinden çıktı. Kesin cevabı olmayanlar (son grup) gerçek veriyle puanlanamaz; birkaçı (dövme deseni, özel gün, sıcak içecek) arama oranı kuyruğunda.

## Hemen eklenebilir (17)

Gerçek yıl bilgisiyle oynanır.

- Name a shoe brand *(krillion)*
- Bir Disney ya da Pixar kötü karakteri söyle (filmin yılı)
- Netflix'te bulunan bir dizi söyle (çıkış yılı)
- Avrupa Birliği'nden bir ülke söyle
- Bir astronot ya da uzay bilimcisi söyle (doğum yılı)
- Bir atletizm branşı söyle (Olimpiyatlarda ilk yer aldığı yıl)
- Name a villain from a movie by Disney Animation, Pixar, DreamWorks Animation, Illumination, Sony Pictures Animation, or Blue Sky Studios *(krillion)*
- Dövüş sanatları olan bir film ya da dizi söyle (çıkış yılı)
- Name an empire or ruling dynasty from history *(krillion)*
- Amerika kıtasından bir ülke söyle (bağımsızlık yılı)
- Bir aşk şarkısı söyle (çıkış yılı)
- Name a brand of headphones or earbuds *(krillion)*
- Tarihe geçmiş bir kadın söyle (doğum yılı)
- Name a TV channel for kids *(krillion)*
- Ağırlıklı olarak çevrim içi çok oyunculu oynanan bir video oyunu söyle
- Uluslararası bir havalimanı söyle (açılış yılı)
- Nobel Ödülü kazanmış bir kişi ya da kuruluş söyle

## Arama verisi bekliyor (33)

Yıl bilgisi yok; Google Trends payı ölçülünce eklenebilir.

- Name a military term for a group of soldiers (like army) *(krillion)*
- Bir yavru hayvanın adını söyle (kedi yavrusu, tay…)
- Bir Kore ya da Japon yemeği söyle
- Name a device with a one-word name ending in -meter or -scope *(krillion)*
- Uzayda bulunan bir şey söyle (insan yapımı olmayan)
- Bir yaralanma söyle (ör. burkulma)
- Name a cookie, biscuit, or cracker brand *(krillion)*
- Kendine özgü bir adı olan bir salata söyle
- Bir hayvan sesi söyle (miyavlamak…)
- Bir protein kaynağı söyle
- Bir çanta, torba ya da bagaj türü söyle
- Bir kedigil söyle
- Bir ulusal bayrakta görülen bir sembol, şekil ya da silah söyle (yıldız gibi)
- Name a type of glue or tape *(krillion)*
- Patates kızartması gibi kızartılmış bir yiyecek söyle
- Bir ofis malzemesi söyle
- Bir ışık kaynağı söyle (güneş…)
- Name a procedure you can get at the dentist *(krillion)*
- Name an area of law a lawyer can specialize in *(krillion)*
- Bir kış sporu söyle
- Bir maymun veya başka bir primat söyle
- Name a type of pepper *(krillion)*
- Name a game you can play with a standard deck of cards *(krillion)*
- Bir kahvaltılık gevrek markası söyle
- Bir belirti söyle (ateş…)
- Bir sürüngen söyle
- Name a style of shirt, pants, or shorts (fabric alone doesn’t count) *(krillion)*
- Bir tuzlu atıştırmalık söyle
- Efsanevi ya da hayali bir yaratık söyle
- Name an electronic device you wear *(krillion)*
- Name something you rub or wipe your body with to get clean *(krillion)*
- Name a field of science *(krillion)*
- Name a game you can play without any equipment *(krillion)*

## Oyundaki bir konunun daraltılmış hali (38)

Ana konusu (ülke, hayvan, şehir...) oyunda var.

- Name a country that shares a land border with exactly one or two other countries *(krillion)*
- Name a superhero with no superpowers (enhanced strength, stamina, reflexes, and senses are OK) *(krillion)*
- Name an animal without legs (no fish) *(krillion)*
- Name a TV show that first aired between 2000 and 2009 (1,000+ IMDb votes) *(krillion)*
- Name a living animal native to a desert (polar deserts don't count) *(krillion)*
- Name a city that isn't on an island and has a beach (towns count too) *(krillion)*
- İngilizcenin resmî dil olduğu bir ülke söyle
- Name a country with the letter L in its name *(krillion)*
- Name a one-word sport that ends in -ball *(krillion)*
- Bir Alman, İtalyan ya da İspanyol markası söyle
- Name a city or town that starts with the letter M *(krillion)*
- Name a musical instrument you have to blow into to play *(krillion)*
- Bir kadın video oyunu karakteri söyle
- Kralı ya da kraliçesi olan bir ülke söyle
- Name a country whose name is two words long *(krillion)*
- Name a type of whale, penguin, or seal (all cetaceans and pinnipeds count) *(krillion)*
- Name a video game published by Nintendo *(krillion)*
- Üniforma giyilen bir meslek söyle
- Siyah beyaz bir hayvan söyle
- Ada olan bir ülke söyle
- Name a city in China or Russia (towns count too) *(krillion)*
- Bir Amerikan markası söyle
- Okyanusa erişimi olmayan bir ülke söyle (denizler sayılmaz)
- Çekirdekli bir meyve söyle
- Name a pro sports team that has won its league championship since 2000 *(krillion)*
- Name a chemical element whose name ends in N, R, or E *(krillion)*
- Name a country with a coastline on the Mediterranean Sea or the Caribbean Sea *(krillion)*
- Trafiğin soldan aktığı bir ülke söyle
- Asya'da nüfusu bir milyonu aşan bir şehir söyle
- Name two countries that share a land border (like USA, Mexico) *(krillion)*
- Ekvator üzerinde ya da Ekvator'un güneyinde bulunan bir ülke söyle
- Name a city that ends in O *(krillion)*
- Name an East Asian food or drink *(krillion)*
- Bir egzotik meyve söyle
- Bir Nintendo DS ya da 3DS oyunu söyle
- Köpekgiller ailesinden bir hayvan söyle
- Atlas Okyanusu'na doğrudan kıyısı olan bir ülke söyle
- Tom Hanks'in ya da Tom Cruise'un oynadığı bir film söyle (vizyon yılı)

## İcat / çıkış yılı kesin değil (38)

Cevapların yılı kaynaklarda net değil; yanlış puan verme riski var.

- Bir evi ısıtmanın bir yolunu söyle (icat yılı)
- Bir araba donanımı veya özelliği söyle (icat yılı)
- Bir kayma sporu söyle (icat edildiği yıl)
- Bir sıcak içecek söyle, tür ya da marka (icat ya da piyasaya çıkış yılı)
- Bir giyim tarzı söyle, hippi ya da punk gibi (ortaya çıktığı yıl)
- Bir ayakkabı türü söyle (ortaya çıktığı yıl)
- Avrupa'da bir şehir söyle (kuruluş yılı, başka bir adla bile)
- Bir akıllı cihaz ya da gadget söyle (piyasaya çıktığı yıl)
- Adı olan bir pizza çeşidi söyle (icat edildiği yıl)
- Evi temizlemek için kullanılan bir eşya, ürün ya da teknoloji söyle (icat yılı)
- Bağlamaya ya da kapatmaya yarayan bir nesne söyle (icat yılı)
- Ellerinle bir şeye nişan alman gereken bir beceri sporu söyle (icat yılı)
- Daha iyi görmeye yarayan bir eşya söyle (icat yılı)
- Cihazları bağlamanın ya da internete bağlanmanın bir yolunu söyle (çıkış yılı)
- Kullandıktan sonra atılan bir nesne söyle (icat yılı)
- Konserve, dondurulmuş ya da hazır bir yiyecek veya yemek söyle (icat ya da piyasaya çıkış yılı)
- Bir şeyi açmaya yarayan bir eşya söyle (icat yılı)
- Bir alet söyle (icat yılı)
- Korunmaya yarayan bir eşya söyle (icat yılı)
- Pirinçle yapılan bir yemek söyle (icat yılı)
- Suda veya su üstünde yapılan bir spor söyle (icat edildiği yıl)
- Ses çıkarmaya yarayan bir nesne söyle (icat yılı)
- Evde kullanılan bir elektrikli alet söyle (icat yılı)
- Müzik dinlemeye yarayan bir eşya ya da cihaz söyle (icat yılı)
- Uçan bir makine ya da araç söyle (icat yılı)
- Başa takılan bir şey söyle (icat yılı)
- Bir tekne türü söyle (icat edildiği yıl)
- Raket, sopa ya da çubukla oynanan bir spor söyle (icat edildiği yıl)
- Bir kış giysisi ya da kış aksesuarı söyle (icat yılı)
- Bir banyo eşyası veya ürünü söyle (icat yılı)
- Bir kamp ya da doğa yürüyüşü malzemesi söyle (icat yılı)
- Bir sandviç ya da burger söyle (icat yılı)
- Bir ölçüm aleti veya cihazı söyle (icat yılı)
- Giysiler için bir kumaş ya da malzeme söyle (icat yılı)
- Bir silah söyle (icat yılı)
- Yiyecekleri saklamaya yarayan bir nesne söyle (icat yılı)
- Yazmak ya da çizmek için bir nesne söyle (icat yılı)
- Elektrik üretmenin bir yolunu söyle (ilk kullanıldığı yıl)

## Türkiye'de çok zor veya fazla dar (38)

- Name a sports team whose logo contains blue (NBA, MLB, NHL, IPL, AFL, Premier League, La Liga, Bundesliga, UEFA Champions League, or NFL/WFA Pro). Women's equivalents count. *(krillion)*
- Bir ABD eyaleti söyle
- Kurgusal bir fare ya da sıçan söyle
- Bir çizgi roman ya da karikatür serisinden insan bir karakter söyle
- Bir ritim ya da müzik video oyunu söyle (Guitar Hero, Just Dance…)
- Bir Noel filmi söyle (çıkış yılı)
- Bir fırın veya donut zinciri söyle (kuruluş yılı)
- Çok zengin bir kurgusal karakter söyle, Varyemez Amca gibi (ilk göründüğü yıl)
- Name an artist featured on a song by Drake, Taylor Swift, Justin Bieber, or Bad Bunny *(krillion)*
- Kurgusal bir ada veya ülke söyle (ilk ortaya çıktığı yıl)
- Bir ünlünün ya da YouTuber'ın kurduğu bir marka söyle (kuruluş yılı)
- Name an actor from Friends, The Office (US), Stranger Things, Breaking Bad, or Game of Thrones *(krillion)*
- Name someone who campaigned to lead a country that exists today (as president, prime minister, or an equivalent leader) *(krillion)*
- Kurgusal bir tavşan, ayı ya da tilki söyle (ilk ortaya çıktığı yıl)
- İngiliz kraliyet ailesinden birini söyle (doğum yılı)
- Bir Dünya Kupası ya da Olimpiyat Oyunları şarkısı söyle (çıkış yılı)
- Bayrağında sarı olan bir ülke söyle (ülkenin BM'ye katıldığı yıl)
- Kurgusal bir kahraman ekibi söyle (ilk ortaya çıktığı yıl)
- Ünlü bir kurgusal ikili söyle (ilk ortaya çıktığı yıl)
- Kahramanı bir çocuk ya da ergen olan bir film veya dizi söyle (çıkış yılı)
- Bir film ya da diziden uyarlanan bir video oyunu söyle, örneğin bir Harry Potter oyunu (oyunun çıkış yılı)
- Name a fictional prince or princess *(krillion)*
- Kurgusal bir uzaylı söyle (ilk ortaya çıktığı yıl)
- Name a TV show that has a movie based on it *(krillion)*
- Kurgusal bir şehir ya da ülke söyle
- Kurgusal bir robot, android ya da yapay zekâ söyle
- Bir ejderha ya da kurgusal efsanevi bir yaratık söyle (ilk ortaya çıktığı yıl)
- Name an actor who played a protagonist in a movie released in theaters in 2026 *(krillion)*
- Name a current or former member of a band or music group with 1M+ monthly listeners on Spotify *(krillion)*
- Bir buz hokeyi terimi söyle (face-off…)
- Bir kumar oyunu ya da kumarhane oyunu söyle (icat yılı)
- Gerçek ya da kurgusal bir sihirbaz, büyücü ya da cadı söyle (doğum yılı ya da ilk görünüş yılı)
- Bir manga ya da anime kahramanı söyle (ilk göründüğü yıl)
- Bir Disney prensesi söyle (ilk filminin çıkış yılı)
- Kurgusal bir vampir ya da kurt adam söyle (ilk ortaya çıktığı yıl)
- Bir papa söyle (seçildiği yıl)
- Bir bira markası söyle (markanın piyasaya çıktığı yıl)
- Kurgusal bir aile söyle (ilk ortaya çıktığı yıl)

## Kesin cevabı olmayan (65)

Ne yılı ne arama oranı var; rakip oyunlar kendi oyuncularının cevaplarıyla puanlıyor.

- Uzun bir araba yolculuğunda mola vermek için bir neden söyle
- Kasada birinin önüne geçmek için bir bahane söyle
- Kostüm partisinde insanların kılığına girdiği tarihi bir kişi söyle
- Bir kuaförün kullandığı bir şey söyle
- Kıyafetler dışında insanların her gün taktığı ya da kullandığı bir şey söyle
- Ağır bir antrenmandan sonraki gün ağrıyan bir vücut bölgesi söyle
- Gece yalnız kalmak istemeyeceğin bir yer söyle
- İşe geç kalmak için bir bahane söyle
- İnsanların biriktirdiği bir şey söyle
- Tırmanılan bir şey söyle.
- Yaygın bir dövme deseni söyle
- Sivrisineklerin çok soktuğu bir etkinlik söyle
- İlk denemede iyi yapamayabileceğin bir etkinlik söyle
- Çok gülümsemen gereken bir meslek söyle.
- Tatildeyken evden özleyebileceğin bir şey söyle.
- Bir okulun kayıp eşya kutusunda bulunabilecek bir şey söyle.
- Arabada asla göz önünde bırakılmaması gereken değerli bir şey söyle.
- Havalimanında başına gelmesini hiç istemeyeceğin bir şey söyle.
- İnsanların birbiriyle değiş tokuş ettiği bir şey söyle.
- Yeni evinin perili olduğundan şüphelenmene yol açacak bir şey söyle.
- Kışın kapalı mekânda daha sık yapılan bir etkinlik söyle.
- Çiçekçi dışında çok çiçek görülen bir yer söyle.
- Markette aldığın en ağır ürünü söyle.
- Sivri uçları ya da dikenleri olan bir şey söyle.
- İnsanların hayatları boyunca saklayabileceği bir şey söyle.
- Konudan anlamıyorsan sana fazla ücret çıkarabilecek bir meslek sahibi söyle.
- Köpeğine yaptığın ama en yakın arkadaşına yapmayacağın bir şey söyle.
- Karanlık bir sokakta karşılaşmaktan nefret edeceğin bir Cadılar Bayramı karakteri söyle.
- Birinin gece saat üçte uyanık olmasının bir sebebini söyle.
- Bir ailenin akşam yemeği için alabileceği paket bir yemek söyle.
- Sen ilgilenmeye zaman bulamadan biriken bir şey söyle.
- İnsanların bitmesini istemediği bir şey söyle.
- İnsanların yanlışlıkla yuttuğu bir şey söyle.
- Bütün küçük çocukların nefret ettiği bir şey söyle.
- Çok yavaş bir şey söyle
- Bir çocuğun uykuya dalmak için isteyebileceği bir şey söyle.
- İtfaiyecilerin taşıyıp sıradan insanların taşımadığı bir şey söyle.
- Seni her zaman bekleten bir yer söyle.
- Alkış duyulan bir durum söyle.
- Yemek için kesmek gereken bir meyve söyle.
- İnsanların kırdığı bir şey söyle.
- Bağırmanın normal olduğu bir halka açık yer söyle.
- İnsanların süslediği bir şey söyle.
- El feneri kullanılabilecek bir etkinlik söyle.
- Bir müşterinin yaptığı ve garsonu kızdıran bir şey söyle.
- İnşaat alanında görebileceğin bir şey söyle.
- Boşalınca yeniden doldurulan bir şey söyle.
- Bazen kapatması zor olan bir şey söyle.
- Rulo hâlinde satın alınan bir şey söyle.
- Bir öğrencinin okuldan sonra cezaya kalmasına yol açabilecek bir şey söyle.
- Her gün kullandığın bir hijyen ürünü söyle.
- Müzik dinlerken yapması zor olan bir şey söyle.
- Bütün gün bir şeyler kesilen bir meslek söyle.
- Sprey olarak satın alınabilen bir ürün söyle.
- Isınmak için içilen bir şey söyle.
- Hediye almayı unutmaktan nefret edeceğin bir özel gün söyle.
- Otobüs beklerken insanların yaptığı bir şey söyle.
- Mont cebinde bulunan bir şey söyle.
- Evin her yerinde aranan bir şey söyle.
- Sesi ayarlanabilen bir şey söyle.
- İnsanların istediğinden fazla para harcadığı bir yer söyle.
- Bazen daha geç kapanmasını isteyeceğin bir dükkân söyle.
- Araba kullanırken uyanık kalmanın bir yolunu söyle.
- Name a piece of information printed on a receipt *(krillion)*
- Name something that comes in pairs *(krillion)*
