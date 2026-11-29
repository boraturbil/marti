// Q_RESTa: quality pass (C_COMMON section 10) for pools corba, kahvaltilik, tatli, meyve, sebze,
// turk_kebabi, peynir_cesidi, baharat, icecek, turk_markasi.
// Deterministic and idempotent: removes out-of-category rows, sets flag bit 16 on obscure rows,
// adds a few aliases. Never touches labels, years, src, sl or share values.
// Usage: node v3/tools/fix/Q_RESTa.js
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const POOL_DIR = path.join(__dirname, "..", "..", "data", "pool");

const PLAN = {
  corba: {
    remove: ["H. J. Heinz Company", "Mrs. Grass", "Cup-a-Soup", "Kissel", "Tavşan yahnisi", "Hazır erişte",
      "Tsukemen", "Sukiyaki", "Shabu-shabu", "Nikujaga", "Tarhana köftesi"],
    f16: ["Bourride", "Buridda", "Garbure bearnaise", "Petite marmite", "Butajiru", "Chankonabe", "Nabemono",
      "Oden", "Zōni", "Zōsui", "Bosintang", "Budae-jjigae", "Guk", "Jeongol", "Jjigae", "Seolleongtang", "Tteokguk",
      "Caldo de queso", "Caldo de siete mares", "Caldo tlalpeño", "Caldo Xóchitl", "Clemole", "Mancha manteles",
      "Menudo", "Mole de olla", "Nopalito", "Uha", "Tennuri çorbası", "Suimono", "Suaasat", "Sodd", "Toğga",
      "Aşotu çorbası", "Helle çorbası", "Topalak çorbası", "Joumou çorbası", "Tırşik çorbası", "Gendüme çorbası",
      "Habenisk çorbası", "Ecevit çorbası", "Kumbursiye çorbası", "Sakala çarpan çorbası", "Tuzlama çorbası",
      "Arabaşı", "Cimcik aşı", "Fıtı çorbası", "Kavut çorbası", "Kurut aşı", "Lebeniye çorbası", "Mayiriça çorbası",
      "Omaç aşı çorbası", "Omaç çorbası", "Nohud-âb", "Mıcırık aşı", "Ajoblanco", "Salmorejo", "Solyanka",
      "Okroşka", "Nardan aşı", "Köpek balığı yüzgeci çorbası"],
    alias: {}
  },
  kahvaltilik: {
    remove: [],
    f16: ["acuka", "sürke", "kete", "zahter", "muhammara", "chia puding", "tuzlu yoğurt"],
    alias: {}
  },
  tatli: {
    remove: ["Topping", "Yumurtalı ekmek", "Yoğurt", "Şekerlemecilik", "Bisküvi kutusu", "Combos", "Köpek bisküvisi",
      "Havalandırılmış çikolata", "Organik çikolata", "Bon Ice", "Coolhaus", "Fla-Vor-Ice", "Kalıp şeker", "Serpinti",
      "Şekerci dükkânı", "Hematojen", "Cemita", "Hamburger ekmeği", "Kalakukko", "Cacık", "Caciki", "Tuzlu yoğurt",
      "Tarator", "Yayla çorbası", "Mast o khiar", "Dovga", "Katık", "Keş", "Lactobacillus bulgaricus", "Dorak yoğurdu",
      "Samosa", "Hostes Kek", "Demel", "Dondurma arabası", "Dondurma kamyonu", "Dondurma makinesi", "Good Humor",
      "Kwality Wall's", "Fisherman's Friend", "Abuelita", "Kraft Foods", "Kraft Heinz Company", "Lefèvre-Utile",
      "Mondelēz International", "Mars", "Torku", "Ülker", "Eti", "Kellogg's", "Dunkin' Donuts", "Mister Donut",
      "Baylan Pastanesi", "Damla Pastanesi", "Flamingo Pastanesi", "Hemşin Pastanesi", "İstanbul Pastanesi",
      "Kars Pastanesi", "Liva Pastanesi", "Mado", "Nene Hatun Pastanesi", "Petek Pastanesi", "Reyhan Pastanesi",
      "Sevinç Pastanesi", "Ferrero", "Ezaki Glico", "Fox's Confectionery", "Kent Gıda", "Kervan Gıda", "Lindt & Sprüngli",
      "Meller", "Milo", "Şölen", "Toybox Gıda", "Wrigley", "Nestlé Candy Shop", "Meiji Holdings", "Ayran",
      "Susurluk ayranı", "Yayık ayranı", "Actimel", "Activia", "Chobani", "Eker", "Fage", "Fonterra", "Sakıpağa",
      "The Greek Gods", "Lassi", "Ryazhenka", "Smoothie", "Şubat", "Varenets", "Alaska Milk Corporation", "Danone",
      "FrieslandCampina", "Nestlé", "Zott", "Fasulyeli turta", "Pasty", "Etli turta", "Pirojki", "Çilli çorba",
      "Yoğurtlu kömbe", "Kraker", "Çubuk kraker", "Gevrek ekmek", "Maltoz krakeri"],
    f16: ["Tecula mecula", "Malida", "Kesmikli peynir", "Zencefil evi", "Agras", "Chipwich", "Otter Pops", "Sno-ball",
      "Plaska", "Runeberg keki", "Kahiye tatlısı", "Pavidla", "Kiş hamuru", "Peskütan", "Pestigen", "Blini", "Gansito",
      "Ho Hos", "Hostess CupCake", "Yodels", "Zingers", "Asîde", "Khabîs", "Levzine", "Nukl", "Goğal", "Torpil",
      "Çim jölesi", "Nian gao", "Çukçi dondurması", "Mämmi", "Adisebaba", "Conversation tart", "Krokanbush", "Petifür",
      "Pithivier", "Plombir", "Pinca", "Roma dondurması", "Amezaiku", "Black Thunder", "Sxusem", "Cheong", "Hwajeon",
      "Kavut", "Alegría", "Bionico", "Capirotada", "Akanes", "Favniyye", "Gelin ödü tatlısı", "Gerdan tatlısı",
      "Helatiye", "Huşknan tatlısı", "Kedi Batmaz", "Mandalina tatlısı", "Me'mûniyye", "Nazlı aş", "Paluze", "Presika",
      "Zırva tatlısı", "Krówki", "Ponçik", "Prince Polo", "Papanaşi", "Zapekanka", "Bastık", "Bici bici", "Cengâl",
      "Çırıhta", "Dartı", "Dilme", "Hasenik pestili", "Karsambaç", "Köfter", "Kürt böreği", "Lök tatlısı",
      "Mesir macunu", "Pestil kavurması", "Samatsa", "Termoni", "Peksimet", "Cadbury Fingers", "Hazal Bisküvi",
      "Peek Freans", "Vienna Fingers", "Wagon Wheels", "E.L. Fudge", "It's-It Ice Cream", "Chips Deluxe", "Lorna Doone",
      "SnackWell's", "Nestlé Drifter", "Anı Bisküvi", "Aytaç", "BİFA Bisküvi", "Leibniz-Keks", "Abba-Zaba", "Big Hunk",
      "Bit-O-Honey", "Caramac", "Carambar", "Celebrations", "Charleston Chew", "Chick-O-Stick", "Choo Choo Bar",
      "Fazer Blue", "Galaxy Bubbles", "Galaxy Honeycomb Crisp", "Idaho Spud", "Jersey Milk", "Kendal Mint Cake",
      "Kismet", "Mary Jane", "Mr. Tom", "Munch", "Nestlé Chunky", "PB Max", "Pesek Zman", "Plopp", "Rolo",
      "Salted Nut Roll", "Tootsie Roll", "Tupla", "Túró Rudi", "Yankie Bar", "York Peppermint Pattie", "Zagnut",
      "Biscuit Tortoni", "Kâğıt helva", "Cookie Puss", "Fudgie the Whale", "Calippo", "Sno Balls", "Twister", "Freezie",
      "Popsicle", "Good & Fruity", "Good & Plenty", "After Eight", "Vigroids", "Meyan", "Dove", "5th Avenue", "Altoids",
      "Animal Bar", "Baby Bottle Pop", "Baby Ruth", "Bar One", "Big Turk", "Black Jack", "Bottle Caps", "Breakaway",
      "Bubblicious", "Butterfinger", "Cadbury Eclairs", "Certs", "Cherry Blossom", "Chokito", "Dove Bar", "Dum Dum Pop",
      "Eclipse", "Everlasting Gobstopper", "Excel", "Freddo", "Fry's Chocolate Cream", "Fuse", "Galaxy Minstrels",
      "Halls", "Heath bar", "Hershey's Cookies 'n' Creme", "Jelly Belly", "Jolly Rancher", "Life Savers", "Lion Bar",
      "Mackintosh's Toffee", "Mentos", "Milk Duds", "Milkybar", "Mirage", "Mounds", "Mr. Goodbar", "Nestlé Crisp",
      "Nestlé Crunch", "Nestlé Milk Chocolate", "NutRageous", "Oh Henry!", "Pascall", "Pez", "Polo Mints", "Pop Rocks",
      "Presidential M&M's", "Reese's Peanut Butter Cups", "Revels", "Ring Pop", "Rondo", "Skor", "Smarties",
      "Snack Barz", "Sno-Caps", "Spree", "Sugus", "SweeTarts", "Swoops", "Symphony", "Take 5", "Terry's", "Tootsie Pops",
      "Topic", "Trebor", "Treets", "Twist", "Whatchamacallit", "Whistle Pops", "White Knight", "Whoppers", "Yorkie",
      "ZERO bar", "Bassett's", "Jelly Babies", "Kinder Joy", "Maynards", "Maynards Bassetts", "Peynir şekeri", "Starburst",
      "Swedish Fish", "Calisson", "Ayçöreği", "Çatal", "Dızmana", "Gömme çörek", "Kars pastası", "Youtiao", "Buñuelo",
      "Eggo", "Pizzelle", "Rulokat", "Waffle günü", "Tatlı patatesli turta", "Domuz turtası", "Cevizli turta",
      "Ağlayan pasta", "Spoonful", "Pelte", "Mevlana şekeri", "Gelin pastası", "Şıllık tatlısı", "Taş ekmeği",
      "Cennet çamuru", "Kerebiç", "Magnolia", "Şöbiyet", "Supangle"],
    alias: {
      "Medovik": ["Bal keki"],
      "Cheesecake": ["Krem peynirli pasta"],
      "Cupcake": ["Kek kupası"],
      "Milkshake": ["Milk shake"]
    }
  },
  meyve: {
    remove: ["Ayçekirdeği", "Meyve ağacı", "Türkiye'de avokado üretimi", "Kavun reçeli", "Kayısı çekirdeği",
      "Kayısı likörü", "Kayısı reçeli", "Arek cevizi", "Bostan", "Ceviz", "Denizanası ağacı", "Tarihi Cümbez Ağacı",
      "Şarap festivali", "Chiquita Brands International", "Kakao çekirdeği", "Asma yaprağı", "Koruk suyu", "Suma",
      "Sebze bahçesi", "Kiraz çiçeği", "Mahlep", "Prunus serrulata", "Fête des Vignerons", "Asil çürüme", "Bağ",
      "Bağcılıkta olgunlaşma", "Büyük Fransız Şarap Hastalığı", "Gverda Bağları", "Hasat", "Lomaşeni Bağları",
      "Lucius Junius Moderatus Columella", "Millésime", "Şarap Üreticisi", "Terroir", "Brezilya'da muz üretimi",
      "Dole Food Company", "Peşmelba", "Hindistan cevizi ağacından düştüğünü mü sanıyorsun?", "Hindistan cevizi yağı",
      "Kopra", "Monosepaj", "Üzüm suyu", "Şarap", "Şarapçılık", "1976 Paris şarap tadımı", "Baharatlı şarap",
      "Beaujolais", "Beyaz şarap", "Beyaz Zinfandel", "Cibre", "Dom Pérignon", "Elma şarabı", "Fortifiye şarap",
      "In vino veritas", "İbn Farid", "İçki yarışması", "Kırmızı şarap", "Madeira şarabı", "Porto şarabı", "Roze",
      "Sangria", "Sherry", "Şarap barı", "Şarap derecelendirmesi", "Şarap kokteyli",
      "Uluslararası Bağ ve Şarap Örgütü", "Vermut", "Zimoloji", "Cevizli sucuk", "İspanyol enginarı", "Klimakterik",
      "Palamut", "Pomoloji", "Sitrik asit", "Mors", "Otai", "Pálinka", "Mr. Potato Head", "Pijamalı Muzlar", "Aşure",
      "Etimek", "Komposto", "Kompot", "Meyve salatası", "Meyveli kek", "Murabba", "Pestil", "Portakallı ördek",
      "Tutti frutti", "Umeboshi", "Aken", "Buğdaysı meyve", "Drupa", "Infructescence", "Kapsül", "Kupula", "Kuru yemiş",
      "Meyve morfolojisi", "Yalancı meyve", "Yumuşak çekirdekliler", "Meyve suyu", "Kenevir suyu", "Meyve sıkacağı",
      "Noni suyu", "Salatalık suyu", "Sebze suyu", "Smoothie", "Kalkanlı Anıt Zeytin Ağaçları", "Zeytin sineği",
      "Zeytinyağı", "Misvak ağacı", "Coffea", "Greyfurt suyu", "Botrytis cinerea", "Beta oksidasyonu",
      "Krebs döngüsü", "Albert Szent-Györgyi", "Eau de vie", "Meyve brendisi", "Slivovitz", "Alkolsüz elma şarabı",
      "Hindistan cevizi suyu", "Hindistan cevizi sütü", "Amarula", "Aperol", "Crème de cerise", "Passoã", "Safari",
      "Umeshu", "Meyve şarabı", "Ahududu suyu", "Ananas suyu", "Kızılcık suyu", "Kuru erik suyu", "Limonane",
      "Limonata", "Nar suyu", "Vişne suyu", "Almdudler", "Fanta", "Fioravanti", "Manzanita Sol", "Portello",
      "Limon likörü", "Limoncello", "Kissel", "Chiles en nogada", "Mancha manteles", "Ambrosia", "Güllaç",
      "Hawaii meyveli buz tatlısı", "Italian ice", "Şarlot pastası", "Antep fıstığı", "Ayçiçeği", "Badem",
      "Brezilya fındığı", "Carya illinoinensis", "Corylus colchica", "Fagopyrum esculentum", "Fındık", "Hububat",
      "Juglans", "Kabak çekirdeği", "Kahve çekirdeği", "Kavurga", "Kestane", "Keten köyneği fıstığı", "Kola fındığı",
      "Leblebi", "Mısır çerezi", "Orman fındığı", "Patlamış mısır", "Pinus nelsonii", "Sibirya çamı", "Yer fıstığı",
      "Cointreau", "Curaçao", "Grand Marnier", "Triple sec", "Coca-Cola Light Sango", "Coca-Cola Orange",
      "Portakalata", "Royal Tru", "Tanora", "Yedigün", "Cappy", "Capri Sun", "Copella", "Cypri-Cola", "Dimes",
      "Duke's Mangola", "Five Alive", "Fruitopia", "Grupo Jumex", "Hawaiian Punch", "Hi-C", "Huiyuan Juice Group",
      "Koop Süt", "Maaza", "Martinelli's", "Minute Maid", "Naked Juice", "Nantucket Nectars", "Ocean Spray", "Odwalla",
      "Pfanner", "Simply Orange Juice Company", "Snapple", "SoBe", "Tropicana", "Wimm-Bill-Dann Foods", "Havuç suyu",
      "Şalgam suyu", "Zerdeçal suyu", "Gürcistan'da zeytin cinsleri", "Pasta Puttanesca", "Kastilya sabunu", "Kaju",
      "Makadamya"],
    f16: ["Çalı domatesleri", "Vaccinium myrtillus", "Viburnum edule", "Bakka", "Arctostaphylos uva-ursi", "Berberis",
      "Empetrum", "Fragaria", "Fragaria vesca", "Carnegiea", "Cereus repandus", "Cucumis metuliferus", "Ficus platypoda",
      "Hylocereus undatus", "Marula", "Solanum centrale", "Solanum incanum", "Stenocereus thurberi", "Yucca baccata",
      "Lycopersicon esculentum", "Daklat Nur", "Cucumis melo", "Ajwa", "Khalas", "Mabroom", "Mazafati", "Medjool",
      "Piarom", "Sukkari", "Zahidi", "Batum elması", "Çiçek elması", "Fuji", "Golden delicious elması", "Hemşin elması",
      "Jonathan elması", "Laz elması", "Malus × robusta", "Malus rockii", "Malus sieversii", "Yomra elması", "Prunus",
      "Çançuri", "Karayemiş", "Kiraz eriği", "Malatya kayısısı", "Prunus mume", "Prunus × dasycarpa", "Prunus armeniaca",
      "Prunus avium", "Prunus subg. Amygdalus", "Prunus subg. Cerasus", "Prunus scoparia", "Prunus vachuschtii",
      "Karaköprü narı", "Suruç narı", "Bayramiç beyazı", "Bursa şeftalisi", "Babako", "Maraska vişnesi", "Vitis aestivalis",
      "Vitis", "Cimin Üzümü", "Hvançkara", "Tarsus Beyazı", "Yayla Üzüm Çeşidi", "Gadaçrili Gora", "Komandarya",
      "Köpeköldüren", "Chardonnay", "Acai üzümü", "Actinidia arguta", "Adi alıç", "Barbados kirazı", "Çin koca yemişi",
      "Gonnara", "Karpuz çarkıfeleği", "Laraha", "Psidium dumetorum", "Psidium littorale", "Synsepalum dulcificum",
      "Ugni molinae", "Vazakulam ananası", "Citrus medica", "Poncirus trifoliata", "Sudachi", "Tangerina", "Yafa portakalı",
      "Valensiya portakalı", "Annona senegalensis", "Baobab", "Büyük baobab", "Carissa", "Cordia sinensis",
      "Ficus sycomorus", "Kigelia", "Lodoicea", "Natal eriği", "Solanum aethiopicum", "Solanum macrocarpon",
      "Mangifera griffithii", "Rani", "Rubus fraxinifolius", "Rubus rosifolius", "Salacca zalacca", "Rubus idaeus",
      "Rubus laciniatus", "Rubus plicatus", "Bayağı papav", "Ribes glandulosum", "Rubus loganobaccus", "Rubus ursinus",
      "Arbequina", "Artvinuri", "Butko", "Edincik Su Zeytini", "Gorvala", "Lomaşenisi", "Lucques", "Najvinuri",
      "Nizip zeytini", "Oturi", "Tasiuri", "Tbilisuri", "Tolgomuri", "Citrullus colocynthis", "Kuş üzümü", "Pepino",
      "Kudret narı", "Dağ papayası"],
    alias: {}
  },
  sebze: {
    restore: [["Dolma biber",["Dolma biberi","Dolmalık biber","Domates biberi"],null,"tr:Dolma biber",0,0]],
    remove: ["Scoville Acılık Ölçeği", "Chipotle", "Harissa", "Ema datshi", "Pul biber", "Paprika",
      "Kapsaisin", "Bitkisel yağ", "Ayçiçek yağı", "Babassu yağı", "Badem yağı", "Bertolli", "Citronella yağı",
      "Çay tohumu yağı", "Gül yağı", "Hindistan cevizi yağı", "Hint yağı bitkisi", "Kakao yağı", "Kastilya sabunu",
      "Keten yağı", "Mısır yağı", "Palm yağı", "Pamuk yağı", "Perilla yağı", "Pirina", "Sana", "Susam yağı", "Zeytinyağı",
      "Uçucu yağ", "Anetol", "Karanfil yağı", "Mür", "Zufa", "Palmitik asit", "Unilever", "Neste", "Snickers",
      "Miracle Whip", "Bebek formülü", "Lesitin", "Soya sosu", "Soya mumu", "Soya küspesi", "Soya sütü", "Miso çorbası",
      "Kinako", "Shiruko", "Fish and chips", "Halal snack pack", "Graten", "Lancashire güveci", "Mulgipuder", "Pasty",
      "Raclette", "Babka", "Cepelinai", "Çoban payı", "Çökertme kebabı", "Garbure bearnaise", "Arroz a la tumbada",
      "Arroz negro", "Arroz poblano", "Caldo de pollo", "Caldo de queso", "Caldo de siete mares", "Caldo tlalpeño",
      "Caldo Xóchitl", "Chile relleno", "Chiles en nogada", "Clemole", "Escabeche oriental", "Esquites",
      "Frijoles charros", "Frijoles puercos", "Huevos motuleños", "Mancha manteles", "Mole de olla", "Nopalito", "Pozole",
      "Rajas con crema", "Romeritos", "Tortilla çorbası", "Namul", "Aloo turta", "İspanyol omleti", "Sarımsaklı ekmek",
      "Bagna càuda", "Ajoblanco", "Gaspaço", "Borç çorbası", "Bandeja paisa", "Budae-jjigae", "Fasulye pilaki",
      "Fırın fasulyesi", "Frijoles negros", "Kırmızı fasulye ezmesi", "Lablabi", "Moros y Cristianos", "Acapsandali",
      "Alinazik", "Ayvar", "Badricani Nigvzit", "Hünkârbeğendi", "İmambayıldı", "Karnıyarık", "Kazan kebabı",
      "Patlıcan kebabı", "Kırlı kızartması", "Köpoğlu", "Lütenitsa", "Makdus", "Mamzana", "Manca salatası", "Musakka",
      "Parmigiana", "Patlıcan çığırtması", "Patlıcan ezmesi", "Patlıcan pabucaki", "Patlıcan reçeli", "Pindjur",
      "Ratatuy", "Şakşuka", "Şanlıurfa tepsi kebabı", "Toros salatası", "Türlü", "Phytophthora infestans",
      "Pratylenchus", "Lilium akkusianum", "Lilium bosniacum", "Lilium candidum", "Lilium ciliatum",
      "Lilium kesselringianum", "Lilium martagon", "Lilium monadelphum", "Lilium ponticum", "Zambak", "Erythronium",
      "Soğan halkası", "Mısır koçanı", "Carum carvi", "Zanthoxylum ailanthoides", "Kanola", "Menekşe", "Mr. Potato Head",
      "Pijamalı Muzlar", "Parlayan salatalık deneyi", "Salatalık turşusu", "Salsa", "Arabiata sos", "Cincinnati chili",
      "Domates sosu", "Ragù", "Domates salçası", "Domates suyu", "Konserve domates", "Salça", "Havuç suyu", "Sebze suyu",
      "Şalgam suyu", "Zerdeçal suyu", "Aillade sosu", "Aioli", "Aquavit", "Mısır viskisi", "Mısır abartılı likör",
      "Mısır şurubu", "Mısır unu", "Atole", "Mısır cipsi", "Mısır birası", "Polenta", "Patates cipsi",
      "Hazır patates püresi", "Patates böceği", "Patates nişastası", "Patatin", "Pfanni", "Patates kızartması",
      "Patates püresi", "Patates salatası", "Patatesli köfte", "Patates ekmeği", "Tater Tots", "Kumpir", "Pico de gallo",
      "Pizza salatası", "Sezar salatası", "Yunan salatası", "Rus salatası", "Ful medames", "Babagannuş", "Cezerye",
      "Curtido", "Havuçlu kek", "Morkovça", "Sebze bahçesi", "Vejetaryenlik", "Sebze buketi", "Sebze çorbası",
      "Sebze ezmesi", "Buda'nın lokumu", "Kapuska", "Hoe"],
    f16: ["Carolina Reaper", "Bhut jolokia", "Naga Viper biberi", "Tabasco biberi", "Capsicum buforum",
      "Capsicum campylopodium", "Capsicum chacoense", "Capsicum chinense", "Capsicum dimorphum", "Capsicum dusenii",
      "Capsicum eximium", "Capsicum friburgense", "Capsicum galapagoense", "Capsicum geminifolium", "Capsicum havanense",
      "Capsicum hookerianum", "Capsicum hunzikerianum", "Capsicum lanceolatum", "Capsicum leptopodum",
      "Capsicum lycianthoides", "Capsicum minutiflorum", "Capsicum mirabile", "Capsicum mositicum",
      "Capsicum parvifolium", "Capsicum pereirae", "Capsicum ramosissimum", "Capsicum recurvatum",
      "Capsicum rhomboideum", "Capsicum schottianum", "Capsicum scolnikianum", "Capsicum spina-alba",
      "Capsicum stramoniifolium", "Capsicum tovarii", "Capsicum villosum", "Capsicum cardenasii", "Capsicum ceratocalyx",
      "Cin biber", "Capsicum coccineum", "Capsicum cornutum", "Capsicum annuum", "Capsicum baccatum",
      "Capsicum flexuosum", "Capsicum frutescens", "Capsicum pubescens", "Lycopersicon esculentum", "Stachys affinis",
      "Allium cyrilli", "Allium denudatum", "Allium neapolitanum", "Allium ursinum", "Allium flavum", "Allium saxatile",
      "Allium fistulosum", "Phaseolus acutifolius", "Phaseolus coccineus", "Phaseolus vulgaris", "Tirmis",
      "Çukurköy nohudu", "Hınıs fasulyesi", "İspir fasulyesi", "Simav fasulyesi", "Çayeli kuru fasulyesi",
      "Mavi çemenotu", "Hedysarum alpinum", "Melocan", "Sonchus", "Sonchus oleraceus", "Su teresi", "Sukuma wiki",
      "Sechium edule", "Ipomoea aquatica", "Kaya koruğu", "Kinoa", "Hint lotusu", "Mikrofiliz", "Sahil andız otu",
      "Trachystemon orientalis", "Yabani havuç", "Lollo rosso", "Milano lahanası", "Bakliyat", "Abura-age", "Yuba",
      "Tempeh", "Nattō", "Bugak", "Cibez", "Şevketi bostan", "Kapya biber", "Çarliston biber", "Meşe palamudu kabağı",
      "Cucurbita pepo", "Hasır otu", "Ararot", "Körpe mısır", "Sinirotu", "Akşamsefası", "Lima fasulyesi", "Yer elması",
      "Deniz börülcesi", "Radika"],
    alias: {}
  },
  turk_kebabi: {
    remove: ["Hamburger", "Şnitzel", "Fajita", "Beef Stroganoff", "T-Bone steak", "Biftek", "Rosto"],
    f16: ["Haşhaş kebabı", "Soğan kebabı", "Sarımsak kebabı", "Yenidünya kebabı", "Simit kebabı", "Fıstıklı kebap",
      "Domatesli kebap", "Sırık kebabı", "Manisa kebabı", "Tas kebabı", "Kağıt kebabı", "Orman kebabı", "Tokat kebabı",
      "Kilis tava", "Belen tava", "Ankara tavası", "Elbasan tava", "İslim kebabı", "Bohça kebabı", "Vali kebabı",
      "Oruk kebabı", "Altı ezmeli kebap", "Söğürmeli kebap", "Küşleme", "Akçaabat köfte", "Tekirdağ köftesi",
      "Sultanahmet köftesi", "Hasanpaşa köftesi", "Dalyan köfte", "Islama köfte", "Tire köftesi", "Odun köfte",
      "Kasap köfte", "Mutancana", "Kuzu kol", "Uykuluk", "Kuzu gerdan"],
    alias: {}
  },
  peynir_cesidi: {
    remove: [],
    f16: ["Armola", "Kirli hanım peyniri", "Keş peyniri", "Motal peyniri", "Kargı tulumu", "Kolot peyniri", "Kopanisti",
      "Sepet peyniri", "Civil peyniri", "Tire çamur peyniri", "Hatay sünme peyniri", "Divle obruk peyniri",
      "Bergama tulumu", "Mihaliç peyniri", "Sürke", "Üçgen peynir", "Tost peyniri", "Boursin", "Colby", "Fontina",
      "Asiago", "Havarti", "Taleggio", "Monterey Jack"],
    alias: {}
  },
  baharat: {
    remove: ["Tuz", "Limon tuzu", "Sarımsak tuzu", "Kereviz tuzu"],
    f16: ["Aspir", "Havlıcan", "Meyan kökü", "Frenk kimyonu", "Togarashi", "Ras el hanout", "Dukkah", "Damla sakızı",
      "Limon otu", "Mercanköşk"],
    alias: {}
  },
  icecek: {
    remove: ["Churchill", "Frozen", "Hoşaf"],
    f16: ["Mırra", "Dibek kahvesi", "Menengiç kahvesi", "Karadut suyu", "Meyan kökü şerbeti", "Horchata", "Lassi",
      "Kızılcık şerbeti", "Mate çayı", "Oolong çayı", "Kombucha", "Bubble tea", "Ristretto", "Lungo", "Cortado",
      "Flat white", "Chai tea latte"],
    alias: {
      "Cappuccino": ["Kapuçino"],
      "Milkshake": ["Milk shake"]
    }
  },
  turk_markasi: {
    remove: ["Mars Entertainment Group"],
    f16: ["Osmanlı Bankası", "Chemins de Fer Ottomans d'Anatolie", "Rumeli Demiryolu", "Avea", "Kipa",
      "Bosphorus Gaz Corporation", "Ciner Grubu", "Milangaz", "Kolay Gelsin", "Otacı", "Dinarsu", "Sek", "Dagi", "Oses",
      "Nurus", "Bernardo", "Lufian", "Tudors", "Yargıcı", "Atasay", "Koçak Gold", "Enza Home", "Alfemo", "Koleksiyon",
      "Güral Porselen", "Hisar", "Schafer", "Saray Halı", "Kumtel", "Monster Notebook", "Logo Yazılım", "Insider",
      "Eyüp Sabri Tuncer", "Atelier Rebul", "Yeni Rakı", "Tekirdağ Rakısı", "Sinangil", "Besler", "Komagene",
      "Espressolab", "Midpoint", "Big Chefs", "Kristal Kola", "Rumeli Demiryolu", "Dimes", "Sarıkız", "Yudum", "Orkide",
      "Yörsan", "Tahsildaroğlu", "Bahçıvan", "Altınkılıç", "Tadım", "Peyman", "Koska", "Doğadan", "Ofçay", "Beypazarı",
      "İçim", "Özsüt", "Bolulu Hasan Usta", "Hacı Bekir", "Hafız Mustafa", "Köfteci Yusuf", "Baydöner", "Nusr-Et",
      "Keskinoğlu", "Maret", "Namet", "Polonez", "Apikoğlu", "Cumhuriyet Sucukları", "Reis Gıda", "Duru Bulgur",
      "Pastavilla", "Selva", "Söke Un", "Oba Makarna", "Filiz Makarna", "Papağan Kuruyemiş", "Kent Gıda", "Şölen"],
    alias: {
      "Ülker": ["Ulker"],
      "Koç Holding": ["Koc Holding"],
      "Şişecam": ["Sisecam"],
      "Arçelik": ["Arcelik"],
      "Türkiye İş Bankası": ["Is Bankasi", "İş Bankası"],
      "Yapı ve Kredi Bankası A.Ş.": ["Yapı Kredi", "Yapi Kredi"]
    }
  }
};

