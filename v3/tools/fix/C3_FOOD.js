'use strict';

// Deterministic, idempotent completeness pass for C3_FOOD pools:
// corba, kahvaltilik, tatli, meyve, sebze, turk_kebabi, peynir_cesidi, baharat, icecek
// Usage: node v3/tools/fix/C3_FOOD.js

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const matcher = require('../../matcher');

const ROOT = path.resolve(__dirname, '..', '..');
const POOL_DIR = path.join(ROOT, 'data', 'pool');
const SOURCES_OUT = path.join(ROOT, 'rev', 'agy', 'C3_FOOD_sources.json');

const OWNED_POOLS = [
  'corba',
  'kahvaltilik',
  'tatli',
  'meyve',
  'sebze',
  'turk_kebabi',
  'peynir_cesidi',
  'baharat',
  'icecek'
];

const SOURCES = {
  corba: [
    'https://tr.wikipedia.org/wiki/Kategori:T%C3%BCrk_mutfa%C4%9F%C4%B1ndaki_%C3%A7orbalar',
    'https://tr.wikipedia.org/wiki/%C3%87orbalar_listesi'
  ],
  kahvaltilik: [
    'https://tr.wikipedia.org/wiki/T%C3%BCrk_kahvalt%C4%B1s%C4%B1',
    'https://tr.wikipedia.org/wiki/Kahvalt%C4%B1'
  ],
  tatli: [
    'https://tr.wikipedia.org/wiki/T%C3%BCrk_tatl%C4%B1lar%C4%B1_listesi',
    'https://tr.wikipedia.org/wiki/Kategori:T%C3%BCrk_mutfa%C4%9F%C4%B1ndaki_tatl%C4%B1lar'
  ],
  meyve: [
    'https://tr.wikipedia.org/wiki/Kategori:Meyveler',
    'https://tr.wikipedia.org/wiki/Meyve'
  ],
  sebze: [
    'https://tr.wikipedia.org/wiki/Kategori:Sebzeler',
    'https://tr.wikipedia.org/wiki/Sebze'
  ],
  turk_kebabi: [
    'https://tr.wikipedia.org/wiki/%C5%9Eablon:T%C3%BCrk_mutfa%C4%9F%C4%B1ndaki_kebaplar',
    'https://tr.wikipedia.org/wiki/Kategori:T%C3%BCrk_mutfa%C4%9F%C4%B1ndaki_et_yemekleri'
  ],
  peynir_cesidi: [
    'https://tr.wikipedia.org/wiki/Kategori:T%C3%BCrk_peynirleri',
    'https://tr.wikipedia.org/wiki/Peynirler_listesi'
  ],
  baharat: [
    'https://tr.wikipedia.org/wiki/%C5%9Eablon:Baharatlar',
    'https://tr.wikipedia.org/wiki/Baharat'
  ],
  icecek: [
    'https://tr.wikipedia.org/wiki/Kategori:Alkols%C3%BCz_i%C3%A7ecekler',
    'https://tr.wikipedia.org/wiki/%C4%B0%C3%A7ecekler_listesi'
  ]
};

