# N1 brief — data worker (agy gemini-4-neon-medium)
Read first: D:\martı\v3\rev\new100\PLAN_FINISH.md (decisions), D:\martı\v3\rev\new100\BRIEF.md (all pool rules; you are worker "W1"), W2/W3/W4_report.md in the same folder (methods + known problems). Working dir D:\martı\v3.

## Hard rules
- Write ONLY the files listed for N1 in PLAN_FINISH.md. Another worker edits game/engine/tools files at the same time: never touch v3/*.js outside tools/harvest and data/manual, never index.html, never data/q_*.js, pools.json, _meta.js.
- No git commands. No Google Trends scripts. No invented data, no AI-estimated shares or years. If a list has no good source, say so in the report.
- NEVER run 45_generic.js with --force on existing pools (W2/W3/W4 raws are curated and final). Harvest only your new ids.

## Task 1 — mul bug (do this FIRST)
Wikidata keeps many names only under language "mul". tools/harvest/45_generic.js and tools/harvest/lib/open_util.js read only tr/en, so rows are silently dropped (Federer, Beyoncé, Lady Gaga, Nolan). Patch them to use tr, then mul, then en for labels and to include mul aliases. Keep output format identical. Test: a dry harvest of a tiny spec to your scratch dir must return a mul-only item.

## Task 2 — 28 new pools (W1)
Ids and Turkish subject (UPPERCASE, use verbatim in "subject"; text "Bir tane <SUBJECT> söyle."):
tr_gazete GAZETE (Türk) | tr_tv_kanali TELEVİZYON KANALI (Türk) | tr_banka BANKA (Türkiye) | makarna MAKARNA ÇEŞİDİ | kahve_cesidi KAHVE ÇEŞİDİ | ekmek_hamur EKMEK YA DA HAMUR İŞİ | dunya_yemegi DÜNYA MUTFAĞINDAN YEMEK | kuruyemis KURUYEMİŞ | sos SOS | zeytinyagli ZEYTİNYAĞLI YEMEK | meze MEZE | bakliyat BAKLİYAT | cikolata_markasi ÇİKOLATA MARKASI | spor_markasi SPOR GİYİM MARKASI | uygulama MOBİL UYGULAMA | web_sitesi WEB SİTESİ | teknoloji_sirketi TEKNOLOJİ ŞİRKETİ | bilgisayar_markasi BİLGİSAYAR MARKASI | yazilim YAZILIM PROGRAMI | elektronik_markasi ELEKTRONİK MARKASI | fast_food FAST FOOD ZİNCİRİ | moda_markasi MODA MARKASI | gazli_icecek GAZLI İÇECEK MARKASI | motosiklet_markasi MOTOSİKLET MARKASI | saat_markasi SAAT MARKASI | kozmetik_markasi KOZMETİK MARKASI | market_zinciri MARKET ZİNCİRİ (Türkiye) | oyuncak_markasi OYUNCAK MARKASI
(You may make a subject's Turkish more natural; keep the meaning. Look at existing subjects in data/q_demo2.js for style.)
- tools/harvest/new100.json already has draft specs for 12 of them (check every Q-id label before use). Write spec_W1.json.
- Brands/companies/channels/newspapers/banks/sites/apps/software: yearKind "kurulus" where years can reach >=90% with >=4 distinct years; brand year = founding of THAT brand/product (first product), not a parent company. Otherwise no yearKind.
- Food pools: usually curated lists (Q-id + sitelinks per row); no yearKind.
- Famous answers a Turkish player types must be present (Ülker, Eti, Nike, Adidas, McDonald's, Burger King, Coca-Cola, Uludağ, Migros, BİM, A101, ŞOK, Ziraat, Garanti, Hürriyet, Sözcük, TRT 1, Show TV, WhatsApp, Instagram, Trendyol, Getir, Apple, Samsung, Arçelik, Vestel, Casper, Toshiba, Microsoft Word, Photoshop, lahmacun? (no: dunya_yemegi = foreign dishes; Turkish dishes are invalid with reason), humus, cacık, haydari, nohut, mercimek, simit, poğaça, pide, espresso, Türk kahvesi, ketçap, mayonez, fındık, antep fıstığı ...). Turkish labels, short unambiguous aliases.
- invalid groups per question (2-3, Turkish reason), aliases never equal a valid row.
- Output rev/new100/q_W1.json + W1_report.md (format exactly like q_W2.json / W2_report.md). scene = pool id (plates exist: v3/assets/paper/bg_<id>.webp).
- Verify each: node tools/harvest/50_merge.js --only <id> --in-dir <scratch copy of your raws> --out-dir <scratch>.

## Task 3 — W3 mul recheck
For W3 people/name pools (tr_sarkici, tr_oyuncu, tr_sairi, tr_basbakan, kus, kopek_irki, kedi_irki, dil, gol, yanardag) find rows lost to the mul bug: query the same class with the fixed lib into a scratch file, diff against current data/manual/<id>.js result, and add missing real members via data/manual "add" (Q-id + sitelinks). Do not rewrite their raw files. Also fill Q-id/sitelinks for sl=0 rows where an item exists (all W2/W3 pools, listed in their reports).

## Report
rev/new100/N1_report.md (English, short): per pool rows / year% / doubts; mul fix diff summary; W3 rows added; anything not done honestly listed.
