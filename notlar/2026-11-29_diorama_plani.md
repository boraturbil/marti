# 2026-11-29 — Kâğıt diorama planı v2 (özet)

Ayrıntılar `v3/rev/DIORAMA_PLAN.md` dosyasında, hazır üretim istemleri `v3/rev/DIORAMA_PROMPTS.md` dosyasında (ikisi de İngilizce). Henüz kod yazılmadı, üretim yapılmadı. Çalışmada frontend-design skill'i esas alındı.

## Kullanıcı kararları (v2)
- Yürüme yolu ekranın ORTASINDA: soru kartı üstte ortalı, cevap kutusu altta. Ortadaki yol bandında kedi yürür ve bu bant hep görünür.
- Ana karakter: daha cilalı bir seyyah kedi. İki tasarım seçeneği üretilecek, kullanıcı birini seçecek.
- Kredi artık sınır değil; öncelik kalite ve kareler arası tutarlılık.
- Oyundaki her şey kâğıt, logo da. Başlık yazı tipi Baloo 2 (tek token: `--font-display`).

## Yerleşim
- Ekran üç banttan oluşur: üstte soru, ortada yol ve kedi, altta cevap kutusu.
- Kısa ekranda önce orta bant daralır, sonra yazı küçülür. En sonda kedi, kartın köşesinde küçük bir çıkartmaya döner.
- Telefonda klavye açılınca cevap kutusu klavyenin üstüne yapışır; yer kalırsa bant korunur.
- Sonuç ekranında: üstte damgalı sonuç fişi, ortada kedinin tepkisi, altta kısa grafik ve "Sonraki soru". "Tüm cevaplar" açılınca kâğıt sayfa bandı bilerek kapatır.
- Arka planlarda yol görüntünün %52-56 yüksekliğinde. Altı sakin bırakılır, çünkü arayüz oraya gelir.

## Sahne
- Her çağ için kâğıt boyalı gökyüzüyle (bulutsuz) bir plaka üretilir. Bu plaka sağa ve sola genişletilerek yaklaşık 3 kat genişlikte bir panoramaya çevrilir.
- Aynı çağ içinde kedi yürürken panorama kayar. Çağ değişince yeni panorama yırtık kenarlı yeni bir kâğıt gibi gelir.
- Bulut, kuş, vapur, araba gibi hareketliler ayrı sprite olarak eklenir. Bayrak, duman, su parıltısı ve pencere ışıkları kodla çizilir.
- 47 sahnenin her biri kendi plakasını alır. MVP: Boğaz, Göbekli Tepe, Mısır, Roma, 1930 İstanbul ve uzay.

## Kedi animasyonu
- Seçilen yöntem poz sayfası: tek görselde 8 karelik yürüyüş döngüsü. Saniyede 10 kare oynatılır; stop-motion hissi bilinçli.
- Düşünme, sevinç ve omuz silkme pozları için 4'er karelik ayrı sayfalar üretilir. Küçük nefes alma ve sallanma hareketleri kodla eklenir.
- Video üretip kare çıkarma yöntemi bir kez deneme olarak test edilir.
- Tutarlılık testi `frame_qa.js` ile yapılır: boy farkı ≤ %3, ayak çizgisi ≤ 2 px, renk farkı ΔE ≤ 6, kenarda anahtar renk sızıntısı yok. Ayrıca kontak sayfası ve döngü kullanıcıya gösterilir.

## Kâğıt top
- Soru, yol hizasından fırlatılan buruşuk bir top olarak üst banda gelir, seker ve açılır (yaklaşık 1,6 sn; hızlı modda yaklaşık 0,8 sn).
- Metin hep keskin kalır, çünkü açılma bitince gerçek kart yerine geçer.
- Süre sayacı kart açılınca başlar (`game.js` → `cardReady`).
- Kart giderken: iyi cevapta buruşturulup yola atılır ve yuvarlanarak çıkar; kötü cevapta ortadan yırtılır.

## Sıra
- Yerleşim (L0), yazı tipi testi, araçlar, kâğıt arayüz, süre düzeltmesi, sahne motoru ve kâğıt top.
- Ardından 1. üretim paketi: önce kedi tasarımı (kullanıcı seçer), sonra kedi kareleri ve 6 plaka. Plakalar L0 bittikten sonra üretilir.
- Sonra kedi motoru, sonuç ekranı, menü ve sayfalar; en son kalan 41 plaka.

## Açık sorular
1. Kedi tasarımı: A (keçe şapka) mı, B (fes ve pelerin) mi?
2. Top animasyonu: ilk soruda tam, sonrakilerde hızlı mı olsun (öneri)?
3. Sola yürürken ayna görüntüsü yeterli mi (pusula el değiştirir)?
