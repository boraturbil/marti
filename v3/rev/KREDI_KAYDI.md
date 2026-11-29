- 2026-11-29 | ElevenLabs sound-generation + music | Pusulla kağıt stil: 22 SFX (bildirilen karakter maliyeti toplam 282) + 3 müzik (48+48+20 sn, maliyet başlıkta dönmedi) | v3/sound, kopyası uzun_video/ses_kutuphane (pusulla_kagit_*)
- 2026-11-29 | Higgsfield gpt_image_2_6 | diorama arka plan levhaları, kedi A/B ve animasyon kare sayfaları | v3/shots/ai_bg/diorama
- 2026-11-29 | Higgsfield gpt_image_2_6 (7 görsel, 2k high) | 6 sahne araç/kuş/bulut sayfası + kağıt pusula kadranı | v3/shots/ai_bg/diorama/v2/props -> v3/assets/paper
- 2026-11-29 | Higgsfield gpt_image_2_6 (4 görsel, 2k high, 8 kredi) | PILOT6 güçlendirilmiş kağıt-kesik prompt testi: dijital x2, milli_park x2 (job 2d86298b, 9167879e, 223bd247, 700edb6f) | v3/shots/ai_bg/diorama/pilot6/v2
- 2026-11-29 | Higgsfield gpt_image_2_6 (4 görsel, 2k high, 8 kredi) | PILOT6 v3 onaylı levhalara uyan prompt testi: dijital x2, milli_park x2 (job bd1925c6, 6a2ff958, c84765f7, 1091c373) | v3/shots/ai_bg/diorama/pilot6/v3
2026-11-29 | Pilot6 v3: 4 plates (suleymaniye, sanayi, stadyum, karadeniz) gpt_image_2_6 2k, 4 jobs, 8 credits, 0 re-rolls; balance 5131.92 | PILOT6_PLAN.md Generation log v3

## LEVHA72 B0 (2026-11-29, de-risk batch, 6 plates)
- Model gpt_image_2_6, 16:9, 2k, high, 2 credits/image (estimate_image_cost confirmed 2).
- Balance start 5100.42 -> end 5088.42 = 12 credits spent (6 images, 0 re-rolls). Uploads (3 refs) free.
- Jobs: laboratuvar 34b3393a-f3d5-4fd6-84bd-9dcd509a6f55; kristal_maden b145ba3c-51ec-4aaa-8bd2-02d1bedbc8b8; manav af219250-2179-4691-823e-1013c8b177d2; havalimani bf874661-fe2a-43aa-a1d3-3b2bead107e2; konser_salonu bd5e8b4b-ede7-4a7c-8ec6-f6c0c128ed23; liman b758419f-f3ad-4d10-84a1-2bd0903c4e67.
- Refs uploaded: CITY_DAY dcbb414e-0076-4fb8-9acf-49ec2900e5a2, NATURE_DAY 7a3ca855-5b3b-4191-9f1e-d14ab5e7f808, NIGHT abb22497-3227-4975-98ff-33dbbdfa1d33.
- Note: transactions tool returns a schema error, so the ledger was checked with balance only.

## LEVHA72 B0v2 (2026-11-29, paper-cut re-generation, 6 plates)
- Model gpt_image_2_6, 16:9, 2k, high, count 1, 2 credits/image (estimate_image_cost confirmed 2). Refs: PAPER_BOGAZ_v2 dee92a64..., PAPER_KARADENIZ_v3 c498c38c... (uploaded free).
- Round 1 (6 jobs, 12 credits): 73346f07 lab, 82e769c6 kristal, a4fc9d65 manav, 91c3478e havalimani, e2db57e3 konser, b95862e1 liman. Verdict: smooth illustration, 6/6 fail. Files moved to shots/ai_bg/levha72/B0v2/r1/.
- Round 2 (6 jobs, 12 credits, re-roll with stacked-layer and shadow sentence): 120efbd1 lab, b1c79bdd kristal, 046e01e1 manav, 3f4ad747 havalimani, 896ac44f konser, 207d0d92 liman. Files shots/ai_bg/levha72/B0v2/bg_<plate>.png; sheet contact_B0v2_r2.jpg.
- Total B0v2 spend 24 credits (2 re-roll rounds, cap reached). Balance 5088.42 -> 5064.42.