// Alias additions to existing rows (keyed by exact existing label)
const ALIAS_ADDS = {
  corba: {
    'Gaspaço': ['Gazpacho', 'Gaspaço çorbası'],
    'Phở': ['Pho', 'Pho çorbası'],
    'Miso çorbası': ['Miso'],
    'Tom yam': ['Tom yum', 'Tom yum çorbası', 'Tom yam çorbası'],
    'Ezogelin çorbası': ['Ezo gelin', 'Ezo gelin çorbası'],
    'Tavuk suyu çorbası': ['Tavuk suyu çorba'],
    'Şehriyeli tavuk suyu çorba': ['Şehriyeli tavuk çorbası', 'Tavuklu şehriye çorbası'],
    'Lebeniye çorbası': ['Lebeniye'],
    'Bamya çorbası': ['Konya bamya çorbası'],
    'Karalahana çorbası': ['Karalahana', 'Lahana çorbası'],
    'Erişte çorbası': ['Erişte'],
    'Ayran çorbası': ['Mehir', 'Meyir', 'Mehir çorbası'],
    'Balkabağı çorbası': ['Bal kabağı çorbası', 'Bal kabağı'],
    'İşkembe çorbası': ['Terbiyeli işkembe', 'İşkembe çorba'],
    'Tarhana çorbası': ['Ev tarhanası', 'Kuru tarhana'],
    'Domates çorbası': ['Kaşarlı domates çorbası', 'Kremalı domates çorbası']
  },
  kahvaltilik: {
    'fındık ezmesi': ['Nutella', 'Sarelle', 'kahvaltılık çikolata'],
    'bal-kaymak': ['bal kaymak'],
    'tahin-pekmez': ['tahin pekmez'],
    'reçel': ['incir reçeli', 'ayva reçeli', 'portakal reçeli', 'böğürtlen reçeli', 'ahududu reçeli', 'şeftali reçeli'],
    'mıhlama': ['Karadeniz kuymağı'],
    'ekmek': ['ekşi mayalı ekmek', 'çavdar ekmeği', 'kepekli ekmek', 'mısır ekmeği', 'kızarmış ekmek'],
    'yumurta': ['çırpılmış yumurta', 'poşe yumurta', 'göz yumurta', 'kayısı yumurta']
  },
  tatli: {
    'Baklava': ['Fıstıklı baklava', 'Cevizli baklava', 'Gaziantep baklavası', 'Kuru baklava'],
    'Sütlaç': ['Hamsiköy sütlacı', 'Sütlü aş'],
    'San Sebastian Cheesecake': ['San Sebastian', 'Bask cheesecake'],
    'Cheesecake': ['Çizkek', 'Limonlu cheesecake', 'Frambuazlı cheesecake'],
    'Browni': ['Brownie', 'Çikolatalı browni'],
    'Pavlova tatlısı': ['Pavlova'],
    'Halka tatlı': ['Halka tatlısı', 'Müşebbek'],
    'Sarığı burma tatlısı': ['Sarığı burma', 'Sarı burma'],
    'Trileçe': ['Traliçe', 'Karamelli trileçe', 'Frambuazlı trileçe'],
    'Magnolia': ['Magnolya', 'Çilekli magnolia', 'Muzlu magnolia', 'Oreolu magnolia'],
    'Sufle': ['Çikolatalı sufle'],
    'Crème brûlée': ['Krem brüle', 'Creme brulee'],
    'Mille-feuille': ['Milföy', 'Milföy tatlısı', 'Milföy pasta', 'Napolyon pastası'],
    'İsviçre rulosu': ['Rulo pasta'],
    'Lokma': ['İzmir lokması', 'Saray lokması', 'Lokma tatlısı'],
    'İrmik helvası': ['Dondurmalı irmik helvası', 'Fıstıklı irmik helvası'],
    'Künefe': ['Hatay künefesi', 'Fıstıklı künefe', 'Peynirli künefe'],
    'Puding': ['Çikolatalı puding', 'Kakaolu puding', 'Muzlu puding'],
    'Keşkül': ['Bademli keşkül'],
    'Cezerye': ['Tarsus cezeryesi', 'Mersin cezeryesi'],
    'İzmir bombası': ['Bomba tatlısı'],
    'Kazandibi': ['Kazan dibi'],
    'Revani': ['Revani tatlısı', 'Yoğurt tatlısı'],
    'Şekerpare': ['Şekerpare tatlısı'],
    'Güllaç': ['Ramazan güllacı'],
    'Kadayıf': ['Tel kadayıf', 'Fıstıklı kadayıf', 'Cevizli kadayıf', 'Burma kadayıf', 'Diyarbakır burma kadayıfı']
  },
  meyve: {
    'Elma': ['Yeşil elma', 'Kırmızı elma', 'Amasya elması', 'Granny Smith', 'Starking', 'Apple'],
    'Muz': ['Anamur muzu', 'Yerli muz', 'Banana'],
    'Karpuz': ['Diyarbakır karpuzu', 'Watermelon'],
    'Kavun': ['Kırkağaç kavunu', 'Sarı kavun', 'Melon'],
    'Üzüm': ['Siyah üzüm', 'Beyaz üzüm', 'Kırmızı üzüm', 'Çekirdeksiz üzüm', 'Sultaniye üzüm', 'Grape'],
    'Armut': ['Deveci armudu', 'Ankara armudu', 'Santa Maria armudu', 'Pear'],
    'Portakal': ['Finike portakalı', 'Washington portakalı', 'Orange'],
    'Mandalina': ['Bodrum mandalinası', 'Tangerine', 'Mandarin'],
    'Erik': ['Kırmızı erik', 'Anjelik erik', 'Sarı erik', 'Kara erik', 'Plum'],
    'İncir': ['Aydın inciri', 'Siyah incir', 'Yeşil incir', 'Fig'],
    'Kiraz': ['Napolyon kirazı', 'Cherry'],
    'Vişne': ['Sour cherry'],
    'Şeftali': ['Peach'],
    'Kayısı': ['Apricot'],
    'Ayva': ['Quince'],
    'Nar': ['Pomegranate'],
    'Ananas': ['Pineapple'],
    'Kivi': ['Kiwi'],
    'Limon': ['Lemon'],
    'Greyfurt': ['Grapefruit'],
    'Avokado': ['Avocado'],
    'Hindistan cevizi': ['Coconut'],
    'Fragaria': ['Strawberry'],
    'Fragaria vesca': ['Yaban çileği'],
    'Yaban mersini': ['Blueberry'],
    'Ahududu': ['Raspberry'],
    'Böğürtlen': ['Blackberry'],
    'Pitaya': ['Dragon fruit'],
    'Yıldız meyvesi': ['Starfruit'],
    'Trabzon hurması': ['Persimmon'],
    'Malta eriği': ['Yeni dünya'],
    'Adi alıç': ['Alıç', 'Alıç meyvesi'],
    'Acai üzümü': ['Açai', 'Acai'],
    'Dut': ['Beyaz dut', 'Kırmızı dut']
  },
  sebze: {
    'Yeşil fasulye': ['Taze fasulye', 'Çalı fasulyesi', 'Ayşe kadın fasulyesi'],
    'Marul': ['Kıvırcık', 'Kıvırcık marul', 'Göbek marul', 'Iceberg', 'Iceberg marul', 'Yedikule marulu'],
    'Pancar': ['Kırmızı pancar'],
    'Kırmızı lahana': ['Mor lahana'],
    'Lahana': ['Beyaz lahana'],
    'Kabak': ['Sakız kabağı', 'Yeşil kabak', 'Girit kabağı', 'Kabak çiçeği'],
    'Kereviz': ['Kereviz sapı'],
    'Sarımsak': ['Taze sarımsak', 'Yeşil sarımsak'],
    'Soğan': ['Mor soğan', 'Beyaz soğan'],
    'Domates': ['Çeri domates', 'Kiraz domates', 'Salkım domates', 'Pembe domates'],
    'Salatalık': ['Badem salatalık', 'Çengelköy salatalığı'],
    'Bakla': ['Taze bakla'],
    'Bezelye': ['Taze bezelye'],
    'Börülce': ['Taze börülce'],
    'Turp': ['Fındık turp'],
    'Ispanak': ['Kuzu ıspanak'],
    'Havuç': ['Siyah havuç', 'Mor havuç'],
    'Patates': ['Taze patates', 'Bebek patates'],
    'Patlıcan': ['Kemer patlıcan', 'Bostan patlıcanı', 'Topan patlıcan']
  },
  turk_kebabi: {
    'Ali Nazik kebabı': ['Ali Nazik kebap', 'Alinazik kebabı'],
    'Testi kebabı': ['Yozgat testi kebabı', 'Kapadokya testi kebabı'],
    'Beyti': ['Beyti kebap'],
    'Cağ kebabı': ['Cağ kebap', 'Oltu cağ kebabı'],
    'Sac kavurma': ['Rize kavurması', 'Et kavurma'],
    'Döner': ['Döner kebap', 'İskender döner', 'Bursa döneri'],
    'Şiş kebap': ['Şiş kebabı', 'Kuzu şiş kebap']
  },
  peynir_cesidi: {
    'Beyaz peynir': ['Salamura beyaz peynir', 'Klasik beyaz peynir'],
    'Tulum peyniri': ['Şavak tulumu', 'Deri tulumu'],
    'Mozzarella': ['Suda mozzarella', 'Manda mozzarellası'],
    'Parmesan': ['Parmigiano Reggiano', 'Permesan'],
    'Krem peynir': ['Philadelphia'],
    'Kaşar peyniri': ['Kars kaşarı', 'Trakya kaşarı', 'Eski Kars kaşarı'],
    'Van otlu peyniri': ['Van peyniri']
  },
  baharat: {
    'Karabiber': ['Tane karabiber', 'Toz karabiber', 'Black pepper'],
    'Pul biber': ['Yaprak biber', 'Halep biberi', 'Maraş biberi', 'Antep biberi'],
    'Kimyon': ['Cumin'],
    'Kekik': ['İzmir kekiği', 'Bilye kekik', 'Thyme'],
    'Tarçın': ['Toz tarçın', 'Cinnamon'],
    'Sumak': ['Tane sumak', 'Toz sumak'],
    'İsot': ['Urfa isotu'],
    'Zerdeçal': ['Kurkuma', 'Turmeric'],
    'Zencefil': ['Ginger'],
    'Çörek otu': ['Siyah kimyon'],
    'Susam': ['Kavrulmuş susam', 'Siyah susam'],
    'Karanfil': ['Karanfil tozu'],
    'Safran': ['Saffron'],
    'Yenibahar': ['Allspice'],
    'Biberiye': ['Rosemary']
  },
  icecek: {
    'Çay': ['Earl Grey', 'Seylan çayı', 'Kaçak çay', 'Rize çayı', 'Bergamotlu çay'],
    'Ayran': ['Susurluk ayranı', 'Tuzlu ayran', 'Naneli ayran', 'Fesleğenli ayran'],
    'Su': ['Kaynak suyu', 'Doğal kaynak suyu'],
    'Kola': ['Coca-Cola', 'Coca Cola', 'Pepsi', 'Kola Zero', 'Diyet kola'],
    'Limonata': ['Naneli limonata', 'Çilekli limonata'],
    'Maden suyu': ['Sade maden suyu', 'Doğal maden suyu', 'Beypazarı', 'Kızılay maden suyu'],
    'Gazoz': ['Niğde gazozu', 'Uludağ gazoz', 'Çamlıca gazoz', 'Beyoğlu gazozu'],
    'Soğuk çay': ['Lipton Ice Tea', 'Fuse Tea', 'Didi'],
    'Filtre kahve': ['Sade filtre kahve']
  }
};

