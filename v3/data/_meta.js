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
    'icat-yaklasik':    { label: 'Yaklaşık icat yılı', approxNote: 'Tarihsel kaynaklara göre yaklaşık dönem' }
  };

  var CATEGORIES = {
    'turkiye':   { id: 'turkiye',   name: 'Türkiye',       pools: ['ist_ilce', 'tr_il', 'super_lig', 'osmanli_padisahi', 'cumhurbaskani', 'turk_markasi', 'turk_filmi', 'turk_dizisi', 'sinan_yapisi', 'ist_muze', 'tr_gazete', 'tr_tv_kanali', 'tr_banka', 'eurovision_tr', 'tr_romani', 'tr_havalimani', 'tr_unesco', 'izmir_ilce', 'antalya_ilce', 'bursa_ilce', 'ist_semti', 'tr_golu', 'tr_basbakan', 'tr_sairi', 'tr_sarkici', 'tr_oyuncu', 'tr_halk_oyunu'] },
    'cografya':  { id: 'cografya',  name: 'Coğrafya',      pools: ['ulke', 'baskent', 'dunya_sehri', 'abd_eyaleti', 'alman_eyaleti', 'italya_bolgesi', 'kanada_eyalet', 'col', 'yanardag', 'gol', 'selale'] },
    'mutfak':    { id: 'mutfak',    name: 'Mutfak',        pools: ['corba', 'kahvaltilik', 'tatli', 'meyve', 'sebze', 'makarna', 'kahve_cesidi', 'ekmek_hamur', 'dunya_yemegi', 'kuruyemis', 'sos', 'zeytinyagli', 'meze', 'bakliyat'] },
    'doga':      { id: 'doga',      name: 'Doğa & Bilim',  pools: ['hayvan', 'element', 'gezegen', 'kus', 'kopek_irki', 'kedi_irki', 'balik', 'bocek', 'cicek', 'agac', 'dinozor', 'vitamin', 'olcu_birimi'] },
    'teknoloji': { id: 'teknoloji', name: 'Teknoloji',     pools: ['tarayici', 'isletim_sistemi', 'oyun_konsolu', 'prog_dili', 'sosyal_medya', 'icat', 'uygulama', 'web_sitesi', 'teknoloji_sirketi', 'bilgisayar_markasi', 'yazilim'] },
    'kultur':    { id: 'kultur',    name: 'Kültür & Sanat', pools: ['video_oyunu', 'film', 'sarki', 'pixar', 'disney_filmi', 'marvel_filmi', 'oscar_filmi', 'anime', 'yabanci_dizi', 'super_kahraman', 'kutu_oyunu', 'dunya_muzesi', 'tablo', 'dunya_romani', 'cizgi_karakter', 'oyun_karakteri', 'hp_karakter', 'masal', 'dans', 'yabanci_sarkici', 'yonetmen', 'ressam', 'yunan_tanri', 'nobel_edebiyat', 'dunya_yazari'] },
    'marka':     { id: 'marka',     name: 'Marka & Ekonomi', pools: ['telefon_markasi', 'otomobil_markasi', 'havayolu', 'para_birimi', 'market_zinciri', 'cikolata_markasi', 'spor_markasi', 'elektronik_markasi', 'fast_food', 'moda_markasi', 'gazli_icecek', 'motosiklet_markasi', 'saat_markasi', 'kozmetik_markasi', 'oyuncak_markasi'] },
    'spor':      { id: 'spor',      name: 'Spor',          pools: ['spor_dali', 'dk_sampiyon', 'olimpiyat_sehri', 'tr_futbolcu', 'tr_olimpiyat', 'futbolcu', 'tenisci', 'nba_oyuncusu', 'ballon_dor', 'f1_takimi', 'sl_sampiyon', 'dk_ev_sahibi', 'stadyum', 'satranc_sampiyon'] },
    'toplum':    { id: 'toplum',    name: 'Toplum & Yaşam', pools: ['meslek', 'dil', 'burc', 'ulasim_araci', 'abd_baskani', 'filozof', 'kasif', 'muharebe', 'firavun'] }
  };

  var meta = {
    ASOF: '2026-11',
    YEAR_KINDS: YEAR_KINDS,
    CATEGORIES: CATEGORIES,
    ATTRIBUTION: 'Soru adayları Vikiveri (CC0), Vikipedi (CC BY-SA 4.0) ve GeoNames (CC BY 4.0) verilerinden derlenmiştir. Paylar yapay zekâ tahminidir.'
  };

  root.PUSULLA_META = meta;
  root.PUSULLA = root.PUSULLA || {};
  root.PUSULLA.meta = meta;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = meta;
  }
})(typeof window !== 'undefined' ? window : globalThis);
