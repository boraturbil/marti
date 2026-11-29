'use strict';
// C5_MISC completeness pass — deterministic, idempotent pool updater
// Owned pools: meslek, insan_organi, muzik_aleti, muzik_turu, turk_markasi,
//              degerli_tas, dosya_uzantisi, bilgisayar_donanimi

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const V3_DIR = path.resolve(__dirname, '../..');
const POOL_DIR = path.join(V3_DIR, 'data', 'pool');
const SOURCES_OUT = path.join(V3_DIR, 'rev', 'agy', 'C5_MISC_sources.json');
const matcher = require(path.join(V3_DIR, 'matcher.js'));

const OWNED_POOLS = [
  'meslek',
  'insan_organi',
  'muzik_aleti',
  'muzik_turu',
  'turk_markasi',
  'degerli_tas',
  'dosya_uzantisi',
  'bilgisayar_donanimi'
];

const nf = (s) => matcher.normFold(s || '');
const trLow = (s) => String(s || '').toLocaleLowerCase('tr-TR').trim();

const POOL_SOURCES = {
  meslek: [
    'https://tr.wikipedia.org/wiki/Meslekler_listesi',
    'https://en.wikipedia.org/wiki/List_of_occupations'
  ],
  insan_organi: [
    'https://tr.wikipedia.org/wiki/Organ',
    'https://tr.wikipedia.org/wiki/Organ_sistemi',
    'https://en.wikipedia.org/wiki/List_of_organs_of_the_human_body'
  ],
  muzik_aleti: [
    'https://tr.wikipedia.org/wiki/M%C3%BCzik_%C3%A7alg%C4%B1lar%C4%B1_listesi',
    'https://en.wikipedia.org/wiki/List_of_musical_instruments'
  ],
  muzik_turu: [
    'https://tr.wikipedia.org/wiki/M%C3%BCzik_tarzlar%C4%B1_ve_stilleri_listesi',
    'https://tr.wikipedia.org/wiki/Elektronik_m%C3%BCzik_t%C3%BCrleri_listesi'
  ],
  turk_markasi: [
    'https://brandirectory.com/rankings/turkey/',
    'https://tr.wikipedia.org/wiki/T%C3%BCrkiye%27deki_%C5%9Firketler_listesi'
  ],
  degerli_tas: [
    'https://tr.wikipedia.org/wiki/De%C4%9Ferli_ta%C5%9F',
    'https://tr.wikipedia.org/wiki/T%C3%BCrlerine_g%C3%B6re_de%C4%9Ferli_ta%C5%9Flar_listesi',
    'https://en.wikipedia.org/wiki/List_of_gemstones_by_species'
  ],
  dosya_uzantisi: [
    'https://en.wikipedia.org/wiki/Lists_of_filename_extensions',
    'https://tr.wikipedia.org/wiki/Dosya_bi%C3%A7imleri_listesi'
  ],
  bilgisayar_donanimi: [
    'https://tr.wikipedia.org/wiki/Bilgisayar_donan%C4%B1m%C4%B1',
    'https://en.wikipedia.org/wiki/Computer_hardware'
  ]
};

// Rows to remove ONLY when clearly wrong (logged with reason)
const REMOVALS = {
  turk_markasi: [
    { label: 'Legoland Discovery Centre', reason: 'British theme park brand (Merlin Entertainments), not a Turkish brand' },
    { label: 'Caffe Nero', reason: 'British coffeehouse chain, not a Turkish brand' },
    { label: 'Cos', reason: 'Swedish fashion brand (H&M Group), not a Turkish brand' },
    { label: 'Mavi Akım', reason: 'Russia-Turkey underwater gas pipeline, not a Turkish brand' },
    { label: 'CJ ENM Türkiye', reason: 'South Korean conglomerate subsidiary, not a Turkish brand' },
    { label: 'HSBC', reason: 'British multinational bank, not a Turkish brand' }
  ]
};

// Additional aliases for existing rows: { [poolId]: { [exactLabel]: string[] } }
const EXTRA_ALIASES = {
  meslek: {
    'Doktor': ['Hekim', 'Tıp doktoru', 'Tabip'],
    'Diş hekimi': ['Dişçi', 'Diş doktoru'],
    'tercüman': ['Çevirmen', 'Mütercim'],
    'tur rehberi': ['Turist rehberi'],
    'yazılım mühendisi': ['Programcı', 'Yazılım geliştirici', 'Kodlayıcı', 'Developer'],
    'Makyöz': ['Makyaj sanatçısı'],
    'Aşçı': ['Şef', 'Aşçıbaşı'],
    'Hakim': ['Yargıç'],
    'Veteriner': ['Veteriner hekim'],
    'Elektrikçi': ['Elektrik teknisyeni'],
    'tesisatçı': ['Su tesisatçısı'],
    'Polis': ['Polis memuru'],
    'Temizlikçi': ['Temizlik görevlisi'],
    'itfaiye': ['İtfaiye eri'],
    'Hemşire': ['Sağlık memuru'],
    'Berber': ['Erkek kuaförü'],
    'kuaför': ['Kadın kuaförü'],
    'Muhasebeci': ['Mali müşavir', 'Serbest muhasebeci'],
    'Eczacı': ['Eczane teknisyeni']
  },
  insan_organi: {
    'Kalp': ['Heart'],
    'Beyin': ['Brain'],
    'Akciğer': ['Akciğerler', 'Lung'],
    'Karaciğer': ['Liver'],
    'Böbrek': ['Kidney'],
    'Mide': ['Stomach'],
    'Göz': ['Eye'],
    'Deri': ['Skin'],
    'İnce bağırsak': ['Small intestine'],
    'Kalın bağırsak': ['Large intestine'],
    'Kulak': ['Ear'],
    'Pankreas': ['Pancreas'],
    'Dalak': ['Spleen'],
    'Dil': ['Tongue'],
    'Burun': ['Nose'],
    'Safra kesesi': ['Gallbladder'],
    'Mesane': ['Bladder', 'İdrar torbası'],
    'Tiroid bezi': ['Thyroid']
  },
  muzik_aleti: {
    'Gitar': ['Guitar'],
    'Piyano': ['Piano'],
    'Keman': ['Keman çalgısı'],
    'Bağlama': ['Kısa sap bağlama', 'Uzun sap bağlama', 'Cura'],
    'Bateri': ['Drum kit'],
    'Flüt': ['Flute'],
    'Klarnet': ['Clarinet'],
    'Ud': ['Oud'],
    'Kanun': ['Qanun'],
    'Saksafon': ['Saxophone'],
    'Trompet': ['Trumpet'],
    'Akordeon': ['Accordion']
  },
  muzik_turu: {
    'Klasik müzik': ['Klasik', 'Classical'],
    'Türk halk müziği': ['Halk müziği'],
    'Türk sanat müziği': ['Sanat müziği'],
    'Elektronik müzik': ['Electronic'],
    'Anadolu rock': ['Anadolu rok'],
    'K-Pop': ['Kpop', 'Kore popu']
  },
  turk_markasi: {
    'Togg': ['TOGG', 'Türkiye\'nin Otomobili Girişim Grubu'],
    'LC Waikiki': ['LCW'],
    'Anadolu Efes': ['Efes', 'Efes Pilsen'],
    'Türk Hava Yolları': ['Turkish Airlines'],
    'Türkiye Petrolleri Anonim Ortaklığı': ['TP', 'Türkiye Petrolleri'],
    'Türk Telekom': ['TT'],
    'Türkiye İş Bankası': ['İşbankası'],
    'BİM': ['Bim Market'],
    'Şok': ['Şok Market'],
    'A101': ['A-101'],
    'Migros': ['Migros Türk'],
    'Hepsiburada': ['Hepsiburada.com'],
    'Trendyol': ['Trendyol.com'],
    'Türk Ekonomi Bankası': ['TEB Bankası'],
    'Baykar': ['Baykar Teknoloji', 'Bayraktar'],
    'TUSAŞ': ['TAI'],
    'VitrA': ['Vitra']
  },
  degerli_tas: {
    'Elmas': ['Diamond'],
    'Zümrüt': ['Emerald'],
    'Safir': ['Sapphire'],
    'Ametist': ['Amethyst'],
    'Kuvars': ['Quartz'],
    'İnci': ['Pearl'],
    'Turkuaz': ['Turquoise'],
    'Akik': ['Agate'],
    'Obsidyen': ['Obsidian'],
    'Lapis lazuli': ['Lapis']
  },
  dosya_uzantisi: {
    'PDF': ['.pdf'],
    'MP3': ['.mp3'],
    'MP4': ['.mp4'],
    'JPG': ['.jpg', '.jpeg'],
    'PNG': ['.png'],
    'ZIP': ['.zip'],
    'EXE': ['.exe'],
    'TXT': ['.txt'],
    'GIF': ['.gif'],
    'RAR': ['.rar'],
    'DOCX': ['.docx', '.doc'],
    'XLSX': ['.xlsx', '.xls'],
    'PPTX': ['.pptx', '.ppt'],
    'HTML': ['.html', '.htm'],
    'JSON': ['.json'],
    'APK': ['.apk'],
    'CSV': ['.csv'],
    'SVG': ['.svg']
  },
  bilgisayar_donanimi: {
    'İşlemci': ['Processor', 'Mikroişlemci'],
    'Ekran kartı': ['Graphics card', 'Video kartı'],
    'RAM': ['RAM bellek', 'Ana bellek'],
    'SSD': ['NVMe', 'M.2 SSD', 'NVMe SSD'],
    'Sabit disk': ['Hard drive'],
    'Güç kaynağı': ['Güç ünitesi'],
    'Bilgisayar kasası': ['Tower kasa'],
    'Soğutucu fan': ['Soğutucu', 'İşlemci fanı'],
    'Ses kartı': ['Sound card'],
    'Ağ kartı': ['NIC', 'Network kartı'],
    'USB bellek': ['USB', 'Flash disk', 'USB sürücü']
  }
};

