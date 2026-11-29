# 2026-11-29 — Kâğıt diorama planı (özet)

Ayrıntılı plan: `v3/rev/DIORAMA_PLAN.md` (İngilizce). Bu dosya yalnız özet. Henüz kod yazılmadı, Higgsfield'da üretim yapılmadı (hâlâ durdurulmuş).

## Ana karar
- Referans stil: `v3/shots/ai_bg/stiller/s4_kagit.png` (kâğıt kesme diorama).
- Piksel tuval (yaklaşık 384x216, keskin büyütme) kâğıt dokusunu bozar. Bu yüzden asıl çizim yeni bir DOM katman yığınına (`scenes/diorama.js`) geçer. Eski piksel sahneler yedek olarak kalır (`?bg=pixel`, eksik/yüklenmeyen görsel).
- UI2_PLAN'daki "640x360, 32-48 renk, <=90 KB/çağ, pixelated" kuralı İPTAL.
- `core.js` beyin olarak kalır (pick, yürüyüş zamanlaması); yalnız `setRenderer` ve `onFrame` kancası eklenir.

## Sahne katmanları
- Gökyüzü kodla çizilir (çağa göre renk, güneş, yıldız). AI plaka gökyüzü düz anahtar renkle üretilir ve şeffaflaştırılır. Böylece bulutlar minarelerin arkasından geçebilir.
- Hareketliler ayrı sprite olarak üretilir (bulut, martı/kuş, vapur/kayık/gemi, araba/tramvay/kervan, uçak/roket). Bayrak, duman, su parıltısı ve yanan pencereler kodla çizilir (kredisiz).
- Ön plan (rıhtım korkuluğu, kum, taş yol) tekrarlanan modüler parçalardan oluşur. Böylece karakter aynı çağ içinde de sürekli yürür.
- Çağ değişince dikiş yok: yeni plaka yırtık kenarlı yeni bir kâğıt gibi üstten kayarak gelir.
- Format: WebP, plaka yatay 1920x1086 ve dikey 1080x1520, plaka başına yaklaşık 220-380 KB. Kalite kapısı SSIM ≥ 0,95. İlk açılış yaklaşık 1,1 MB.
- 47 sahne 14 aileye bölündü. 41 benzersiz plaka gerekiyor, 6 sahne kardeş plakayı renk farkıyla kullanır.

## Arayüz
- Her öğe bir kâğıt nesnesi: soru kartı (krem karton), süre (kraft şerit), skor (etiket), sonuç (fiş + lastik damga), özet (pasaport sayfası), paylaşım (kartpostal), istatistik (çizgili defter).
- Yazı tipleri: başlıkta Fraunces (yedek: Baloo 2), gövdede Atkinson Hyperlegible Next kalır, süs yazısında Caveat (isteğe bağlı). Her yazı tipi önce İ ı Ş ş Ğ ğ Ç ç Ö ö Ü ü Â â glif testinden geçer.
- Hareket WAAPI ile ve küçük bir `ui/motion.js` yardımcısıyla yapılır. GSAP gerekmiyor.

## Buruşuk kâğıt top
- Soru, soldan ve sağdan sırayla atılan buruşuk bir top olarak gelir. Top seker, sonra açılıp soru kartına dönüşür.
- Teknik: tuvalde üçgen ağ (mesh) bükme. Kredi harcamaz, her top farklı görünür.
- Açılma bitince gerçek DOM kart yerine geçer, yani metin hep keskin kalır.
- Süre (yaklaşık): 0,52 sn uçuş, sekme, 0,48 sn açılma. Toplam yaklaşık 1,6 sn; hızlı modda yaklaşık 0,8 sn. Herhangi bir tuş animasyonu atlar.
- Süre sayacı yalnız kart açılınca başlar. Bunun için `game.js`'e `cardReady` eklenir; arayüz olmadan çalışan testler için yedek süre de vardır.
- Kart giderken: cevap iyiyse buruşturulup karşı tarafa atılır, kötüyse ortadan yırtılır. Bunun için 5 yeni kâğıt sesi eklenecek.

## Kredi (tahmini)
- Kullanılan yaklaşık 48, kalan yaklaşık 200 (önce gerçek bakiye okunacak).
- MVP (Boğaz + 5 çağ, dokular, sprite'lar): yaklaşık 37 kredi; karakter de yapılırsa yaklaşık 43.
- B katmanı (kalan 35 plaka + sprite): yaklaşık 115. Toplam yaklaşık 158.

## Sıra
- Önce yazı tipi testi ve araçlar, sonra kâğıt arayüz, süre düzeltmesi, sahne motoru ve kâğıt top. Bunların hepsi kredisiz yapılır.
- Ardından kullanıcı onayıyla MVP üretimi; sonra sonuç, menü, karakter; en son B katmanı.

## Kullanıcıya açık sorular
1. Ana karakter ne olacak? Kedi şimdilik yalnız test; karar verilene kadar kodla çizilmiş bir kâğıt kâşif kullanılır.
2. Higgsfield yeniden açılsın mı? MVP yaklaşık 37-43 kredi.
3. Top animasyonu her soruda tam mı olsun, yoksa ilk soruda tam, sonra hızlı mı (öneri: ikincisi)?
4. Logo piksel mi kalsın, kâğıt kesme mi olsun (öneri: kâğıt)?
5. Başlık yazı tipi Fraunces mi, Baloo 2 mi?
