# Generic merge report - GROUP C

Result: 0 rows merged. No pool file edited. No share file exists for these pools (data/share has no *_01.js for them), so parent candidates were checked only against pool rows.

Checked pools (24): f1_pilotu, spor_ekipmani, bilim_insani, insan_organi, degerli_tas, takimyildiz, turk_kebabi, peynir_cesidi, baharat, icecek, muzik_aleti, muzik_turu, turk_muzik_grubu, klasik_besteci, deniz_okyanus, nehir, dag, ada, antik_uygarlik, savas_antlasma, dunya_harikasi, yapay_zeka, dosya_uzantisi, bilgisayar_donanimi.

UNSURE (kept, not merged):
- muzik_aleti: "Bateri" (drum kit, alias "Davul seti") vs "Davul" row
- muzik_turu: "Anadolu rock" vs "Rock"
- muzik_turu: "Techno", "House" vs "Elektronik müzik"
- muzik_turu: "Punk" vs "Rock"
- icecek: "Soğuk çay" vs "Çay"
- icecek: "Maden suyu" vs "Su"
- spor_ekipmani: "Masa tenisi raketi" vs "Tenis raketi"
- degerli_tas: "Ametist" vs "Kuvars" (Kuvars already has alias "Pembe kuvars")
- antik_uygarlik: "Anadolu Selçuklu Devleti" vs "Büyük Selçuklu Devleti"

Notes:
- peynir_cesidi: no generic "peynir" row here; the generic parent for the KAHVALTILIK issue lives outside this group.
- icecek: "Filtre kahve" has alias "Americano", which looks wrong (Americano is espresso-based). Not changed.
- kahvaltilik.js shows as modified in git status; not touched by this run.
