# 2027-01-01: Türkiye saati ve yalnız günlük oyun (kullanıcı kararları)

## Sorular Türkiye saatiyle 00:00'da yenilenir
- "gerçekteki tr saatinde 00:00 da yenilensin, telefondan telefona değişmesin." Gün, kalan süre ve menüdeki tarih `v3/daily.js`'ten gelir: `getTodayKey`, `msToNextDay`, `trDate`, `nowMs` (sabit UTC+3). Başka yerde `new Date()` ile gün hesaplama.
- Cihaz saati yanlışsa: web sitesinde `syncClock` sunucunun Date başlığıyla düzeltir. Telefon uygulaması internetsizdir; saat dilimi sorun olmaz, ama elle yanlış ayarlanmış saat orada düzelmez (çözümü bir sunucu isteği ister; yapılmadı).

## 5 soruluk serbest tur kaldırıldı
- Oyun yalnız günün oyunu: 8 mod x 3 soru. Yöne dokunmak, ok tuşları ve imleçle 3 tur çevirmek yalnız modun açıklamasını gösterir; Oyna/Enter günün oyununu başlatır.
- `actions.selectMode` yalnız testler ve soru denemeleri için duruyor, yayın paketinde kapalı.
- İstatistikteki mod ortalamaları artık günlük cevaplardan dolar (önce yalnız serbest turdan doluyordu). "En iyi" = en iyi gün.