function loadPool(id, src) {
  const g = {};
  vm.createContext(g);
  const code = src.replace("typeof window!=='undefined'?window:globalThis", "G");
  vm.runInContext(code, Object.assign(g, { G: g }));
  return g.PUSULLA_POOLS[id];
}

function lowerTR(s) {
  return String(s).toLocaleLowerCase("tr-TR");
}

function serializeRow(r) {
  const year = r[2] === null || r[2] === undefined ? "null" : String(r[2]);
  return "    [" + JSON.stringify(r[0]) + "," + JSON.stringify(r[1]) + "," + year + "," +
    JSON.stringify(r[3]) + "," + r[4] + "," + r[5] + "]";
}

function processPool(id, plan) {
  const file = path.join(POOL_DIR, id + ".js");
  const src = fs.readFileSync(file, "utf8");
  const pool = loadPool(id, src);
  const before = pool.rows.length;
  const labels = new Set(pool.rows.map(r => r[0]));

  const missing = [];
  const checkNames = plan.remove.concat(plan.f16, Object.keys(plan.alias));
  for (const n of checkNames) if (!labels.has(n)) missing.push(n);

  const rem = new Set(plan.remove);
  const restoreRows = (plan.restore || []).filter(rr => !labels.has(rr[0]));
  const f16 = new Set(plan.f16);
  const removed = [];
  const kept = [];
  for (const r of pool.rows) {
    if (rem.has(r[0])) removed.push(r[0]);
    else kept.push([r[0], r[1].slice(), r[2], r[3], r[4], r[5]]);
  }

  for (const rr of restoreRows) kept.push(rr.slice(0, 1).concat([rr[1].slice()], rr.slice(2)));

  let newlyFlagged = 0;
  for (const r of kept) {
    if (f16.has(r[0])) {
      if (!(r[5] & 16)) newlyFlagged++;
      r[5] = r[5] | 16;
    }
  }

  // Alias check: an alias must not equal any label or alias already in the pool (tr-TR, case-insensitive).
  const taken = new Set();
  for (const r of kept) {
    taken.add(lowerTR(r[0]));
    for (const a of r[1]) taken.add(lowerTR(a));
  }
  let aliasAdded = 0;
  const aliasSkipped = [];
  for (const r of kept) {
    const extra = plan.alias[r[0]];
    if (!extra) continue;
    for (const a of extra) {
      const k = lowerTR(a);
      if (taken.has(k)) { if (!r[1].some(x => lowerTR(x) === k)) aliasSkipped.push(a); continue; }
      r[1].push(a);
      taken.add(k);
      aliasAdded++;
    }
  }

  const eol = src.includes("\r\n") ? "\r\n" : "\n";
  const open = "  rows: [" + eol;
  const iStart = src.indexOf(open);
  const iEnd = src.indexOf(eol + "  ]" + eol + "}");
  if (iStart < 0 || iEnd < 0) throw new Error("unexpected layout in " + id + ".js");
  const head = src.slice(0, iStart + open.length);
  const tail = src.slice(iEnd);
  const body = kept.map(serializeRow).join("," + eol);
  const out = head + body + tail;

  if (out !== src) fs.writeFileSync(file, out, "utf8");

  const after = loadPool(id, out).rows.length;
  return { id, before, after, removed, newlyFlagged, aliasAdded, aliasSkipped, missing, changed: out !== src };
}

function main() {
  const results = [];
  for (const id of Object.keys(PLAN)) results.push(processPool(id, PLAN[id]));
  for (const r of results) {
    console.log(`${r.id}: rows ${r.before} -> ${r.after}; removed ${r.removed.length}; newly flagged16 ${r.newlyFlagged}; aliases added ${r.aliasAdded}; changed=${r.changed}`);
    if (r.missing.length) console.log(`  MISSING names (check spelling): ${r.missing.join(" | ")}`);
    if (r.aliasSkipped.length) console.log(`  alias skipped (collision): ${r.aliasSkipped.join(" | ")}`);
  }
  for (const r of results) {
    if (r.removed.length) console.log(`REMOVED ${r.id}: ${r.removed.join(" | ")}`);
  }
}

main();
