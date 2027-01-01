## UPDATE 2027-01-02 (read first) — English edition is on
- `EN_READY: true`. Site /en/, one bilingual app (phone language decides, TR/EN button). 90 questions, data in `v3/data/en`, contract `notlar/en/PLAN_EN.md`, data notes `notlar/en/SORULAR_EN.md`. Rebuild: `node v3/tools/harvest/en/30_build.js` (source pinned to commit dbe0f50, needs the local `cache/`), then `check_en.js`.
- New UI text goes into BOTH `v3/lang/tr.js` and `v3/lang/en.js`, never into the UI files. The leaderboard is Turkish only. The English day starts at the player's own midnight; the Turkish day at Turkey time.
- App 1.0.0 (1) in Play is Turkish only; 1.0.1 (2) is the first bilingual build.

## UPDATE 2027-01-01 (later; branch `claude/rakip-sorular`, on top of `claude/magaza-yayin`; read first)
- 19 new questions from the competitor tracking wired on the year axis (EN ESKİ/EN YENİ); 9 too-hard ones removed (US/Canadian/German/Italian regions, US presidents, pharaohs, chess champions, Nobel literature, constellations). 179 questions. Full note: `notlar/2027-01-01_rakip_sorular_siralama.md`.
- Pool rebuild order is now 50_merge -> 60_emit -> `61_bilinirlik.js` (familiarity order for 10 pools whose `sl` was empty; not a share).
- Shares: wrong Trends topics are listed in `tools/harvest/share_drop.json`. Measure with `TRENDS_PAUSE=9000 node tools/harvest/92_trends_v2.js --only <id>`, then 97, then `96 --apply --only`, then `gen_pool_registry.js`; add yaygin/nadir (and cross modes) to MODE_FIT only when the share is applied. check.js "gecerli eksen yok" = still waiting for Trends; such questions are not shown.
- Leaderboard: `sunucu/` (server, test, install guide) + `v3/ui/leader.js`. LIVE since 2027-01-01: `pusulla-siralama.service` on our server, data in `/srv/pusulla/veri`, Caddy `/api/*`, `siralama: true` in `yayin/ayar.json`. After editing `siralama.mjs`, copy it to `/srv/pusulla/api/` and restart only that service. Keep `magaza/BEYANLAR.md` in step. `yayin/dene.mjs` joins and then leaves the leaderboard, so it is safe on the real site.
- Second batch, same day: 26 more questions on the year axis (205 questions total), plus hayvan/sebze shares. Files `v3/rev/new200/{cekirdek2.txt,derle2.js,bagla2.js}`; details and next candidates in the same note. Read the `BAK` list of `97_entity_check` by eye before applying a share (Patlıcan had matched Nightshade).
- Third batch, same day: 48 more topics (253 questions, 213 playable, 40 waiting for Trends). Files `v3/rev/new200/{cekirdek3.txt,derle3.js,ulkeler3.js,bagla3.js,yayimla3.sh}`; 46 share-only topics wait in `rev/new200/bekleyen/` (only 92_trends_v2 reads them). Note: `notlar/2027-01-01_kalan_rakip_sorular.md`.
- Matcher fix: rows with `f & 8` no longer lose ALL aliases (1168 rows; Mourinho, Dali, Kapadokya were rejected). Hand-written raws carry `onay: true` so long English titles pass the alias filter.
- Day = Turkey time (UTC+3) everywhere, from `v3/daily.js` only; the 5-question free round is gone (daily 8x3 only). Note: `notlar/2027-01-01_tr_saati_ve_tek_oyun.md`.
- Drafts without years wait in `v3/rev/new200/bekleyen/`.
- Engine fix: in EN ESKİ/EN YENİ one extreme year (776 BC) used to push every other answer to score 0, so fame decided the order (7 questions). `engine.js` evalRow no longer clamps in time-only modes; `tier_full_test` fails on reversed order.

## UPDATE 2027-01-01 (branch `claude/magaza-yayin`; read second) — store and web release package
- Goal (user): ship to Play Store, App Store and browser. Steps for a human: `magaza/GONDERIM_REHBERI.md`; form answers `magaza/BEYANLAR.md`; rights questions `magaza/HAK_KONTROLU.md`; texts `magaza/metin/`.
- `yayin/ayar.json` = single source for version, build number, site, contact e-mail. `yapi` must grow with every upload. App id `com.pusulla` (permanent after the first upload).
- `node yayin/paketle.mjs` copies only runtime files of v3 -> `yayin/dist/web` and `mobil/www` (both ignored by git) and stops on a missing file. Release flag `PUSULLA_RELEASE` turns dev mode and query flags off (the app runs on localhost, so dev mode would have been ON).
- `yayin/kopru.js`: Android back = Esc, native share sheet, keyboard height, service worker (web only). `yayin/yayin.css`: safe areas, 360 px fixes. Game changes: `sound.js` (silent in background, iOS volume through Web Audio), `ui/story.js` (native share, address only when `site` is set), `ui/overlay.js` (privacy link).
- Android: `bash yayin/android-derle.sh` -> signed .aab/.apk in `yayin/dist/android`. The upload key is OUTSIDE the repo; never commit it. iOS: no Mac needed, `.github/workflows/ios.yml` (unsigned build + simulator on push; signed upload by hand, needs 4 repo secrets). Web: `.github/workflows/web.yml`, by hand, needs Pages enabled by the repo owner.
- Checks: `node yayin/dene.mjs app|web WxH` plays the package start to finish; `node magaza/gorsel.mjs` rebuilds store screenshots.
- Verified 2027-01-01 on CI (commit b155653): Android emulator (offline, keyboard, Back prompt, share sheet) and iPhone + iPad simulators (keyboard, share sheet). iOS keyboard fix: App.swift ignores only the container safe area, so SwiftUI shrinks the view; do not set the Keyboard plugin back to native resize. NOT verified: real phones, sound by ear, the signed iOS upload job.
- Website: pusulla.com on our own server (the one that runs the Izmir game), files in `/srv/pusulla/guncel` (symlink to `surumler/<date>`), served by the shared Caddy. Deploy with `yayin/sunucu-yukle.sh`; no Caddy change needed. Only ever `systemctl reload caddy`, never restart (live game sockets). Izmir's `kur.sh` rewrites the whole Caddyfile and would drop the Pusulla blocks. 2027-01-01: LIVE, tested on the real address (certificate, www, play-through, offline, leaderboard).
- The .aab/.apk and the store share screenshots were built before `site` was set; rebuild once the support e-mail is in `ayar.json`.
- Known: `walk_sync_test` fails on this PC before these changes too (page script not ready in time: `startDaily` of undefined).

## UPDATE 2026-12-06 (dal `claude/new100-finish`; read first)
- 100 new questions wired: data/q_new100.js + data/pool/<100 ids>.js (plan/briefs/reports: v3/rev/new100/PLAN_FINISH.md, N1/N2/P2_report.md). Playable 78 (36 year axis, 42 Trends share axis). 22 have `modes: []` until shares exist: 19 Trends-blocked (list in P2_report.md §4), bakliyat_01 (entity check), market_zinciri_01 + dans_01 (coverage <60%). Next: rerun 92_trends_v2.js for those 19 when Google unblocks.
- Lazy pool loading (user decision): pool_loader.js + pool_registry.js (tools/gen_pool_registry.js); start data 1647 KB -> ~212 KB incl. q_new100. Note: notlar/2026-12-06_lazy_pool_loading.md.
- Harvester `mul` label bug fixed (lib/open_util.js, 45_generic.js). Do NOT --force re-harvest W2/W3/W4 pools (raws curated; now committed under tools/harvest/out/raw_*.json).
- Matcher folds non-Turkish accents (Pelé=Pele). check.js counts real start load and accepts the kaş case. game_smoke EPOCH test date-independent.
- Cross modes: 14 eligible questions (was 4), daily route 0 repeats.
- User decisions: "Dünya ..." pools accept Turkish names. ballon_dor = men only.
- check.js HATA 52 = 30 old (no axis / share sum, existed before) + 22 above. Tests: v2 868/868, game_smoke 11/11, tier_full 315/315, match 24/24, daily_sim, walk_sync, plates72, scene_pick, invalid, countdown, pool_loader pass.
- Open: satranc_sampiyon recheck after 12 Dec (Sindarov win -> 23 rows); market_zinciri small; app/site/software tail years sampled only; W3 tr_sarkici/tr_oyuncu/tr_sairi mul recheck not reported; phone perf not measured.

## UPDATE 2026-12-05 (dal `claude/geri-sayim` -> entegrasyon; read first)
- Mod tanıtımı (`ui/question.js` `mode:intro`, `game.js introThenQuestion`): günün rotasında her modun ilk sorusundan önce soru kartının içinde, aynı boyutta ~3,5 sn mod adı (mod renginde, yön oku) + kuralı; sonra soru aynı karta gelir. Düğme/Enter yok (tuşlar yutulur, Esc menü). Serbest oyunda ve yarıda kalan moda dönüşte yok; `MODE_INTRO_MS` (3500), `?nointro` ile kapanır. Kullanıcı ayrı ekran + büyük pusula denemesini istemedi (kaldırıldı). Not: `notlar/2026-12-05_mod_tanitim_karti.md`.
- Kasma düzeltmeleri, görüntü değişmeden (`notlar/2026-12-05_kasma_olcum.md`): (1) levha her karede yeniden ölçeklenmiyor (diorama `place` transform scale); (2) kağıt modda eski piksel motoru (`scenes/core.js`) artık gizli tuvallere çizmiyor (her yeni soruda 55 ms / yavaş cihazda ~225 ms donma kalktı; `?bg=pixel` aynı); (3) Oyna'dan sonraki donma 2,8 sn → 0,06 sn (`engine.js trLower` önbellekli tr küçük harf, `game.js axesFor` soru başına axesOf önbelleği, `warmAxes` menüde boşta önden hesap). Kullanıcı kuralı: arka plan görsel kalitesi/çözünürlüğü düşürülmez (küçültme denendi, reddedildi).
- Trends v2 payları 9 soruya uygulandı (müzik aleti, başkent, olimpiyat şehri, havayolu, Türk dizisi, para birimi, element, gezegen, padişah): Google "konu" ölçümü, "kanun"=yasa / "Beşiktaş"=takım karışması yok. Yeni `tools/harvest/97_entity_check.js` (konu eşleşme denetimi) ve `96_share_v2.js --only/--dump` + apply kapısı. Not: `notlar/2026-12-03_trends_v2_uygulama.md`. Açık: ist_ilce eski Beşiktaş verisiyle (Kartal/Tuzla/Ataşehir yanlış konu, yeniden ölçülmeli); nadir modunda 31 sorunun yalnız 9'unda havuz kapsamı ≥%60.
- Telefon performansı ölçülmedi (yarıda kaldı). Testler: tier_full 125/125, daily_sim, walk_sync 3/3, plates72, scene_pick 46/46, invalid 9/9, v2 868/868, game_smoke 10/11 (eski EPOCH testi).