// New rows per pool: [label, aliases, year, src]
// sl and f are always 0 per C_COMMON.md rule 4.
const NEW_ROWS = {
  meslek: [
    ['Ressam', ['Tablo ressamı'], null, 'm'],
    ['Heykeltıraş', ['Heykeltraş'], null, 'm'],
    ['Fotoğrafçı', ['Fotoğraf sanatçısı'], null, 'm'],
    ['Şoför', ['Sürücü'], null, 'm'],
    ['Taksici', ['Taksi şoförü'], null, 'm'],
    ['Otobüs şoförü', ['Otobüs sürücüsü'], null, 'm'],
    ['Tır şoförü', ['Kamyon şoförü'], null, 'm'],
    ['Kondüktör', ['Tren görevlisi'], null, 'm'],
    ['Manav', ['Sebze meyve satıcısı'], null, 'm'],
    ['Bakkal', ['Mahalle bakkalı'], null, 'm'],
    ['Noter', ['Noterlik'], null, 'm'],
    ['Büyükelçi', ['Sefir'], null, 'm'],
    ['Profesör', ['Prof'], null, 'm'],
    ['Doçent', ['Doç'], null, 'm'],
    ['Hostes', ['Uçuş görevlisi', 'Kabin memuru'], null, 'm'],
    ['Sigortacı', ['Sigorta acentesi', 'Sigorta danışmanı'], null, 'm'],
    ['Kurye', ['Motokurye', 'Moto kurye'], null, 'm'],
    ['Güvenlik görevlisi', ['Özel güvenlik', 'Güvenlikçi'], null, 'm'],
    ['Kapıcı', ['Apartman görevlisi'], null, 'm'],
    ['Tamirci', ['Oto tamircisi', 'Oto tamirci'], null, 'm'],
    ['Boyacı', ['Boya ustası', 'Badanacı'], null, 'm'],
    ['Demirci', ['Demir ustası'], null, 'm'],
    ['Ayakkabıcı', ['Kunduracı', 'Ayakkabı tamircisi'], null, 'm'],
    ['Diyetisyen', ['Beslenme uzmanı'], null, 'm'],
    ['Fizyoterapist', ['Fizik tedavi uzmanı'], null, 'm'],
    ['Ebe', ['Doğum ebesi'], null, 'm'],
    ['Odyolog', ['İşitme uzmanı'], null, 'm'],
    ['Paramedik', ['Acil tıp teknisyeni', 'ATT'], null, 'm'],
    ['Sosyal hizmet uzmanı', ['Sosyal çalışmacı'], null, 'm'],
    ['İnsan kaynakları uzmanı', ['İK uzmanı'], null, 'm'],
    ['Pazarlamacı', ['Pazarlama uzmanı', 'Dijital pazarlama uzmanı'], null, 'm'],
    ['Satış danışmanı', ['Satış temsilcisi', 'Tezgahtar'], null, 'm'],
    ['YouTuber', ['İçerik üreticisi', 'Vlogger'], null, 'm'],
    ['Veri bilimci', ['Data scientist', 'Veri analisti'], null, 'm'],
    ['Siber güvenlik uzmanı', ['Bilgi güvenliği uzmanı'], null, 'm'],
    ['Yapay zeka mühendisi', ['AI mühendisi'], null, 'm'],
    ['Oyun geliştirici', ['Game developer'], null, 'm'],
    ['Balerin', ['Bale dansçısı'], null, 'm'],
    ['Estetisyen', ['Güzellik uzmanı'], null, 'm'],
    ['İmam', ['İmam hatip'], null, 'm'],
    ['Belediye başkanı', [], null, 'm'],
    ['Milletvekili', ['Parlamenter'], null, 'm'],
    ['Bakan', ['Kabine üyesi'], null, 'm'],
    ['Çilingir', ['Anahtarcı'], null, 'm'],
    ['Nalbur', ['Hırdavatçı'], null, 'm'],
    ['Pastacı', ['Pasta şefi', 'Pastane ustası'], null, 'm'],
    ['Dönerci', ['Döner ustası'], null, 'm'],
    ['Kebapçı', ['Kebap ustası'], null, 'm'],
    ['Simitçi', [], null, 'm'],
    ['Çaycı', [], null, 'm'],
    ['Halıcı', [], null, 'm'],
    ['Döşemeci', ['Koltuk döşemecisi'], null, 'm'],
    ['Mobilyacı', ['Mobilya ustası'], null, 'm'],
    ['Tornacı', ['Torna ustası'], null, 'm'],
    ['Kaportacı', ['Oto kaportacı'], null, 'm'],
    ['Lastikçi', ['Oto lastikçi'], null, 'm'],
    ['Gümrük müşaviri', ['Gümrükçü'], null, 'm'],
    ['Nakliyeci', ['Taşımacı'], null, 'm'],
    ['Vinç operatörü', [], null, 'm'],
    ['Forklift operatörü', [], null, 'm'],
    ['Vale', ['Otopark görevlisi'], null, 'm'],
    ['Resepsiyonist', ['Ön büro görevlisi'], null, 'm'],
    ['Kameraman', ['Görüntü yönetmeni'], null, 'm'],
    ['Kurgucu', ['Video editörü', 'Montajcı'], null, 'm'],
    ['Ses mühendisi', ['Tonmayster'], null, 'm'],
    ['Dövmeci', ['Dövme sanatçısı'], null, 'm'],
    ['Palyaço', [], null, 'm'],
    ['Bakırcı', [], null, 'm'],
    ['Kalaycı', [], null, 'm'],
    ['Nalbant', [], null, 'm'],
    ['Değirmenci', [], null, 'm'],
    ['Tellak', [], null, 'm'],
    ['Esporcu', ['E-sporcu', 'Profesyonel oyuncu'], null, 'm'],
    ['Metin yazarı', ['Copywriter', 'Reklam yazarı'], null, 'm'],
    ['Çağrı merkezi çalışanı', ['Müşteri temsilcisi'], null, 'm'],
    ['Yönetici asistanı', ['Makam sekreteri'], null, 'm'],
    ['Web tasarımcı', ['Web geliştirici', 'UI/UX tasarımcısı'], null, 'm'],
    ['Endüstri mühendisi', [], null, 'm'],
    ['Gıda mühendisi', [], null, 'm'],
    ['Ziraat mühendisi', [], null, 'm'],
    ['Çevre mühendisi', [], null, 'm'],
    ['Harita mühendisi', [], null, 'm'],
    ['Maden mühendisi', [], null, 'm'],
    ['Mekatronik mühendisi', [], null, 'm'],
    ['Hava trafik kontrolörü', [], null, 'm'],
    ['Anaokulu öğretmeni', ['Okul öncesi öğretmeni'], null, 'm'],
    ['Rehber öğretmen', ['Psikolojik danışman', 'PDR uzmanı'], null, 'm'],
    ['Dil ve konuşma terapisti', ['Konuşma terapisti'], null, 'm'],
    ['Ergoterapist', [], null, 'm'],
    ['Bebek bakıcısı', ['Çocuk bakıcısı', 'Dadı'], null, 'm'],
    ['Kişisel antrenör', ['Personal trainer', 'Fitness eğitmeni'], null, 'm'],
    ['Pilates eğitmeni', [], null, 'm'],
    ['Yoga eğitmeni', [], null, 'm']
  ],

  insan_organi: [
    ['Yemek borusu', ['Özofagus', 'Esophagus'], null, 'm'],
    ['Yutak', ['Farinks', 'Pharynx'], null, 'm'],
    ['Gırtlak', ['Larinks', 'Larynx'], null, 'm'],
    ['Soluk borusu', ['Trakea', 'Trachea', 'Nefes borusu'], null, 'm'],
    ['Bronş', ['Bronşlar'], null, 'm'],
    ['Diyafram', ['Diyafram kası'], null, 'm'],
    ['Omurilik', ['Medulla spinalis', 'Spinal cord'], null, 'm'],
    ['Beyincik', ['Serebellum', 'Cerebellum'], null, 'm'],
    ['Beyin sapı', ['Omurilik soğanı', 'Pons'], null, 'm'],
    ['Hipofiz bezi', ['Hipofiz', 'Pituitary'], null, 'm'],
    ['Hipotalamus', ['Hypothalamus'], null, 'm'],
    ['Epifiz bezi', ['Epifiz', 'Pineal bez'], null, 'm'],
    ['Amigdala', ['Amygdala'], null, 'm'],
    ['Hipokampus', ['Hippocampus'], null, 'm'],
    ['Talamus', ['Thalamus'], null, 'm'],
    ['Böbrek üstü bezi', ['Adrenal bez', 'Sürrenal bez'], null, 'm'],
    ['Paratiroid bezi', ['Paratiroid'], null, 'm'],
    ['Timus', ['Timus bezi', 'Thymus'], null, 'm'],
    ['Apandis', ['Kör bağırsak', 'Appendix'], null, 'm'],
    ['Rektum', ['Düz bağırsak'], null, 'm'],
    ['Anüs', ['Makat'], null, 'm'],
    ['Onikiparmak bağırsağı', ['Duodenum'], null, 'm'],
    ['Ağız', ['Ağız boşluğu'], null, 'm'],
    ['Diş', ['Dişler'], null, 'm'],
    ['Tükürük bezi', ['Tükürük bezleri'], null, 'm'],
    ['Bademcik', ['Bademcikler', 'Tonsilla'], null, 'm'],
    ['Geniz eti', ['Adenoid'], null, 'm'],
    ['Sinüs', ['Sinüsler'], null, 'm'],
    ['Üreter', ['İdrar kanalı'], null, 'm'],
    ['Üretra', ['İdrar yolu'], null, 'm'],
    ['Rahim', ['Uterus', 'Döl yatağı'], null, 'm'],
    ['Yumurtalık', ['Over', 'Yumurtalıklar'], null, 'm'],
    ['Fallop tüpü', ['Yumurta kanalı'], null, 'm'],
    ['Vajina', ['Vagina'], null, 'm'],
    ['Plasenta', ['Bebeğin eşi'], null, 'm'],
    ['Testis', ['Testisler', 'Er bezi'], null, 'm'],
    ['Prostat', ['Prostat bezi'], null, 'm'],
    ['Penis', [], null, 'm'],
    ['Meme', ['Meme bezi', 'Göğüs'], null, 'm'],
    ['Atardamar', ['Arter', 'Aort'], null, 'm'],
    ['Toplardamar', ['Ven'], null, 'm'],
    ['Kılcal damar', ['Kapiller'], null, 'm'],
    ['Lenf düğümü', ['Lenf bezi', 'Lenf bezleri'], null, 'm'],
    ['Kemik iliği', ['İlik'], null, 'm'],
    ['Kemik', ['Kemikler', 'İskelet'], null, 'm'],
    ['Kas', ['Kaslar'], null, 'm'],
    ['Eklem', ['Eklemler'], null, 'm'],
    ['Kıkırdak', ['Kartilaj'], null, 'm'],
    ['Tendon', ['Kiriş'], null, 'm'],
    ['Bağ', ['Ligament'], null, 'm'],
    ['Tırnak', ['Tırnaklar'], null, 'm'],
    ['Kornea', ['Saydam tabaka'], null, 'm'],
    ['Retina', ['Ağ tabaka'], null, 'm'],
    ['Kulak zarı', ['Timpanik zar'], null, 'm'],
    ['Periton', ['Karın zarı'], null, 'm'],
    ['Plevra', ['Akciğer zarı'], null, 'm'],
    ['Perikard', ['Kalp zarı'], null, 'm'],
    ['Mezenter', ['Bağırsak askısı'], null, 'm']
  ],

  muzik_aleti: [
    ['Bas gitar', ['Bass gitar', 'Bass'], null, 'm'],
    ['Ukulele', [], null, 'm'],
    ['Banjo', ['Banco'], null, 'm'],
    ['Mandolin', [], null, 'm'],
    ['Arp', ['Harp'], null, 'm'],
    ['Viyola', ['Viola'], null, 'm'],
    ['Kontrbas', ['Double bass', 'Kontrabas'], null, 'm'],
    ['Lavta', ['Lute'], null, 'm'],
    ['Tanbur', ['Tambur', 'Yaylı tanbur'], null, 'm'],
    ['Cümbüş', [], null, 'm'],
    ['Kopuz', [], null, 'm'],
    ['Tar', ['Azeri tarı'], null, 'm'],
    ['Santur', [], null, 'm'],
    ['Sitar', [], null, 'm'],
    ['Balalayka', ['Balalaika'], null, 'm'],
    ['Buzuki', ['Bouzouki'], null, 'm'],
    ['Rebab', [], null, 'm'],
    ['Lir', ['Lyre'], null, 'm'],
    ['Çeng', [], null, 'm'],
    ['Koto', [], null, 'm'],
    ['Erhu', [], null, 'm'],
    ['Klavsen', ['Çembalo', 'Harpsichord'], null, 'm'],
    ['Org', ['Kilise orgu', 'Elektronik org'], null, 'm'],
    ['Klavye', ['Synthesizer', 'Synth', 'Sentezleyici', 'Müzik klavyesi'], null, 'm'],
    ['Melodika', [], null, 'm'],
    ['Çelesta', ['Celesta'], null, 'm'],
    ['Obua', ['Oboe'], null, 'm'],
    ['Fagot', ['Bassoon'], null, 'm'],
    ['Korno', ['Fransız kornosu', 'Horn'], null, 'm'],
    ['Trombon', ['Trombone'], null, 'm'],
    ['Tuba', [], null, 'm'],
    ['Pikolo', ['Piccolo'], null, 'm'],
    ['Mızıka', ['Ağız mızıkası', 'Harmonika', 'Harmonica'], null, 'm'],
    ['Kaval', ['Dilsiz kaval', 'Dilli kaval'], null, 'm'],
    ['Mey', ['Balaban'], null, 'm'],
    ['Duduk', [], null, 'm'],
    ['Tulum', ['Karadeniz tulumu'], null, 'm'],
    ['Gayda', ['Bagpipe'], null, 'm'],
    ['Sipsi', [], null, 'm'],
    ['Pan flüt', ['Panflüt'], null, 'm'],
    ['Okarina', ['Ocarina'], null, 'm'],
    ['Didgeridoo', ['Didgeridu'], null, 'm'],
    ['Kornet', ['Cornet'], null, 'm'],
    ['Vuvuzela', [], null, 'm'],
    ['Kazoo', [], null, 'm'],
    ['Def', ['Tef'], null, 'm'],
    ['Bendir', [], null, 'm'],
    ['Erbane', [], null, 'm'],
    ['Kudüm', [], null, 'm'],
    ['Zil', ['Ziller', 'Cymbal'], null, 'm'],
    ['Trampet', ['Snare drum'], null, 'm'],
    ['Timpani', ['Kös'], null, 'm'],
    ['Ksilofon', ['Xylophone'], null, 'm'],
    ['Marimba', [], null, 'm'],
    ['Vibrafon', ['Vibraphone'], null, 'm'],
    ['Metalofon', [], null, 'm'],
    ['Çan', ['Boru çan', 'Tubular bells'], null, 'm'],
    ['Üçgen', ['Triangl', 'Triangle'], null, 'm'],
    ['Kastanyet', ['Çalpara', 'Castanets'], null, 'm'],
    ['Marakas', ['Maracas'], null, 'm'],
    ['Bongo', [], null, 'm'],
    ['Konga', ['Conga'], null, 'm'],
    ['Cajon', ['Kahon'], null, 'm'],
    ['Djembe', ['Cembe'], null, 'm'],
    ['Gong', ['Tam-tam'], null, 'm'],
    ['Kaşık', ['Tahta kaşık'], null, 'm'],
    ['Kalimba', ['Başparmak piyanosu'], null, 'm'],
    ['Handpan', ['Hang drum'], null, 'm'],
    ['Teremin', ['Theremin'], null, 'm'],
    ['Şeykır', ['Shaker'], null, 'm']
  ],

  muzik_turu: [
    ['Fantezi müzik', ['Fantezi'], null, 'm'],
    ['Özgün müzik', [], null, 'm'],
    ['Tasavvuf müziği', ['İlahi', 'Tekke müziği'], null, 'm'],
    ['Mehter müziği', ['Mehter'], null, 'm'],
    ['Türkçe pop', ['T-Pop'], null, 'm'],
    ['Türkçe rap', [], null, 'm'],
    ['Bozlak', [], null, 'm'],
    ['Oyun havası', [], null, 'm'],
    ['Roman havası', [], null, 'm'],
    ['Alternatif rock', ['Alt rock', 'Alternative rock'], null, 'm'],
    ['Indie rock', ['Indie', 'Bağımsız rock'], null, 'm'],
    ['Hard rock', [], null, 'm'],
    ['Soft rock', [], null, 'm'],
    ['Progresif rock', ['Prog rock', 'Progressive rock'], null, 'm'],
    ['Saykedelik rock', ['Psychedelic rock'], null, 'm'],
    ['Grunge', [], null, 'm'],
    ['Post-punk', ['Post punk'], null, 'm'],
    ['New wave', [], null, 'm'],
    ['Pop rock', [], null, 'm'],
    ['Folk rock', [], null, 'm'],
    ['Garage rock', [], null, 'm'],
    ['Glam rock', [], null, 'm'],
    ['Shoegaze', [], null, 'm'],
    ['Emo', ['Emo rock'], null, 'm'],
    ['Gotik rock', ['Gothic rock', 'Goth rock'], null, 'm'],
    ['Thrash metal', [], null, 'm'],
    ['Death metal', [], null, 'm'],
    ['Black metal', [], null, 'm'],
    ['Power metal', [], null, 'm'],
    ['Nu metal', [], null, 'm'],
    ['Senfonik metal', ['Symphonic metal'], null, 'm'],
    ['Doom metal', [], null, 'm'],
    ['Metalcore', [], null, 'm'],
    ['Trap', ['Trap müzik'], null, 'm'],
    ['Drill', ['Drill müzik'], null, 'm'],
    ['Lo-fi', ['Lofi', 'Lo-fi hip hop'], null, 'm'],
    ['Funk', ['Fank'], null, 'm'],
    ['Soul', ['Soul müzik'], null, 'm'],
    ['Neo-soul', ['Neo soul'], null, 'm'],
    ['Disko', ['Disco'], null, 'm'],
    ['Synth-pop', ['Synthpop'], null, 'm'],
    ['Dream pop', [], null, 'm'],
    ['Electro pop', ['Electropop'], null, 'm'],
    ['J-Pop', ['Japon pop', 'Jpop'], null, 'm'],
    ['Latin pop', ['Latin müziği'], null, 'm'],
    ['Afrobeats', ['Afrobeat'], null, 'm'],
    ['Reggaeton', [], null, 'm'],
    ['Dancehall', [], null, 'm'],
    ['Ska', [], null, 'm'],
    ['Dub', [], null, 'm'],
    ['Gospel', [], null, 'm'],
    ['Trance', ['Trans müzik'], null, 'm'],
    ['Dubstep', [], null, 'm'],
    ['Drum and bass', ['DnB', 'D&B'], null, 'm'],
    ['Ambient', ['Ambiyans müziği'], null, 'm'],
    ['Chillout', ['Chill-out', 'Downtempo'], null, 'm'],
    ['Deep house', [], null, 'm'],
    ['Tech house', [], null, 'm'],
    ['Synthwave', ['Retrowave'], null, 'm'],
    ['Vaporwave', [], null, 'm'],
    ['Endüstriyel müzik', ['Industrial'], null, 'm'],
    ['Hardstyle', [], null, 'm'],
    ['Phonk', [], null, 'm'],
    ['Opera', [], null, 'm'],
    ['Barok müzik', ['Barok'], null, 'm'],
    ['Oda müziği', [], null, 'm'],
    ['Country', ['Kantri'], null, 'm'],
    ['Folk', ['Folk müzik'], null, 'm'],
    ['Flamenko', ['Flamenco'], null, 'm'],
    ['Tango', [], null, 'm'],
    ['Bossa nova', [], null, 'm'],
    ['Samba', [], null, 'm'],
    ['Salsa', [], null, 'm'],
    ['Fado', [], null, 'm'],
    ['Rembetiko', ['Rebetiko'], null, 'm'],
    ['Kelt müziği', ['Celtic'], null, 'm'],
    ['Balkan müziği', [], null, 'm'],
    ['Film müziği', ['Soundtrack', 'OST'], null, 'm'],
    ['New age', [], null, 'm'],
    ['A cappella', ['Akapella'], null, 'm'],
    ['Swing', [], null, 'm'],
    ['Bebop', [], null, 'm']
  ],

  turk_markasi: [
    // Gıda, İçecek, Restoran
    ['Tamek', [], null, 'm'],
    ['Tat', ['Tat Gıda'], null, 'm'],
    ['Dardanel', [], null, 'm'],
    ['Banvit', [], null, 'm'],
    ['Beypiliç', [], null, 'm'],
    ['Şenpiliç', [], null, 'm'],
    ['Erpiliç', [], null, 'm'],
    ['Keskinoğlu', [], null, 'm'],
    ['Maret', [], null, 'm'],
    ['Namet', [], null, 'm'],
    ['Polonez', [], null, 'm'],
    ['Apikoğlu', [], null, 'm'],
    ['Cumhuriyet Sucukları', [], null, 'm'],
    ['Yayla', ['Yayla Agro'], null, 'm'],
    ['Reis Gıda', ['Reis'], null, 'm'],
    ['Duru Bulgur', [], null, 'm'],
    ['Filiz Makarna', ['Filiz'], null, 'm'],
    ['Nuh\'un Ankara Makarnası', ['Nuh\'un Ankara'], null, 'm'],
    ['Oba Makarna', ['Oba'], null, 'm'],
    ['Pastavilla', [], null, 'm'],
    ['Selva', [], null, 'm'],
    ['Söke Un', ['Söke'], null, 'm'],
    ['Sinangil', [], null, 'm'],
    ['Kent Gıda', ['Kent'], null, 'm'],
    ['Şölen', [], null, 'm'],
    ['Tadım', [], null, 'm'],
    ['Peyman', [], null, 'm'],
    ['Papağan Kuruyemiş', [], null, 'm'],
    ['Koska', [], null, 'm'],
    ['Kahve Dünyası', [], null, 'm'],
    ['Kurukahveci Mehmet Efendi', ['Mehmet Efendi'], null, 'm'],
    ['Doğuş Çay', [], null, 'm'],
    ['Doğadan', [], null, 'm'],
    ['Ofçay', [], null, 'm'],
    ['Uludağ İçecek', ['Uludağ Gazoz', 'Uludağ'], null, 'm'],
    ['Beypazarı', ['Beypazarı Maden Suyu'], null, 'm'],
    ['Kızılay Maden Suyu', ['Kızılay'], null, 'm'],
    ['Sarıkız', [], null, 'm'],
    ['Dimes', [], null, 'm'],
    ['Erikli', ['Erikli Su'], null, 'm'],
    ['Hayat Su', [], null, 'm'],
    ['Hamidiye Su', ['Hamidiye'], null, 'm'],
    ['Saka Su', [], null, 'm'],
    ['İçim', ['İçim Süt'], null, 'm'],
    ['Sek', ['Sek Süt'], null, 'm'],
    ['Eker', [], null, 'm'],
    ['Yörsan', [], null, 'm'],
    ['Tahsildaroğlu', [], null, 'm'],
    ['Muratbey', [], null, 'm'],
    ['Bahçıvan', [], null, 'm'],
    ['Altınkılıç', [], null, 'm'],
    ['Yudum', [], null, 'm'],
    ['Komili', [], null, 'm'],
    ['Tariş', [], null, 'm'],
    ['Orkide', ['Orkide Yağ'], null, 'm'],
    ['Besler', [], null, 'm'],
    ['Yeni Rakı', [], null, 'm'],
    ['Tekirdağ Rakısı', [], null, 'm'],
    ['Efe Rakı', [], null, 'm'],
    ['Mado', [], null, 'm'],
    ['Özsüt', [], null, 'm'],
    ['Bolulu Hasan Usta', ['BHU'], null, 'm'],
    ['Hacı Bekir', [], null, 'm'],
    ['Hafız Mustafa', [], null, 'm'],
    ['Karaköy Güllüoğlu', ['Güllüoğlu'], null, 'm'],
    ['Köfteci Yusuf', [], null, 'm'],
    ['Baydöner', [], null, 'm'],
    ['HD İskender', [], null, 'm'],
    ['Tavuk Dünyası', [], null, 'm'],
    ['Big Chefs', ['BigChefs'], null, 'm'],
    ['Midpoint', [], null, 'm'],
    ['Nusr-Et', ['Nusret'], null, 'm'],
    ['Espressolab', [], null, 'm'],
    ['Komagene', [], null, 'm'],
    ['Oses', ['Oses Çiğköfte'], null, 'm'],
    // Giyim, Moda, Ayakkabı, Mücevher
    ['Vakko', [], null, 'm'],
    ['Beymen', [], null, 'm'],
    ['Sarar', [], null, 'm'],
    ['Kiğılı', [], null, 'm'],
    ['Damat Tween', ['Damat', 'Tween'], null, 'm'],
    ['Altınyıldız', ['Altınyıldız Classics'], null, 'm'],
    ['Hatemoğlu', [], null, 'm'],
    ['Süvari', [], null, 'm'],
    ['Ramsey', [], null, 'm'],
    ['İpekyol', [], null, 'm'],
    ['Twist', [], null, 'm'],
    ['Network', [], null, 'm'],
    ['Avva', [], null, 'm'],
    ['Colin\'s', ['Colins'], null, 'm'],
    ['LTB', ['Little Big'], null, 'm'],
    ['Loft', [], null, 'm'],
    ['Kinetix', [], null, 'm'],
    ['FLO', ['Flo Ayakkabı'], null, 'm'],
    ['Greyder', [], null, 'm'],
    ['Kemal Tanca', [], null, 'm'],
    ['İnci Deri', [], null, 'm'],
    ['Hotiç', [], null, 'm'],
    ['Derimod', [], null, 'm'],
    ['Desa', [], null, 'm'],
    ['Bambi', ['Bambi Ayakkabı'], null, 'm'],
    ['Polaris', [], null, 'm'],
    ['Lescon', [], null, 'm'],
    ['Suwen', [], null, 'm'],
    ['Dagi', [], null, 'm'],
    ['Blackspade', [], null, 'm'],
    ['Lufian', [], null, 'm'],
    ['Tudors', [], null, 'm'],
    ['Yargıcı', [], null, 'm'],
    ['AdL', ['Adil Işık'], null, 'm'],
    ['Boyner', [], null, 'm'],
    ['Atasay', [], null, 'm'],
    ['Altınbaş', [], null, 'm'],
    ['Zen Pırlanta', ['Zen'], null, 'm'],
    ['Koçak Gold', [], null, 'm'],
    ['Saat&Saat', ['Saat ve Saat'], null, 'm'],
    // Ev, Mobilya, Beyaz Eşya, Teknoloji, Dijital, Kişisel Bakım
    ['İstikbal', [], null, 'm'],
    ['Bellona', [], null, 'm'],
    ['Mondi', ['Mondi Home'], null, 'm'],
    ['Doğtaş', [], null, 'm'],
    ['Kelebek Mobilya', ['Kelebek'], null, 'm'],
    ['Enza Home', [], null, 'm'],
    ['Yataş', ['Yataş Bedding'], null, 'm'],
    ['Alfemo', [], null, 'm'],
    ['Çilek Mobilya', ['Çilek'], null, 'm'],
    ['Koleksiyon', ['Koleksiyon Mobilya'], null, 'm'],
    ['Nurus', [], null, 'm'],
    ['Karaca', ['Karaca Home'], null, 'm'],
    ['Korkmaz', [], null, 'm'],
    ['Schafer', [], null, 'm'],
    ['Emsan', [], null, 'm'],
    ['Kütahya Porselen', [], null, 'm'],
    ['Güral Porselen', [], null, 'm'],
    ['Hisar', [], null, 'm'],
    ['Bernardo', [], null, 'm'],
    ['Jumbo', [], null, 'm'],
    ['English Home', [], null, 'm'],
    ['Madame Coco', [], null, 'm'],
    ['Taç', ['Taç Ev Tekstili'], null, 'm'],
    ['Özdilek', [], null, 'm'],
    ['Merinos', ['Merinos Halı'], null, 'm'],
    ['Saray Halı', [], null, 'm'],
    ['Dinarsu', [], null, 'm'],
    ['Koçtaş', [], null, 'm'],
    ['Arzum', [], null, 'm'],
    ['Sinbo', [], null, 'm'],
    ['Kumtel', [], null, 'm'],
    ['Regal', [], null, 'm'],
    ['Altus', [], null, 'm'],
    ['Profilo', [], null, 'm'],
    ['Casper', ['Casper Bilgisayar'], null, 'm'],
    ['Monster Notebook', ['Monster'], null, 'm'],
    ['Reeder', [], null, 'm'],
    ['General Mobile', ['GM'], null, 'm'],
    ['Sunny', [], null, 'm'],
    ['Karel', [], null, 'm'],
    ['Netaş', [], null, 'm'],
    ['Logo Yazılım', ['Logo'], null, 'm'],
    ['Papara', [], null, 'm'],
    ['Iyzico', [], null, 'm'],
    ['Peak Games', ['Peak'], null, 'm'],
    ['Dream Games', [], null, 'm'],
    ['Insider', [], null, 'm'],
    ['Martı', ['Martı TAG'], null, 'm'],
    ['BinBin', [], null, 'm'],
    ['BiTaksi', [], null, 'm'],
    ['Yemeksepeti', ['Yemek Sepeti'], null, 'm'],
    ['Sahibinden', ['Sahibinden.com'], null, 'm'],
    ['N11', ['n11.com'], null, 'm'],
    ['Çiçeksepeti', ['Çiçek Sepeti'], null, 'm'],
    ['Dolap', [], null, 'm'],
    ['Modanisa', [], null, 'm'],
    ['e-Bebek', ['Ebebek'], null, 'm'],
    ['Gratis', [], null, 'm'],
    ['Flormar', [], null, 'm'],
    ['Pastel', ['Pastel Kozmetik'], null, 'm'],
    ['Golden Rose', [], null, 'm'],
    ['Farmasi', [], null, 'm'],
    ['Duru', ['Evyap', 'Duru Sabun'], null, 'm'],
    ['Arko', ['Arko Nem', 'Arko Men'], null, 'm'],
    ['Selpak', [], null, 'm'],
    ['Solo', [], null, 'm'],
    ['Molped', [], null, 'm'],
    ['Molfix', [], null, 'm'],
    ['Sleepy', [], null, 'm'],
    ['Bingo', [], null, 'm'],
    ['Eyüp Sabri Tuncer', ['EST'], null, 'm'],
    ['Atelier Rebul', ['Rebul'], null, 'm'],
    ['Dalin', [], null, 'm'],
    ['Hobby', [], null, 'm'],
    ['Otacı', [], null, 'm'],
    // Ulaşım, Otomotiv, Lojistik, Enerji, Savunma
    ['AJet', ['AnadoluJet'], null, 'm'],
    ['SunExpress', [], null, 'm'],
    ['Corendon', ['Corendon Airlines'], null, 'm'],
    ['Çelebi Havacılık', ['Çelebi'], null, 'm'],
    ['Otokar', [], null, 'm'],
    ['Otokoç', [], null, 'm'],
    ['Petlas', [], null, 'm'],
    ['Lassa', [], null, 'm'],
    ['Brisa', [], null, 'm'],
    ['Mutlu Akü', ['Mutlu'], null, 'm'],
    ['İnci Akü', [], null, 'm'],
    ['Kamil Koç', [], null, 'm'],
    ['Pamukkale Turizm', [], null, 'm'],
    ['Ulusoy', ['Ulusoy Turizm'], null, 'm'],
    ['Varan', ['Varan Turizm'], null, 'm'],
    ['Metro Turizm', [], null, 'm'],
    ['Yurtiçi Kargo', [], null, 'm'],
    ['Aras Kargo', [], null, 'm'],
    ['MNG Kargo', [], null, 'm'],
    ['Sürat Kargo', [], null, 'm'],
    ['PTT', ['PTT Kargo'], null, 'm'],
    ['HepsiJet', [], null, 'm'],
    ['Kolay Gelsin', [], null, 'm'],
    ['Aytemiz', [], null, 'm'],
    ['Aygaz', [], null, 'm'],
    ['İpragaz', [], null, 'm'],
    ['Milangaz', [], null, 'm'],
    ['Enerjisa', [], null, 'm'],
    ['Astor Enerji', ['Astor'], null, 'm'],
    ['Alfa Solar', [], null, 'm'],
    ['Kontrolmatik', [], null, 'm'],
    ['Sasa', ['Sasa Polyester'], null, 'm'],
    ['MKE', ['Makine ve Kimya Endüstrisi'], null, 'm'],
    ['Kale Grubu', ['Kale Seramik', 'Kale Kilit'], null, 'm'],
    ['Canik', [], null, 'm'],
    // Perakende, Banka, Sigorta, Sağlık, Medya
    ['Tarım Kredi Kooperatif Market', ['Tarım Kredi Market'], null, 'm'],
    ['File Market', ['File'], null, 'm'],
    ['Macrocenter', [], null, 'm'],
    ['D&R', ['DR'], null, 'm'],
    ['İdefix', [], null, 'm'],
    ['Kitapyurdu', [], null, 'm'],
    ['ETS Tur', ['Etstur'], null, 'm'],
    ['Jolly Tur', ['Jolly'], null, 'm'],
    ['Tatilbudur', [], null, 'm'],
    ['Setur', [], null, 'm'],
    ['Halkbank', ['Türkiye Halk Bankası', 'Halk Bankası'], null, 'm'],
    ['Kuveyt Türk', [], null, 'm'],
    ['Albaraka Türk', ['Albaraka'], null, 'm'],
    ['Türkiye Finans', [], null, 'm'],
    ['Vakıf Katılım', [], null, 'm'],
    ['Ziraat Katılım', [], null, 'm'],
    ['Enpara', ['Enpara.com'], null, 'm'],
    ['Şekerbank', [], null, 'm'],
    ['Fibabanka', [], null, 'm'],
    ['Ray Sigorta', [], null, 'm'],
    ['Anadolu Sigorta', [], null, 'm'],
    ['Aksigorta', [], null, 'm'],
    ['Türkiye Sigorta', [], null, 'm'],
    ['Memorial', ['Memorial Sağlık Grubu'], null, 'm'],
    ['Medical Park', ['MLP Care'], null, 'm'],
    ['Liv Hospital', [], null, 'm'],
    ['Medipol', ['Medipol Sağlık Grubu'], null, 'm'],
    ['TRT', ['Türkiye Radyo Televizyon Kurumu'], null, 'm'],
    ['TV8', [], null, 'm'],
    ['Exxen', [], null, 'm'],
    ['BluTV', [], null, 'm'],
    ['Gain', [], null, 'm'],
    ['Tabii', [], null, 'm'],
    ['Kanal D', [], null, 'm'],
    ['Show TV', [], null, 'm'],
    ['Star TV', [], null, 'm'],
    ['ATV', [], null, 'm'],
    ['NTV', [], null, 'm']
  ],

  degerli_tas: [
    ['Granat', ['Lâl taşı', 'Lal taşı', 'Garnet'], null, 'm'],
    ['Sitrin', ['Citrine'], null, 'm'],
    ['Peridot', ['Zebercet', 'Olivin'], null, 'm'],
    ['Tanzanit', ['Tanzanite'], null, 'm'],
    ['Aleksandrit', ['Alexandrite'], null, 'm'],
    ['Turmalin', ['Tourmaline'], null, 'm'],
    ['Zirkon', ['Zircon', 'Kübik zirkonya'], null, 'm'],
    ['Oniks', ['Onyx'], null, 'm'],
    ['Aytaşı', ['Ay taşı', 'Moonstone'], null, 'm'],
    ['Güneş taşı', ['Sunstone'], null, 'm'],
    ['Malakit', ['Malachite'], null, 'm'],
    ['Mercan', ['Kırmızı mercan', 'Coral'], null, 'm'],
    ['Sedef', ['Nacre'], null, 'm'],
    ['Kalsedon', ['Chalcedony'], null, 'm'],
    ['Krizokol', ['Chrysocolla'], null, 'm'],
    ['Krizopraz', ['Chrysoprase'], null, 'm'],
    ['Labradorit', ['Labradorite'], null, 'm'],
    ['Amazonit', ['Amazonite'], null, 'm'],
    ['Rodokrozit', ['Rhodochrosite'], null, 'm'],
    ['Rodonit', ['Rhodonite'], null, 'm'],
    ['Sodalit', ['Sodalite'], null, 'm'],
    ['Azurit', ['Azurite'], null, 'm'],
    ['Hematit', ['Hematite'], null, 'm'],
    ['Kan taşı', ['Heliotrop', 'Bloodstone'], null, 'm'],
    ['Pirit', ['Pyrite'], null, 'm'],
    ['Flüorit', ['Florit', 'Fluorite'], null, 'm'],
    ['Kiyanit', ['Kyanite'], null, 'm'],
    ['Spinel', [], null, 'm'],
    ['Morganit', ['Morganite'], null, 'm'],
    ['Kunzit', ['Kunzite'], null, 'm'],
    ['Beril', ['Beryl'], null, 'm'],
    ['Kedi gözü', ['Krizoberil', 'Cat\'s eye'], null, 'm'],
    ['Kaplan gözü', ['Tiger\'s eye'], null, 'm'],
    ['Şahin gözü', ['Hawk\'s eye'], null, 'm'],
    ['Aventurin', ['Aventurine'], null, 'm'],
    ['Jasper', ['Jasp', 'Kırmızı jasper'], null, 'm'],
    ['Karnelyan', ['Carnelian'], null, 'm'],
    ['Ametrin', ['Ametrine'], null, 'm'],
    ['Dumanlı kuvars', ['Smoky quartz'], null, 'm'],
    ['Selenit', ['Selenite'], null, 'm'],
    ['Apatit', ['Apatite'], null, 'm'],
    ['Moldavit', ['Moldavite'], null, 'm'],
    ['Sultanit', ['Zultanit', 'Diaspor'], null, 'm'],
    ['Larimar', [], null, 'm'],
    ['Çaroit', ['Charoite'], null, 'm'],
    ['Sugilit', ['Sugilite'], null, 'm'],
    ['Nefrit', ['Nephrite'], null, 'm'],
    ['Jadeit', ['Jadeite'], null, 'm'],
    ['Korindon', ['Corundum'], null, 'm'],
    ['İyolit', ['Iolite'], null, 'm'],
    ['Kalsit', ['Calcite'], null, 'm'],
    ['Havlit', ['Howlite'], null, 'm'],
    ['Unakit', ['Unakite'], null, 'm'],
    ['Necef taşı', ['Necef', 'Dağ kristali'], null, 'm'],
    ['Şungit', ['Shungite'], null, 'm'],
    ['Jet', ['Kara kehribar'], null, 'm']
  ],

  dosya_uzantisi: [
    // Görsel
    ['WEBP', ['.webp'], null, 'm'],
    ['BMP', ['.bmp', 'Bitmap'], null, 'm'],
    ['TIFF', ['.tiff', '.tif', 'TIF'], null, 'm'],
    ['ICO', ['.ico', 'Simge dosyası'], null, 'm'],
    ['HEIC', ['.heic', '.heif', 'HEIF'], null, 'm'],
    ['AVIF', ['.avif'], null, 'm'],
    ['RAW', ['.raw'], null, 'm'],
    ['CR2', ['.cr2'], null, 'm'],
    ['NEF', ['.nef'], null, 'm'],
    ['DNG', ['.dng'], null, 'm'],
    ['PSD', ['.psd', 'Photoshop dosyası'], null, 'm'],
    ['AI', ['.ai', 'Illustrator dosyası'], null, 'm'],
    ['EPS', ['.eps'], null, 'm'],
    ['INDD', ['.indd'], null, 'm'],
    ['TGA', ['.tga'], null, 'm'],
    ['EXR', ['.exr'], null, 'm'],
    // Video & Altyazı
    ['AVI', ['.avi'], null, 'm'],
    ['MKV', ['.mkv', 'Matroska'], null, 'm'],
    ['MOV', ['.mov', 'QuickTime'], null, 'm'],
    ['WMV', ['.wmv'], null, 'm'],
    ['FLV', ['.flv'], null, 'm'],
    ['WEBM', ['.webm'], null, 'm'],
    ['M4V', ['.m4v'], null, 'm'],
    ['3GP', ['.3gp'], null, 'm'],
    ['MPEG', ['.mpeg', '.mpg', 'MPG'], null, 'm'],
    ['VOB', ['.vob'], null, 'm'],
    ['M3U8', ['.m3u8'], null, 'm'],
    ['SRT', ['.srt', 'Altyazı dosyası'], null, 'm'],
    ['VTT', ['.vtt', 'WebVTT'], null, 'm'],
    ['ASS', ['.ass'], null, 'm'],
    // Ses
    ['WAV', ['.wav'], null, 'm'],
    ['FLAC', ['.flac'], null, 'm'],
    ['AAC', ['.aac'], null, 'm'],
    ['OGG', ['.ogg'], null, 'm'],
    ['WMA', ['.wma'], null, 'm'],
    ['M4A', ['.m4a'], null, 'm'],
    ['OPUS', ['.opus'], null, 'm'],
    ['AIFF', ['.aiff', '.aif'], null, 'm'],
    ['MIDI', ['.midi', '.mid', 'MID'], null, 'm'],
    ['AMR', ['.amr'], null, 'm'],
    ['M3U', ['.m3u'], null, 'm'],
    // Belge & E-kitap & Ofis
    ['RTF', ['.rtf'], null, 'm'],
    ['ODT', ['.odt'], null, 'm'],
    ['ODS', ['.ods'], null, 'm'],
    ['ODP', ['.odp'], null, 'm'],
    ['EPUB', ['.epub'], null, 'm'],
    ['MOBI', ['.mobi'], null, 'm'],
    ['AZW3', ['.azw3', '.azw'], null, 'm'],
    ['DJVU', ['.djvu'], null, 'm'],
    ['MD', ['.md', 'Markdown'], null, 'm'],
    ['TEX', ['.tex', 'LaTeX'], null, 'm'],
    ['PAGES', ['.pages'], null, 'm'],
    ['NUMBERS', ['.numbers'], null, 'm'],
    ['KEY', ['.key', 'Keynote dosyası'], null, 'm'],
    ['LOG', ['.log'], null, 'm'],
    ['ICS', ['.ics'], null, 'm'],
    ['VCF', ['.vcf', 'vCard'], null, 'm'],
    // Arşiv & Paket & Disk
    ['7Z', ['.7z', '7-Zip'], null, 'm'],
    ['TAR', ['.tar'], null, 'm'],
    ['GZ', ['.gz', '.gzip', 'GZIP'], null, 'm'],
    ['TGZ', ['.tgz', 'TAR.GZ', '.tar.gz'], null, 'm'],
    ['BZ2', ['.bz2'], null, 'm'],
    ['XZ', ['.xz'], null, 'm'],
    ['ISO', ['.iso', 'Disk kalıbı'], null, 'm'],
    ['DMG', ['.dmg'], null, 'm'],
    ['IMG', ['.img'], null, 'm'],
    ['CAB', ['.cab'], null, 'm'],
    ['DEB', ['.deb'], null, 'm'],
    ['RPM', ['.rpm'], null, 'm'],
    ['MSI', ['.msi'], null, 'm'],
    ['IPA', ['.ipa'], null, 'm'],
    ['JAR', ['.jar'], null, 'm'],
    ['WAR', ['.war'], null, 'm'],
    // Kod, Web & Yapılandırma
    ['CSS', ['.css'], null, 'm'],
    ['JS', ['.js', 'JavaScript dosyası'], null, 'm'],
    ['TS', ['.ts', 'TypeScript dosyası'], null, 'm'],
    ['JSX', ['.jsx'], null, 'm'],
    ['TSX', ['.tsx'], null, 'm'],
    ['PY', ['.py', 'Python dosyası'], null, 'm'],
    ['JAVA', ['.java'], null, 'm'],
    ['CPP', ['.cpp'], null, 'm'],
    ['CS', ['.cs'], null, 'm'],
    ['PHP', ['.php'], null, 'm'],
    ['RB', ['.rb'], null, 'm'],
    ['GO', ['.go'], null, 'm'],
    ['RS', ['.rs'], null, 'm'],
    ['SWIFT', ['.swift'], null, 'm'],
    ['KT', ['.kt'], null, 'm'],
    ['SH', ['.sh', 'Shell betiği'], null, 'm'],
    ['BAT', ['.bat', '.cmd', 'CMD'], null, 'm'],
    ['PS1', ['.ps1'], null, 'm'],
    ['SQL', ['.sql'], null, 'm'],
    ['XML', ['.xml'], null, 'm'],
    ['YAML', ['.yaml', '.yml', 'YML'], null, 'm'],
    ['TOML', ['.toml'], null, 'm'],
    ['INI', ['.ini'], null, 'm'],
    ['CFG', ['.cfg', '.conf', 'CONF'], null, 'm'],
    ['ENV', ['.env'], null, 'm'],
    ['WASM', ['.wasm', 'WebAssembly'], null, 'm'],
    ['DART', ['.dart'], null, 'm'],
    ['LUA', ['.lua'], null, 'm'],
    ['VUE', ['.vue'], null, 'm'],
    ['SCSS', ['.scss', '.sass', 'SASS'], null, 'm'],
    // Sistem & Veritabanı
    ['DLL', ['.dll'], null, 'm'],
    ['SO', ['.so'], null, 'm'],
    ['SYS', ['.sys'], null, 'm'],
    ['BIN', ['.bin'], null, 'm'],
    ['DAT', ['.dat'], null, 'm'],
    ['DB', ['.db'], null, 'm'],
    ['SQLITE', ['.sqlite', '.sqlite3'], null, 'm'],
    ['MDB', ['.mdb', '.accdb', 'ACCDB'], null, 'm'],
    ['BAK', ['.bak'], null, 'm'],
    ['TMP', ['.tmp'], null, 'm'],
    ['LNK', ['.lnk'], null, 'm'],
    ['TORRENT', ['.torrent'], null, 'm'],
    ['PEM', ['.pem'], null, 'm'],
    ['CRT', ['.crt', '.cer', 'CER'], null, 'm'],
    ['PFX', ['.pfx'], null, 'm'],
    ['REG', ['.reg'], null, 'm'],
    // 3D, CAD & Font
    ['OBJ', ['.obj'], null, 'm'],
    ['FBX', ['.fbx'], null, 'm'],
    ['STL', ['.stl'], null, 'm'],
    ['GLB', ['.glb'], null, 'm'],
    ['GLTF', ['.gltf'], null, 'm'],
    ['BLEND', ['.blend'], null, 'm'],
    ['DWG', ['.dwg'], null, 'm'],
    ['DXF', ['.dxf'], null, 'm'],
    ['TTF', ['.ttf'], null, 'm'],
    ['OTF', ['.otf'], null, 'm'],
    ['WOFF', ['.woff'], null, 'm'],
    ['WOFF2', ['.woff2'], null, 'm']
  ],

  bilgisayar_donanimi: [
    ['Optik sürücü', ['CD-ROM', 'DVD-ROM', 'DVD sürücü', 'CD sürücü', 'Blu-ray sürücü'], null, 'm'],
    ['Disket sürücü', ['Floppy disk', 'Disket'], null, 'm'],
    ['Termal macun', ['Termik macun'], null, 'm'],
    ['BIOS pili', ['CMOS pili'], null, 'm'],
    ['Yonga seti', ['Chipset'], null, 'm'],
    ['ROM', ['Salt okunur bellek'], null, 'm'],
    ['Önbellek', ['Cache bellek', 'Cache'], null, 'm'],
    ['Transistör', [], null, 'm'],
    ['Kondansatör', ['Kapasitör'], null, 'm'],
    ['Radyatör', ['Soğutma bloğu', 'Heatsink'], null, 'm'],
    ['HDMI kablosu', ['HDMI'], null, 'm'],
    ['DisplayPort kablosu', ['DisplayPort'], null, 'm'],
    ['Ethernet kablosu', ['Ağ kablosu', 'LAN kablosu'], null, 'm'],
    ['SATA kablosu', [], null, 'm'],
    ['Görüntü yakalama kartı', ['Capture kartı', 'Capture card', 'TV kartı'], null, 'm'],
    ['RAID kartı', [], null, 'm'],
    ['Bluetooth adaptörü', ['Bluetooth dongle'], null, 'm'],
    ['Wi-Fi adaptörü', ['Kablosuz ağ adaptörü'], null, 'm'],
    ['Kart okuyucu', ['SD kart okuyucu'], null, 'm'],
    ['SD kart', ['Hafıza kartı', 'MicroSD'], null, 'm'],
    ['Harici disk', ['Harici sabit disk', 'Taşınabilir disk', 'Harici HDD'], null, 'm'],
    ['NAS', ['Ağ depolama cihazı'], null, 'm'],
    ['Batarya', ['Laptop bataryası', 'Pil'], null, 'm'],
    ['Şarj adaptörü', ['Güç adaptörü'], null, 'm'],
    ['Dokunmatik yüzey', ['Touchpad'], null, 'm'],
    ['Parmak izi okuyucu', [], null, 'm'],
    ['Webcam', ['Web kamerası', 'Bilgisayar kamerası'], null, 'm'],
    ['Mikrofon', ['Harici mikrofon'], null, 'm'],
    ['Tarayıcı', ['Scanner', 'Belge tarayıcı'], null, 'm'],
    ['Projeksiyon', ['Projektör', 'Projeksiyon cihazı'], null, 'm'],
    ['Modem', [], null, 'm'],
    ['Router', ['Yönlendirici'], null, 'm'],
    ['Switch', ['Ağ anahtarı'], null, 'm'],
    ['Access point', ['Erişim noktası'], null, 'm'],
    ['UPS', ['Kesintisiz güç kaynağı'], null, 'm'],
    ['Oyun kolu', ['Gamepad', 'Joystick', 'Kontrolcü'], null, 'm'],
    ['Direksiyon seti', ['Oyun direksiyonu'], null, 'm'],
    ['Grafik tablet', ['Çizim tableti'], null, 'm'],
    ['Barkod okuyucu', ['Barkod tarayıcı'], null, 'm'],
    ['USB hub', ['USB çoğaltıcı'], null, 'm'],
    ['Docking station', ['Bağlantı istasyonu'], null, 'm'],
    ['KVM anahtarı', ['KVM switch'], null, 'm'],
    ['VR başlığı', ['Sanal gerçeklik gözlüğü'], null, 'm'],
    ['Çizici', ['Plotter'], null, 'm'],
    ['3D yazıcı', ['Üç boyutlu yazıcı'], null, 'm'],
    ['Sunucu', ['Server'], null, 'm'],
    ['Soğutucu stant', ['Laptop soğutucu'], null, 'm'],
    ['Mouse pad', ['Fare altlığı', 'Mousepad'], null, 'm'],
    ['PCIe yuvası', ['Veri yolu'], null, 'm'],
    ['M.2 yuvası', [], null, 'm']
  ]
};