// New rows to append per pool: [label, aliases]
const NEW_ROWS = {
  corba: [
    ['Kırmızı mercimek çorbası', ['Kırmızı mercimek', 'Süzme mercimek çorbası', 'Süzme mercimek']],
    ['Yeşil mercimek çorbası', ['Yeşil mercimek']],
    ['Arpa şehriye çorbası', ['Arpa şehriye']],
    ['Ayran aşı çorbası', ['Ayran aşı', 'Soğuk ayran aşı', 'Soğuk ayran çorbası']],
    ['Yüksük çorbası', ['Yüksük', 'Yüzük çorbası']],
    ['Sütlü çorba', ['Süt çorbası']],
    ['Sakala çarpan çorbası', ['Sakala çarpan', 'Sakala sarkan', 'Bacaklı çorba']],
    ['Mısır çorbası', ['Mısır', 'Sütlü mısır çorbası']],
    ['Pırasa çorbası', ['Pırasa']],
    ['Kereviz çorbası', ['Kereviz']],
    ['Karnabahar çorbası', ['Karnabahar']],
    ['Kabak çorbası', ['Kabak']],
    ['Pancar çorbası', ['Pancar']],
    ['Bezelye çorbası', ['Bezelye']],
    ['Nohut çorbası', ['Nohut']],
    ['Fasulye çorbası', ['Kuru fasulye çorbası']],
    ['Pirinç çorbası', ['Pirinç']],
    ['Buğday çorbası', ['Yarma çorbası', 'Dövme çorbası']],
    ['Tuzlama çorbası', ['Tuzlama']],
    ['Damar çorbası', ['Damar tuzlama']],
    ['Ayak paça çorbası', ['Ayak paça']],
    ['Beyin çorbası', []],
    ['Dil çorbası', ['Kuzu dil çorbası']],
    ['Gerdan çorbası', []],
    ['Kuzu paça çorbası', ['Kuzu paça']],
    ['Peynir çorbası', ['Çedar çorbası', 'Kaşarlı çorba']],
    ['Kremalı tavuk çorbası', ['Kremalı tavuk']],
    ['Kremalı sebze çorbası', []],
    ['Kremalı patates çorbası', []],
    ['Kremalı ıspanak çorbası', []],
    ['Közlenmiş domates çorbası', ['Köz domates çorbası']],
    ['Közlenmiş biber çorbası', ['Köz biber çorbası', 'Kapya biber çorbası']],
    ['Patlıcan çorbası', ['Közlenmiş patlıcan çorbası']],
    ['Misket köfte çorbası', ['Terbiyeli köfte çorbası']],
    ['Topalak çorbası', ['Topalak']],
    ['Mantı çorbası', []],
    ['Helle çorbası', ['Helle']],
    ['Aşotu çorbası', ['Aşotu', 'Kişniş çorbası']],
    ['Isırgan çorbası', ['Isırgan otu çorbası']],
    ['Semizotu çorbası', []],
    ['Kuşkonmaz çorbası', ['Kremalı kuşkonmaz çorbası']],
    ['Enginar çorbası', []],
    ['Sarımsak çorbası', []],
    ['Kelle çorbası', []],
    ['Ramen', ['Ramen çorbası']],
    ['Minestrone', ['Minestrone çorbası', 'İtalyan sebze çorbası']],
    ['Fransız soğan çorbası', []],
    ['Clam chowder', ['Midye çorbası', 'Chowder']],
    ['Bouillabaisse', ['Buyabes', 'Fransız balık çorbası']],
    ['Gulaş çorbası', ['Gulaş', 'Goulash']],
    ['Vichyssoise', []],
    ['Laksa', []],
    ['Wonton çorbası', ['Wonton']],
    ['Acılı ekşili çorba', ['Hot and sour çorbası', 'Çin çorbası']],
    ['Mulligatawny', []],
    ['Avgolemono', ['Yunan limonlu çorba']],
    ['Tarator çorbası', ['Soğuk salatalık çorbası']]
  ],
  kahvaltilik: [
    ['çılbır', ['yoğurtlu yumurta']],
    ['patatesli yumurta', []],
    ['ıspanaklı yumurta', []],
    ['pastırmalı yumurta', []],
    ['kavurmalı yumurta', []],
    ['peynirli yumurta', []],
    ['kıymalı yumurta', []],
    ['yumurtalı ekmek', ['Fransız tostu', 'French toast']],
    ['bazlama', ['bazlama tostu']],
    ['lavaş', []],
    ['kruvasan', ['croissant']],
    ['waffle', ['vafıl']],
    ['boyoz', ['İzmir boyozu']],
    ['kete', ['Erzurum ketesi', 'Kars ketesi']],
    ['çörek', ['haşhaşlı çörek', 'tahinli çörek', 'ayçöreği']],
    ['biber kızartması', ['patlıcan kızartması', 'kabak kızartması']],
    ['jambon', ['dana jambon', 'hindi füme', 'füme et']],
    ['fındık', []],
    ['badem', []],
    ['hurma', ['Medine hurması']],
    ['incir', ['taze incir']],
    ['üzüm', ['taze üzüm']],
    ['avokado', ['avokado ezmesi', 'avokadolu tost']],
    ['yeşil soğan', ['taze soğan']],
    ['dereotu', []],
    ['nane', ['taze nane']],
    ['marul', []],
    ['tere', ['su teresi']],
    ['turp', []],
    ['zeytinyağı', ['kekikli zeytinyağı']],
    ['zahter', ['Hatay zahteri']],
    ['salça', ['salçalı ekmek', 'biber salçası']],
    ['kahve', ['Türk kahvesi', 'filtre kahve', 'sütlü kahve', 'nescafe']],
    ['bitki çayı', ['ıhlamur', 'yeşil çay', 'adaçayı']],
    ['meyve suyu', ['vişne suyu', 'elma suyu', 'şeftali suyu', 'nar suyu']],
    ['ayran', []],
    ['kefir', []],
    ['çikolata', []],
    ['margarin', []],
    ['tuzlu yoğurt', ['Hatay tuzlu yoğurdu']],
    ['sürke', ['çökelek salatası']],
    ['kızarmış hellim', ['peynir kızartması']],
    ['humus', []],
    ['muhammara', []],
    ['şakşuka', []],
    ['közlenmiş biber', ['köz biber']],
    ['sandviç', ['kahvaltılık sandviç', 'soğuk sandviç']],
    ['yulaf lapası', ['porridge', 'yulaf kasesi']],
    ['chia puding', ['çiya pudingi']],
    ['pide', ['tırnak pide', 'tahinli pide']],
    ['yufka', []]
  ],
  tatli: [
    ['Şöbiyet', ['Fıstıklı şöbiyet']],
    ['Kemalpaşa tatlısı', ['Kemalpaşa', 'Mustafakemalpaşa tatlısı', 'Peynir tatlısı']],
    ['Kalburabastı', ['Kalburabastı tatlısı', 'Hurma tatlısı']],
    ['Ekmek kadayıfı', ['Kaymaklı ekmek kadayıfı', 'Afyon ekmek kadayıfı']],
    ['Taş kadayıf', []],
    ['Dilber dudağı', []],
    ['Bülbülyuvası', ['Bülbül yuvası']],
    ['Hanımgöbeği', ['Hanım göbeği']],
    ['Vezir parmağı', []],
    ['Ayva tatlısı', ['Kaymaklı ayva tatlısı']],
    ['İncir tatlısı', ['İncir uyutması', 'Cevizli incir tatlısı']],
    ['Elma tatlısı', []],
    ['Armut tatlısı', []],
    ['Supangle', ['Sup']],
    ['Pişmaniye', ['İzmit pişmaniyesi', 'Çekme helva']],
    ['Un helvası', []],
    ['Tahin helvası', ['Helva', 'Yaz helvası', 'Kakaolu helva', 'Fıstıklı helva']],
    ['Höşmerim', ['Hoşmerim', 'Balıkesir höşmerimi']],
    ['Katmer', ['Gaziantep katmeri', 'Fıstıklı katmer']],
    ['Soğuk baklava', ['Sütlü soğuk baklava']],
    ['Havuç dilimi', ['Havuç dilimi baklava']],
    ['Midye baklava', ['Fıstıklı midye']],
    ['Fıstık sarma', ['Fıstıklı sarma', 'Yeşil sarma', 'Dolama']],
    ['Kıbrıs tatlısı', []],
    ['Ağlayan pasta', ['Ağlayan kek']],
    ['Islak kek', ['Kakaolu ıslak kek']],
    ['Havuçlu kek', ['Havuçlu tarçınlı kek']],
    ['Limonlu kek', ['Portakallı kek']],
    ['Pankek', ['Pancake']],
    ['Köstebek pasta', []],
    ['Çilekli pasta', ['Meyveli pasta', 'Çikolatalı pasta', 'Frambuazlı pasta']],
    ['İrmik tatlısı', ['Sütlü irmik tatlısı']],
    ['Etimek tatlısı', []],
    ['Kedi dili tatlısı', []],
    ['Bisküvili pasta', ['Petibör pasta', 'Pudingli pasta']],
    ['Spoonful', ['Kaşık tatlısı']],
    ['Panna cotta', ['Panakota', 'Pannacotta']],
    ['Acıbadem kurabiyesi', []],
    ['Kavala kurabiyesi', []],
    ['Elmalı kurabiye', []],
    ['Şambali', ['Şambali tatlısı', 'Şam tatlısı']],
    ['Süt helvası', ['Bursa süt helvası']],
    ['Lor tatlısı', ['Ayvalık lor tatlısı']],
    ['Peynir helvası', ['Çanakkale peynir helvası', 'Tekirdağ peynir helvası']],
    ['Pelte', ['Üzüm peltesi', 'Nişasta peltesi']],
    ['Kaymaçina', []],
    ['Cinnamon roll', ['Tarçınlı rulo']],
    ['Kestane şekeri', ['Bursa kestane şekeri']],
    ['Elma şekeri', []],
    ['Osmanlı macunu', ['Macun şekeri']],
    ['Mevlana şekeri', ['Konya şekeri']],
    ['Tarte tatin', ['Tart taten']],
    ['Gelin pastası', []],
    ['Şıllık tatlısı', ['Şıllık']],
    ['Taş ekmeği', ['Diyarbakır taş ekmeği']],
    ['Cennet çamuru', ['Kilis cennet çamuru']],
    ['Kerebiç', ['Mersin kerebici']],
    ['Saray helvası', ['Keten helva']]
  ],
  meyve: [
    ['Nektarin', ['Tüysüz şeftali', 'Nectarine']],
    ['Frenk üzümü', ['Kırmızı frenk üzümü', 'Redcurrant']],
    ['Turna yemişi', ['Cranberry']],
    ['Çarkıfelek meyvesi', ['Passion fruit', 'Marakuya', 'Maracuja', 'Passiflora']],
    ['Altın çilek', ['Güvey feneri', 'Physalis', 'İnka eriği']],
    ['Goji berry', ['Kurt üzümü', 'Gojiberry']],
    ['Aronya', ['Aronia']],
    ['Kuru incir', []],
    ['Kuru erik', []],
    ['Kuru dut', []],
    ['Keçiboynuzu', ['Harnup', 'Keçi boynuzu']],
    ['Kaju', ['Kaju elması', 'Kaju fıstığı']],
    ['Makadamya', ['Makadamya fındığı', 'Macadamia']],
    ['Feijoa', ['Feyhoa']],
    ['Pepino', ['Kavun armudu']],
    ['Kudret narı', ['Momordica charantia']],
    ['Bektaşi üzümü', ['Gooseberry']],
    ['Çağla', ['Çağla badem', 'Yeşil badem']],
    ['Murt', ['Mersin meyvesi', 'Hambeles']],
    ['Soursop', ['Graviola', 'Tarçın elması']]
  ],
  sebze: [
    ['Kuşkonmaz', ['Asparagus']],
    ['Semizotu', ['Semiz otu', 'Pirpirim']],
    ['Tere', ['Tere otu']],
    ['Nane', ['Taze nane']],
    ['Fesleğen', ['Reyhan']],
    ['Kişniş', ['Taze kişniş']],
    ['Kuzukulağı', ['Kuzu kulağı']],
    ['Ebegümeci', ['Ebe gümeci']],
    ['Şevketi bostan', ['Şevketibostan']],
    ['Deniz börülcesi', []],
    ['Radika', ['Karahindiba']],
    ['Cibez', ['Cibez otu']],
    ['Arapsaçı', ['Rezene otu']],
    ['Rezene', ['Kök rezene', 'Fennel']],
    ['Yer elması', ['Yerelması']],
    ['Kapya biber', ['Kırmızı kapya biber', 'Kapya']],
    ['Çarliston biber', ['Çarliston', 'Köy biberi']],
    ['Mantar', ['Kültür mantarı', 'İstiridye mantarı', 'Kestane mantarı', 'Kanlıca mantarı']],
    ['Kale', ['Kıvırcık lahana']],
    ['Frenk soğanı', ['Chives']],
    ['Soya filizi', []]
  ],
  turk_kebabi: [
    ['Büryan kebabı', ['Büryan', 'Siirt büryanı', 'Bitlis büryanı']],
    ['Orman kebabı', ['Orman kebap']],
    ['Tas kebabı', ['Tas kebap', 'Püreli tas kebabı']],
    ['Tepsi kebabı', ['Hatay tepsi kebabı', 'Urfa tepsi kebabı', 'Sini kebabı']],
    ['Kağıt kebabı', ['Kâğıt kebabı', 'Antakya kağıt kebabı']],
    ['Tokat kebabı', ['Tokat kebap']],
    ['Kilis tava', ['Kilis kebabı']],
    ['Haşhaş kebabı', ['Urfa haşhaş kebabı']],
    ['Soğan kebabı', ['Gaziantep soğan kebabı']],
    ['Sarımsak kebabı', []],
    ['Yenidünya kebabı', ['Yeni dünya kebabı']],
    ['Simit kebabı', ['Gaziantep simit kebabı']],
    ['Fıstıklı kebap', ['Antep fıstıklı kebap']],
    ['Domatesli kebap', ['Domates kebabı']],
    ['Kazan kebabı', ['Urfa kazan kebabı']],
    ['Sırık kebabı', ['Boyabat sırık kebabı', 'Kuyu kebabı']],
    ['Manisa kebabı', []],
    ['Pideli köfte', ['Bursa pideli köfte']],
    ['Yoğurtlu kebap', ['Abagannuş kebabı']],
    ['Tavuk şiş', ['Tavuk şiş kebap', 'Tavuk kebabı']],
    ['Tavuk döner', ['Hatay usulü döner']],
    ['Kuşbaşı kebap', ['Kuşbaşı şiş', 'Et şiş', 'Tike kebabı']],
    ['Kuzu pirzola', ['Pirzola', 'Kuzu pirzolası']],
    ['Belen tava', ['Hatay Belen tava']],
    ['Ankara tavası', ['Ankara tava']],
    ['Elbasan tava', []],
    ['İslim kebabı', ['Kürdan kebabı', 'İslim kebap']],
    ['Bohça kebabı', ['Manisa bohça kebabı']],
    ['Vali kebabı', ['Karışık kebap', 'Karışık ızgara']],
    ['Oruk kebabı', []],
    ['Altı ezmeli kebap', ['Altı ezmeli']],
    ['Söğürmeli kebap', ['Söğürme kebabı']],
    ['Küşleme', ['Gaziantep küşleme', 'Küşleme kebabı']],
    ['Dana lokum', ['Lokum et']],
    ['Akçaabat köfte', ['Akçaabat köftesi']],
    ['Tekirdağ köftesi', ['Tekirdağ köfte']],
    ['Sultanahmet köftesi', ['Sultanahmet köfte']],
    ['İzmir köfte', ['İzmir köftesi']],
    ['Kadınbudu köfte', ['Kadın budu köfte']],
    ['Hasanpaşa köftesi', ['Hasanpaşa köfte']],
    ['Dalyan köfte', []],
    ['Sulu köfte', ['Ekşili köfte', 'Terbiyeli köfte']],
    ['İçli köfte', ['Oruk']],
    ['Islama köfte', ['Adapazarı ıslama köftesi']],
    ['Tire köftesi', ['Tire köfte']],
    ['Odun köfte', ['Salihli odun köftesi']],
    ['Kasap köfte', ['Izgara köfte', 'Anne köftesi', 'Köfte']],
    ['Karnıyarık', []],
    ['Musakka', ['Patlıcan musakka', 'Kıymalı musakka']],
    ['Et sote', ['Dana sote', 'Kuzu sote', 'Tavuk sote']],
    ['Kuzu haşlama', ['Et haşlama', 'Haşlama']],
    ['Kuzu kapama', ['Kapama']],
    ['Kuzu incik', ['Fırında kuzu incik', 'İncik']],
    ['Kaburga dolması', ['Diyarbakır kaburga dolması']],
    ['Arnavut ciğeri', ['Edirne tava ciğeri', 'Tava ciğer', 'Yaprak ciğer']],
    ['Tirit', ['Konya tiridi', 'Samsun tiridi', 'Etli tirit']],
    ['Etli ekmek', ['Konya etli ekmeği', 'Etliekmek']],
    ['Fırın kebabı', ['Konya fırın kebabı']],
    ['Güveç', ['Etli güveç', 'Kuzu güveç', 'Dana güveç']],
    ['Yahni', ['Papaz yahnisi', 'Et yahnisi', 'Soğan yahnisi']],
    ['Rosto', ['Dana rosto', 'Rosto köfte']],
    ['Biftek', ['Bonfile', 'Antrikot', 'Steak', 'Dana bonfile', 'Dana antrikot']],
    ['T-Bone steak', ['Dallas steak', 'Ribeye', 'New York steak']],
    ['Kuzu kafes', ['Kafes kebabı']],
    ['Hamburger', ['Burger', 'Cheeseburger']],
    ['Şnitzel', ['Tavuk şnitzel', 'Schnitzel']],
    ['Fajita', ['Et fajita', 'Tavuk fajita']],
    ['Beef Stroganoff', ['Stroganoff', 'Et stroganof']],
    ['Mutancana', ['Osmanlı mutancanası']],
    ['Kuzu kol', ['Fırında kuzu kol', 'Kuzu but']],
    ['Kelle söğüş', ['Söğüş', 'İzmir söğüş']],
    ['Mumbar dolması', ['Mumbar', 'Bumbar']],
    ['Şırdan', ['Adana şırdan', 'Şırdan dolması']],
    ['Uykuluk', []],
    ['Kuzu gerdan', ['Gerdan']]
  ],
  peynir_cesidi: [
    ['Çökelek', ['Çökelek peyniri']],
    ['Süzme peynir', ['Süzme beyaz peynir']],
    ['Keçi peyniri', ['Keçi sütü peyniri']],
    ['Koyun peyniri', ['Koyun sütü peyniri']],
    ['Köy peyniri', ['Taze köy peyniri', 'Yöresel köy peyniri']],
    ['Kolot peyniri', ['Kolot', 'Golot', 'Kuymak peyniri', 'Mıhlama peyniri']],
    ['Çerkes peyniri', ['Çerkez peyniri', 'İsli Çerkes peyniri', 'Abaza peyniri', 'Abhaz peyniri']],
    ['İsli peynir', ['Füme peynir']],
    ['Küflü peynir', ['Konya küflü peyniri', 'Erzurum küflü peyniri', 'Göğermiş peynir']],
    ['Divle obruk peyniri', ['Obruk peyniri', 'Divle tulumu']],
    ['Bergama tulumu', ['Bergama tulum peyniri']],
    ['Antep peyniri', ['Gaziantep peyniri', 'Sıkma peynir']],
    ['Urfa peyniri', ['Şanlıurfa peyniri']],
    ['Maraş peyniri', ['Kahramanmaraş peyniri', 'Parmak peynir']],
    ['Hatay sünme peyniri', ['Sünme peynir', 'Künefe peyniri']],
    ['Sürke', ['Sürk', 'Sürk peyniri', 'Hatay çökeleği']],
    ['Sepet peyniri', ['Ayvalık sepet peyniri', 'Cunda sepet peyniri']],
    ['Kopanisti', ['Kopanisti peyniri', 'İzmir kopanisti']],
    ['Tire çamur peyniri', ['Çamur peyniri']],
    ['Civil peyniri', ['Civil', 'Erzurum civil peyniri']],
    ['Kaşkaval', ['Kaşkaval peyniri', 'Kashkaval']],
    ['Üçgen peynir', ['Eritme peynir', 'Karper']],
    ['Tost peyniri', ['Taze tost peyniri']],
    ['Cottage cheese', ['Kotteç peyniri']],
    ['Telli peynir', ['Trabzon telli peyniri']],
    ['Motal peyniri', ['Motal']],
    ['Armola', ['Seferihisar armolası']],
    ['Kirli hanım peyniri', ['Ayvalık kirli hanım']],
    ['Keş peyniri', ['Keş', 'Bolu keş peyniri', 'Kurut']],
    ['Kargı tulumu', ['Kargı tulum peyniri']],
    ['Rokfor', ['Roquefort', 'Rokfor peyniri', 'Mavi peynir', 'Blue cheese']],
    ['Brie', ['Bri', 'Brie peyniri']],
    ['Camembert', ['Kamamber', 'Camembert peyniri']],
    ['Feta', ['Feta peyniri', 'Yunan beyaz peyniri']],
    ['Ricotta', ['Rikotta', 'Ricotta peyniri']],
    ['Mascarpone', ['Maskarpone', 'Mascarpone peyniri']],
    ['Burrata', ['Burrata peyniri']],
    ['Edam', ['Edam peyniri']],
    ['Emmental', ['Emmentaler', 'İsviçre peyniri']],
    ['Gorgonzola', ['Gorgonzola peyniri']],
    ['Pecorino', ['Pecorino Romano', 'Pekorino']],
    ['Provolone', []],
    ['Gruyère', ['İsviçre gravyeri']],
    ['Manchego', ['Mançego']],
    ['Boursin', []],
    ['Monterey Jack', ['Pepper Jack']],
    ['Colby', []],
    ['Stilton', []],
    ['Fontina', []],
    ['Asiago', []],
    ['Havarti', []],
    ['Taleggio', []],
    ['Comté', ['Comte peyniri']],
    ['Raclette', ['Raklet peyniri']],
    ['Grana Padano', []],
    ['Paneer', ['Panir']]
  ],
  baharat: [
    ['Tuz', ['Sofra tuzu', 'Deniz tuzu', 'Kaya tuzu', 'Himalaya tuzu']],
    ['Defne yaprağı', ['Defne']],
    ['Muskat', ['Muskat cevizi', 'Küçük Hindistan cevizi', 'Nutmeg']],
    ['Kakule', ['Cardamom']],
    ['Anason', ['Yıldız anason', 'Anise']],
    ['Rezene', ['Rezene tohumu', 'Fennel']],
    ['Kişniş', ['Kişniş tohumu', 'Coriander']],
    ['Hardal', ['Hardal tohumu', 'Hardal tozu', 'Sarı hardal', 'Siyah hardal']],
    ['Vanilya', ['Vanilya çubuğu', 'Vanilin']],
    ['Mahlep', ['Mehlep']],
    ['Zahter', ['Za\'atar', 'Hatay zahteri']],
    ['Fesleğen', ['Kuru fesleğen', 'Reyhan', 'Kuru reyhan', 'Basil']],
    ['Mercanköşk', ['Mercan köşk', 'Marjoram', 'Oregano']],
    ['Adaçayı', ['Ada çayı', 'Sage']],
    ['Tarhun', ['Tarhun otu', 'Tarragon']],
    ['Kajun', ['Cajun', 'Kajun baharatı']],
    ['Garam masala', ['Masala']],
    ['Paprika', ['İsli paprika', 'Füme paprika', 'Macar biberi']],
    ['Acı kırmızı biber', ['Acı toz biber', 'Cayenne', 'Kırmızı biber', 'Arnavut biberi', 'Cin biberi']],
    ['Beyaz biber', ['Ak biber']],
    ['Pembe biber', ['Tane pembe biber']],
    ['Siçuan biberi', ['Sichuan biberi', 'Szechuan biberi']],
    ['Sarımsak tozu', ['Granül sarımsak', 'Kuru sarımsak']],
    ['Soğan tozu', ['Granül soğan']],
    ['Çemen', ['Çemen otu', 'Çemen tozu', 'Buy otu', 'Fenugreek']],
    ['Haşhaş', ['Haşhaş tohumu', 'Mavi haşhaş', 'Sarı haşhaş']],
    ['Keten tohumu', []],
    ['Dereotu', ['Kuru dereotu', 'Dereotu tohumu']],
    ['Maydanoz', ['Kuru maydanoz']],
    ['Kereviz tuzu', ['Kereviz tohumu']],
    ['Aspir', ['Yalancı safran']],
    ['Havlıcan', ['Galangal']],
    ['Damla sakızı', ['Sakız']],
    ['Meyan kökü', ['Meyan']],
    ['Yedi baharat', ['Yedibahar']],
    ['Köfte baharatı', ['Mangal baharatı', 'Tavuk baharatı', 'Et baharatı']],
    ['Limon tuzu', []],
    ['Wasabi', ['Vasabi']],
    ['Bayır turpu', ['Horseradish']],
    ['Demirhindi', ['Tamarind']],
    ['Kapari', ['Gebere otu']],
    ['Sarımsak tuzu', []],
    ['Lavanta', ['Mutfak lavantası']],
    ['Limon otu', ['Lemongrass']],
    ['Frenk kimyonu', ['Karaman kimyonu', 'Caraway']],
    ['Ras el hanout', []],
    ['Beş baharat', ['Çin beş baharatı']],
    ['Togarashi', ['Shichimi']],
    ['Dukkah', []]
  ],
  icecek: [
    ['Yeşil çay', ['Matcha', 'Maça çayı', 'Matcha latte']],
    ['Ihlamur', ['Ihlamur çayı']],
    ['Adaçayı', ['Ada çayı']],
    ['Papatya çayı', ['Papatya']],
    ['Kuşburnu çayı', ['Kuşburnu']],
    ['Nane limon', ['Nane limon çayı']],
    ['Rezene çayı', []],
    ['Melisa çayı', []],
    ['Elma çayı', ['Oralet', 'Kivi çayı', 'Portakal çayı']],
    ['Bitki çayı', ['Kış çayı', 'Meyve çayı', 'Hibiskus çayı', 'Rooibos']],
    ['Beyaz çay', []],
    ['Oolong çayı', ['Oolong']],
    ['Mate çayı', ['Yerba mate']],
    ['Chai tea latte', ['Chai latte', 'Masala chai']],
    ['Cappuccino', ['Kapuçino', 'Kappuçino']],
    ['Mocha', ['Moka', 'White chocolate mocha', 'Beyaz çikolatalı mocha']],
    ['Macchiato', ['Caramel macchiato', 'Karamel makiyato', 'Espresso macchiato']],
    ['Flat white', []],
    ['Cortado', []],
    ['Ristretto', []],
    ['Lungo', []],
    ['Dibek kahvesi', ['Dibek']],
    ['Menengiç kahvesi', ['Menengiç']],
    ['Mırra', ['Urfa mırrası']],
    ['Sütlü kahve', ['Sütlü Türk kahvesi', 'Nescafe', 'Granül kahve', '3ü1 arada']],
    ['Sıcak çikolata', ['Hot chocolate', 'Kakao', 'Sıcak kakao']],
    ['Soğuk kahve', ['Iced coffee', 'Iced latte', 'Iced americano', 'Cold brew', 'Frappe', 'Frappuccino', 'Affogato']],
    ['Kafeinsiz kahve', ['Decaf']],
    ['Vişne suyu', ['Vişne nektarı']],
    ['Elma suyu', []],
    ['Şeftali suyu', ['Şeftali nektarı']],
    ['Kayısı suyu', ['Kayısı nektarı']],
    ['Nar suyu', ['Taze nar suyu']],
    ['Üzüm suyu', ['Şıra', 'Üzüm şırası', 'Hardaliye']],
    ['Karışık meyve suyu', ['Meyve suyu', 'Multivitamin suyu']],
    ['Ananas suyu', []],
    ['Mango suyu', []],
    ['Greyfurt suyu', []],
    ['Havuç suyu', ['Taze havuç suyu']],
    ['Domates suyu', []],
    ['Kızılcık şerbeti', ['Kızılcık suyu']],
    ['Osmanlı şerbeti', ['Şerbet', 'Gül şerbeti', 'Reyhan şerbeti', 'Ramazan şerbeti', 'Lohusa şerbeti', 'Karadut şerbeti']],
    ['Demirhindi şerbeti', []],
    ['Meyan kökü şerbeti', ['Meyan şerbeti', 'Aşlama']],
    ['Hoşaf', ['Komposto']],
    ['Koruk suyu', ['Koruk şerbeti']],
    ['Karadut suyu', []],
    ['Çilekli süt', ['Muzlu süt', 'Kakaolu süt', 'Çikolatalı süt', 'Ballı süt']],
    ['Badem sütü', ['Yulaf sütü', 'Soya sütü', 'Hindistan cevizi sütü', 'Bitkisel süt']],
    ['Hindistan cevizi suyu', ['Coconut water']],
    ['Churchill', ['Çörçil', 'Tuzlu limonlu soda']],
    ['Meyveli soda', ['Limonlu soda', 'Elmalı soda', 'Karpuzlu soda']],
    ['Fanta', ['Portakallı gazoz', 'Yedigün', 'Fruko']],
    ['Sprite', ['7Up', 'Seven Up', 'Limonlu gazoz']],
    ['Enerji içeceği', ['Red Bull', 'Monster', 'Burn', 'Black Bruin']],
    ['Tonik', ['Tonic', 'Schweppes']],
    ['Zencefilli gazoz', ['Ginger ale']],
    ['Milkshake', ['Milk şeyk', 'Çilekli milkshake', 'Çikolatalı milkshake']],
    ['Smoothie', ['Smuti', 'Meyveli smoothie']],
    ['Frozen', ['Çilekli frozen', 'Limonlu frozen', 'Karpuzlu frozen', 'Slush']],
    ['Bubble tea', ['Boba tea', 'Boba']],
    ['Kombucha', ['Kombuça', 'Kombu çayı']],
    ['Alkolsüz kokteyl', ['Mocktail', 'Virgin mojito', 'Alkolsüz mojito']],
    ['Sporcu içeceği', ['Powerade', 'Gatorade', 'İzotonik içecek']],
    ['Protein shake', []],
    ['Lassi', ['Mango lassi']],
    ['Horchata', []]
  ]
};

