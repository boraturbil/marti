# İsteğe Bağlı (Lazy) Havuz Yükleme (2026-12-06)

## Ne değişti
- `v3/index.html` artık açılışta 69 adet `data/pool/*.js` (1457,6 KB) ile `data/invalid_a.js` / `data/invalid_b.js` (90,8 KB) dosyalarını yüklemiyor.
- Açılış çekirdeği: `data/_meta.js`, `pool_registry.js`, `pool_loader.js`, `data/q_demo.js`, `data/q_demo2.js`, `data/sibling_map.js`.
- Açılış veri boyutu: **1647,0 KB → 98,7 KB** (`pool_registry.js` + `pool_loader.js` dahil 117,1 KB). Toplam `index.html` JS+CSS: **2777,1 KB → 1253,3 KB**.

## Nasıl çalışıyor
- `v3/pool_registry.js`: Her havuzun satır sayısını ve her sorunun önceden hesaplanmış eksen/mod bilgisini (`axis`, `modes`, `time`, `pop`, `combo`) ve gerekiyorsa `invalid`/`share` betik yolunu tutar (`node tools/gen_pool_registry.js` ile üretilir). Böylece günlük rota (`planDayQids`) ve serbest oyun seçimi havuzlar yüklenmeden çalışır.
- `v3/pool_loader.js`: Dinamik `<script>` etiketiyle yükler (`file://` ve `http(s)://` uyumlu), aynı URL için çift yüklemeyi engeller, hata/zaman aşımında geri çekilerek en fazla 2 kez yeniden dener.
- Ön yükleme (`game.js`):
  - Menüde boşta (`warmAxes` sonrası) günün ilk 1–2 sorusunun havuzu önden ısıtılır.
  - Mod tanıtım kartı (`introThenQuestion`, ~3,5 sn) açıkken mevcut + sonraki 2 sorunun havuzu yüklenir.
  - Her soruda (`showQuestion`) sonraki 2 soru (günlük mod sonuna gelindiyse sıradaki modun ilk soruları dahil) önden yüklenir.
  - Oyuncu havuz henüz gelmeden cevap/pas/süre dolumu tetiklerse `ensureQuestionData` tamamlanana kadar güvenle bekler; havuz zaten bellekteyse (ör. Node testleri) tamamen eşzamanlı çalışır.

## Yeni havuz ekleme (100 yeni soru için)
- Yeni havuz (`data/pool/<id>.js`) ve soru (`data/q_*.js`) eklendikten sonra `node tools/gen_pool_registry.js` çalıştırılır; `index.html` veya oyun koduna dokunulmaz.