function loadPool(id) {
  const fp = path.join(POOL_DIR, id + '.js');
  const code = fs.readFileSync(fp, 'utf8');
  const ctx = { window: undefined, globalThis: {} };
  ctx.globalThis = ctx;
  vm.runInNewContext(code, ctx);
  const pool = ctx.PUSULLA_POOLS && ctx.PUSULLA_POOLS[id];
  if (!pool) throw new Error('Pool not loaded: ' + id);
  return { fp, code, pool };
}

function serializePool(pool) {
  const metaKeys = ['id', 'asOf', 'closed', 'expect', 'yearKind', 'modesOff', 'sources', 'license', 'cols'];
  const parts = [];
  for (const k of metaKeys) {
    if (pool[k] !== undefined) {
      parts.push(`  ${k}: ${JSON.stringify(pool[k])}`);
    }
  }
  const rowLines = pool.rows.map((r) => '    ' + JSON.stringify(r));
  parts.push(`  rows: [\n${rowLines.join(',\n')}\n  ]`);
  return `(function(r){ (r.PUSULLA_POOLS = r.PUSULLA_POOLS || {})[${JSON.stringify(pool.id)}] = {\n${parts.join(',\n')}\n}; })(typeof window!=='undefined'?window:globalThis);\n`;
}

function buildKeyOwners(rows) {
  // key (normFold and compact) -> Set of row indices
  const owners = new Map();
  const addKey = (k, idx) => {
    if (!k) return;
    for (const kk of new Set([k, k.replace(/\s+/g, '')])) {
      if (!owners.has(kk)) owners.set(kk, new Set());
      owners.get(kk).add(idx);
    }
  };
  rows.forEach((r, idx) => {
    addKey(nf(r[0]), idx);
    for (const a of (r[1] || [])) addKey(nf(a), idx);
  });
  return owners;
}