## UPDATE 2026-12-02 (dal `claude/geri-sayim` -> entegrasyon; read first)
- Yeni oyuna geri sayım (`v3/ui/countdown.js`): sorular cihazın yerel saatiyle 00:00'da yenilenir. Gün sonucunda "Yeni oyun" sayacı (kağıt rakam taşları); menüde gün bittiyse pusula ortasında yalnız sayaç (kullanıcı seçimi; TAMAM yazısı yok). Gece yarısı menü/özetteyken taze menüye döner, soru ortasında dokunmaz. Test `tools/countdown_test.js` 6/6.
- Günün rotasında soru tekrarı yok (`game.js planDayQids`): çapraz olmayan 12 soru birbirinden ve çapraz sorulardan farklı, mod içinde tekrar yok. ÇAPRAZ MODLAR şimdilik aynı 4 soruyu paylaşır (tarayıcı, sosyal medya, film, şarkı: tek uygun olanlar; kullanıcı kararı "soru ekleyince düzeltiriz"). Tekrarlı yarım gün kaydı açılışta onarılır. game_smoke'a 2 test.
- Sonuç örnekleri modun gösterdiği bilgiyi (yıl/pay) taşıyan satırdan seçilir. Oyuncunun ölçülmemiş cevabında pay boş kalır (kullanıcı: böyle kalsın; çözüm Trends ölçümünü genişletmek).
- Katman kareleri sembollü (★ ◆ ● ▲ ▼). Palet: ÇOK YAKIN mor, YAKIN yeşil, UZAK mavi (bir aşağı kaydı), TAM/ZAYIF aynı; paylaşım emojileri 🟪🟩🟦.
- Bilinen: game_smoke "biten gun tekrar oynanamaz - EPOCH oncesi #1" tarih geçtiği için düşüyor (test 1. günü bekliyor), kod hatası değil. Headless Edge bu makinede ara ara açılmıyor (DevTools satırı gelmiyor).

## UPDATE 2026-11-30 (later) — new-question status, data size, open items
- Drafts delivered: 51 (W3 31 + W4 20); 0 in the game. W1 and W2 were still running when this was written. Worker files are local and uncommitted: v3/data/manual/<new ids>.js, v3/rev/new100/ (BRIEF, q_W*.json, W*_report.md), v3/tools/harvest/45_generic.js, new100.json, spec_W*.json, out/raw_<id>.json. They exist only on this PC.
- Data-loss bug: many Wikidata names exist only as language "mul"; 45_generic + lib read tr/en and silently drop rows (e.g. Federer, Djokovic, Michael Jordan, Kobe). W4 patched it only in a private scratch wrapper (do NOT --force re-harvest W4 pools). W1/W2 were warned. W3 pools still need a check; fix the shared harvester before any new harvest.
- Before wiring: add pools.json/_meta entries (or pass --in-dir to 50_merge); sl=0 rows exist; W3: folk-dance list has no named source, district/PM lists not re-verified, some lists hand-picked; W4: years mostly not source-verified, long tails only sampled, writer harvest incomplete, muharebe has no yearKind, "Dunya" pools include Turks, matcher does not fold é.
- Stadium question uses scene atletizm_stadyumu (W4 already applied).
- Data size, measured: the game loads ~1649 KB raw data (limit 1843 KB, a project-set limit). v3/tools/check.js reports 2136.5 KB because it also counts data/manual (447 KB) and data/share (41 KB), which index.html does not load (tool bug, not fixed). The ~100 new pools will exceed the real limit. Per-pool cap from the plan is ~400 rows / ~40 KB (not 40 rows). Initial load of all index.html js+css: 2757 KB raw, 826 KB gzip.
- OPEN USER DECISION: load answer pools on demand (recommended) vs keep eager loading. Not implemented; do not start without the user's yes.
- check.js also reports 2 errors from the kas fix (q_demo2.js invalid aliases "Kaş"/"Kaşlar" collide with the pool row under folding). The matcher handles it (match_test 23/23); the check tool needs to learn this case. Not fixed yet.
- Trends still blocked (stopped at antik_kent_tr_01, 34 done). Retry hours later with 92_trends_v2.js; trends_v2.json is modified and uncommitted.

## UPDATE 2026-11-30 — 100 new plates wired + new-question pipeline (in progress)
- 100 plates added: v3/assets/paper/bg_<id>.webp (2688x1520), registered via tools/paper/register_plates.js (now reads levha72 + levha100 manifests; 172 plates; the old 72 entries are unchanged). Fallback aliases come from plates72.js (one line added in scenes/diorama.js). Walkway f in plate_f.json was estimated from gridded contact sheets and checked on overlay sheets (all 4 viewed); NOT yet verified in the running game (browser pane was unavailable).
- The new "stadyum" plate is registered as `atletizm_stadyumu` (old `stadyum` plate keeps its id); the stadium question must use that scene.
- New plates have no water/road movers (exterior day/dusk/dawn get clouds + birds, interiors nothing). They show in gameplay only once the new questions land; preview with ?scene=<id>.
- Tests: plates72_test PASS, scene_pick 46/46, scene_smoke 50/50, game_smoke 9/9, walk_sync 3/3, match 23/23, v2 868/868.
- New 100 questions: 0 wired yet. Brief in v3/rev/new100/BRIEF.md (local, uncommitted), harvester tools/harvest/45_generic.js (uncommitted); worker agents still building pools. Google Trends is blocked again (stopped at antik_kent_tr_01, 34 done); retry some hours later. P-only questions must not ship without Trends shares.
- W3 delivered (rev/new100/W3_report.md, local): 31 draft questions; only vitamin and dinozor can ship on years without Trends (confirm that the year meaning really is "kesif"). Integration blockers: 50_merge --only needs --in-dir or pools.json entries for new pools; some rows have sl=0; district and PM lists were curated by the model, not fully sourced.
- Also done: kaş/Kas false accept fixed (matcher strictInvalid), walk_sync_test fixed, removed refs/put_list.txt (signed upload URLs; still in git history, expired 2026-11-30 18:50 TRT; no force push).

