# 2027-01-01: rakip oyunlardan türeyen sorular, sıralama, mağaza kontrolü

İstek: krillion/wonderhop takibinden çıkan soruları cevap ve oranlarıyla oyuna al; Türkiye'de cevaplaması çok zor olanları ve çalışmayanları alma/sil; sıralama ekle; mobil ve mağaza uyumu.

## Eklenen 19 soru (EN ESKİ + EN YENİ)
alisveris_sitesi, mesajlasma, yemek_uygulamasi, kahve_zinciri, otel_zinciri, polisiye_dizi, komedi_dizisi, animasyon_filmi, korku_filmi, biyografi_filmi, tv_yarismasi, cocuk_kitabi, oto_modeli, yabanci_grup, nisanci_oyunu, strateji_oyunu, spor_oyunu, spor_turnuvasi, devlet.
- Cevaplar elle seçildi, yıllar Vikiveri ve Vikipedi ile karşılaştırıldı (`v3/rev/new200/dogrula.js`, `vikipedi.js`, `derle.js`, `bagla.js`, `gecersiz.js`). Kaynakta doğrulanamayan yıllar "yaklaşık / elle derlendi" işaretli; türü veya yılı şüpheli olanlar alınmadı.
- YAYGIN/NADİR ve çapraz modlar yalnız gerçek Google Trends payı ölçülünce açılır. Tahminî pay yazılmadı.
- Yıl ekseni olmayan 19 taslak (AB ülkesi, salata, ayakkabı, kış sporu...) `v3/rev/new200/bekleyen/` içinde; payları ölçülmeden oyuna girmez.

## Çıkarılan 9 soru (Türkiye'de çok zor)
abd_eyaleti, abd_baskani, kanada_eyalet, alman_eyaleti, italya_bolgesi, firavun, satranc_sampiyon, nobel_edebiyat, takimyildiz. Geri almak: git geçmişi. Arka planları kaynakta duruyor, pakete girmiyor.

## Pay denetimi
- Yanlış konuya eşlenmiş paylar kaldırıldı (`v3/tools/harvest/share_drop.json`).
- Çorba, tatlı, meyve, sebze, hayvan, meslek, marka, icat, nehir, kahvaltılık havuzlarında bilinirlik sırası (sl) boştu: ölçüm adayları da kapsama kapısı da rastgele satırlara bakıyordu (Çilek ve Portakal hiç ölçülmemişti). `bilinirlik.json` + `61_bilinirlik.js` elle sıra verir. Bu sıra pay DEĞİLDİR. 60_emit'ten sonra 61 mutlaka çalıştırılır.

## Sıralama (leaderboard)
Sunucu `sunucu/siralama.mjs`, kurulum `sunucu/KURULUM.md`, arayüz `v3/ui/leader.js`. İsteğe bağlı katılım, oyunun verdiği takma ad, e-posta/IP kaydı yok. Sunucu kurulana kadar `yayin/ayar.json` `siralama: false` ve mağaza paketinde düğme gizli. Açılınca `magaza/BEYANLAR.md` ile birlikte beyan edilir. Puanı sunucu kademelerden hesaplar ama kademeyi cihaz bildirir; kararlı biri hile yapabilir.