const GENERIC = new Set(['sehir', 'sarki', 'film', 'dizi', 'oyun', 'dil', 'ulke', 'adam', 'kral', 'sultan', 'bey', 'pasa', 'han', 'sah']);
const nf = (s) => matcher.normFold(s || '');
const comp = (s) => nf(s).replace(/\s+/g, '');

function loadQuestions() {
  const ctx = {};
  for (const f of ['q_demo.js', 'q_demo2.js']) {
    const code = fs.readFileSync(path.join(ROOT, 'data', f), 'utf8');
    vm.runInNewContext(code, ctx);
  }
  const map = {};
  for (const q of ctx.PUSULLA_QUESTIONS || []) {
    map[q.pool] = q;
  }
  return map;
}

function loadPool(id) {
  const filePath = path.join(POOL_DIR, id + '.js');
  const code = fs.readFileSync(filePath, 'utf8');
  const ctx = {};
  vm.runInNewContext(code, ctx);
  return { filePath, pool: ctx.PUSULLA_POOLS[id] };
}

function serializePool(pool) {
  const lines = [];
  lines.push(`(function(r){ (r.PUSULLA_POOLS = r.PUSULLA_POOLS || {})[${JSON.stringify(pool.id)}] = {`);
  const metaKeys = Object.keys(pool).filter((k) => k !== 'rows');
  for (const k of metaKeys) {
    lines.push(`  ${k}: ${JSON.stringify(pool[k])},`);
  }
  lines.push('  rows: [');
  for (let i = 0; i < pool.rows.length; i++) {
    const comma = i < pool.rows.length - 1 ? ',' : '';
    lines.push('    ' + JSON.stringify(pool.rows[i]) + comma);
  }
  lines.push('  ]');
  lines.push(`}; })(typeof window!=='undefined'?window:globalThis);`);
  return lines.join('\n') + '\n';
}

