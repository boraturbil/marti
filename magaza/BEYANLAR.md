# Mağaza formlarına yazılacak cevaplar

Dayanak: tek dış bağlantı isteğe bağlı sıralama (`v3/ui/leader.js` -> `https://pusulla.com/api`, 2027-01-01). Katılmayan oyuncudan hiçbir şey gönderilmez (pencere açılırsa yalnız tablo okunur; `yayin/dene.mjs` oyun boyunca başka istek olmadığını denetler). Hesap/reklam/ölçüm/satın alma yok, yazılan cevaplar cihazda kalıyor.

## Google Play: Uygulama içeriği
| Form | Cevap |
|---|---|
| Gizlilik politikası | Web sürümündeki `gizlilik.html` adresi |
| Reklamlar | Hayır, reklam yok |
| Uygulama erişimi | Tüm özellikler kısıtlamasız (giriş yok) |
| Veri güvenliği: veri topluyor mu | Evet. "Kimlikler > Kullanıcı kimlikleri" (rastgele oyuncu numarası) ve "Uygulama etkinliği > Diğer eylemler" (günlük puan, sonuç katmanları). İkisi de: isteğe bağlı, amaç "Uygulama işlevselliği", aktarımda şifreli, geçici değil |
| Veri güvenliği: paylaşıyor mu | Hayır |
| Veri silme isteği | Evet, uygulama içinde: Sıralama > Sıralamadan çık (anında siler). Hesap oluşturma yok |
| Reklam kimliği (AD_ID) | Kullanmıyor |
| Hedef kitle | 13 ve üstü. (13 altı seçilirse Aile politikası devreye girer.) |
| Haber uygulaması / sağlık / finans / devlet | Hayır |
| Kategori | Oyun > Bilgi Yarışması (Trivia) |

İçerik derecelendirmesi (IARC), kategori "Oyun": şiddet, korku, cinsellik, küfür, uyuşturucu, kumar, kullanıcı etkileşimi, konum paylaşımı, dijital satın alma: hepsi **Hayır**. (Sıralama yazışma değildir: adları oyun verir, serbest metin yoktur.)
Alkol/tütün: **Hayır**. 1 Ocak 2027 taramasında cevap havuzlarının ana adlarında içki ya da tütün ürünü çıkmadı.

## App Store Connect
| Form | Cevap |
|---|---|
| App Privacy | Data Collected, Linked to You, Not used for tracking: **User ID** (rastgele oyuncu numarası) ve **Gameplay Content** (günlük puan). Amaç: App Functionality. Pakette `PrivacyInfo.xcprivacy` aynısını söyler |
| Gizlilik politikası adresi | Web sürümündeki `gizlilik.html` |
| Yaş derecelendirme | Tüm içerik soruları "None"; sosyal medya, sohbet, kullanıcı içeriği, web erişimi, kumar, ganimet kutusu, konum paylaşımı, flört: "No" |
| Şifreleme (Export compliance) | Muaf; `ITSAppUsesNonExemptEncryption=false` pakette |
| İçerik hakları | "Üçüncü taraf içeriği var mı": Evet (Vikiveri CC0, Vikipedi CC BY-SA, GeoNames CC BY); kullanım hakkı var |
| DSA (AB) tacir durumu | Geliştirici kendisi beyan eder |
| Fiyat | Ücretsiz |
| İnceleme notu | `metin/app-store.md` içinde, İngilizce |
