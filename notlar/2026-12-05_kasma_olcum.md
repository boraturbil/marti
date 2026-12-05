# 2026-12-05 — Kasma ölçümü ve düzeltmeler (görüntü değişmeden)

Kural (kullanıcı): arka plan görsellerinin çözünürlüğü/kalitesi düşürülmez. Küçültme denendi, reddedildi.

## Ölçüm (headless Edge, gerçek GPU, 1366×768; "yavaş" = CDP CPU 4× yavaşlatma ≈ orta telefon)
| Konu | Önce | Sonra |
|---|---|---|
| Levha her karede yeniden ölçekleniyordu | — | transform scale ile (diorama.js `place`) |
| Yeni soruda sahne değişimi (`setScene`) | 55 ms (yavaşta ~225 ms) tek kare donma | 0–1 ms; geçişteki en uzun kare yavaşta 200–240 → 17–50 ms |
| Gölge filtreleri (`.dio-fg`, `.dio-cat`, pusula) | açık/kapalı fark ölçülemedi (120 fps sabit) | dokunulmadı |
| Arka plan görselinin kendisi (prefetch'li) | geçişte takılma yok (9 ms) | dokunulmadı |

## Asıl neden
Kağıt diorama modunda eski piksel sahne motoru (`scenes/core.js`) gizli tuvallerde (paper.css `display:none`) çizmeye devam ediyordu:
her yeni levhada tüm piksel sahnesini sıfırdan kuruyor (`th.build`), saniyede 12 kare boyuyordu. Görünmüyordu ama işlemciyi yiyordu.

## Düzeltme
`core.js`: `P.paper` açıkken (diorama yüklü) `staticFor` sahne kurmaz, `frame()` çizmez; sahne durumu/yürüyüş zamanı aynen işler
(diorama `P.scene.state()` okur). `?bg=pixel` modunda (P.paper yok) her şey eskisi gibi çizilir.
Testler: walk_sync 3/3, plates72 PASS, scene_pick 46/46, tier_full 125/125, game_smoke 10/11 (eski EPOCH testi).

## Oyna → pusula dönüşü → oyun başlangıcı donması
Oyna'dan sonra günlük rota kurulurken (`startDaily → ensureDayRecord → planDayQids → isEligibleForMode → engine.axesOf`)
her soru 8 mod için ayrı ayrı hesaplanıyor, her havuz satırının adı her seferinde `toLocaleLowerCase('tr-TR')` ile çevriliyordu.
| | Önce | Sonra |
|---|---|---|
| Oyna sonrası tek görev (normal) | 2831 ms | 57 ms |
| Aynısı, CPU 4× yavaş | ~11 sn (ölçüm penceresini aştı) | 271 ms |
Düzeltmeler (sonuç birebir aynı): `engine.js` `trLower` önbellekli küçük harf (I/İ/U+0307 içermeyen etikette düz toLowerCase;
25 733 etikette fark 0); `game.js` `axesFor` soru başına axesOf önbelleği (havuz/pay nesnesi değişirse yeniden hesap);
`warmAxes` menüde boşta (requestIdleCallback) soruları parça parça önden hesaplar. Kalan 271 ms'nin çoğu soru ekranının kurulması (question.js).

## Kalan
Sabit durumda ana iş parçacığının en büyük kalemi stil yeniden hesaplama (her karede yazılan inline stiller). Ayrı iş.