## LEVHA72 B1 (2026-11-29, 13 plates incl. konser_salonu redo)
- Model gpt_image_2_6, 16:9, 2k, high, count 1, 2 credits/image (estimate_image_cost confirmed 2). Refs: PAPER_BOGAZ_v2 dee92a64 (+ PAPER_KARADENIZ_v3 c498c38c on hard round only).
- Hard round (8 jobs, 16 credits): ocakbasi, baharat_carsisi, kahve_tepeleri, paris_bulvar, londra_nehri (+ and_teraslari, amazon, himalaya, later replaced by reroll). Files B1/hard/.
- Soft round (5 jobs, 10 credits, softened paper wording, PAPER_BOGAZ_v2 only): kis_pazari, pastane_sokagi, alp_mandira, dunya_fuari (wrong scene: London skyline, FAIL), konser_salonu. Files B1/soft/.
- Re-roll (4 jobs, 8 credits, soft wording): dunya_fuari, and_teraslari, himalaya, amazon. Files B1/reroll/.
- Submission note: first 8-job submit hit the concurrency cap (max 8); 4 jobs were resubmitted after the first 8 finished, no extra charge.
- Total B1 spend 34 credits (cap 48 for this task). Balance 5064.42 -> 5030.42.

## Level 72 B2 (2026-11-29, background plates, soft recipe)
- 12 plates via gpt_image_2_6, 16:9, 2k, high, ref PAPER_BOGAZ_v2 only. Jobs: 12 completed, 0 failed. 4 submissions were rejected by the 8-concurrent limit (no job created, 0 credits) and resubmitted.
- Credits: 24 spent (12 x 2). Balance 5030.42 -> 5006.42. No re-roll used.
- Files: v3/shots/ai_bg/levha72/B2/bg_<plate>.png (2688x1520), contact sheet B2/contact_B2.jpg.

## LEVHA72 B3 (2026-11-29, 12 plates, soft recipe)
- Model gpt_image_2_6, 16:9, 2k, high, count 1, 2 credits/image (estimate_image_cost confirmed 2). Ref PAPER_BOGAZ_v2 dee92a64 only. Prompt = manifest prompt_full + paper_suffix_soft, cardstock/torn-edge phrases removed.
- Jobs: ofis_kuleleri 19d79a56, hollywood_1950 f1acc19c, yesilcam b60f77ee, dizi_seti 9e45ceeb, acik_konser ce24df90, oyuncak_kasaba 8f4f6ee4, cremona_atolye 6ee0d744, havana_sokak a07b745f, amfi_tiyatro cdef5758, spor_parki 9ef7332a, derbi_stadyum 1f58cea8, chicago_kort aac8aea5.
- Submitted as 8 + 4 (concurrency cap 8). 0 failed, 0 re-rolls.
- Credits: 24 spent. Balance 5006.42 -> 4982.42. Files v3/shots/ai_bg/levha72/B3/bg_<plate>.png, sheet B3/contact_B3.jpg.

## LEVHA72 B4 (2026-11-29, 12 plates, soft recipe)
- Model gpt_image_2_6, 16:9, 2k, high, count 1, 2 credits/image. Ref PAPER_BOGAZ_v2 dee92a64 only. Prompt = manifest prompt_full + paper_suffix_soft, cardstock/torn-edge phrases removed.
- Jobs: monaco 97036759, sahil_spor 7409c118, buenos_aires d75cad91, barselona_1992 99a410dd, savan 592041a4, kasaba_meydani 1284f334, rasathane 4bb98003, buz_uydu 09e11a52, col_gecesi c5d7194c, bilim_muzesi 1b503721, song_cin fa2dfb78, bm_meydani 85dde935.
- Submitted as 8 + 4 (second group sent while first group had 4 active, under the cap of 8). 0 failed, 0 re-rolls.
- Credits: 24 spent. Files v3/shots/ai_bg/levha72/B4/bg_<plate>.png, sheet B4/contact_B4.jpg.

