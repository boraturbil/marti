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

## İkinci parti: 26 soru daha (kullanıcı: "27'sini de ekle"; çikolata markası zaten vardı)
bilim_kurgu_filmi, ask_filmi, muzikal_film, soygun_filmi, hapishane_filmi, film_serisi, cizgi_dizi, rpg_oyunu, dovus_oyunu, insa_oyunu, mario_oyunu, dondurma_markasi, pizza_zinciri, parfum_markasi, giyim_magazasi, operator, canta_markasi, asci, dovuscu, komedyen, manken, yabanci_oyuncu, bilimsel_kesif, tarihi_olay, kale_sur, bulut_depolama. Toplam 205 soru. Yalnız EN ESKİ/EN YENİ; pay ölçülünce diğer modlar açılır.
- Zincir: `cekirdek2.txt` (elle liste) -> `dogrula.js`/`vikipedi.js` (env `IS=work_M CEK=cekirdek2.txt`) -> `derle2.js` -> 50/60/61 -> `bagla2.js` (geçersiz cevaplar da burada) -> `gen_pool_registry.js`. `50_merge`/`60_emit` `--only` tek havuz alır.
- Yılı kaynakta bulunamayan tanınmış Türk markaları/aşçıları yılsız geçerli cevap (TAM olamaz, havuzun en çok ~%9'u); tanınmayanlar girmedi. Yıl uydurulmadı. Kalelerin çoğu "yaklaşık".
- CZN Burak: Türk kaynakları 1994, İngilizce Vikipedi 1996; 1994 yazıldı (sırası değişmiyor).
- Yeni yıl türleri: dogum, olay, yapim.

## Hayvan ve sebze payları
Trends ölçümü uygulandı. Yanlış konuya giden paylar atıldı: Patlıcan (itüzümü), Biber (karabiber), Kabak, Roka, Yeşil fasulye, Deve, Kelebek. `97_entity_check` bunları yalnız "gözle bak" diye listeler; pay uygulamadan önce o liste okunmalı.

## Sıradaki adaylar (yılla oynanabilir, eklenmedi; kullanıcı kararı)
Netflix dizisi, dövüş sanatları filmi, çevrimiçi oyun, aşk şarkısı, ayakkabı markası, kulaklık markası, çocuk kanalı, tarihe geçmiş kadın, astronot, Nobel ödüllü kişi, imparatorluk/hanedan, AB ülkesi (katılım yılı), Amerika kıtasından ülke (bağımsızlık yılı).
