(function (r) {
  'use strict';
  // Yakın / karıştırılabilir soru çiftleri (çapraz havuz uyarısı için)
  r.PUSULLA_SIBLINGS = {
    // Coğrafya — yerleşim ve idari birimler
    ist_ilce_01: ['tr_il_01', 'ankara_ilce_01', 'ist_muze_01', 'dunya_sehri_01'],
    ankara_ilce_01: ['tr_il_01', 'ist_ilce_01', 'dunya_sehri_01'],
    tr_il_01: ['ist_ilce_01', 'ankara_ilce_01', 'ulke_01', 'baskent_01', 'dunya_sehri_01'],
    ulke_01: ['baskent_01', 'tr_il_01', 'dunya_sehri_01', 'antik_uygarlik_01', 'para_birimi_01'],
    baskent_01: ['ulke_01', 'tr_il_01', 'dunya_sehri_01', 'olimpiyat_sehri_01'],
    dunya_sehri_01: ['ulke_01', 'baskent_01', 'tr_il_01', 'ist_ilce_01', 'ankara_ilce_01'],
    olimpiyat_sehri_01: ['ulke_01', 'baskent_01', 'tr_il_01', 'dunya_sehri_01'],

    // Coğrafya — fiziki coğrafya
    deniz_okyanus_01: ['nehir_01', 'ada_01', 'dag_01', 'ulke_01'],
    nehir_01: ['deniz_okyanus_01', 'dag_01', 'ada_01', 'milli_park_tr_01'],
    dag_01: ['milli_park_tr_01', 'nehir_01', 'ada_01', 'deniz_okyanus_01', 'tr_il_01'],
    ada_01: ['ulke_01', 'deniz_okyanus_01', 'dag_01', 'tr_il_01', 'dunya_sehri_01'],
    milli_park_tr_01: ['dag_01', 'antik_kent_tr_01', 'tr_il_01', 'nehir_01'],

    // Yemek & mutfak
    meyve_01: ['sebze_01', 'baharat_01', 'tatli_01', 'icecek_01'],
    sebze_01: ['meyve_01', 'baharat_01', 'corba_01', 'kahvaltilik_01'],
    corba_01: ['turk_kebabi_01', 'tatli_01', 'kahvaltilik_01', 'sebze_01', 'icecek_01'],
    tatli_01: ['corba_01', 'kahvaltilik_01', 'turk_kebabi_01', 'meyve_01', 'icecek_01'],
    kahvaltilik_01: ['peynir_cesidi_01', 'tatli_01', 'corba_01', 'icecek_01', 'meyve_01', 'sebze_01'],
    turk_kebabi_01: ['corba_01', 'tatli_01', 'kahvaltilik_01', 'baharat_01'],
    peynir_cesidi_01: ['kahvaltilik_01', 'tatli_01', 'corba_01'],
    baharat_01: ['sebze_01', 'meyve_01', 'icecek_01'],
    icecek_01: ['corba_01', 'tatli_01', 'meyve_01', 'kahvaltilik_01'],

    // Spor
    super_lig_01: ['avrupa_kulubu_01', 'nba_takimi_01', 'dk_sampiyon_01', 'tr_il_01'],
    avrupa_kulubu_01: ['super_lig_01', 'nba_takimi_01', 'dk_sampiyon_01', 'dunya_sehri_01'],
    nba_takimi_01: ['avrupa_kulubu_01', 'super_lig_01', 'dunya_sehri_01', 'spor_dali_01'],
    dk_sampiyon_01: ['ulke_01', 'avrupa_kulubu_01', 'super_lig_01'],
    spor_dali_01: ['spor_ekipmani_01', 'nba_takimi_01'],
    spor_ekipmani_01: ['spor_dali_01', 'icat_01'],
    f1_pilotu_01: ['otomobil_markasi_01', 'spor_dali_01'],

    // Teknoloji, yazılım & donanım
    tarayici_01: ['isletim_sistemi_01', 'sosyal_medya_01', 'yapay_zeka_01', 'prog_dili_01'],
    isletim_sistemi_01: ['tarayici_01', 'prog_dili_01', 'telefon_markasi_01', 'oyun_konsolu_01', 'bilgisayar_donanimi_01'],
    prog_dili_01: ['isletim_sistemi_01', 'dosya_uzantisi_01', 'tarayici_01', 'yapay_zeka_01'],
    sosyal_medya_01: ['tarayici_01', 'yapay_zeka_01', 'telefon_markasi_01', 'video_oyunu_01'],
    oyun_konsolu_01: ['video_oyunu_01', 'bilgisayar_donanimi_01', 'isletim_sistemi_01', 'telefon_markasi_01'],
    video_oyunu_01: ['oyun_konsolu_01', 'film_01', 'pixar_01', 'sosyal_medya_01'],
    yapay_zeka_01: ['tarayici_01', 'sosyal_medya_01', 'prog_dili_01', 'isletim_sistemi_01'],
    dosya_uzantisi_01: ['prog_dili_01', 'isletim_sistemi_01', 'tarayici_01'],
    bilgisayar_donanimi_01: ['oyun_konsolu_01', 'isletim_sistemi_01', 'telefon_markasi_01', 'icat_01'],

    // Markalar & şirketler
    telefon_markasi_01: ['otomobil_markasi_01', 'turk_markasi_01', 'isletim_sistemi_01', 'oyun_konsolu_01', 'bilgisayar_donanimi_01'],
    otomobil_markasi_01: ['telefon_markasi_01', 'turk_markasi_01', 'havayolu_01', 'f1_pilotu_01'],
    turk_markasi_01: ['telefon_markasi_01', 'otomobil_markasi_01', 'havayolu_01'],
    havayolu_01: ['turk_markasi_01', 'otomobil_markasi_01', 'ulke_01'],

    // Sinema, TV & müzik
    turk_filmi_01: ['turk_dizisi_01', 'pixar_01', 'sarki_01'],
    film_01: ['turk_dizisi_01', 'video_oyunu_01', 'sarki_01'],
    pixar_01: ['turk_filmi_01', 'turk_dizisi_01', 'video_oyunu_01'],
    turk_dizisi_01: ['turk_filmi_01', 'film_01', 'sarki_01'],
    sarki_01: ['turk_muzik_grubu_01', 'muzik_turu_01', 'klasik_besteci_01', 'film_01', 'turk_dizisi_01'],
    muzik_aleti_01: ['muzik_turu_01', 'klasik_besteci_01', 'turk_muzik_grubu_01'],
    muzik_turu_01: ['muzik_aleti_01', 'turk_muzik_grubu_01', 'sarki_01', 'klasik_besteci_01'],
    turk_muzik_grubu_01: ['sarki_01', 'muzik_turu_01', 'klasik_besteci_01', 'muzik_aleti_01'],
    klasik_besteci_01: ['bilim_insani_01', 'turk_muzik_grubu_01', 'muzik_aleti_01', 'muzik_turu_01'],

    // Bilim, doğa & uzay
    oto_modeli_01: ['otomobil_markasi_01'],
    nisanci_oyunu_01: ['strateji_oyunu_01', 'spor_oyunu_01'],
    strateji_oyunu_01: ['nisanci_oyunu_01', 'spor_oyunu_01'],
    spor_oyunu_01: ['nisanci_oyunu_01', 'strateji_oyunu_01'],
    polisiye_dizi_01: ['komedi_dizisi_01'],
    komedi_dizisi_01: ['polisiye_dizi_01'],
    spor_turnuvasi_01: ['super_lig_01', 'avrupa_kulubu_01'],
    kahve_zinciri_01: ['kahve_cesidi_01'],
    gezegen_01: ['element_01', 'degerli_tas_01'],
    element_01: ['degerli_tas_01', 'gezegen_01', 'icat_01'],
    degerli_tas_01: ['element_01', 'gezegen_01'],
    hayvan_01: ['meyve_01', 'sebze_01', 'insan_organi_01'],
    insan_organi_01: ['hayvan_01', 'meslek_01'],
    bilim_insani_01: ['icat_01', 'klasik_besteci_01', 'osmanli_padisahi_01', 'cumhurbaskani_01', 'element_01'],
    icat_01: ['bilim_insani_01', 'bilgisayar_donanimi_01', 'muzik_aleti_01', 'spor_ekipmani_01'],

    // Tarih, mimari & kültür
    osmanli_padisahi_01: ['cumhurbaskani_01', 'antik_uygarlik_01', 'sinan_yapisi_01', 'savas_antlasma_01'],
    cumhurbaskani_01: ['osmanli_padisahi_01', 'bilim_insani_01'],
    sinan_yapisi_01: ['ist_muze_01', 'dunya_harikasi_01', 'antik_kent_tr_01', 'osmanli_padisahi_01'],
    ist_muze_01: ['sinan_yapisi_01', 'dunya_harikasi_01', 'antik_kent_tr_01', 'ist_ilce_01'],
    antik_kent_tr_01: ['milli_park_tr_01', 'dunya_harikasi_01', 'antik_uygarlik_01', 'tr_il_01', 'ist_muze_01'],
    antik_uygarlik_01: ['ulke_01', 'antik_kent_tr_01', 'savas_antlasma_01', 'osmanli_padisahi_01'],
    savas_antlasma_01: ['antik_uygarlik_01', 'osmanli_padisahi_01', 'ulke_01', 'dunya_sehri_01'],
    dunya_harikasi_01: ['antik_kent_tr_01', 'sinan_yapisi_01', 'ist_muze_01', 'dunya_sehri_01', 'ulke_01'],
    turk_universitesi_01: ['tr_il_01', 'ist_ilce_01', 'ankara_ilce_01', 'ist_muze_01'],
    para_birimi_01: ['ulke_01', 'element_01'],
    meslek_01: ['spor_dali_01', 'bilim_insani_01']
  };
})(typeof window !== 'undefined' ? window : globalThis);
