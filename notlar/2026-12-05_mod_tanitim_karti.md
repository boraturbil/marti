# 2026-12-05 — Mod tanıtımı (soru kartında)

İstek (kullanıcı): mod adı sol üstte küçük kalıyor; günün rotasında her modun başında, sorudan önce 3–4 sn mod bilgisi gelsin, gitsin.
Oyuncu Enter'a basmadan kendiliğinden geçsin. Ayrı/büyük ekran ve pusula istemedi: soru kartıyla aynı boyutta olsun.

## Son hâl
- `ui/question.js` `mode:intro`: soru kartının (`.qbody`) içinde soru satırı + süre çubuğu yerine mod adı (mod renginde, yön oku) ve kuralı
  (config `hint`). Kart yüksekliği soruyla aynı (~183/185 px). Cevap kutusu görünmez (yer tutar), tuşlar yutulur; Esc menü.
- `game.js` `introThenQuestion`: `MODE_INTRO_MS` 3500 sonra soru aynı karta gelir. Yalnız günün rotasında, modun ilk sorusundan önce
  (Oyna'dan sonra ve mod sonucundan sonraki her mod); yarıda kalan moda dönüşte ve serbest oyunda yok.
  `?bg=pixel`, `?mock`, `?nointro`, node testlerinde atlanır. İlk sorunun arka planı bu sırada önden yüklenir.
- `scenes/diorama.js`: kedi ve ön plan `intro` fazında da sahnede.
- İlk deneme (ayrı tam ekran kart + büyük pusula, `ui/modeintro.js`) kullanıcı isteğiyle kaldırıldı.