## LEVHA72 B5 (2026-11-29, 6 plates, soft recipe)
- Model gpt_image_2_6, 16:9, 2k, high, count 1, 2 credits/image. Ref PAPER_BOGAZ_v2 dee92a64 only. Same recipe as B3/B4.
- Jobs: lozan_1923 e1c196e2, anadolu_sehri 69f41f18, selimiye_edirne fe96ac57, arkeoloji_bahcesi ea9ab70f, ankara d8e6f368, kampus 329bc4c8. 6 submitted in one call, 0 failed, 0 re-rolls.
- Credits: 12 spent. Balance 4958.42 -> 4946.42. Files v3/shots/ai_bg/levha72/B5/bg_<plate>.png, sheet B5/contact_B5.jpg.
- Task total B3-B5: 60 credits (cap 130). Background job total ~154 (94 before + 60).
- 2026-11-30 | Higgsfield gpt_image_2_6 | 5 karakter sayfasi (tilki 0f4e3549, tavsan c6ea84dc, kopek 81196ba4, kaplumbaga f7986f72, kapibara f7f601e4), ref kedi 0cce57c2, 10 kredi | v3/shots/ai_bg/karakterler
- 2026-11-30 | Higgsfield gpt_image_2_6 | 7 karakter sayfasi tur 2 (tilki 75c53e67-837e-45b9-b70a-639b270f4bdb, tavsan 199acda2-f39e-4a73-afef-855cd12d5f06, kopek 69525c20-d86d-4e53-8bb8-7598557e1a59, kaplumbaga ee4fef12-f914-4214-99b3-04edf5a6a836, kapibara f746db1c-32e0-46cc-961d-25b677597e68, sincap 204aac45-ef6b-4d26-92ab-a89bcee69d37, ceylan b652c87f-0586-4719-ab4f-ac8810f57d05), ref kedi 0cce57c2, 14 kredi (bakiye 4936.42 -> 4922.42), reroll yok | v3/shots/ai_bg/karakterler/v2
- 2026-11-30 | Higgsfield gpt_image_2_6 | 16 global karakter sayfasi tur 3 (kedi_a a1130b4c, kedi_b 143395e4, tilki_a 0e9a9070, tilki_b c9472331, tavsan_a 623b9ed2, tavsan_b b9ed967e, kopek_a 24c58bdb, kopek_b a808af45, kaplumbaga_a 5f719013, kaplumbaga_b 1e9cd099, sincap_a 09c7b7ce, sincap_b 1c78ad64, kapibara_a a5743f62, kapibara_b 42b3f612, ceylan_a aaa87691, ceylan_b a6dfd91b), ref kedi 0cce57c2, 32 kredi (bakiye 4922.42 -> 4890.42), reroll yok; ilk partide 4 is es zamanli sinir (8) nedeniyle gonderilmedi (is/kredi yok), sonra gonderildi | v3/shots/ai_bg/karakterler/global
- 2026-11-30 | Higgsfield gpt_image_2_6 | 6 fan karakter sayfasi tur 4 (tilki_swiftie e823898d, sincap_ejderha 3e0828b6, ceylan_madagaskar 1b9a8250, kaplumbaga_devrimci 705711c7, tavsan_alice 0bf71ad9, kedi_cheshire 43ddf84d), ref kedi 0cce57c2, 12 kredi (bakiye 4890.42 -> 4878.42), reroll yok | v3/shots/ai_bg/karakterler/fan
- 2026-11-30 | Higgsfield gpt_image_2_6 | tur 5 'birebir' fan: 6 istek; yalnız kaplumbaga_komunist (4bd65474) üretildi, 5'i güvenlik filtresine takıldı (22e402db, f6be69e2, 11c19062, be1f0f0e, 5da44788); 2 kredi (bakiye 4878.42 -> 4876.42) | v3/shots/ai_bg/karakterler/fan_birebir
- 2026-11-30 | Higgsfield gpt_image_2_6 | tur 5 ikinci deneme (film/kişi adı yok): tilki 3a5b1123, sincap 0bddfebc, ceylan 7a482a4a, tavsan 84f5caf8, kedi 2251c079; 5/5 üretildi, 10 kredi (bakiye 4876.42 -> 4866.42) | v3/shots/ai_bg/karakterler/fan_birebir