function buildLabelTokenCounts(rows) {
  const counts = new Map();
  for (const r of rows) {
    const toks = new Set(nf(r[0]).split(' ').filter(Boolean));
    for (const t of toks) counts.set(t, (counts.get(t) || 0) + 1);
  }
  return counts;
}

function isSafeAlias(poolId, rowIdx, rowLabel, alias, owners, tokenCounts, existingAliases) {
  const trA = trLow(alias);
  if (!trA) return false;
  if (trLow(rowLabel) === trA) return false;
  if (existingAliases.some((e) => trLow(e) === trA)) return false;

  const k = nf(alias);
  if (!k) return false;
  const kc = k.replace(/\s+/g, '');

  // Check cross-row collisions
  for (const kk of new Set([k, kc])) {
    const set = owners.get(kk);
    if (set) {
      for (const oi of set) {
        if (oi !== rowIdx) return false;
      }
    }
  }

  // Prevent same-row folded duplicate EXCEPT dotted file extensions in dosya_uzantisi
  const labelKey = nf(rowLabel);
  const isDottedExt = poolId === 'dosya_uzantisi' && alias.startsWith('.');
  if (!isDottedExt) {
    if (k === labelKey) return false;
    if (existingAliases.some((e) => nf(e) === k)) return false;
  }

  // Prevent generic single-word aliases on multi-word labels (matches alias_audit.js)
  const toks = k.split(' ').filter(Boolean);
  if (toks.length === 1 && labelKey.split(' ').filter(Boolean).length > 1) {
    const GENERIC = new Set(['sehir', 'sarki', 'film', 'dizi', 'oyun', 'dil', 'ulke', 'adam', 'kral', 'sultan', 'bey', 'pasa', 'han', 'sah']);
    const otherCount = (tokenCounts.get(k) || 0) - (labelKey.split(' ').includes(k) ? 1 : 0);
    if (GENERIC.has(k) || k.length <= 2 || otherCount >= 2) return false;
  }

  return true;
}