## UPDATE 2026-11-30 character variants (read first)
- Round 5 (film-exact fan looks): turtle generated first try; fox, squirrel, gazelle, rabbit, cat blocked by the safety filter, then generated on retry with costume-only descriptions (no film or person names). All 6 in fan_birebir/ (local only). Balance now 4866.42. Waiting for user feedback.
- Paper-cut animal sheets (Higgsfield gpt_image_2_6, cat ref 0cce57c2) in v3/shots/ai_bg/karakterler/. LOCAL ONLY: not pushed, not wired into the game.
- Variant letters (see karsilastirma/*.jpg): A = first round (cat outfit), B = Turkish theme (v2/), C/D = global (global/ _a/_b), E = fan theme (fan/). Cat has no B; sincap and ceylan have no A; kopek and kapibara have no E.
- Waiting: user picks a variant per animal. Then animation frames (quote cost first).
- Known: back view probably mirrors the hand prop on fan sheets; rabbit E reads skirt-like. Fan/political themes carry trademark/sensitivity risk for a global release.
- Plans: v3/rev/KARAKTER_{KIYAFET,GLOBAL,FAN}_PLAN.md. Credits in v3/rev/KREDI_KAYDI.md (balance 4878.42).

## UPDATE 2026-11-29 gece: bitiş ekranı (dal `claude/bitis-ekrani`, read first)
- GÖREV 1 DONE: mod sonucu + günün sonucu yeniden yapıldı (`v3/ui/screens.js`, `v3/paper.css` sonundaki blok).
  - Mod sonucu satırları soru sonuç kartındaki katman satırı stili (renkli kare + katman adı, +puan, konu + cevap); üstte puanlı kareler.
  - Günün sonucu tek sütun; "Paylaşım (cevaplar gizli)", "Bugünün en iyi cevapların", "YENİ GÜN (dev)" kaldırıldı (dev eylemi `resetDaily` kodda duruyor).
  - Okunurluk: satırlar 17-24 px, koyu mürekkep renkleri; 1366x768'de kart ekrana sığıyor.
  - PAYLAŞ = 1080x1920 Instagram hikâyesi görseli, yeni `v3/ui/story.js`: Boğaz levhası, `cat_happy.webp` 3. kare (zıplayan kedi, YENİ GÖRSEL/KREDİ YOK), pusula + kağıt harfli logo, puan kartı, 8x3 katman kareleri (cevaplar gizli), "Sen de oyna: pusulla.io". İçerik Instagram üst/alt arayüz bantlarının dışında. Önizleme penceresi: PAYLAŞ (Web Share dosya desteği varsa) / İNDİR / KAPAT. file:// altında tuval kilitli olduğundan indirme yok, uyarı yazıyor.
  - 204 hatası: sebep KARMA'dan kalan yüzdelik puan (çapraz modlarda satır 64 gibi puan alıyor, kare ise katman puanını 50 gösteriyordu). main'deki ae5d0fa yüzdeliği kapatmıştı; ek olarak game.js yedek puanlayıcısı katman puanına sabitlendi, mod/gün toplamı her zaman satırların toplamı (`sumLegScore`), ekran da toplamı satırlardan hesaplıyor. Testler: game_smoke (mod toplamı = satır toplamı, satır puanı = katman puanı), tier_full_test (her satır katman puanında).
  - Ekran görüntüleri (repo dışı): oturum klasörü `bitis-ekrani/`.
- GÖREV 2 DONE (arka planlar, `v3/scenes/diorama.js`):
  - Eksik ortak hareketliler KODLA ÇİZİLDİ (Higgsfield kredisi harcanmadı; bu oturumda Higgsfield aracı yoktu): `v3/tools/paper/lib_sprites.js` (çizim) + `lib_sprites_run.js` (headless Edge -> `assets/paper/props/lib/*.webp`). kirlangic/yarasa/kelebek (2 kare, kanat çırpar), balon, kagit_ucak, bulut_ince, fener, pervaneli, yelkenli, kargo_gemisi, otobus, tren, araba + ön plan fg_flama/cim_tutam/dal_sol/perde/sarmasik/kaya_kenar. Beğenilmezse manifest L1-L4/F1 sayfaları AI ile üretilebilir (tahmini 10-20 kredi; sor).
  - diorama: `LIB` (gök), `GROUND` (su/yol), `MEASURED` (22 yeni levhada ölçülmüş su/yol şeridi + korkuluk çizgisi + xr). Ölçüm: 34 levha ızgaralı kontak sayfasından gözle; şeridi olmayan levhalar (havana_sokak, chicago_kort, alp_mandira, garaj_1980, arcade_sokagi, ofis_kuleleri, hollywood_1950, kasaba_meydani, anadolu_sehri, oyuncak_kasaba, col_gecesi, himalaya; carsi_bulvari'nde su yok) yalnız gök. X1/X2 özel sprite'lar (f1_araba, yat, kanal_teknesi, yak, zurafa, deve, maden_vagonu...) hâlâ yok; benzerleri kullanıldı (kanal teknesi -> kayık, yat -> yelkenli).
  - Su/yol araçları kart ve birbirine değince söner (gövde kutusuyla); gök öğeleri parallax 0.45-1.1, boşta kayma 0.5% -> 0.8% vw.
  - Ön plan katmanı `.dio-fg` (kedinin önünde, kenar/köşe): kartla çakışırsa köşeye doğru küçülür (en az %40), olmazsa söner. Manifest fg alanından (14 flama, 12 dal_sol, 6 cim_tutam, 3 sarmasik, 3 perde, 1 kaya_kenar).
  - plates72_test: kare dosyaları ve ölçülmüş şerit (korkuluğun üstünde, ayak çizgisinin üstünde) kontrolü.
  - İşaretli levhalar bm_meydani, selimiye_edirne: görüntü `arkaplan/isaretli_levhalar.jpg` (oturum klasörü); kullanıcı kararı bekleniyor.
  - Doğrulanmadı: gerçek hareket akıcılığı (yalnız headless ekran görüntüleri), 60 levhanın hepsi tek tek gözden geçirilmedi (12 örnek).
- GÖREV 3 KARARLAR (kullanıcı 2026-11-29): kapsam kapısı = en bilinen 30 satır (`config.js POP_GATE_TOP: 30`, `engine.axesOf`) -> yaygın/nadir 8 -> 26 soru, her çapraz mod 0 -> 4, modsuz 39 -> 29; check.js --demo HATA 43 -> 13 (9 "gecerli eksen yok"); tier_full_test 115/115. 96 --apply BEKLİYOR (Trends bitince). TL yılı 2005 kalır. Push + PR onaylandı.
- GÖREV 3 (yarım işler) ayrıntı:
  - Trends: önbellek (`tools/harvest/out/cache/trends`) ve `tools/harvest/lib/node_modules/google-trends-api` bu klonda YOK (kullanıcının makinesinde, izlenmiyor). Devam ana makinede: `node tools/harvest/92_trends_v2.js --only icat_01,...` (önbellekten sürer). 96 --apply ÇALIŞTIRILMADI.
  - Kapsam kapısı simülasyonu (69 soru, yaygın/nadir uygun soru sayısı): şu an (%60 tüm havuz) 8; "en popüler 30 satırın %60'ı" 26; kapı yok 40. 96 --apply geçici kopyada denendi: tek başına sayıyı artırmıyor (havuzlar büyüdü, ~25-30 ölçüm/soru). Çapraz modlar MODE_FIT ile en çok 10 soruya açık; şu an 0, kapı gevşetilirse 6.
  - Ses ölçümü (headless decode; etkin RMS dB): en yüksek paper_tear -14.5, streak -14.4, uzak -14.8, tam -15.5; en düşük warn -25.4, ui_click -24.8, paper_crumple -24.7. uzak, tam'dan yüksek; confirm/none tepe 0 dBFS (1 örnek kırpılma). Spin sentez sesleri (tick/turn/whoosh) tepe ≈ -14/-12/-12 dBFS × ses ayarı. Kulakla dinlenmedi; dosyalar değişmedi.
  - Spin affediciliği gerçek fareyle denenmedi (kullanıcı deneyecek). TL yılı (1923/2005) kullanıcı kararı.
- GÖREV 4 (mobil) DONE: `paper.css` sonunda ≤640px bloğu: mod hedef açıklaması gizli (harf harf kırılıyordu), sonuç kâğıdı içte kayar + "Sonraki" yapışkan, sonuç açıkken kedi gizli (kâğıt örtüyordu), gün sonucu satırları tek satır. Klavye açık (375x480): kart kedinin başını örtüyor, giriş görünür; değiştirilmedi. Görüntüler oturum klasörü `mobil/`. Gerçek telefon/dokunmatik klavye ile denenmedi.
  - Gerçek oyuncu verisi planı (kod yok): (1) cevap başına anonim kayıt {gün, soru, mod, eşleşen satır} küçük bir uç noktaya (ör. Cloudflare Worker + D1; IP/kişisel veri saklanmaz, cihaz başına soru başı 1 oy); (2) gece toplama; (3) pay = Trends önsel + oyuncu sayımı karışımı (k≈200 sanal cevap), N≥300 olmadan TAM değişmez; (4) önce gölge mod (topla, kullanma; Trends ile karşılaştır), sonra soru soru aç; (5) KVKK aydınlatma metni, yalnız toplu veri yayımlanır.
- BULGU (GÖREV 3 kararını bekliyor): `engine.axesOf` ile 69 sorudan 39'u hiçbir moda uygun değil; yaygın 8, nadir 8, eski 23, yeni 24, ÇAPRAZ MODLAR (klasik/gündem/antika/keşif) 0 soru. selectFreeQuestions uygun soru yoksa tüm sorulara düşüyor; bu yüzden çapraz modlarda TAM katmanı boş ("bu katmanda cevap yok") görünüyor.

## UPDATE 2026-11-29 final repair (read first; the older "RUNNING" sections are stale)
- No agents or agy workers are running. agy quota resets about 00:20.
- Repair script: `v3/tools/fix/FINAL_FIX.js` (re-runnable; sources `v3/rev/agy/FINAL_FIX_sources.json`). Re-running the older C*/Q_* worker scripts can undo it; do not run them (C7b used Vertebrata Q25241 as "Animalia").
- DONE: hayvan.js restored from HEAD; 726 rows with a positive Wikidata plant/fungus match + bakteri/Arkea/Kirmizi algler removed; C7b animal adds + 22 long-missing common animals added. Wrongly removed nuts, Hosaf/Churchill/Frozen, Mars Entertainment Group, Ankara aliases restored. Heavy over-flagging (bit 16) undone, by label judgement (not web-verified); dunya_sehri uses sitelinks >= 70 + province names + 28 Turkish/KKTC towns by Wikidata P17; havayolu/dosya/video_oyunu still have many flags.
- DONE: obscure-row engine rule; tier_full_test now counts visible rows only (63/63). INV_FIX (21 aliases removed; doubtful: "kaş" (eyebrow) is now accepted as "Kas" (muscle), an open matcher fold issue; "tuz" stays rejected for baharat because the Tuz row stays removed, though players may expect it; ayran/pide are now valid in kahvaltilik). Stale share.list entries removed, closed-set expect counts fixed.
- Tests: v2 check 868/868; tier_full 63/63; score 24/24; match 22/22; game_smoke 9/9; invalid 9/9; plates72 pass; alias_audit collisions 2 (HEAD 21). NOT checked in the browser (navigation denied).
- RED: v3/tools/check.js 43 errors (HEAD before this work also 43; 6 old data errors fixed, 6 new = 3 no-axis + 3 share sums): 39 "gecerli eksen yok" (36 already at HEAD; new today: avrupa_kulubu_01, milli_park_tr_01, turk_universitesi_01, because pools grew without shares and fall under POP_MIN_COVERAGE 0.6); 3 "share toplami" (spor_dali, havayolu, super_lig; NEW, caused by removing stale entries; values not rescaled). havayolu: C7b merged the AnadoluJet row (9.66) into AJet, which has no share of its own; user may decide to move it. sinan_yapisi: the two share-keyed HEAD labels were restored; 1 data size budget (2048 KB > 1843 KB).
- Also lost yaygin/nadir (still have other modes, so no check.js error): antik_uygarlik_01; yapay_zeka_01 lost yaygin/nadir/combo modes. sinan_yapisi_01 gained yaygin/nadir. tier_full went 75 -> 63 for these reasons.
- Options for no-axis questions: fetch Trends shares for the new rows; or user decides on the coverage gate; or leave them out of the daily route. For share sums: refetch, or proportional rescale if the user accepts.
- OPEN: end screen redesign waits for the user go. Trends fetch stopped at icat_01 (Google blocking), resumable; shares are preview only (96_share_v2.js --apply NOT run). SHARE_REAL_V2.md, harvest/96_doubts.json and logs left uncommitted. Turkish lira: a worker changed the year 1923 -> 2005; left as is pending the user rule.

## UPDATE 2026-11-29 ~22:30 (read first)
DONE today (all on entegrasyon):
- Hard rule, every tier non-empty in every question/mode: engine applyRankTiers + tools/tier_full_test.js (75/75, 69 questions).
- W4 (eafd853):
  - "listede yok" removed;
  - uncertain rows never TAM;
  - gating counts certain rows per mode;
  - daily/saved lists re-check eligibility (this was why meyve showed up in NADİR with no data).
- Adaptive share decimals game-wide: ui/core.js ui.fmtShares, e.g. 0.22/0.21 → %0,22/%0,21; non-zero never %0. "tahmini" pay labels removed.
- Skip button after 5 s (6c55082).
- W1 UI (109b87f): question card higher/bigger, sky lanes without overlap, ferry behind railing.
- Hybrid wrong-answer warnings: W2 code + sibling_map, W3A/B curated lists invalid_a/b.js.
- Opus completeness passes C2_GEO / C4_PEOPLE / C5_MISC committed.
RUNNING:
- Opus audit agent: pool completeness (YÖK universities…); obscure-row flag f&16 (M4_ENG: valid but never shown/ranked, answer → ZAYIF); year semantics (brand = first product); removing out-of-category rows (meyve: Ayçekirdeği, Hindistan cevizi sütü); fixing the 18 invalid_test conflicts.
- Data agent: real Trends shares v2 with TR/global split; ambiguous terms via topic entities (Amazon in nil).
- agy quota exhausted until ~01:30 (neon and hydrogen).
WAITING FOR USER GO (do NOT start before the user says so). End screen (mode result + day result), user request verbatim Turkish:
"bu son mod sonucu bölümünde de üstteki gibi kareleri falan o şekilde o stili koymalısın. mod sonucu gün sonucu bölümünde de sağdaki paylaşım cevapla gizli bölümünü kaldır tamamen. ayrıca gündemde 50 70 70 toplam 204 bulmuş bunlar değişebilir. ayrıca pek okunabilir değil. paylaş bölümü güzelleştirilmeli: kedinin bir fotoğrafı arkaplan güzel şekilde, kedi sevinir bir poz verir, üstte PUSULLA yazısı sembollü logolu, altta puan; instagram story için. bugünün en iyi cevapları bölümü silinebilir. alttaki yeni gün bölümü kaldırılabilir."
Plan:
1. Mode/day result rows use the tier-row style of the result card (colored squares + labels).
2. Remove the "Paylaşım (cevaplar gizli)" panel.
3. Bug: per-mode total ≠ sum of tier points (GÜNDEM 50+70+70 shows 204) → fix and test.
4. Readability: bigger, higher contrast.
5. Share = generated 1080x1920 story image (cat celebrating pose on a background, PUSULLA logo + symbol on top, score below). The cat image needs generation; ask about credits.
6. Remove "Bugünün en iyi cevapların".
7. Remove the "YENİ GÜN (dev)" button.

## UPDATE 2026-11-29 ~21:30 (read first)
- Skip (pass) button now appears after 5 s (25 s left), user decision: config.js SKIP_AFTER 5 (6c55082, done by agy neon).
- HARD USER RULE (permanent): every tier (TAM/ÇOK YAKIN/YAKIN/UZAK/ZAYIF) must contain >=1 answer in every question and mode. "bu katmanda cevap yok" must never appear.
  - Enforced in engine.js applyRankTiers: dense tie groups; positional split when ties are too few; unknown rows fill bands when needed (never TAM).
  - Tests: v3/tools/tier_full_test.js (103/103); usage `node v3/tools/tier_full_test.js qid:mode` dumps tiers. score_test 22/22.
- Hybrid warnings DONE: W2 code (8b0c142) + sibling_map + invalid_test 9/9; W3B invalid_b.js (c1c9e1d); W3A invalid_a.js finished.
- User complaints sent to the Opus audit agent (running, uses agy workers):
  - pools incomplete/outdated (e.g. universities missing Bahçeşehir, Demokrasi → full YÖK list + short aliases);
  - obscure rows shown as examples (CRT amusement device, St. Petersburg-Tampa Airboat Line, Djibouti Telecom, GullivAir, Baht TAM in ESKİ);
  - wrong year semantics (Nokia 1865 = company founding, not first phone).
- Sent to the data agent (running): ambiguous-term shares (Amazon #1 in nil because of the store) → topic entities + auto ambiguity detector for all pools; refresh shares after pools grow.
- Still running: W1_UI agy (question card higher/bigger, movers no overlap, ferry behind railing).

## UPDATE 2026-11-29 late night (read first)
- **Always merge origin/main** into entegrasyon on every pull (friend pushes to main). Done today (oyun sonu altın başlık, pip symbols).
- **User rules (permanent, also in memory):** no AI-estimated shares (Google Trends only: TR terms, else EN TR/world; no source labels in UI); TAM per question fixed: YAYGIN 1, NADİR 2, ESKİ/YENİ 1, combos 3; other answers split EQUALLY into 4 bands; points 100/70/50/30/10 only; never change UI without asking; minimise Claude tokens → implementation via agy `gemini-4-neon-medium` workers (briefs in `v3/rev/agy/`, runner `v3/rev/agy/run.sh <ID>`).
- **Scoring v2 DONE** (commit 2cdf756, design `v3/rev/PUANLAMA_V2.md`): weighted combo score (0.7/0.3 common, 0.5/0.5 rare), real year distance (tau>=10), unknown rows pinned, mode gating (19 questions currently fit no mode → out of daily route), multi-year `years` pool column (ESKİ min / YENİ max), dots.rank. Tier examples show each tier's best answer.
- **Other done:** 72 plates wired (below); PC enlarge (result card, score, mode chip, question card, answer dock, day/mode summary; zoom steps in paper.css); `tools/shots2k.js` (2560/1920 screenshots); timeout submits the typed draft; "Şunu mu demek istedin" no longer locks input (any edit dismisses); removed questions bm_genel_sekreter, uzay_sondasi, gunes_uydu (69 left; check.js --demo expects 39 in q_demo.js); labels "tahmini pay"/"Wikipedia ilgisinden tahmini" removed; Olympics pool has `years`.
- **RUNNING (check their output before trusting):** (1) Claude data agent: real Trends shares v2 with TR/global split per `v3/rev/SORU_KAPSAM.json` (owns data/share/*, share fields in q_demo*.js, tools/harvest/*, tools/check.js); (2) Opus manager: logic/currency audit `v3/rev/MANTIK_DENETIM.md` + fixes via agy (stale pools e.g. Süper Lig 2026-27/Amedspor, GTA 6, World Cup 2026, multi-year answers, per-question mode allow-list e.g. olimpiyat not in KEŞİF, martı missing in hayvan, over-broad aliases); (3) agy neon W1_UI (question card higher/bigger, movers never overlap card/each other, ferry behind railing), W2_UYARI_KOD (curated + sibling cross-pool wrong-answer hints, tools/invalid_test.js), W3_UYARI_A/B (40-60 curated wrong answers per question → data/invalid_a.js / invalid_b.js). Logs/reports in `v3/rev/agy/`.
- **Known open:** check.js --demo "gecerli eksen yok" for no-mode questions; daily combo legs short (11 eligible < 12); walk_sync_test broken (pre-existing); data size budget over (video_oyunu).

## UPDATE 2026-11-29 night: 72 plates WIRED (branch entegrasyon)
- Every question now shows its own plate (q.scene) through question + result; no era/year jumps (pass/timeout included). Plate change between questions = 600 ms crossfade; idle drift + light sky parallax; paper particles. Details: v3/rev/PLATES72_WIRING.md.
- Files: scenes/core.js (curHome lock, eraWalk removed, walkTo = free dev walk), scenes/diorama.js (72 plates, NEW_ALIAS fallback, src-based CAST, sky-only movers on new plates), game.js (showQuestion sets scene + prefetch), paper.css, index.html, tools/plates72_test.js.
- Tests: plates72_test 72/72 own plate (0 fallbacks), check.js 868/868, match/score/game_smoke/spin/scene_pick/scene_smoke pass. walk_sync_test fails, but it failed at HEAD too (menu click no longer enters question phase); needs a test fix.
- Next: ~10 missing mover sprites (kirlangic, kelebek, balon, kagit_ucak, fener ...), measure water/mid lines on new plates, fg pieces, mobile check. Flags: bm_meydani, selimiye_edirne need review.
- 72-plate set: B0-B5, ~154 credits, balance 4946.42. Source PNGs stay untracked in v3/shots/ai_bg/levha72/.

# Martı — Devir notu (güncelleme: 2026-11-29, öğleden sonra)

## LATEST (2026-11-29 afternoon session; supersedes older "no agents running" lines) — read first
**Branch** `entegrasyon` (Bora's main merged in; main dropped KARMA mode in favour of a daily 8 modes x 3 questions game). Game target: **PC browser (pusulla.io) first, mobile later**.
- **Combo scoring fix** (`v3/engine.js` computeComboDistances): popularity axis dp now from the log of the share value (not pool rank). KARMA is gone from the UI in main, so this matters only if karma returns.
- **Compass spin minigame** (new `ui/spin_core.js`, `ui/spin.js`, `tools/spin_test.js` 20/20; edits in rose.js, menu.js, paperfx.js, sound.js, paper.css, index.html with `?v=5` cache-bust): moving the mouse in circles over the compass (no button) spins ONLY the needle (dial static, smoothed); counter HUD after 2 turns, rpm text, effects and sounds. It does NOT launch a game (HOVER_TURNS=0; user decision: spin = pure minigame). Forgiving: reverse tolerance 140 deg, idle 3.2 s, radius deviation skipped, no 12 s window. Sound audibility NOT verified. Plan: `v3/rev/PUSULA_SPIN_PLAN.md`.
- **OYNA click** is a separate animation: needle does a wheel-of-fortune turn (ticks), lands on YAYGIN (focused), then the normal daily route starts.
- **Hit areas**: wedge reach extended to radius 188 (to the tags) in `createPaper` (rose.js). Angular width already fills 360 deg.
- **Answer shares (real data, preview only, NOT applied)**: user decision = ALL 72 questions must use REAL data: Google Trends TR first (3-year window), then real sources; no AI estimates, no Wikipedia pageviews; player data much later. Files: `v3/tools/harvest/90_trends_tr.js` + `out/trends_tr.json` + `v3/rev/TRENDS_RAPOR.md` (first run: 42/72 trends_ok, ~12 zero-signal artifacts from an anchor bug; a re-run with the anchor fix, 3-year window and disambiguation was started by an agent: check whether it finished), `v3/rev/kaynak_A.json/.md` (Q1-36), `kaynak_B` (Q37-72), `kaynak_C` (extra proxies; coverage 13 yes / 55 partial / 4 none: baskent, meyve, meslek, turk_kebabi). Next: merge layers, emit a preview, ask the user before applying to `data/share`. Wiki dump `D:/wiki_dumps` (17 GB) left, unused.
- **Backgrounds (NOT started)**: one question-specific plate per question (72), mostly global with ~15-20% Turkish, same paper-cut style, PC 16:9, much more motion/parallax, ONE shared movers library (20-30 items) instead of per-plate props, spend on plates first. **HARD CAP 1200 Higgsfield credits total** (memory note higgsfield-kredi-siniri). An Opus planner was relaunched to write `v3/rev/LEVHA72_PLAN.md` + `levha72_manifest.json`: check the files exist before generating anything. Generate only after the plan, pilot 6 first, log in `v3/rev/KREDI_KAYDI.md`.
- **Spin reset rules (latest, commit 1ba6407+)**: listens on the whole page (not only the compass box); direction reversal >90 deg resets; idle 1.8 s resets (timer refreshed only when the needle really advances >=3 deg); leaving the circle (radius off >60% of start for 30 events) resets. User still reports it can be too forgiving when the mouse rests: tuning in progress, verify by real-mouse feel.
- **Status of background work at this point**: (a) Trends re-run DONE (55/72 real Trends 3y, see TRENDS_RAPOR.md); (b) agent merging all real share layers into the game (`v3/tools/harvest/95_share_apply.js`, report `v3/rev/SHARE_APPLY_RAPORT.md`) was started: check it finished and tests are 868/868 before trusting; (c) background plates: Opus plan DONE (`LEVHA72_PLAN.md`, manifest, 294 lines); B0 trial (6 plates, 12 credits, balance 5088) looked too smooth, NOT paper-like; B0v2 re-gen with hardened paper prompt + paper-only refs (v2 bogaz, pilot6 karadeniz) started, output `v3/shots/ai_bg/levha72/B0v2/`; B1..B5 NOT started; hard cap 1200 credits total (spent so far ~12 + B0v2).
- **Plates update**: B0v2 (hardened paper prompt + paper-only refs PAPER_BOGAZ_v2/PAPER_KARADENIZ_v3, `paper_suffix` in the manifest) cost 24 credits (balance 5064; total spent ~36 of 1200): kristal_maden, havalimani, manav, liman look paper-like (accepted), laboratuvar partial, konser_salonu failed (redo in B1). Contact sheet `v3/shots/ai_bg/levha72/B0v2/contact_B0v2_r2.jpg`. B1 (12 plates + konser_salonu redo, cap 48 credits) started by a Haiku helper, output `v3/shots/ai_bg/levha72/B1/`; B2-B5 not started; review each contact sheet before the next batch. Plates are NOT wired into the game yet (core.js setScene must accept new plate ids; game.js era_walk; webp export <=0.8 MB; manifest-driven PLATES/CAST).
- **STYLE DECISION (user, 2026-11-29 later)**: B0v2 is now TOO paper-cut. The colourful Istanbul Bosphorus v2 plate (bg_bogaz) is the target look (rich warm saturated colours, glowing light, soft depth, only a gentle paper feel). Try to match it with a softened paper wording (`paper_suffix_soft` in the manifest; main ref PAPER_BOGAZ_v2); if that fails, the harder paper look is an accepted fallback. B1 helper was told to compare hard vs soft versions.
- Spin idle: needle must advance >=3 deg within 1.3 s or the counter resets (watchdog in tick, commit bb56684); not verified with a real mouse.
- Open: spin forgiveness tuning by real-mouse feel, sound check, integrate plates (core.js setScene must accept new plate ids; game.js era_walk) after plates pass QA.

## CURRENT STATE — read this first (2026-11-29, end of later session)
**Branch:** `entegrasyon` (all pushed). v3 ("Pusulla") is in the paper diorama style; `?bg=pixel` shows the old pixel look. No jobs or agents running.

**Run:** preview config `pusulla-v3-b` in `.claude/launch.json` (port 5186; `pusulla-v3` uses 5175, if busy `serve` picks a random port). `v3/index.html` also works from file://. `?scene=<id>` forces a plate.

**Map**
- Scene: `v3/scenes/diorama.js` (12 plates; per-plate `CAST` of clouds/birds/vehicles in plate-measured coordinates; `front` = foreground railing line; `xr` = allowed x-range; cat on its own canvas; walk direction single source `walkDirection`). Themes: `core.js`, `themes.js`, `walker.js` road palettes.
- UI: `v3/paper.css`, `v3/ui/question.js`, compass `v3/ui/rose.js` (`createPaper`), effects `v3/ui/paperfx.js`. Audio: `v3/tools/gen_audio.js`. Asset tools: `v3/tools/paper/slice.js`, `props.js`.

**Done this session (user feedback)**
- Answer shares: user REJECTED both AI estimates and Wikipedia pageviews. Wiki job stopped for good (data left in `D:\wiki_dumps`, ~17 GB, outside repo, not deleted). Research: `v3/rev/PAY_KAYNAKLARI.md` (Google Trends TR for ranking; real sales/box-office/chart data per category; optional paid open-ended survey for 10-15 hard questions; own anonymous player answers with a prior; Google Analytics only measures own traffic). NO source chosen or implemented yet; next decision for the user.
- Bottom key bar -> floating paper key tags (still hidden <=640px).
- Question screen: hint "Türkçe karakter şart değil" and era/scene tag ("BOĞAZ · ŞİMDİ") removed; new cobalt paper score ticket with pop animation (+ result/summary screens); mode chip shows mode name + goal (from `config.js`, all 10 modes); red thumbtack centred on card band; card swings as damped pendulum around the pin (reduced-motion: off; answer box fixed).
- Cat walk vs plate slide sync fixed (one direction source; `core.js` s_off sign). Test `v3/tools/walk_sync_test.js` 3/3.
- 6 new plates (suleymaniye, sanayi, dijital, stadyum, milli_park, karadeniz) generated and WIRED: `v3/assets/paper/bg_*.webp`, bands + CAST in diorama.js (props cut from `pilot6/props_*.png`; karadeniz clouds+birds only), themes registered, `scene` set on 6 questions (osmanli_padisahi_01, bilim_insani_01, bilgisayar_donanimi_01, avrupa_kulubu_01, milli_park_tr_01, kahvaltilik_01), ALIAS per plan (tanzimat still on cumhuriyet). Plan + prompt history + generation logs: `v3/rev/PILOT6_PLAN.md` (v1 painted -> rejected; v2 hard cardstock -> "too paper"; v3 matches old plates, ref = in-game bogaz/cumhuriyet). Shots: `v3/shots/pilot6_oyun/`, `v3/shots/ai_bg/diorama/pilot6/v3/`. Untracked v1 pilot pngs in `pilot6/` (rejected, can be deleted).

**Waiting on user**
- User says the new plates still don't look paper-cut enough; wanted to see them in game first. Options if rejected: a softer v2 prompt, or hybrid (cut-paper foreground layers on illustrated background). The rest of the 72 per-question plates waits for this.
- Choose answer-share source (see PAY_KAYNAKLARI.md).

**Credits:** this session 48 (Higgsfield balance 5131.92). Log: `v3/rev/KREDI_KAYDI.md`.

**Tests:** v2 check 868/868, match 22/22, score 9/9, game_smoke 9/9, walk_sync 3/3; `v3/tools/check.js --demo` has 2 known old size errors (video_oyunu pool, total data budget).

**Not verified / open:** 6 pilot questions not clicked through in a live browser; 375 px result screen: slip overlaps the cat; dead CSS in style.css (`.aux .hint`, `.era-tag`); `?bg=pixel` stroll path and same-plate theme swaps not tested; sounds never judged by ear; mobile keyboard open; overlay windows in paper style.

## Ne bu
Türkçe, piksel sanat "çoğu insanın vereceği cevabı tahmin et" tarayıcı oyunu. Yalnız PC. Saf HTML/CSS/JS,
klasik script (file:// açılır), harici kütüphane/API yok (tarandı: http/fetch yok). Referans analizi: `WONDERHOP_ANALIZ.md`
(kopyalama yok, tema özgün: İstanbul Boğazı, maskot martı).

## Sürümler
- **v1** (kök `D:\martı\*.js`): 4 soru, dikey sahne. DOKUNMA (yedek). Paylaşım: `marti_demo.zip`.
- **v2** (`D:\martı\v2\`): ana sürüm. Modlar ZİRVE ▲ / DİP ▼ / ORTA KARAR ◆ / SINIRSIZ ∞. 42 soru (data/q*.js),
  384x216 yatay sahne, İstanbul bölgeleri, sinematik bitiş, özet, seri, paylaş, WebAudio ses.
  - **Paylaşım paketi:** `D:\martı\marti_v2_demo.zip` (12 dosya, 159 KB; index.html'i çift tıkla aç). Tarayıcı dışında bir şey gerekmez.

## Bu oturumda yapılanlar (tur 1-5)
- Opus denetimi (kod/soru/görsel/iş emri) → `v2/REVIZE_V2.md` → agy hydrogen düzeltmeleri; ayrıntı raporlar `v2/rev/`, `REVIZE_V2_TUR2/3/4.md`.
- Güvenlik/akış: escapeHtml, NFC+tırnak, Enter çift tetik, ?date/?reset yalnız yerel/debug, sekme gizlenince süre donar, F5/Esc ile yarım soru süreyle devam (pending), son soruda bölge adı doğru.
- Görsel: ORTA köprü/kıyı oturuyor, siyah kutular gitti, güneş yansıması, tek başlık, Dip/su altı zenginleşti, kahraman martı, menü okunur.
- Kullanıcı isteği: sonuç paneli açılınca yazma bölümü (soru ekranı) gizlenir, SONRAKİ SORU'da geri gelir (`game.js` setPhase).
- Esnek eşleştirme: `sular kesikti` ↔ `elektrikler kesildi` gibi çekim/fiil kökü/içerik örtüşmesi (`matcher.js`); alias'lar ~6 → 16-24/cevap (check.js tavanı 15→40). Yanlış pozitif 1.051 → 18 (fp.js).
- Kontrol: `node tools/check.js` → 868/868 test, takvim ok. `node --check` hepsi temiz.
- KARMA puanlama (2026-11-23): yalnız Karma modunda soru puanı sürekli yüzdelik: en iyi cevap 100, havuzdaki en kötü 0, arası doğrusal yuvarlanmış tam sayı (combo mesafesi D; `engine.scoreAllRows(..., percent)` / `scoreAnswer({percent})`, game.js `state.modeId==='karma'` iken geçirir). Diğer 3 mod kademeli (100/70/50/30/10) aynen. Pas/süre 0, tur 5x100=500. Etiketler (TAM/ÇOK YAKIN…) puandan türetilir (>=100/70/50/30/else zayıf). score_test 9/9.

## Açık işler / riskler
1. **Cevap payları (%) YAPAY ZEKA TAHMİNİ** (README'de yazıyor); gerçek veri değil. Karar: önce **simüle anket** (çok kişilikli çoklu örnekleme + varlık sorularında Wikipedia görüntüleme/Google Trends), sonra gerçek oyuncu verisi (başlangıç tahmini + gerçek sayım; sunucu/form gerekir). Google otomatik tamamlama pilotu işe yaramadı (`v2/rev/SINYAL_PILOT.md`). Tek net bulgu: q09 `Kadayıf` payı Revani/Lokma/Tulumba üstüne çıkmalı (uygulanmadı).
2. `check.js` YAKIN-INVALID sayısı 25→48 çıktı, incelenmedi.
3. pos.js olumlu testler 33/36: q36 `temel reis`/`kırmızı başlıklı kız`, `sucuklu yumurta` (veri kaynaklı; belki test beklentisi yanlış).
4. Genel kelimeli alias'lar bırakıldı: q19 `Trabzon`, q11 `aslan/kartal/paşa` (karar gerekebilir).
5. (11-22 devam) check.js 868/868 + tarayıcıda ZİRVE'de soru 1→2 elle oynandı (menü, yazma, esnek eşleşme `mayolar`→Mayo, sonuç paneli, sonraki soru, konsol hatası yok): OK. Henüz bakılmayan: DİP/ORTA/SINIRSIZ tam tur, bitiş sinematiği, son Opus kontrolü.
6. q05 etiketi "Sen de kuyuya atlar mısın", q37 kahvaltılık-invalid grubu yeni; kullanıcı gözüyle bakılmadı.
7. ORTA'da kıyı silüeti/köprü oturması ve Karanlık Dip dip_4 karesi agy beyanı, bağımsız doğrulanmadı.
8. Kullanıcı isteği (eski): daha çok soru/kelime/mod; 3 mod × 7 soru = günde 21 soru; 5 gün için ~105 soru gerekir.
9. (11-22) Yeni mod tasarımı yazıldı: ZAMAN / en eski icat, `notlar/MOD_ESKI_ICAT_TASARIM.md` (kod yok; tartışmalı tarihler [DOĞRULANMALI], 5 karar §9.5).

## Çalıştırma
- v1: `npx serve .` (5173), v2: `npx serve v2` (5174). `.claude/launch.json` içinde `marti` / `marti-v2`. Ya da v2/index.html çift tık.
- Kontrol: `cd v2; node tools/check.js`. Ekran görüntüsü: `v2/tools/shots.ps1` (21 PNG, `v2/shots/`).

## Yedek/dağınık dosyalar (silinebilir, onay sonrası)
`D:\martı\v2_yedek_tur0..5`, `v2_yedek_tur2b`, `v2_yedek_tur4b`, `v2_yedek_data_a/b/b2`, `v2_game_pre_tur2_isciA.js.bak`. Güncel yedek: `v2_yedek_tur5`.
Çalışma raporları: `v2/rev/`, `v2/REVIZE_V2*.md`, `v2/IS_EMRI_V2.md` (98 KB iş emri).

## Çalışma düzeni (bu proje)
Opus kontrol/plan (alt ajan) → agy hydrogen/argon uygular (dosya sahipliğine göre en çok 3 paralel işçi) → Opus kontrol. DERS: paralel agy işçileri birbirinin dosyasını yedekten geri yüklememeli; brief'te dosya sahipliği ve "geri yükleme yok" yazılmalı, brief dosyaları benzersiz adlı olmalı.

## Kim ne yapıyor
- 2027-01-01 Claude (dal `claude/rakip-sorular`, ikinci ve üçüncü parti, TR saati, serbest tur kaldırma dahil): bitti; `v3/matcher.js`, `ui/charts.js`, `v3/daily.js`, `game.js`, `ui/menu.js`, `ui/spin.js`, `ui/countdown.js`, `v3/data`, `config.js`, `v3/ui/leader.js`, `overlay.js`, `menu.js`, `screens.js`, `paper.css`, `sunucu/`, `yayin/`, `magaza/`.
- 2026-12-05 Claude (dal `claude/geri-sayim`, entegrasyon'a gönderildi): bitti; düzenlediği `v3/game.js`, `engine.js`, `ui/question.js`, `paper.css`, `index.html`, `scenes/core.js`, `scenes/diorama.js`, `data/q_demo*.js`, `data/share/*`, `tools/harvest/96_share_v2.js`, yeni `tools/harvest/97_entity_check.js`.
- 2026-12-02 Claude (dal `claude/geri-sayim`, entegrasyon'a gönderildi): bitti; düzenlediği `v3/ui/countdown.js`, `ui/menu.js`, `ui/screens.js`, `ui/tiers.js`, `ui/story.js`, `game.js`, `config.js`, `engine.js`, `paper.css`, `style.css`, `index.html`, `tools/game_smoke.js`, `tools/countdown_test.js`.
- 2026-11-29 Claude (bitiş ekranı + arka plan oturumu, dal `claude/bitis-ekrani`, PR ile entegrasyon'a): bitti, düzenlediği: `v3/ui/screens.js`, yeni `v3/ui/story.js`, `v3/style.css` + `v3/paper.css` (yalnız özet/mod sonucu blokları), `v3/game.js` (günlük skor tutarlılığı), `v3/index.html` (script etiketi), `v3/tools/tier_full_test.js`; `v3/scenes/diorama.js`, `v3/tools/paper/lib_sprites*.js`, `v3/assets/paper/props/lib/`, `v3/tools/plates72_test.js`.
- 2026-11-29 Claude (Emir session): stopped at the user's request; everything pushed to entegrasyon; no one is editing v3 files now.
- `agy arkaplan` + `entegrasyon`: TAMAM (2026-11-23, dal `agy/arkaplan`). 36 yeni sahne (`v3/scenes/bg_a.js..bg_f.js`) + `PICK_BY_YEAR` (46 yıl sahnesi + `bogaz` = 47 tema), `walker.js` `ROADS` (47 palet), `index.html`, `game.js`/`ui/question.js` isteğe bağlı `scene` alanı, `q_demo.js`/`q_demo2.js` 4 soru `scene` etiketi, `v3/tools/scene_pick_test.js` eklendi.
  - Kontroller: `node --check` PASS, `scene_smoke.js --year-table` 47/47, `scene_pick_test.js` 46/46 PASS, `check.js --demo` 0 HATA, `match_test.js` 19/19, `score_test.js` 8/8, `v2/tools/check.js` 868/868, `shot_scenes.js --all --check` 12/12 sheet OK.
  - Tarayıcı duman testi (Edge headless + yerel HTTP 8123): `?scene=<id>` 36/36, `walkTo(-9000/537/1566/1915/2022)` 5/5, soru→sonuç turu (1988 → `berlin_duvari` / `BERLİN DUVARI`), 375×812 kare, 0 konsol/sayfa hatası.
  - Kalan işler: `agy/arkaplan` henüz push ve `entegrasyon`'a merge edilmedi.
- F1 agy (gemini-4-hydrogen-medium, İşçi A + B): tamam. Iskelet/sözleşme v3\ altında, node --check ve daily_sim PASS; tarayıcı (?mock) testi yapılmadı.
- F2 agy (gemini-4-hydrogen-medium, İşçi A akış/UI + B motor/fikstür): tamam; score 8/8, match 8/8, bench indeks 48 ms (hedef 40), smoke A+B PASS; tarayıcı testi yapılmadı.
- F3/F4 veri hattı (ana oturum + agy C/D/E/G/H): bitti (2026-11-23 00:30); 42 havuz (24978 satır, 1,32 MB ham), q_demo.js 42 soru, check --demo 0 HATA/0 UYARI, kör test %96,7 (kalanı matcher eki/yazım hatası). Yıllar/paylar AI tahmini ve "genel bilgi" notlu; Haiku yıl doğrulaması (rev/YIL_DOGRULAMA.md) YAPILMADI. Üniversite sorusu BM Genel Sekreteri ile değişti. Rapor: v3/rev/DEMO_SORULAR.md.
- F5 agy (gemini-4-hydrogen-medium): matcher soyma (match_test 19/19), index.html 42 havuz + _meta + q_demo bagli, score 8/8, bench 38 ms/1000 sorgu, duman testi PASS; tarayici testi yapilmadi.
- F2 agy (gemini-4-hydrogen-medium, İşçi A akış/UI + B motor/fikstür): tamam; score 8/8, match 8/8, bench indeks 48 ms (hedef 40), smoke A+B PASS; tarayıcı testi yapılmadı.
- (2026-11-23) v3 tarayıcı duman testi YAPILDI: menü → Rotaya başla → soru "Çorba" → `mercimek` → TAM İSABET +100, pay sıralaması, konsol hatası yok. match 19/19, score 8/8, check --demo 0 HATA. Ses (v3/sound.js, v3/sound/*.mp3) + matcher soyma + game/index.html entegrasyonu commit edildi. Henüz bakılmayan: ses çalma (kulakla), 5 soruluk tam tur, bitiş/paylaş ekranı, diğer 3 mod.

## 2026-11-23 akşam — v3 (Pusulla) oturum özeti
- **Dal:** `entegrasyon` (push'lu, son: geliştirici modu). main'de v3 son işleri yok.
- **Sorular:** 72 soru (42 `q_demo.js` + 30 `q_demo2.js`), 72 havuz, ~25,5 bin cevap satırı. Raporlar: `v3/rev/DEMO_SORULAR.md`, `v3/rev/YENI_SORULAR.md`. Pay/yıl değerleri AI tahmini, `[DOĞRULANMALI]` notlu; yıl doğrulaması (Haiku) YAPILMADI.
- **Ses:** `v3/sound.js` + `v3/sound/*.mp3` (17 efekt, 3 müzik), menüde "Ses: açık/kapalı" düğmesi, M tuşu. Kulakla dinlenmedi.
- **Yürüyen gezgin (eraly.io esinli, özgün):** ortada sabit yandan görünen sprite (eline pusula), yıla göre sağa/sola yürür; dönem değişiminde kesintisiz panorama kayması + yumuşatılmış renk dikişi; her soruda kısa yürüyüş + paralaks. Plan: `notlar/PLAN_YURUYEN_KARAKTER.md`, rapor `v3/rev/YURUYEN_KARAKTER.md`. Kod: `v3/scenes/core.js`, `walker.js`, HUD `ui/question.js`.
- **Hata düzeltmeleri:** çift Enter/aynı cevap 700 ms içinde yok sayılır (game.js `triedInputs`); boyutsuz pencerede 0x0 tuval çökmesi korundu.
- **Geliştirici modu:** yerelde (localhost/file) varsayılan AÇIK → rota ve serbest oyun her açılışta rastgele soru verir, bugünün rotası sıfırlanıp tekrar oynanır. `?dev=0` kapatır, `?dev=1` açar. Yayında tarihe bağlı günlük rota (herkes için aynı) geçerli.
- **Açık işler:** gerçek tam tur/diğer modlar elle oynanmadı; aynı dönem içinde sürekli kayan arka plan yok (sahneler döngüsel değil); yıl doğrulaması; yeni 30 sorunun gerçek doğruluk kontrolü; ekranda geliştirici etiketi yok; `launch.json` 5175 portu başka süreçte (sunucu rastgele porta düşüyor).

## 2026-11-29 — v3 geliştirme turu (Opus planlar, Sonnet/Haiku uygular)
**Kural:** kullanıcı "hiçbir şey sorma, opus planlasın sonnet yapsın" dedi; her yeni rapor/ilerlemede bu bölüm güncellenir. Planlar: `v3/rev/PV_PLAN.md`, `UI_PLAN.md`, `FUZZY_SPEC.md`, `GENERIC_MERGE_BRIEF.md`. Python yok, Node kullan.
**Biten (push'lu, dal `entegrasyon`):**
- Matcher: tek başına marka/ilk kelime en yüksek `sl`'li satıra gider (nintendo→Wii); ayarlanabilir bulanık otomatik kabul (`config.js` `FUZZY_*`, schumaer→Schumacher; AUTO 0.7, onay 0.6, büyük havuzda d≥2 yalnız onay); `autoFuzzy` bayrağı game.js'te onaysız kabul.
- Genel/özel birleştirme: ~75 satır (peynir←tulum/örgü/çeçil…, tatlı 23, meslek 20, sebze 7, icat 7, uzay_sondasi 3…); raporlar `v3/rev/generic_merge_report_A/B/C.md` (büyük havuzlar video_oyunu, dunya_sehri, havayolu, hayvan, otomobil, turk_filmi, isletim_sistemi, film satır satır taranmadı).
- Meyve: Amasya elması silindi, pay listesinde Elma.
- `ui/tiers.js`: örnek cevap = oyuncu > hedef > en yüksek pay > en yüksek pv (+ "Wikipedia ilgisinden tahmini" etiketi). Yeni score_test.
**Biten, HENÜZ push'lanmadı (çalışma ağacında):**
- T1 `game.js`+`tools/game_smoke.js`: `actions.startDailyLeg`, bitmiş gün tekrar oynanamaz, günlük resume (store `days[today].legs[id].resume`, süre duvar saatiyle), süre Date.now tabanlı + visibilitychange, 1 harfli cevap serbest, öneri reddi = yeniden yaz, pending JSON kırpıldı (<50 KB), `round:end.nextLeg`, `day:complete.legs/rows`, `PUSULLA.config.DAILY_AUTOCHAIN=false` ile otomatik zincir kapatılabilir.
- T3: matcher `normalize` +/# korunur (C++, C#, F#), prog_dili düzeltildi, `tools/alias_audit.js` (çapraz çakışma 66→0), `rev/ALIAS_AUDIT.md`. Bilinen açık: kesme işaretinden sonrasını siliyor (L'Aquila).
- UI-C (bitti): bacak özeti + "SONRAKİ BACAK" (DAILY_AUTOCHAIN=false), gün sonu ızgarası payload'dan, kopyalama yedeği + dürüst durum, Esc mid-question onayı, giriş alanı mobil öznitelikleri, soru başlığı clamp(32,6vw,40), tier pas/süre metni --dim-strong. 4 günlük bacak önizlemede oynandı, konsol temiz.
- T6 (bitti): istatistik "Mod ortalaması" 100 üstü hatası düzeltildi (game.js modeCounts artık soru sayısı kadar artar, `stats.modeAvgV=2`; store.js eski kayıtları okurken ×5 onarır). game_smoke 9/9.
- UI-D (bitti): charts.js/overlay.js duyarlı (sabit 780px kalktı), cümle düzeni etiketler, overlay mobilde tam ekran + safe-area, .ch-head sarma, boş 46px alt satır giderildi. Bildirimlerim overlay'ı ekran görüntüsüne alınmadı. **Arayüz turu (UI-A..D) tamam.**
- UI-A: `style.css` token/tip ölçeği/buton durumları. UI-B: `ui/menu.js` yeniden düzen, mobil tek sütun, rota bacakları startDailyLeg'e bağlı.
**Süren:** W1b (`tools/harvest/80_pageviews.js`, MediaWiki action API 50 başlık/istek, son 60 gün; REST uç noktası 429 ile 2,5 saat sürecekti, bu yüzden 12 ay→60 gün).
**Sırada:** W2 pay hesabı (`tools/harvest/85_share_emit.js`, `data/share/*`, q_demo satır içi pay silinir) → W4a/b/c havuz genişletme (şarkı ~1500, yemek 150-300, meslek/icat ~400, Türkçe ağırlıklı) → W5 soru başına yükleme (index.html, loader.js, check.js; `daily.js` axisOf q.pool string olur) → T4 denge simülasyonu (`tools/tier_sim.js`) → T5 elle QA (`rev/QA_ELLE.md`).
**Kararlar (kullanıcı adına verildi):** ağ kullanımı evet; boyut bütçesi = soru başına yükleme; KARAR 9 (listede olmayan=TAM) kalır; takvim dondurma yok; font = sistem fontu (indirme yok).
**Açık/risk:** `check.js --demo` 2 eski boyut hatası (video_oyunu 252.7>250 KB, toplam 1878>1843 KB; W5 çözecek); bitmiş/yarım kalan oyunlar tarayıcıda elle oynanmadı; günlük takvim soru sayısına bağlı (soru eklenince kayar).

### 2026-11-29 gece — arayüz v2 + yeni arka planlar
- **Planlar:** `v3/rev/UI2_PLAN.md` (palet/yazı tipi/yerleşim/hareket; Opus). Kararlar: font indirme onaylandı, tema A varsayılan, AI arka planlar kod sahnelerinin ARKASINA katman (kod sahneleri yedek), pixfont yalnız logoda.
- **UI2-T1 bitti:** tokenlar (tema A; tema B `html[data-theme="b"]` ama henüz kimse set etmiyor), opak paneller, .pane/.btn, `v3/ui/icons.svg` (13 ikon), `v3/fonts/` (Pixelify Sans + Atkinson Hyperlegible NEXT, 74 KB woff2; eski Atkinson'da İ yok), index.html'e 2 preload. Testler yeşil.
- **Süren:** UI2-T2 (soru ekranı) → T3 sonuç/özet → T4 menü/stat/overlay → T5 hareket+arka plan katmanları.
- **AI arka planlar:** `v3/shots/ai_bg/{gobekli,sumer,misir,hitit,bogaz}.png` (2688x1520, gpt_image_2_6, 2 kredi/adet) + kontak.png; hareketli öğeleri silinmiş sürümler (sumer/misir/bogaz) Higgsfield'da üretildi. Oyuna HENÜZ bağlı değil. Kalan 42 yıl sahnesi için üretim bekliyor (kredi sınırı 250, kullanıcı onayladı). Karakter/gemi/martı hareket entegrasyon planı Opus'ta.
- **Wikipedia pv verisi (W1b):** hız sınırı (~1 istek/dk, eylem API) yüzünden 72 havuzun tamamı ~15 saat; yalnız öncelikli 9 havuz arka planda çekiliyor (`/tmp/pvrun.sh`, log `/tmp/pvrun_all.log`; önbellek `tools/harvest/out/cache/pv`); `pv_sarki.json` kısmi. W2/W4 buna bağlı.
- **Higgsfield DURDURULDU (kullanıcı 2026-11-29 "üretme şuan higgsfield"):** yeni üretim istenene kadar Higgsfield'a yeni istek atma. Kalan 42 yıl sahnesi üretimi BEKLİYOR. (Durdurmadan önce 12 isteğin 8'i gönderilmişti: truva, atina, antik, cin_seddi, roma, ayasofya, bagdat, selcuklu; job id'leri sohbette. babil, maya, viking, hacli gönderilemedi.) Kredi sınırı toplam 250.
- **Entegrasyon planı (Opus, 2026-11-29):** AI sahneler `scenes/layers.js` + `scenes/ai_manifest.js` ile mevcut tema kimliklerine (gobeklitepe/ur_ziggurat/misir/hattusa/bogaz) {build,frame} olarak kaydedilir; pick/pan/cache değişmez; PNG ön yükleme, yüklenene kadar kod teması. Izgara: seçenek A (resize'da G2 boyutuna bir kez yeniden örnekle, focalX ile kırp). Karakter: kod sprite kalır, ortada sabit, yeni pozlar think/happy/shrug + `walker.react(tierId)`; yol `walker.road` paleti (ücretsiz). Hareketli öğeler (vapur, yelkenli, martı 3 kare, felucca, saz kayığı, alev, bulut) Higgsfield ile üretilecek (~12-18 üretim) — DONDURULDU. Görevler: W0 ai_bg_prep.js (nicemle <=90 KB/çağ), W1 layers.js+manifest, W2 core.js ızgara/occluder, W3 walker pozları.
- **UI2-T2 bitti (soru ekranı):** üst panel (mod/çağ çipi, 5 nokta, skor), display font istem (2 satır), (i) ipucu balonu, 6px süre çubuğu, alt sabit cevap kutusu + 52px enter ikonu, GEÇ 10 sn sonra/ilk yanlışta, hover:none'da kbd gizli, geçersiz cevapta 180ms shake. Kullanıcı geri bildirimi: kart çok küçük ve çok yukarıda → daha büyük, aşağıda, giriş animasyonu + hafif idle hareket (T2 ajanı bu düzeltmeyle yeniden çalışıyor). Tam boyut ekran görüntüsü alınmadı.
- **Kedi kâşif testi (kullanıcı "kediyi kast etmemiştim, boşver"):** 1 test arka plan (yürünebilir korkuluklu rıhtım) + kedi sprite 4 kare yürüyüş `v3/shots/ai_bg/test/` (kontak_kedi.png). Oyuna bağlanmadı; karar bekliyor.
- **T2 kart düzeltmesi uygulandı:** soru kartı 720px, 36px display istem, ekranın alt-ortasında; 280ms giriş + 220ms sonra cevap kutusu, 4px vurgu kenarında süpürme, istem 3px bob (4.4sn), 8px süre çubuğu parıltısı; pu-hidden (visibilitychange) ile durur, reduced-motion kapalı. 375 ekran görüntüsü ve klavye açıkken kart/dock çakışması kontrol edilmedi.
- **Kedi kâşif (tek kedi görseli):** `v3/shots/ai_bg/test/tek_kedi.png` = AI rıhtım arka planı + tek kedi (288x342, zemin şeridinin üstünde, sağa yürüyor). Ham: bg.png (2688x1520), cat_nobg.png (4 kare yürüyüş, arka plan temizlenmiş), cat_big.png. Karakter henüz oyuna bağlı DEĞİL; mevcut kod sprite aktif. Karar bekliyor: kedi ana karakter olsun mu (kullanıcı "kediyi kast etmemiştim" demişti).
- **Görsel stil denemesi (Higgsfield, kullanıcı izniyle, 5 görsel ~10 kredi):** aynı kedi + aynı Boğaz rıhtımı, piksel olmayan 5 stil: s1_anime (boyalı anime/suluboya), s2_vektor (düz vektör), s3_3d (3B animasyon), s4_kagit (kâğıt kesme diorama), s5_poster (vintage seyahat posteri). Dosyalar `v3/shots/ai_bg/stiller/` (kontak_stiller.png). Referans olarak bg job 55351a13 ve kedi job 706386eb kullanıldı. Karar bekliyor: piksel sanattan çıkılacak mı, hangi stil.

### 2026-11-29 (sabaha karşı) — kağıt diorama + Wikipedia dökümleri
- **Kullanıcı kağıt diorama stilini seçti** (`v3/shots/ai_bg/stiller/s4_kagit.png`). Higgsfield'da yalnız bu 5 görsel üretildi (10 kredi, bakiye 5222): `v3/shots/ai_bg/diorama/` (Göbeklitepe, Mısır, Roma, 1930 İstanbul, 1969 uzay; kedisiz; kontak_diorama.jpg). Yeni üretim yine onay ister.
- **Plan (Opus):** `v3/rev/DIORAMA_PLAN.md`, Türkçe özet `notlar/2026-11-29_diorama_plani.md`. Araştırma (Haiku): `v3/rev/DIORAMA_RESEARCH.md` (papercraft'a özel web UI skill'i bulunamadı; hiçbir şey kurulmadı). Kod yok. 5 açık karar: ana karakter, Higgsfield MVP partisi, top animasyonu her soruda mı, logo piksel mi kağıt mı, başlık fontu Fraunces mi Baloo 2 mi.
- **Wikipedia verisi:** API çekimi durduruldu (hız sınırı). Kullanıcı onayıyla `pageview_complete` "user" dökümleri iniyor: 2026-10 aylık (3,9 GB) + 2026-11-01..27 günlük -> `D:\wiki_dumps\data` (repo dışı, toplam ~18 GB; `download.sh` kaldığı yerden devam eder). Sıra: (1) `download.sh`, (2) `PVWORK=D:/wiki_dumps node tools/harvest/81_dump_pv.js titles`, (3) `bash /d/wiki_dumps/process.sh`, (4) `node tools/harvest/81_dump_pv.js build`, (5) `node tools/harvest/85_share_emit.js` (yalnız önizleme; `--apply` ile yazar).
- **Uyarı:** pay önizlemesi (eski API verisiyle başkent: Singapur 2., Ankara %13 -> %1,9) görüntülemenin "insanlar ne cevap verir"i tek başına ölçmediğini gösterdi; `--apply` YAPILMADI. Öneri: ilk ~40 satırda AI tahminini koru/harmanla, pv'yi uzun kuyruk sıralamasında kullan. `meyve/sebze/corba/tatli/kahvaltilik` satırlarında QID yok (`tr:Başlık`); 81 bunları tr başlığıyla eşler.

### 2026-11-29 sabah — diorama kararları ve parti 1
- **Kullanıcı kararları:** başlık fontu **Baloo 2**; ana karakter **kedi** (daha düzgün, seyyah/maceracı), üretilen karelerle stop-motion animasyon serbest; **kredi sınırı kalktı**; **yol ekranın ortasında**, soru üstte, cevap altta; logo dahil her şey kağıt; arayüz işlerinde `frontend-design` skill'i (`.claude/skills/`, CLAUDE.md'ye eklendi).
- Plan v2 + promptlar: `v3/rev/DIORAMA_PLAN.md`, `DIORAMA_PROMPTS.md` (Opus).
- Üretildi (16 kredi, bakiye 5206) `v3/shots/ai_bg/diorama/v2/`: `kedi_A.png` (keçe şapka, job 0cce57c2-933b-4a84-8fb4-b92786c639a2), `kedi_B.png` (fes+pelerin, job 7c484825-3ac0-489a-ae91-2d28e59a8b09), ikisi de doğal şeffaf RGBA; 6 arka plan `bg_*.png`; `ekran_taslagi.png`. Arka planlarda yol yüksekliği istenen %52-56 yerine göz kararı %59-72: kodda görseli kaydır/ölçekle veya (özellikle cumhuriyet) yeniden üret/outpaint.
- **Bekleyen:** kullanıcı kedi A/B seçecek -> prompt (b) yürüme/düşünme/sevinme/omuz silkme kareleri. Sonra L0 yerleşim kodu (plan görev listesi).
- Başlık çözümleme artık SPARQL (400 QID/istek) ile `81_dump_pv.js titles`.
- (11-29) **Kullanıcı kedi A'yı seçti** (job 0cce57c2-933b-4a84-8fb4-b92786c639a2). Animasyon sayfaları üretildi: `v3/shots/ai_bg/diorama/v2/anim/` (walk1, walk2, think, happy, shrug, idle; şeffaf). `v3/tools/paper/slice.js` ile hizalı şeritler `anim/frames/*.png+json`; yürümede walk2 kullanıldı (boy sapması %0,9; walk1 %5,9). Her sayfanın ölçeği farklı: oyunda ayakta boyuna göre normalize et. Önizleme `anim/kedi_onizleme.mp4` (kullanıcı onayı bekliyor). Henüz oyuna bağlı değil; sıradaki L0 yerleşim + sahne/karakter kodu.

## 2026-11-29 — v3 tamamen kağıt diorama stiline geçti (dal `entegrasyon`)
- Yeni: `v3/paper.css`, `v3/scenes/diorama.js` (levha + kağıt bulut/kuş/vapur/duman/yıldız + kedi A kare animasyonu), `v3/ui/paperfx.js` (buruşuk top soru, atma/yırtma, konfeti), `v3/assets/paper/`, Baloo 2, `v3/tools/gen_audio.js`.
- Sesler: ElevenLabs ile 22 efekt (5'i kağıt) + 3 müzik üretildi; eski 8-bit sesler git geçmişinde. Kulakla kontrol edilmedi.
- Kağıt logo, pusula, rozet; `?bg=pixel` eski piksel görünümü açar (eski logo/pusula dahil, ses yeni kalır).
- `game.js`: süre, kağıt top animasyonu kadar (~1,35 sn) geç başlar; hareket azaltma açıksa ve testlerde gecikme yok.
- 6 levha var (bogaz, gobeklitepe, misir, roma, cumhuriyet, uzay); yakın dönemler eşlendi, geri kalan sahneler Boğaz'a düşer. Eksik dönemler için yeni levha üretilecek.
- Test: v2 868/868, match 22/22, score 9/9, game_smoke 9/9, `check.js --demo` eski 2 boyut hatası. Tarayıcıda 1280x800 ve 375x812: menü, soru, sonuç, özet, istatistik; konsol hatası yok. Kısa ekran/klavye açık hali ve üst pencereler denenmedi.
- Sunucu notu: 5175 doluysa `serve` rastgele port açıyor (preview_logs'tan bakılır).
- Wikipedia dökümü süzülüyor (`D:\wiki_dumps\process.sh`, log `part/*.log`, ilk dosyalarda bad=0). Bitince: `cd v3; PVWORK=D:/wiki_dumps node tools/harvest/81_dump_pv.js build`, sonra `node tools/harvest/85_share_emit.js` (yalnız önizleme, `--apply` YAPMA).

## 2026-11-29 — kullanıcı geri bildirimi turu (cevap bölümü, pusula, kedi, sahne kadroları)
- Cevap bölümü: defter yaprağı + kalem + bant, kağıt uçaklı bilet "Gönder" düğmesi (`v3/paper.css`).
- Pusula: üretilen kağıt kadran (`assets/paper/pusula.webp`) + SVG ibre ve yön etiketleri (`ui/rose.js` `createPaper`).
- Kedi: artık tuvale çiziliyor (görsel değişirken boş kalmıyor); yön tek yerden, dönüş genişliği 0'a inmiyor; kayarken yürüme karesi. Ölçüm: 820 karede boş/gizli 0.
- Her levhanın kendi araç/kuş/bulut kadrosu var (`assets/paper/props/`, kesici `tools/paper/props.js`, kadro `CAST` `scenes/diorama.js`). Tema değişince eskisi çıkar, yenisi girer; levhasını paylaşan temalarda dizilim ve bulut rengi değişir.
- 5175 başka sohbette doluyken `.claude/launch.json` `pusulla-v3-b` (5186) kullan.
