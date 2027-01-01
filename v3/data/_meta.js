(function (root) {
  'use strict';

  var YEAR_KINDS = {
    'kurulus':          { label: 'Kuruluş yılı',       approxNote: 'Yaklaşık kuruluş tarihi' },
    'ilk-genel-surum':  { label: 'İlk genel sürüm',   approxNote: 'Yaklaşık ilk genel sürüm yılı' },
    'vizyon':           { label: 'Vizyon yılı',        approxNote: 'Yaklaşık ilk gösterim yılı' },
    'ilk-yayin':        { label: 'İlk yayın yılı',     approxNote: 'Yaklaşık ilk yayın yılı' },
    'piyasa-cikisi':    { label: 'Piyasaya çıkış',     approxNote: 'Yaklaşık piyasaya çıkış yılı' },
    'kesif':            { label: 'Keşif yılı',         approxNote: 'Antik veya yaklaşık keşif yılı' },
    'firlatma':         { label: 'Fırlatma yılı',      approxNote: 'Yaklaşık fırlatma yılı' },
    'tahta-cikis':      { label: 'Tahta çıkış yılı',   approxNote: 'Yaklaşık tahta çıkış yılı' },
    'goreve-baslama':   { label: 'Göreve başlama',     approxNote: 'Yaklaşık göreve başlama yılı' },
    'ilk-ev-sahipligi': { label: 'İlk ev sahipliği',   approxNote: 'Yaklaşık ev sahipliği yılı' },
    'ilk-sampiyonluk':  { label: 'İlk şampiyonluk',    approxNote: 'Yaklaşık ilk şampiyonluk yılı' },
    'ilk-duzenleme':    { label: 'İlk düzenlenme',     approxNote: 'Yaklaşık ilk düzenlenme yılı' },
    'dogum':            { label: 'Doğum yılı',         approxNote: 'Yaklaşık doğum yılı' },
    'olay':             { label: 'Olayın yılı',        approxNote: 'Yaklaşık yıl' },
    'yapim':            { label: 'Yapım yılı',         approxNote: 'Yaklaşık yapım yılı' },
    'bm-uyelik': { label: "BM'ye katılış", approxNote: "Yaklaşık yıl" },
    'ab-uyelik': { label: "AB'ye katılış", approxNote: "Yaklaşık yıl" },
    'bagimsizlik': { label: "Bağımsızlık yılı", approxNote: "Yaklaşık yıl" },
    'olimpiyat-ilk': { label: "Olimpiyat’ta ilk yıl", approxNote: "Yaklaşık yıl" },
    'acilis': { label: "Açılış yılı", approxNote: "Yaklaşık açılış yılı" },
    'nobel': { label: "Ödül yılı", approxNote: "Yaklaşık yıl" },
    'ilk-gorunus': { label: "İlk göründüğü yıl", approxNote: "Yaklaşık ilk görünüş" },
    'ilk-ucus': { label: "İlk uçuş yılı", approxNote: "Yaklaşık ilk uçuş yılı" },
    'icat-yaklasik':    { label: 'Yaklaşık icat yılı', approxNote: 'Tarihsel kaynaklara göre yaklaşık dönem' }
  };

  var CATEGORIES = {
    'turkiye':   { id: 'turkiye',   name: 'Türkiye',       pools: ['ist_ilce', 'tr_il', 'super_lig', 'osmanli_padisahi', 'cumhurbaskani', 'turk_markasi', 'turk_filmi', 'turk_dizisi', 'sinan_yapisi', 'ist_muze', 'tr_gazete', 'tr_tv_kanali', 'tr_banka', 'eurovision_tr', 'tr_romani', 'tr_havalimani', 'tr_unesco', 'izmir_ilce', 'antalya_ilce', 'bursa_ilce', 'ist_semti', 'tr_golu', 'tr_basbakan', 'tr_sairi', 'tr_sarkici', 'tr_oyuncu', 'tr_halk_oyunu'] },
    'cografya':  { id: 'cografya',  name: 'Coğrafya',      pools: ['ulke', 'baskent', 'dunya_sehri', 'col', 'yanardag', 'gol', 'selale', 'ada_ulkesi', 'denizsiz_ulke', 'krallik', 'soldan_trafik', 'akdeniz_ulkesi', 'guney_ulkesi', 'ab_ulkesi', 'amerika_ulkesi', 'dunya_havalimani'] },
    'mutfak':    { id: 'mutfak',    name: 'Mutfak',        pools: ['corba', 'kahvaltilik', 'tatli', 'meyve', 'sebze', 'makarna', 'kahve_cesidi', 'ekmek_hamur', 'dunya_yemegi', 'kuruyemis', 'sos', 'zeytinyagli', 'meze', 'bakliyat'] },
    'doga':      { id: 'doga',      name: 'Doğa & Bilim',  pools: ['hayvan', 'element', 'gezegen', 'kus', 'kopek_irki', 'kedi_irki', 'balik', 'bocek', 'cicek', 'agac', 'dinozor', 'vitamin', 'olcu_birimi', 'bilimsel_kesif', 'astronot', 'tibbi_icat', 'olcum_aleti'] },
    'teknoloji': { id: 'teknoloji', name: 'Teknoloji',     pools: ['tarayici', 'isletim_sistemi', 'oyun_konsolu', 'prog_dili', 'sosyal_medya', 'icat', 'uygulama', 'web_sitesi', 'teknoloji_sirketi', 'bilgisayar_markasi', 'yazilim', 'alisveris_sitesi', 'mesajlasma', 'yemek_uygulamasi', 'nisanci_oyunu', 'strateji_oyunu', 'spor_oyunu', 'bulut_depolama', 'ev_aleti', 'baglanti_teknolojisi', 'muzik_cihazi', 'hava_araci', 'ofis_malzemesi', 'akilli_cihaz'] },
    'kultur':    { id: 'kultur',    name: 'Kültür & Sanat', pools: ['video_oyunu', 'film', 'sarki', 'pixar', 'disney_filmi', 'marvel_filmi', 'oscar_filmi', 'anime', 'yabanci_dizi', 'super_kahraman', 'kutu_oyunu', 'dunya_muzesi', 'tablo', 'dunya_romani', 'cizgi_karakter', 'oyun_karakteri', 'hp_karakter', 'masal', 'dans', 'yabanci_sarkici', 'yonetmen', 'ressam', 'yunan_tanri', 'dunya_yazari', 'polisiye_dizi', 'komedi_dizisi', 'animasyon_filmi', 'korku_filmi', 'biyografi_filmi', 'tv_yarismasi', 'cocuk_kitabi', 'yabanci_grup', 'bilim_kurgu_filmi', 'ask_filmi', 'muzikal_film', 'soygun_filmi', 'hapishane_filmi', 'film_serisi', 'cizgi_dizi', 'rpg_oyunu', 'dovus_oyunu', 'insa_oyunu', 'mario_oyunu', 'komedyen', 'yabanci_oyuncu', 'disney_kotu', 'netflix_dizisi', 'dovus_filmi', 'ask_sarkisi', 'cocuk_kanali', 'online_oyun', 'tom_filmi', 'nintendo_oyunu', 'kadin_oyun_karakteri', 'disney_prensesi', 'anime_karakteri', 'kurgusal_ikili', 'kurgusal_aile', 'cizgi_hayvan', 'kurgusal_robot', 'kurgusal_uzayli', 'buyucu_vampir', 'kahraman_ekibi', 'uyarlama_oyun', 'noel_filmi', 'kurgusal_yer', 'kahraman_gucsuz'] },
    'marka':     { id: 'marka',     name: 'Marka & Ekonomi', pools: ['telefon_markasi', 'otomobil_markasi', 'havayolu', 'para_birimi', 'market_zinciri', 'cikolata_markasi', 'spor_markasi', 'elektronik_markasi', 'fast_food', 'moda_markasi', 'gazli_icecek', 'motosiklet_markasi', 'saat_markasi', 'kozmetik_markasi', 'oyuncak_markasi', 'kahve_zinciri', 'otel_zinciri', 'oto_modeli', 'dondurma_markasi', 'pizza_zinciri', 'parfum_markasi', 'giyim_magazasi', 'operator', 'canta_markasi', 'ayakkabi_markasi', 'kulaklik_markasi', 'amerikan_markasi', 'avrupa_markasi'] },
    'spor':      { id: 'spor',      name: 'Spor',          pools: ['spor_dali', 'dk_sampiyon', 'olimpiyat_sehri', 'tr_futbolcu', 'tr_olimpiyat', 'futbolcu', 'tenisci', 'nba_oyuncusu', 'ballon_dor', 'f1_takimi', 'sl_sampiyon', 'dk_ev_sahibi', 'stadyum', 'spor_turnuvasi', 'dovuscu', 'atletizm_bransi', 'olimpik_spor'] },
    'toplum':    { id: 'toplum',    name: 'Toplum & Yaşam', pools: ['meslek', 'dil', 'burc', 'ulasim_araci', 'filozof', 'kasif', 'muharebe', 'devlet', 'asci', 'manken', 'tarihi_olay', 'kale_sur', 'tarihi_kadin', 'nobel_odullu'] }
  };

  var meta = {
    ASOF: '2026-11',
    YEAR_KINDS: YEAR_KINDS,
    CATEGORIES: CATEGORIES,
    ATTRIBUTION: 'Soru adayları Vikiveri (CC0), Vikipedi (CC BY-SA 4.0) ve GeoNames (CC BY 4.0) verilerinden derlenmiştir.'
  };

  root.PUSULLA_META = meta;
  root.PUSULLA = root.PUSULLA || {};
  root.PUSULLA.meta = meta;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = meta;
  }
})(typeof window !== 'undefined' ? window : globalThis);