function main() {
  const summary = {
    worker: 'C5_MISC',
    date: '2026-11-29',
    pools: {}
  };

  for (const id of OWNED_POOLS) {
    const { fp, code, pool } = loadPool(id);
    const beforeCount = pool.rows.length;
    const removed = [];
    const aliasesAdded = [];
    const rowsAdded = [];

    // 1. Removals
    const remList = REMOVALS[id] || [];
    if (remList.length) {
      const remMap = new Map(remList.map((x) => [x.label, x.reason]));
      pool.rows = pool.rows.filter((r) => {
        if (remMap.has(r[0])) {
          removed.push({ label: r[0], reason: remMap.get(r[0]) });
          return false;
        }
        return true;
      });
    }

    // 2. Build owners & token counts on existing rows
    let owners = buildKeyOwners(pool.rows);
    let tokenCounts = buildLabelTokenCounts(pool.rows);

    // 3. Add extra aliases to existing rows
    const extraMap = EXTRA_ALIASES[id] || {};
    pool.rows.forEach((r, idx) => {
      const want = extraMap[r[0]];
      if (!want || !want.length) return;
      if (!Array.isArray(r[1])) r[1] = [];
      for (const a of want) {
        if (isSafeAlias(id, idx, r[0], a, owners, tokenCounts, r[1])) {
          r[1].push(a);
          aliasesAdded.push({ label: r[0], alias: a });
          const k = nf(a);
          for (const kk of new Set([k, k.replace(/\s+/g, '')])) {
            if (!owners.has(kk)) owners.set(kk, new Set());
            owners.get(kk).add(idx);
          }
        }
      }
    });

    // 4. Add new rows (pre-compute token counts including prospective labels for generic check)
    const candidates = NEW_ROWS[id] || [];
    const prospective = [];
    for (const [label, aliases, year, src] of candidates) {
      const lk = nf(label);
      const lkc = lk.replace(/\s+/g, '');
      if (lkc.length < 2) continue;
      if (owners.has(lk) || owners.has(lkc)) continue;
      const newIdx = pool.rows.length + prospective.length;
      prospective.push({ label, aliases: aliases || [], year, src, idx: newIdx });
      for (const kk of new Set([lk, lkc])) {
        if (!owners.has(kk)) owners.set(kk, new Set());
        owners.get(kk).add(newIdx);
      }
      const toks = new Set(lk.split(' ').filter(Boolean));
      for (const t of toks) tokenCounts.set(t, (tokenCounts.get(t) || 0) + 1);
    }

    for (const item of prospective) {
      const cleanAliases = [];
      for (const a of item.aliases) {
        if (isSafeAlias(id, item.idx, item.label, a, owners, tokenCounts, cleanAliases)) {
          cleanAliases.push(a);
          const k = nf(a);
          for (const kk of new Set([k, k.replace(/\s+/g, '')])) {
            if (!owners.has(kk)) owners.set(kk, new Set());
            owners.get(kk).add(item.idx);
          }
        }
      }
      pool.rows.push([item.label, cleanAliases, item.year, item.src, 0, 0]);
      rowsAdded.push(item.label);
    }

    const newCode = serializePool(pool);
    const changed = newCode !== code;
    if (changed) {
      fs.writeFileSync(fp, newCode, 'utf8');
    }

    const sizeKB = +(Buffer.byteLength(newCode, 'utf8') / 1024).toFixed(1);
    summary.pools[id] = {
      sources: POOL_SOURCES[id],
      rowsCount: pool.rows.length,
      sizeKB,
      configuredRemovals: REMOVALS[id] || [],
      configuredAddedRows: (NEW_ROWS[id] || []).map((x) => x[0]),
      configuredExtraAliases: EXTRA_ALIASES[id] || {}
    };

    console.log(
      `${id}: ${beforeCount} -> ${pool.rows.length} (+${rowsAdded.length} rows, -${removed.length} removed, +${aliasesAdded.length} aliases, ${sizeKB} KB, changed=${changed})`
    );
  }

  fs.writeFileSync(SOURCES_OUT, JSON.stringify(summary, null, 2) + '\n', 'utf8');
  console.log('Wrote sources log:', SOURCES_OUT);
}

main();