function main() {
  const qMap = loadQuestions();
  const summary = {
    worker: 'C3_FOOD',
    asOf: '2026-11-29',
    pools: {}
  };

  for (const id of OWNED_POOLS) {
    const { filePath, pool } = loadPool(id);
    const q = qMap[id];
    const invalidKeys = new Set();
    for (const grp of (q && q.invalid) || []) {
      for (const a of grp.aliases || []) {
        invalidKeys.add(nf(a));
        invalidKeys.add(comp(a));
      }
    }

    const beforeCount = pool.rows.length;

    // Build existing key set & label token counts
    const usedKeys = new Set();
    const labelMap = new Map(); // exact label -> row
    const addKey = (s) => {
      const k = nf(s);
      const c = comp(s);
      if (k) usedKeys.add(k);
      if (c) usedKeys.add(c);
    };

    for (const row of pool.rows) {
      labelMap.set(row[0], row);
      addKey(row[0]);
      for (const a of row[1] || []) addKey(a);
    }

    // Pre-collect candidate new rows to compute token counts across final labels
    const finalLabels = pool.rows.map((r) => r[0]);
    const acceptedNewRows = [];
    for (const [label, aliases] of NEW_ROWS[id] || []) {
      const k = nf(label);
      const c = comp(label);
      if (!k || usedKeys.has(k) || usedKeys.has(c)) continue;
      if (invalidKeys.has(k) || invalidKeys.has(c)) continue;
      finalLabels.push(label);
      acceptedNewRows.push([label, aliases]);
      usedKeys.add(k);
      usedKeys.add(c);
    }

    const tokenCount = new Map();
    for (const lbl of finalLabels) {
      for (const t of new Set(nf(lbl).split(' '))) {
        if (!t) continue;
        tokenCount.set(t, (tokenCount.get(t) || 0) + 1);
      }
    }

    const canAddAlias = (rowLabel, alias) => {
      const k = nf(alias);
      const c = comp(alias);
      if (!k || k.length < 2) return false;
      if (usedKeys.has(k) || usedKeys.has(c)) return false;
      if (invalidKeys.has(k) || invalidKeys.has(c)) return false;
      // Guard against alias_audit generic single-word warning
      const toks = k.split(' ');
      if (toks.length === 1 && nf(rowLabel).split(' ').length > 1) {
        const n = (tokenCount.get(k) || 0) - (nf(rowLabel).split(' ').includes(k) ? 1 : 0);
        if (GENERIC.has(k) || k.length <= 2 || n >= 2) return false;
      }
      return true;
    };

    let aliasesAddedExisting = 0;
    const aliasAddsForPool = ALIAS_ADDS[id] || {};
    for (const [label, aliases] of Object.entries(aliasAddsForPool)) {
      const row = labelMap.get(label);
      if (!row) continue;
      if (!Array.isArray(row[1])) row[1] = [];
      for (const a of aliases) {
        if (canAddAlias(label, a)) {
          row[1].push(a);
          addKey(a);
          aliasesAddedExisting++;
        }
      }
    }

    let aliasesAddedNew = 0;
    const addedLabels = [];
    for (const [label, aliases] of acceptedNewRows) {
      const cleanAliases = [];
      for (const a of aliases) {
        if (canAddAlias(label, a)) {
          cleanAliases.push(a);
          addKey(a);
          aliasesAddedNew++;
        }
      }
      pool.rows.push([label, cleanAliases, null, 'm', 0, 0]);
      addedLabels.push(label);
    }

    // Ensure 'manual' is listed in sources
    if (Array.isArray(pool.sources) && !pool.sources.includes('manual')) {
      pool.sources.push('manual');
    }

    const out = serializePool(pool);
    fs.writeFileSync(filePath, out, 'utf8');

    const allConfiguredNewLabels = (NEW_ROWS[id] || [])
      .map(([lbl]) => lbl)
      .filter((lbl) => pool.rows.some((r) => r[0] === lbl));

    summary.pools[id] = {
      rowsAfter: pool.rows.length,
      configuredNewRows: allConfiguredNewLabels.length,
      sources: SOURCES[id],
      addedLabels: allConfiguredNewLabels
    };

    console.log(
      `${id.padEnd(15)} ${String(beforeCount).padStart(4)} -> ${String(pool.rows.length).padStart(4)} (+${addedLabels.length} rows, +${aliasesAddedExisting} existing aliases, +${aliasesAddedNew} new-row aliases)`
    );
  }

  fs.writeFileSync(SOURCES_OUT, JSON.stringify(summary, null, 2) + '\n', 'utf8');
}

main();
