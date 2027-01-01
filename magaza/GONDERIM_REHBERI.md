# Pusulla: yayına alma adımları

Sürüm, ad, site ve iletişim tek yerde: `yayin/ayar.json`. Her yeni yüklemede `yapi` bir artmalı.
Uygulama kimliği `com.pusulla.app`: ilk yüklemeden sonra DEĞİŞTİRİLEMEZ.

## 0. Önce (sahibinin yapması gerekenler)
1. Alan adı `pusulla.com` (alındı, `ayar.json` içinde yazılı). DNS: `@` için tek A kaydı sunucunun IP adresine, `www` için CNAME `@`; eski park kayıtları ve yönlendirme silinir, ad sunucuları değişmez.
2. Destek e-postası aç, `ayar.json` içinde `iletisim` alanına yaz. İki alan da paketi değiştirir; ardından yeniden derle.
3. `HAK_KONTROLU.md` maddelerini gözden geçir.
4. Yükleme anahtarı klasörünü (`%USERPROFILE%\pusulla-anahtar`) güvenli bir yere yedekle. Parola aynı klasörde. Depoya KOYMA.

5. Sıralama sunucusunu kur (`sunucu/KURULUM.md`), sonra `ayar.json` içinde `siralama` alanını `true` yap. Kapalı kalırsa oyun sıralamasız yayınlanır; o durumda `BEYANLAR.md` içindeki veri toplama cevapları "Hayır / Data Not Collected" olmalı ve `PrivacyInfo.xcprivacy` eski boş haline dönmeli.

## 1. Tarayıcı
- Hazır klasör: `yayin/dist/web` (`node yayin/paketle.mjs` üretir). Herhangi bir statik barındırmaya olduğu gibi konur.
- Kendi sunucumuz (kullanılan yol): `node yayin/paketle.mjs`, sonra `PUSULLA_SUNUCU=kullanici@sunucu PUSULLA_ANAHTAR=~/.ssh/anahtar bash yayin/sunucu-yukle.sh`. Geri alma komutu betiğin başında yazılı.
- GitHub Pages yalnız yedek yol (`web.yml`).
- Gizlilik adresi: `https://<site>/gizlilik.html`. İki mağaza da bu adresi ister, o yüzden web önce yayına girmeli.

## 2. Google Play
1. Play Console geliştirici hesabı (tek seferlik ücret, kimlik doğrulama).
2. Uygulama oluştur: Türkçe, Oyun, Ücretsiz. Metinler `metin/play.md`, görseller `gorsel/play`, form cevapları `BEYANLAR.md`.
3. `bash yayin/android-derle.sh` -> `yayin/dist/android/pusulla-<sürüm>.aab` dosyasını yükle. Play App Signing'i kabul et.
4. 13 Kasım 2023'ten sonra açılan KİŞİSEL hesapta üretim erişimi için kapalı testte en az 12 kişi kesintisiz 14 gün kalmalı. Testçileri erkenden topla.
5. Üretim erişimi iste, sonra yayınla.
- `.apk` dosyası yalnız telefona elle kurup denemek içindir.

## 3. App Store
1. Apple Developer Program üyeliği (yıllık ücretli).
2. App Store Connect: yeni uygulama, paket kimliği `com.pusulla.app`, dil Türkçe. Metinler `metin/app-store.md`, görseller `gorsel/app-store`.
3. Users and Access > Integrations içinden Admin yetkili API anahtarı oluştur. Depo sırları (depo sahibi ekler): `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8`, `APPLE_TEAM_ID`.
4. Dal `main`'e alındıktan sonra Actions > iOS > Run workflow > "yukle" işaretli. Derleme numarası kendiliğinden artar. Mac gerekmez.
5. TestFlight'ta gerçek iPhone'da dene (ses düzeyi, klavye, paylaşım), sonra incelemeye gönder.
- Nisan 2027'den sonra Apple iOS 27 SDK (Xcode 27) ister: `ios.yml` içindeki `Xcode_26*` seçimi güncellenmeli.

## Denetim komutları
- `node yayin/dene.mjs app 360x640` ve `node yayin/dene.mjs web 1366x768`: paketi tarayıcı motorunda baştan sona oynatır, hata/taşma/dış istek yazar.
- `node magaza/gorsel.mjs [telefon|tablet|iphone|ipad|afis]`: mağaza görsellerini yeniden üretir.
