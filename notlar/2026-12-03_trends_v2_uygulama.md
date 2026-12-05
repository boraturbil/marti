# 2026-12-03 — Trends v2 payları: 9 soruya uygulandı

## Sorun
Eski Trends ölçümü (90_trends_tr.js) düz kelime sayıyordu: "kanun" (yasa) müzik aletine, "Beşiktaş" (takım) ilçeye karışıyordu.
92_trends_v2.js her cevabı Google "konu"su (Knowledge Graph varlığı) olarak ölçüyor; anlam karışmıyor.

## Karar (kullanıcı onayı: "temiz olanlara uygulayalım")
`96_share_v2.js --apply --only` ile yalnız şu 9 soru:
muzik_aleti_01, baskent_01, olimpiyat_sehri_01, havayolu_01, turk_dizisi_01, para_birimi_01, element_01, gezegen_01, osmanli_padisahi_01.

## Nasıl seçildi (üç kapı)
1. **Konu eşleşmesi** — `tools/harvest/97_entity_check.js` (kural tabanlı): aynı konu iki cevapta, yanlış tür (model/tür/ofis),
   film/dizi yılı havuz yılından >1 farklı, yer sorusunda Türkiye dışı yer. `96 --apply` bu denetimi kendisi çalıştırır; hata varsa yazmaz.
   Elenen: ist_ilce (Kartal→Moldova, Tuzla→Bosna, Ataşehir→belediye binası), meyve (Kiraz=Vişne), otomobil (Opel→Corsa…),
   pixar (Ters Yüz 2=Ters Yüz…), dk_sampiyon (Fransa=Brezilya), film (Joker→2024), turk_filmi (Yol→film türü) ve diğerleri.
2. **Oyuncunun gördüğü sonuç** — her modda TAM/ÇY/…/ZAYIF dağılımı eski ve yeni yan yana.
   Elenen: dunya_sehri (dünya geneli ölçüm: New York TAM, İstanbul ilk sıralarda değil, Edirne nadir TAM),
   ulke (nadir TAM Azerbaycan/Finlandiya; 195 ülkenin 30'u ölçülü).
3. **Tüm veri seti** — her sorunun bütün havuz cevapları (ölçülü + ölçüsüz) eski/yeni kademe, havuz kapsamı, bağımsız bilinirlik (sl) uyumu.
   9 soruda: anlam karışması yok, AI tahmini yok (başkent, para birimi, Türk dizisi eskiden tamamen AI idi), ölçüsüz kuyruk eskisiyle aynı kuralla işliyor.
   Kapsam kuralı kullanıcı kararıyla aynı (2026-11-29: en bilinen 30 satır).

## Sonuç
Mod kaybeden soru 0; oynanabilir 40 → 41; yaygın/nadir'e yeni giren: başkent, para birimi, element, gezegen, padişah.
tier_full_test 125/125, v2 check 868/868, daily_sim hatasız, game_smoke 10/11 (eski EPOCH testi, önceden de kırık).

## Açık kalan (oyunun geneli, bu değişiklikten bağımsız)
Nadir modu oynanan 31 sorunun yalnız 9'unda havuzun ≥%60'ı ölçülü. Ölçülmeyen cevaplar nadirde düz YAKIN alıyor:
gerçekten nadir bir cevap (ör. Ngerulmud) ile orta bilinen bir cevap aynı puanı alıyor. Kalıcı çözüm: Trends ölçümünü havuzun tamamına
genişletmek (uzun süren, hız sınırlı iş) ya da nadir modunu yalnız kapsamı yeterli sorulara açmak.
