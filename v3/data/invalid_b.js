(function(r){ var o = (r.PUSULLA_INVALID = r.PUSULLA_INVALID || {});

o["ankara_ilce_01"] = [
  { "aliases": ["balgat", "oran", "ayrancı", "kavaklıdere", "cebeci", "kolej", "sıhhiye", "kurtuluş"], "reason": "Bu bir Ankara semti veya mahallesidir, ilçe değildir." },
  { "aliases": ["küçükesat", "yıldız", "emek", "beşevler", "tandoğan", "demirtepe", "akdere", "abidinpaşa"], "reason": "Bu bir Ankara semtidir, ayrı bir ilçe değildir." },
  { "aliases": ["etlik", "incirli", "esertepe", "bağlum", "elvankent", "yaşamkent", "incek", "beytepe"], "reason": "Bu Ankara'da bir semt veya yerleşim bölgesidir, ilçe değildir." },
  { "aliases": ["türkkonut", "bilkent", "söğütözü", "çukurambar", "subayevleri", "hasköy", "tuzluçayır", "dikimevi"], "reason": "Bu bir Ankara mahallesi veya semtidir, ilçe değildir." },
  { "aliases": ["anıtkabir", "atakule", "mogan", "eymir", "gençlik parkı", "kuğulu park", "kocatepe"], "reason": "Bu Ankara'daki bir yapı, park veya göldür; ilçe değildir." },
  { "aliases": ["kırıkkale", "çankırı", "bolu", "eskişehir", "konya", "aksaray", "kırşehir"], "reason": "Bu Ankara'ya komşu ayrı bir ildir, Ankara ilçesi değildir." },
  { "aliases": ["üsküdar", "bakırköy", "bornova", "karşıyaka", "muratpaşa", "osmangazi", "selçuklu"], "reason": "Bu ilçe Ankara dışında başka bir ildedir." }
];

o["turk_universitesi_01"] = [
  { "aliases": ["yale", "princeton", "columbia", "berkeley", "caltech", "ucla", "nyu", "chicago üniversitesi"], "reason": "Bu ABD'deki bir üniversitedir, Türkiye üniversitesi değildir." },
  { "aliases": ["eth zürih", "heidelberg", "münih teknik", "bologna", "leiden", "uppsala", "lse", "imperial college"], "reason": "Bu Avrupa'daki bir üniversitedir, Türkiye üniversitesi değildir." },
  { "aliases": ["tokyo üniversitesi", "pekin üniversitesi", "tsinghua", "toronto üniversitesi", "mcgill", "melbourne üniversitesi"], "reason": "Bu yurt dışındaki bir üniversitedir, Türkiye üniversitesi değildir." },
  { "aliases": ["istanbul erkek lisesi", "kadıköy anadolu lisesi", "cağaloğlu anadolu lisesi", "izmir fen lisesi", "haydarpaşa lisesi", "vefa lisesi", "saint joseph", "alman lisesi"], "reason": "Bu bir lisedir (ortaöğretim kurumu), üniversite değildir." },
  { "aliases": ["tübitak", "yök", "ösym", "meb", "türk tarih kurumu", "türk dil kurumu", "aselsan"], "reason": "Bu bir kamu veya araştırma kurumudur, üniversite değildir." },
  { "aliases": ["medrese", "enderun", "köy enstitüleri", "halk eğitim", "açıköğretim lisesi", "askeri lise"], "reason": "Bu tarihi bir okul veya yaygın eğitim kurumudur, güncel üniversite değildir." },
  { "aliases": ["yks", "tyt", "ayt", "ales", "kpss", "kyk", "rektörlük", "fakülte"], "reason": "Bu bir sınav, yurt kurumu veya akademik birimdir; üniversite adı değildir." }
];

o["antik_kent_tr_01"] = [
  { "aliases": ["kartaca", "palmyra", "persepolis", "teotihuacan", "chichen itza", "angkor wat", "tikal", "stonehenge"], "reason": "Bu antik kent veya kalıntı Türkiye sınırları dışındadır." },
  { "aliases": ["sparta", "delfi", "miken", "knossos", "herculaneum", "ostia", "ninova", "uruk"], "reason": "Bu yurt dışındaki bir antik kenttir, Türkiye'de değildir." },
  { "aliases": ["keops piramidi", "giza piramitleri", "partenon", "panteon", "çin seddi", "tac mahal", "elhamra", "iskenderiye feneri"], "reason": "Bu yurt dışındaki bir yapı veya anıttır, Türkiye antik kenti değildir." },
  { "aliases": ["süleymaniye", "sultanahmet", "selimiye", "ishak paşa sarayı", "kız kulesi", "rumeli hisarı", "anadolu hisarı", "yerebatan sarnıcı"], "reason": "Bu Bizans veya Osmanlı dönemi yapısıdır, antik kent değildir." },
  { "aliases": ["ayasofya", "mevlana müzesi", "sümela manastırı", "akdamar kilisesi", "kızkalesi", "bodrum kalesi", "çanakkale şehitler abidesi"], "reason": "Bu tekil bir dini yapı, kale veya anıttır; antik kent değildir." },
  { "aliases": ["kapadokya", "abant gölü", "nemrut dağı", "peri bacaları", "ıhlara vadisi", "salda gölü", "uludağ"], "reason": "Bu doğal bir oluşum veya bölgedir, antik kent değildir." },
  { "aliases": ["izmir", "antalya", "şanlıurfa", "çanakkale", "muğla", "aydın", "denizli"], "reason": "Bu günümüzdeki bir ildir, antik kent adı değildir." }
];

o["milli_park_tr_01"] = [
  { "aliases": ["maçka parkı", "bebek parkı", "göztepe parkı", "fethi paşa korusu", "mihrabat korusu", "belgrad ormanı", "atatürk arboretumu", "florya ormanı"], "reason": "Bu bir şehir parkı, koru veya ormandır; milli park statüsünde değildir." },
  { "aliases": ["seğmenler parkı", "botanik park", "kültürpark", "kordon", "atatürk orman çiftliği", "harikalar diyarı", "göksu parkı", "mogan parkı"], "reason": "Bu bir şehir parkı veya mesire alanıdır, milli park değildir." },
  { "aliases": ["polonezköy", "ayder yaylası", "uzungöl", "ölüdeniz", "salda gölü", "kelebekler vadisi", "ıhlara vadisi", "pamukkale"], "reason": "Bu tabiat parkı veya doğal koruma alanıdır, milli park statüsünde değildir." },
  { "aliases": ["düden şelalesi", "manavgat şelalesi", "kurşunlu şelalesi", "muradiye şelalesi", "damlataş mağarası", "karain mağarası", "cennet cehennem"], "reason": "Bu bir şelale veya mağaradır, milli park değildir." },
  { "aliases": ["van gölü", "tuz gölü", "sapanca gölü", "iznik gölü", "eğirdir gölü", "bafa gölü", "çıldır gölü"], "reason": "Bu bir göldür, milli park değildir." },
  { "aliases": ["banff", "kruger", "plitvice", "torres del paine", "zion", "bryce canyon", "everglades", "sequoia"], "reason": "Bu yurt dışındaki bir milli parktır, Türkiye milli parkı değildir." },
  { "aliases": ["kakadu", "fiordland", "fuji hakone", "galapagos", "kilimanjaro milli parkı", "iguazu"], "reason": "Bu yurt dışındaki bir milli parktır, Türkiye milli parkı değildir." }
];

o["avrupa_kulubu_01"] = [
  { "aliases": ["türkiye", "italya", "ingiltere", "portekiz", "hollanda", "belçika", "hırvatistan", "uruguay"], "reason": "Bu bir ülke milli takımıdır, futbol kulübü değildir." },
  { "aliases": ["palmeiras", "santos", "sao paulo", "corinthians", "gremio", "penarol", "nacional", "colo colo"], "reason": "Bu Güney Amerika'daki bir futbol kulübüdür, Avrupa kulübü değildir." },
  { "aliases": ["al hilal", "al ittihad", "al ahli", "kashima antlers", "urawa red diamonds", "ulsan hyundai", "persepolis", "esteghlal"], "reason": "Bu Asya'daki bir futbol kulübüdür, Avrupa kulübü değildir." },
  { "aliases": ["la galaxy", "nycfc", "club america", "tigres", "monterrey", "al ahly", "zamalek", "wydad"], "reason": "Bu Amerika veya Afrika'daki bir kulüptür, Avrupa kulübü değildir." },
  { "aliases": ["anadolu efes", "vakıfbank", "eczacıbaşı", "lakers", "chicago bulls", "boston celtics", "golden state"], "reason": "Bu bir basketbol veya voleybol kulübüdür, futbol kulübü değildir." },
  { "aliases": ["şampiyonlar ligi", "süper lig", "premier lig", "la liga", "bundesliga", "serie a", "uefa", "fifa"], "reason": "Bu bir lig, turnuva veya federasyondur; futbol kulübü değildir." },
  { "aliases": ["camp nou", "santiago bernabeu", "old trafford", "san siro", "wembley", "messi", "ronaldo", "arda güler"], "reason": "Bu bir stadyum veya futbolcudur, kulüp adı değildir." }
];

o["nba_takimi_01"] = [
  { "aliases": ["galatasaray ekmas", "beşiktaş fibabanka", "pınar karşıyaka", "darüşşafaka", "türk telekom", "tofaş", "bahçeşehir koleji", "bursaspor"], "reason": "Bu bir Türkiye basketbol takımıdır, NBA takımı değildir." },
  { "aliases": ["barcelona", "cska moskova", "maccabi tel aviv", "zalgiris", "partizan", "kızılyıldız", "olimpia milano", "virtus bologna"], "reason": "Bu bir Avrupa / EuroLeague basketbol takımıdır, NBA takımı değildir." },
  { "aliases": ["vancouver grizzlies", "baltimore bullets", "charlotte bobcats", "new orleans hornets", "st louis hawks", "kansas city kings", "san diego clippers", "washington bullets"], "reason": "Bu eski veya taşınmış bir takımdır, güncel 30 NBA takımı arasında yoktur." },
  { "aliases": ["kansas city chiefs", "dallas cowboys", "new england patriots", "green bay packers", "san francisco 49ers", "philadelphia eagles", "miami dolphins"], "reason": "Bu bir NFL (Amerikan futbolu) takımıdır, NBA takımı değildir." },
  { "aliases": ["new york yankees", "los angeles dodgers", "boston red sox", "chicago cubs", "toronto maple leafs", "montreal canadiens", "new york rangers"], "reason": "Bu bir beyzbol (MLB) veya buz hokeyi (NHL) takımıdır, NBA takımı değildir." },
  { "aliases": ["las vegas aces", "new york liberty", "seattle storm", "connecticut sun", "indiana fever", "minnesota lynx"], "reason": "Bu bir WNBA (kadın basketbol) takımıdır, NBA takımı değildir." },
  { "aliases": ["michael jordan", "lebron james", "kobe bryant", "stephen curry", "alperen şengün", "fiba", "euroleague", "ncaa"], "reason": "Bu bir oyuncu veya basketbol organizasyonudur, NBA takımı değildir." }
];

o["f1_pilotu_01"] = [
  { "aliases": ["aston martin", "alpine", "haas", "sauber", "renault", "lotus", "brawn gp", "alpha tauri"], "reason": "Bu bir Formula 1 takımıdır, pilot değildir." },
  { "aliases": ["jorge lorenzo", "dani pedrosa", "casey stoner", "francesco bagnaia", "fabio quartararo", "giacomo agostini", "mick doohan", "andrea dovizioso"], "reason": "Bu bir MotoGP / motosiklet yarışçısıdır, Formula 1 pilotu değildir." },
  { "aliases": ["sebastien loeb", "sebastien ogier", "colin mcrae", "tommi makinen", "ari vatanen", "ken block", "ott tanak", "kalle rovanpera"], "reason": "Bu bir ralli (WRC) veya drift pilotudur, Formula 1 pilotu değildir." },
  { "aliases": ["dale earnhardt", "jeff gordon", "richard petty", "jimmie johnson", "kyle busch", "scott dixon", "danica patrick"], "reason": "Bu bir NASCAR veya IndyCar sürücüsüdür, Formula 1 pilotu değildir." },
  { "aliases": ["monza", "silverstone", "spa", "monako", "istanbul park", "suzuka", "interlagos", "imola"], "reason": "Bu bir yarış pistidir, Formula 1 pilotu değildir." },
  { "aliases": ["porsche", "lamborghini", "bugatti", "bmw", "audi", "toyota", "honda", "ford"], "reason": "Bu bir otomobil markasıdır, Formula 1 pilotu değildir." },
  { "aliases": ["toto wolff", "christian horner", "enzo ferrari", "adrian newey", "pit stop", "pole pozisyonu", "drs", "fia"], "reason": "Bu bir takım yöneticisi, mühendis veya F1 terimidir; pilot değildir." }
];

o["spor_ekipmani_01"] = [
  { "aliases": ["hentbol", "güreş", "atletizm", "jimnastik", "eskrim", "maraton", "kürek", "bisiklet yarışı"], "reason": "Bu bir spor dalıdır, spor ekipmanı değildir." },
  { "aliases": ["karate", "judo", "tekvando", "kickboks", "su topu", "snowboard", "buz hokeyi", "ragbi"], "reason": "Bu bir spor dalıdır, spor ekipmanı değildir." },
  { "aliases": ["kort", "ring", "pist", "havuz", "halı saha", "hipodrom", "velodrom", "minder sahası"], "reason": "Bu bir spor alanı veya tesisidir, spor ekipmanı değildir." },
  { "aliases": ["sporcu", "futbolcu", "kaleci", "kaptan", "teknik direktör", "taraftar", "masör", "fizyoterapist"], "reason": "Bu bir kişi veya görevlidir, spor ekipmanı değildir." },
  { "aliases": ["olimpiyat", "dünya kupası", "madalya", "kupa", "şampiyona", "lig", "derbi", "turnuva"], "reason": "Bu bir organizasyon veya ödüldür, spor ekipmanı değildir." },
  { "aliases": ["gol", "ofsayt", "penaltı", "faul", "korner", "smaç", "set", "raunt"], "reason": "Bu bir spor kuralı veya terimidir, ekipman değildir." },
  { "aliases": ["protein tozu", "enerji içeceği", "şemsiye", "valiz", "yastık", "sandalye"], "reason": "Bu bir takviye veya günlük eşyadır, spor ekipmanı değildir." }
];

o["bilim_insani_01"] = [
  { "aliases": ["coğrafya", "jeoloji", "psikoloji", "sosyoloji", "ekonomi", "tarih", "arkeoloji", "tıp"], "reason": "Bu bir bilim veya akademik alandır, bilim insanı değildir." },
  { "aliases": ["mozart", "beethoven", "picasso", "van gogh", "salvador dali", "frida kahlo", "rembrandt", "michelangelo"], "reason": "Bu bir ressam, heykeltıraş veya bestecidir; bilim insanı değildir." },
  { "aliases": ["shakespeare", "dostoyevski", "tolstoy", "victor hugo", "yaşar kemal", "orhan pamuk", "sabahattin ali", "nazım hikmet"], "reason": "Bu bir yazar veya şairdir, bilim insanı değildir." },
  { "aliases": ["mustafa kemal atatürk", "fatih sultan mehmet", "napolyon", "jül sezar", "büyük iskender", "cengiz han", "kanuni sultan süleyman", "abraham lincoln"], "reason": "Bu bir devlet adamı veya komutandır, bilim insanı değildir." },
  { "aliases": ["steve jobs", "bill gates", "elon musk", "jeff bezos", "mark zuckerberg", "warren buffett", "henry ford"], "reason": "Bu bir girişimci veya iş insanıdır, bilim insanı değildir." },
  { "aliases": ["sherlock holmes", "tony stark", "iron man", "dr frankenstein", "rick sanchez", "sheldon cooper", "walter white", "doc brown"], "reason": "Bu kurgusal bir karakterdir, gerçek bir bilim insanı değildir." },
  { "aliases": ["nasa", "cern", "tübitak", "nobel", "laboratuvar", "mikroskop", "teleskop"], "reason": "Bu bir kurum, ödül veya araçtır; bilim insanı değildir." }
];

o["insan_organi_01"] = [
  { "aliases": ["östrojen", "mide asidi", "lenf", "plazma", "mukus", "adrenalin", "insülin", "dopamin"], "reason": "Bu bir vücut sıvısı, salgı veya hormondur; organ değildir." },
  { "aliases": ["hücre", "dna", "rna", "kromozom", "gen", "alyuvar", "akyuvar", "trombosit"], "reason": "Bu bir hücre veya genetik yapıdır, organ değildir." },
  { "aliases": ["kanser", "astım", "migren", "ülser", "fıtık", "alerji", "zatürre", "sarılık"], "reason": "Bu bir hastalık veya tıbbi durumdur, organ değildir." },
  { "aliases": ["sindirim sistemi", "sinir sistemi", "solunum sistemi", "dolaşım sistemi", "bağışıklık sistemi", "iskelet sistemi", "boşaltım sistemi", "kas sistemi"], "reason": "Bu birden çok organdan oluşan bir vücut sistemidir, tek bir organ değildir." },
  { "aliases": ["kıkırdak", "tendon", "bağ doku", "epitel doku", "kas lifi", "yağ dokusu", "keratin"], "reason": "Bu bir doku veya biyolojik maddedir, organ değildir." },
  { "aliases": ["dirsek", "diz", "bilek", "omuz", "bel", "ense", "topuk", "avuç"], "reason": "Bu bir vücut bölgesi veya eklemdir, organ değildir." },
  { "aliases": ["saç", "tırnak", "kirpik", "kaş", "sakal", "bıyık", "nabız", "ateş"], "reason": "Bu bir dış uzantı veya yaşamsal bulgudur, organ değildir." }
];

o["degerli_tas_01"] = [
  { "aliases": ["broş", "halhal", "gerdanlık", "madalyon", "alyans", "tektaş", "kelepçe", "kol düğmesi"], "reason": "Bu bir takı veya mücevher türüdür, değerli taş veya mineral değildir." },
  { "aliases": ["cam", "plastik", "porselen", "seramik", "akrilik", "pleksi", "reçine", "fiberglas"], "reason": "Bu yapay veya işlenmiş bir malzemedir, doğal değerli taş değildir." },
  { "aliases": ["beton", "tuğla", "çimento", "asfalt", "alçıpan", "briket", "fayans", "mozaik"], "reason": "Bu bir yapı malzemesidir, değerli taş veya mineral değildir." },
  { "aliases": ["tahta", "ahşap", "kağıt", "kumaş", "deri", "kauçuk", "pamuk", "ipek"], "reason": "Bu organik veya günlük bir malzemedir, taş veya mineral değildir." },
  { "aliases": ["kriptonit", "vibranyum", "adamantiyum", "mithril", "beskar", "sonsuzluk taşı", "felsefe taşı", "ejderha camı"], "reason": "Bu kurgusal bir taş veya madendir, gerçekte yoktur." },
  { "aliases": ["paslanmaz çelik", "dökme demir", "galvaniz", "alüminyum folyo", "nikelaj", "kromaj"], "reason": "Bu bir metal alaşımı veya kaplamadır, değerli taş değildir." },
  { "aliases": ["kırmızı", "mavi", "sarı", "turuncu", "beyaz", "siyah", "bordo", "eflatun"], "reason": "Bu bir renk adıdır, değerli taş veya mineral değildir." }
];

o["takimyildiz_01"] = [
  { "aliases": ["merkür", "dünya", "uranüs", "neptün", "plüton", "ceres", "eris", "makemake"], "reason": "Bu bir gezegen veya cüce gezegendir, takımyıldız değildir." },
  { "aliases": ["titan", "europa", "ganymede", "phobos", "deimos", "io", "enceladus", "triton"], "reason": "Bu bir gezegenin doğal uydusudur, takımyıldız değildir." },
  { "aliases": ["sirius", "polaris", "kutup yıldızı", "betelgeuse", "vega", "rigel", "alfa centauri", "aldebaran"], "reason": "Bu tek bir yıldızdır, takımyıldız değildir." },
  { "aliases": ["sombrero galaksisi", "girdap galaksisi", "macellan bulutu", "kuasar", "pulsar", "süpernova", "nötron yıldızı", "beyaz cüce"], "reason": "Bu bir gökada veya kozmik gökcismidir, takımyıldız değildir." },
  { "aliases": ["halley", "meteor", "asteroit", "göktaşı", "kuyruklu yıldız", "kuiper kuşağı", "oort bulutu"], "reason": "Bu bir kuyruklu yıldız, göktaşı veya kuşaktır; takımyıldız değildir." },
  { "aliases": ["james webb", "voyager", "apollo", "sputnik", "iss", "starlink", "curiosity", "rosetta"], "reason": "Bu bir uzay aracı, uydu veya teleskoptur; takımyıldız değildir." },
  { "aliases": ["burç", "astroloji", "güneş tutulması", "ay tutulması", "kuzey ışıkları", "aurora", "gökkuşağı", "dolunay"], "reason": "Bu bir gökyüzü olayı veya kavramdır, takımyıldız adı değildir." }
];

o["turk_kebabi_01"] = [
  { "aliases": ["domates çorbası", "şehriye çorbası", "tavuk suyu çorbası", "işkembe çorbası", "kelle paça", "analı kızlı", "düğün çorbası", "brokoli çorbası"], "reason": "Bu bir çorbadır, kebap veya ana et yemeği değildir." },
  { "aliases": ["kazandibi", "tulumba", "revani", "aşure", "güllaç", "profiterol", "tiramisu", "cheesecake"], "reason": "Bu bir tatlıdır, kebap veya et yemeği değildir." },
  { "aliases": ["su böreği", "sigara böreği", "poğaça", "simit", "açma", "gözleme", "katmer", "boyoz"], "reason": "Bu bir hamur işi veya börektir, kebap ya da et yemeği değildir." },
  { "aliases": ["pirinç pilavı", "bulgur pilavı", "makarna", "spagetti", "lazanya", "erişte", "kuskus", "risotto"], "reason": "Bu bir pilav veya makarna yemeğidir, kebap ya da et yemeği değildir." },
  { "aliases": ["çoban salata", "sezar salata", "cacık", "humus", "haydari", "kısır", "rus salatası", "şakşuka"], "reason": "Bu bir salata veya mezedir, kebap ya da et yemeği değildir." },
  { "aliases": ["zeytinyağlı fasulye", "imambayıldı", "mücver", "menemen", "ıspanak", "pırasa", "enginar", "bamya"], "reason": "Bu bir sebze veya yumurta yemeğidir, kebap ya da et yemeği değildir." },
  { "aliases": ["ayran", "şalgam", "çay", "omlet", "tost", "sandviç", "patates kızartması"], "reason": "Bu bir içecek veya atıştırmalıktır, kebap ya da et yemeği değildir." }
];

o["peynir_cesidi_01"] = [
  { "aliases": ["kaymak", "krema", "süzme yoğurt", "süt tozu", "dondurma", "cacık", "sütlaç", "muhallebi"], "reason": "Bu başka bir süt ürünü veya tatlıdır, peynir çeşidi değildir." },
  { "aliases": ["salam", "sosis", "jambon", "kavurma", "füme et", "hindi füme", "kokoreç", "köfte"], "reason": "Bu bir et veya şarküteri ürünüdür, peynir değildir." },
  { "aliases": ["bal", "pekmez", "tahin", "helva", "fındık ezmesi", "fıstık ezmesi", "nutella", "marmelat"], "reason": "Bu tatlı bir kahvaltılık üründür, peynir değildir." },
  { "aliases": ["margarin", "zeytinyağı", "ayçiçek yağı", "mısır özü yağı", "hindistan cevizi yağı", "sadeyağ"], "reason": "Bu bir yemeklik yağdır, peynir değildir." },
  { "aliases": ["ekmek", "simit", "poğaça", "açma", "börek", "pide", "lavaş", "bazlama"], "reason": "Bu bir unlu mamuldür, peynir değildir." },
  { "aliases": ["yumurta", "omlet", "menemen", "domates", "salatalık", "biber", "maydanoz", "roka"], "reason": "Bu yumurta veya sebzedir, peynir çeşidi değildir." },
  { "aliases": ["ketçap", "mayonez", "hardal", "salça", "nar ekşisi", "sirke", "humus", "acuka"], "reason": "Bu bir sos veya mezedir, peynir çeşidi değildir." }
];

o["baharat_01"] = [
  { "aliases": ["tuz", "pirinç", "bulgur", "makarna", "irmik", "nişasta", "maya", "kabartma tozu"], "reason": "Bu temel bir mutfak veya tahıl malzemesidir, baharat değildir." },
  { "aliases": ["ayçiçek yağı", "margarin", "sirke", "nar ekşisi", "soya sosu", "limon suyu", "su", "süt"], "reason": "Bu bir sıvı veya yağdır, baharat değildir." },
  { "aliases": ["ketçap", "mayonez", "hardal", "barbekü sos", "pesto", "beşamel", "ranch sos", "acı sos"], "reason": "Bu hazır veya karma bir sostur, tekil baharat değildir." },
  { "aliases": ["domates", "salatalık", "soğan", "havuç", "patlıcan", "kabak", "ıspanak", "brokoli"], "reason": "Bu bir sebzedir, baharat değildir." },
  { "aliases": ["muz", "çilek", "portakal", "mandalina", "üzüm", "kiraz", "şeftali", "kayısı"], "reason": "Bu bir meyvedir, baharat değildir." },
  { "aliases": ["fındık", "fıstık", "ceviz", "badem", "kaju", "leblebi", "çekirdek", "kuru üzüm"], "reason": "Bu bir kuruyemiştir, baharat değildir." },
  { "aliases": ["mercimek", "nohut", "fasulye", "barbunya", "bezelye", "börülce", "bakla"], "reason": "Bu bir bakliyattır, baharat değildir." }
];

o["icecek_01"] = [
  { "aliases": ["cin", "tekila", "rom", "şampanya", "likör", "konyak", "brendi", "sake"], "reason": "Bu alkollü bir içecektir; soruda alkolsüz içecek istenmektedir." },
  { "aliases": ["mojito", "margarita", "martini", "sangria", "pina colada", "cosmopolitan", "negroni", "aperol spritz"], "reason": "Bu alkollü bir kokteyldir; soruda alkolsüz içecek istenmektedir." },
  { "aliases": ["tarhana", "ezogelin", "yayla çorbası", "domates çorbası", "işkembe", "tavuk suyu çorbası", "kelle paça"], "reason": "Bu bir çorbadır, içecek değildir." },
  { "aliases": ["ayçiçek yağı", "nar ekşisi", "soya sosu", "ketçap", "mayonez", "pekmez", "bal", "krema"], "reason": "Bu yemeklik sıvı, sos veya kahvaltılıktır; içecek değildir." },
  { "aliases": ["dondurma", "yoğurt", "sütlaç", "puding", "ekmek", "simit", "pasta", "çikolata"], "reason": "Bu katı veya kaşıklanan bir yiyecektir, içecek değildir." },
  { "aliases": ["bardak", "fincan", "kupa", "termos", "matara", "sürahi", "çaydanlık", "cezve"], "reason": "Bu bir içecek kabı veya demleme aracıdır, içeceğin kendisi değildir." },
  { "aliases": ["benzin", "mazot", "kolonya", "parfüm", "şampuan", "deterjan", "çamaşır suyu"], "reason": "Bu içilemeyen bir kimyasal veya temizlik sıvısıdır, içecek değildir." }
];

o["muzik_aleti_01"] = [
  { "aliases": ["mikser", "pikap", "kaset", "cd", "walkman", "radyo", "ses kartı", "subwoofer"], "reason": "Bu bir ses veya kayıt cihazıdır, müzik aleti değildir." },
  { "aliases": ["rap", "arabesk", "metal", "blues", "reggae", "techno", "folk", "opera"], "reason": "Bu bir müzik türü veya formudur, müzik aleti değildir." },
  { "aliases": ["nota", "sol anahtarı", "ritim", "melodi", "akor", "gam", "tempo", "senfoni"], "reason": "Bu bir müzik terimi veya kavramıdır, müzik aleti değildir." },
  { "aliases": ["tarkan", "sezen aksu", "barış manço", "mozart", "beethoven", "michael jackson", "freddie mercury"], "reason": "Bu bir şarkıcı veya bestecidir, müzik aleti değildir." },
  { "aliases": ["orkestra", "koro", "bando", "duman", "metallica", "queen", "beatles"], "reason": "Bu bir müzik topluluğu veya grubudur, müzik aleti değildir." },
  { "aliases": ["pena", "baget", "yay", "tel", "akort cihazı", "metronom", "nota sehpası", "kapo"], "reason": "Bu bir enstrüman aksesuarı veya parçasıdır, tek başına müzik aleti değildir." },
  { "aliases": ["spotify", "konser salonu", "stüdyo", "sahne", "albüm", "klip"], "reason": "Bu bir müzik platformu, mekân veya üründür; müzik aleti değildir." }
];

o["muzik_turu_01"] = [
  { "aliases": ["flüt", "ney", "klarnet", "ud", "kanun", "çello", "saksafon", "darbuka"], "reason": "Bu bir müzik aletidir, müzik türü değildir." },
  { "aliases": ["ajda pekkan", "ibrahim tatlıses", "müslüm gürses", "cem karaca", "teoman", "şebnem ferah", "hadise", "sertab erener"], "reason": "Bu bir sanatçıdır, müzik türü değildir." },
  { "aliases": ["michael jackson", "madonna", "queen", "beatles", "pink floyd", "eminem", "taylor swift", "coldplay"], "reason": "Bu bir şarkıcı veya müzik grubudur, müzik türü değildir." },
  { "aliases": ["spotify", "apple music", "youtube music", "soundcloud", "shazam", "deezer", "fizy", "tidal"], "reason": "Bu bir dijital müzik platformudur, müzik türü değildir." },
  { "aliases": ["mikrofon", "hoparlör", "kulaklık", "plak", "kaset", "mp3", "albüm", "konser"], "reason": "Bu bir ses ekipmanı, format veya etkinliktir; müzik türü değildir." },
  { "aliases": ["komedi", "dram", "korku", "bilim kurgu", "aksiyon", "polisiye", "belgesel", "animasyon"], "reason": "Bu bir sinema veya edebiyat türüdür, müzik türü değildir." },
  { "aliases": ["nota", "ritim", "melodi", "nakarat", "beste", "güfte", "orkestra", "koro"], "reason": "Bu bir müzik kavramı veya topluluğudur, müzik türü değildir." }
];

o["turk_muzik_grubu_01"] = [
  { "aliases": ["ajda pekkan", "sertab erener", "kenan doğulu", "mustafa sandal", "hadise", "yalın", "emre aydın", "hayko cepkin"], "reason": "Bu bir solo sanatçıdır, müzik grubu değildir." },
  { "aliases": ["ibrahim tatlıses", "müslüm gürses", "orhan gencebay", "ferdi tayfur", "neşet ertaş", "zeki müren", "ahmet kaya", "haluk levent"], "reason": "Bu bir solo sanatçıdır, müzik grubu değildir." },
  { "aliases": ["ceza", "sagopa kajmer", "ezhel", "ben fero", "gazapizm", "norm ender", "şanışer", "lvbel c5"], "reason": "Bu bir solo rap sanatçısıdır, müzik grubu değildir." },
  { "aliases": ["nirvana", "led zeppelin", "ac/dc", "guns n roses", "radiohead", "linkin park", "arctic monkeys", "rammstein"], "reason": "Bu yabancı bir müzik grubudur, Türk müzik grubu değildir." },
  { "aliases": ["bts", "blackpink", "one direction", "abba", "maroon 5", "imagine dragons", "backstreet boys", "spice girls"], "reason": "Bu yabancı bir müzik grubudur, Türk müzik grubu değildir." },
  { "aliases": ["anadolu rock", "arabesk", "pop", "rock", "rap", "türkü", "caz"], "reason": "Bu bir müzik türüdür, Türk müzik grubu değildir." },
  { "aliases": ["eurovision", "o ses türkiye", "harbiye açıkhava", "kral tv", "spotify", "altın kelebek"], "reason": "Bu bir yarışma, platform veya mekândır; müzik grubu değildir." }
];

o["klasik_besteci_01"] = [
  { "aliases": ["tarkan", "sezen aksu", "freddie mercury", "beyonce", "rihanna", "adele", "ed sheeran", "billie eilish"], "reason": "Bu bir pop veya rock sanatçısıdır, klasik müzik bestecisi değildir." },
  { "aliases": ["metallica", "queen", "beatles", "pink floyd", "nirvana", "coldplay", "duman", "mor ve ötesi"], "reason": "Bu bir modern müzik grubudur, klasik müzik bestecisi değildir." },
  { "aliases": ["leonardo da vinci", "picasso", "van gogh", "michelangelo", "salvador dali", "rembrandt", "monet", "osman hamdi bey"], "reason": "Bu bir ressam veya heykeltıraştır, klasik müzik bestecisi değildir." },
  { "aliases": ["shakespeare", "dostoyevski", "tolstoy", "goethe", "victor hugo", "sokrates", "platon", "aristoteles"], "reason": "Bu bir yazar, şair veya filozoftur; klasik müzik bestecisi değildir." },
  { "aliases": ["piyano", "keman", "çello", "flüt", "arp", "obua", "viyola", "org"], "reason": "Bu bir müzik aletidir, besteci değildir." },
  { "aliases": ["bale", "vals", "koro", "orkestra", "prelüd", "füg", "arya", "uvertür"], "reason": "Bu bir müzik formu veya topluluğudur, besteci adı değildir." },
  { "aliases": ["einstein", "newton", "tesla", "galileo", "darwin", "marie curie"], "reason": "Bu bir bilim insanıdır, klasik müzik bestecisi değildir." }
];

o["deniz_okyanus_01"] = [
  { "aliases": ["yeşilırmak", "sakarya", "seyhan", "ceyhan", "meriç", "mississippi", "ganj", "volga"], "reason": "Bu bir akarsu veya nehirdir, deniz ya da okyanus değildir." },
  { "aliases": ["sapanca gölü", "salda gölü", "eğirdir gölü", "iznik gölü", "ulubat gölü", "abant gölü", "manyas gölü", "çıldır gölü"], "reason": "Bu bir iç göldür, deniz veya okyanus değildir." },
  { "aliases": ["viktorya gölü", "superior gölü", "michigan gölü", "tanganika gölü", "como gölü", "cenevre gölü", "titicaca gölü", "aral gölü"], "reason": "Bu bir göldür, deniz veya okyanus değildir." },
  { "aliases": ["istanbul boğazı", "çanakkale boğazı", "cebelitarık boğazı", "hürmüz boğazı", "süveyş kanalı", "panama kanalı", "bering boğazı", "malakka boğazı"], "reason": "Bu bir boğaz veya kanaldır, deniz ya da okyanus değildir." },
  { "aliases": ["basra körfezi", "meksika körfezi", "izmir körfezi", "iskenderun körfezi", "saros körfezi", "bengal körfezi", "hudson körfezi"], "reason": "Bu bir körfezdir, ayrı bir deniz veya okyanus değildir." },
  { "aliases": ["asya", "avrupa", "afrika", "amerika", "güney amerika", "okyanusya", "avustralya"], "reason": "Bu bir kıta veya kara parçasıdır, deniz ya da okyanus değildir." },
  { "aliases": ["niagara şelalesi", "victoria şelalesi", "düden şelalesi", "atatürk barajı", "keban barajı", "ılısu barajı"], "reason": "Bu bir şelale veya barajdır, deniz ya da okyanus değildir." }
];

o["nehir_01"] = [
  { "aliases": ["atlas okyanusu", "hint okyanusu", "kızıldeniz", "hazar denizi", "baltık denizi", "kuzey denizi", "adriyatik denizi", "karayip denizi"], "reason": "Bu bir deniz veya okyanustur, nehir değildir." },
  { "aliases": ["beyşehir gölü", "eğirdir gölü", "salda gölü", "iznik gölü", "abant gölü", "bafa gölü", "çıldır gölü", "burdur gölü"], "reason": "Bu bir göldür, nehir değildir." },
  { "aliases": ["baykal gölü", "viktorya gölü", "superior gölü", "michigan gölü", "titicaca gölü", "como gölü", "cenevre gölü"], "reason": "Bu bir göldür, nehir değildir." },
  { "aliases": ["istanbul boğazı", "çanakkale boğazı", "süveyş kanalı", "panama kanalı", "cebelitarık", "hürmüz boğazı", "bering boğazı"], "reason": "Bu bir boğaz veya yapay kanaldır, nehir değildir." },
  { "aliases": ["niagara şelalesi", "victoria şelalesi", "iguazu şelalesi", "angel şelalesi", "düden şelalesi", "manavgat şelalesi", "muradiye şelalesi"], "reason": "Bu bir şelaledir, nehir adı değildir." },
  { "aliases": ["atatürk barajı", "keban barajı", "karakaya barajı", "hirfanlı barajı", "deriner barajı", "hoover barajı"], "reason": "Bu bir barajdır, nehir değildir." },
  { "aliases": ["everest", "ağrı dağı", "uludağ", "çukurova", "konya ovası", "toroslar", "alpler", "himalayalar"], "reason": "Bu bir dağ veya ovadır, nehir değildir." }
];

o["dag_01"] = [
  { "aliases": ["harran ovası", "amık ovası", "çarşamba ovası", "söke ovası", "haymana platosu", "cihanbeyli platosu", "obruk platosu", "bozok platosu"], "reason": "Bu bir ova veya platodur, dağ değildir." },
  { "aliases": ["tuz gölü", "beyşehir gölü", "sapanca gölü", "salda gölü", "abant gölü", "eğirdir gölü", "baykal gölü"], "reason": "Bu bir göldür, dağ değildir." },
  { "aliases": ["nil", "amazon", "dicle", "kızılırmak", "yeşilırmak", "sakarya", "tuna", "mississippi"], "reason": "Bu bir nehirdir, dağ değildir." },
  { "aliases": ["akdeniz", "ege denizi", "marmara denizi", "pasifik", "atlas okyanusu", "hint okyanusu", "kızıldeniz"], "reason": "Bu bir deniz veya okyanustur, dağ değildir." },
  { "aliases": ["büyükada", "bozcaada", "gökçeada", "girit", "rodos", "grönland", "anadolu", "gelibolu"], "reason": "Bu bir ada veya yarımadadır, dağ değildir." },
  { "aliases": ["ıhlara vadisi", "munzur vadisi", "kelebekler vadisi", "köprülü kanyon", "saklıkent kanyonu", "büyük kanyon", "valla kanyonu"], "reason": "Bu bir vadi veya kanyondur, dağ değildir." },
  { "aliases": ["sahra çölü", "gobi çölü", "kalahari çölü", "niagara şelalesi", "düden şelalesi", "kapadokya", "pamukkale"], "reason": "Bu bir çöl, şelale veya doğal bölgedir; dağ değildir." }
];

o["ada_01"] = [
  { "aliases": ["arap yarımadası", "kore yarımadası", "italya yarımadası", "kırım", "florida", "yucatan", "datça yarımadası", "bodrum yarımadası"], "reason": "Bu bir yarımadadır, dört tarafı sularla çevrili bir ada değildir." },
  { "aliases": ["kuzey amerika", "antarktika", "avustralya", "avrasya", "latin amerika", "orta doğu", "kafkasya"], "reason": "Bu bir kıta veya coğrafi bölgedir, ada değildir." },
  { "aliases": ["türkiye", "almanya", "fransa", "ispanya", "italya", "brezilya", "çin", "rusya"], "reason": "Bu anakara üzerinde yer alan bir ülkedir, ada değildir." },
  { "aliases": ["istanbul", "izmir", "antalya", "bodrum", "marmaris", "çeşme", "fethiye", "alanya"], "reason": "Bu anakaradaki bir şehir veya kıyı ilçesidir, ada değildir." },
  { "aliases": ["akdeniz", "ege denizi", "karadeniz", "marmara denizi", "pasifik", "atlas okyanusu", "kızıldeniz"], "reason": "Bu bir deniz veya okyanustur, ada değildir." },
  { "aliases": ["istanbul boğazı", "çanakkale boğazı", "cebelitarık", "izmir körfezi", "saros körfezi", "iskenderun körfezi"], "reason": "Bu bir boğaz veya körfezdir, ada değildir." },
  { "aliases": ["van gölü", "tuz gölü", "salda gölü", "everest", "ağrı dağı", "uludağ", "toroslar"], "reason": "Bu bir göl veya dağdır, ada değildir." }
];

o["antik_uygarlik_01"] = [
  { "aliases": ["portekiz", "ingiltere", "italya", "ispanya", "japonya", "güney kore", "meksika", "arjantin"], "reason": "Bu günümüzde var olan modern bir devlettir, tarihi uygarlık değildir." },
  { "aliases": ["hollanda", "belçika", "isviçre", "isveç", "norveç", "polonya", "ukrayna", "suudi arabistan"], "reason": "Bu günümüzde var olan modern bir devlettir, tarihi devlet değildir." },
  { "aliases": ["paris", "lizbon", "atina", "kahire", "tokyo", "berlin", "moskova", "bursa"], "reason": "Bu bir şehirdir, tarihi devlet veya uygarlık değildir." },
  { "aliases": ["avrupa", "okyanusya", "afrika", "amerika", "kafkasya", "mezopotamya", "balkanlar", "orta asya"], "reason": "Bu bir kıta veya coğrafi bölgedir, devlet ya da uygarlık değildir." },
  { "aliases": ["efes", "göbeklitepe", "çatalhöyük", "pompeii", "hattuşa", "troya", "bergama", "petra"], "reason": "Bu bir antik kent veya ören yeridir, devlet ya da uygarlık değildir." },
  { "aliases": ["atatürk", "fatih sultan mehmet", "kanuni", "jül sezar", "büyük iskender", "napolyon", "cengiz han", "metehan"], "reason": "Bu bir tarihi lider veya hükümdardır, devlet adı değildir." },
  { "aliases": ["taş devri", "tunç çağı", "orta çağ", "ilk çağ", "rönesans", "sanayi devrimi", "islamiyet", "hristiyanlık"], "reason": "Bu bir tarih dönemi veya dindir, tarihi devlet ya da uygarlık değildir." }
];

o["savas_antlasma_01"] = [
  { "aliases": ["büyük taarruz", "başkomutanlık meydan muharebesi", "birinci inönü", "ikinci inönü", "kütahya eskişehir", "kurtuluş savaşı", "kıbrıs barış harekatı", "preveze"], "reason": "Bu bir savaş veya askeri harekâttır, antlaşma değildir." },
  { "aliases": ["istanbulun fethi", "kosova savaşı", "niğbolu savaşı", "ankara savaşı", "çaldıran savaşı", "ridaniye", "merc-i dabık", "viyana kuşatması"], "reason": "Bu bir savaş veya kuşatmadır, antlaşma değildir." },
  { "aliases": ["birinci dünya savaşı", "ikinci dünya savaşı", "soğuk savaş", "waterloo", "stalingrad", "normandiya", "kore savaşı", "vietnam savaşı"], "reason": "Bu bir savaş veya muharebedir, antlaşma değildir." },
  { "aliases": ["erzurum kongresi", "sivas kongresi", "amasya genelgesi", "tanzimat fermanı", "ıslahat fermanı", "sened-i ittifak", "misak-ı milli", "magna carta"], "reason": "Bu bir kongre, ferman veya belgedir; devletlerarası antlaşma değildir." },
  { "aliases": ["kazım karabekir", "fevzi çakmak", "yavuz sultan selim", "yıldırım bayezid", "alparslan", "napolyon", "churchill", "hitler"], "reason": "Bu bir tarihi komutan veya liderdir, antlaşma değildir." },
  { "aliases": ["birleşmiş milletler", "nato", "avrupa birliği", "milletler cemiyeti", "unesco", "tbmm"], "reason": "Bu bir kuruluş veya meclistir, tarihi antlaşma değildir." },
  { "aliases": ["fransız ihtilali", "cumhuriyetin ilanı", "saltanatın kaldırılması", "kavimler göçü", "coğrafi keşifler", "haçlı seferleri"], "reason": "Bu bir tarihi olay veya süreçtir, antlaşma değildir." }
];

o["dunya_harikasi_01"] = [
  { "aliases": ["ağrı dağı", "uludağ", "fuji dağı", "kilimanjaro", "sahra çölü", "nil nehri", "büyük set resifi", "victoria şelalesi"], "reason": "Bu doğal bir oluşumdur, insan yapımı anıt veya dünya harikası değildir." },
  { "aliases": ["pamukkale", "peri bacaları", "salda gölü", "van gölü", "ölüdeniz", "kuzey ışıkları", "galapagos", "ha long körfezi"], "reason": "Bu bir doğa harikasıdır, insan yapımı anıt veya yapı değildir." },
  { "aliases": ["son akşam yemeği", "inci küpeli kız", "kaplumbağa terbiyecisi", "belleğin azmi", "venüsün doğuşu", "gece devriyesi", "ademin yaratılışı"], "reason": "Bu bir resim eseridir, mimari anıt veya dünya harikası değildir." },
  { "aliases": ["brezilya", "italya", "fransa", "hindistan", "japonya", "istanbul", "paris", "londra"], "reason": "Bu bir ülke veya şehirdir, tekil bir anıt veya dünya harikası değildir." },
  { "aliases": ["atlantis", "hogwarts", "mordor", "wakanda", "asgard", "narnia", "gotham"], "reason": "Bu kurgusal veya efsanevi bir yerdir, gerçek bir anıt değildir." },
  { "aliases": ["ilyada", "odysseia", "suç ve ceza", "sefiller", "yüzüklerin efendisi", "harry potter", "titanik"], "reason": "Bu bir kitap, destan veya filmdir; anıt ya da dünya harikası değildir." },
  { "aliases": ["avm", "havalimanı", "otogar", "stadyum", "apartman", "fabrika", "okul", "hastane"], "reason": "Bu genel bir yapı türüdür, ünlü bir anıt veya dünya harikası değildir." }
];

o["yapay_zeka_01"] = [
  { "aliases": ["ios", "ubuntu", "debian", "fedora", "chromeos", "harmonyos", "ms-dos", "pardus"], "reason": "Bu bir işletim sistemidir, yapay zeka modeli veya aracı değildir." },
  { "aliases": ["powerpoint", "outlook", "paint", "hesap makinesi", "vlc", "7-zip", "acrobat", "libreoffice"], "reason": "Bu klasik bir masaüstü yazılımıdır, yapay zeka modeli değildir." },
  { "aliases": ["chrome", "firefox", "safari", "edge", "opera", "brave", "internet explorer"], "reason": "Bu bir web tarayıcısıdır, yapay zeka modeli veya aracı değildir." },
  { "aliases": ["instagram", "tiktok", "youtube", "whatsapp", "telegram", "twitter", "facebook", "linkedin"], "reason": "Bu bir sosyal medya veya mesajlaşma platformudur, yapay zeka değildir." },
  { "aliases": ["python", "javascript", "java", "c++", "html", "css", "sql", "rust"], "reason": "Bu bir programlama veya işaretleme dilidir, yapay zeka modeli değildir." },
  { "aliases": ["samsung", "sony", "nvidia", "intel", "amd", "ibm", "oracle", "tesla"], "reason": "Bu bir teknoloji şirketidir, tekil bir yapay zeka modeli değildir." },
  { "aliases": ["işlemci", "ekran kartı", "ram", "ssd", "anakart", "klavye", "fare", "monitör"], "reason": "Bu bir bilgisayar donanım parçasıdır, yapay zeka aracı değildir." }
];

o["dosya_uzantisi_01"] = [
  { "aliases": ["işlemci", "ram", "ssd", "anakart", "harddisk", "usb bellek", "yazıcı", "hoparlör"], "reason": "Bu bir donanım parçasıdır, dosya formatı veya uzantısı değildir." },
  { "aliases": ["chrome", "firefox", "safari", "edge", "winamp", "skype", "photoshop", "spotify"], "reason": "Bu bir yazılım veya tarayıcıdır, dosya uzantısı değildir." },
  { "aliases": ["google", "youtube", "instagram", "whatsapp", "wikipedia", "amazon", "netflix", "github"], "reason": "Bu bir web sitesi veya uygulamadır, dosya formatı değildir." },
  { "aliases": ["http", "https", "tcp", "udp", "dns", "vpn", "wifi", "bluetooth"], "reason": "Bu bir ağ protokolü veya bağlantı teknolojisidir, dosya uzantısı değildir." },
  { "aliases": ["bit", "byte", "kilobyte", "megabyte", "gigabyte", "terabyte", "hertz", "piksel"], "reason": "Bu bir veri veya ölçüm birimidir, dosya formatı değildir." },
  { "aliases": ["ubuntu", "pardus", "klasör", "masaüstü", "geri dönüşüm kutusu", "kısayol", "virüs", "çerez"], "reason": "Bu bir işletim sistemi veya bilgisayar kavramıdır, dosya uzantısı değildir." },
  { "aliases": ["microsoft", "apple", "intel", "amd", "nvidia", "samsung", "lenovo"], "reason": "Bu bir teknoloji markasıdır, dosya formatı veya uzantısı değildir." }
];

o["bilgisayar_donanimi_01"] = [
  { "aliases": ["macos", "android", "ios", "ubuntu", "pardus", "chromeos", "ms-dos", "freebsd"], "reason": "Bu bir işletim sistemidir, fiziksel donanım parçası değildir." },
  { "aliases": ["firefox", "safari", "edge", "word", "excel", "powerpoint", "winrar", "vlc"], "reason": "Bu bir yazılım veya tarayıcıdır, donanım parçası değildir." },
  { "aliases": ["instagram", "whatsapp", "discord", "spotify", "steam", "minecraft", "valorant", "league of legends"], "reason": "Bu bir uygulama veya oyundur, bilgisayar donanımı değildir." },
  { "aliases": ["c++", "ruby", "php", "css", "sql", "swift", "kotlin", "rust"], "reason": "Bu bir programlama veya biçimlendirme dilidir, donanım değildir." },
  { "aliases": ["pdf", "mp3", "mp4", "jpg", "png", "zip", "exe", "docx"], "reason": "Bu bir dosya formatı veya uzantısıdır, donanım parçası değildir." },
  { "aliases": ["internet", "wifi", "bulut", "algoritma", "yapay zeka", "virüs", "antivirüs", "tarayıcı"], "reason": "Bu bir yazılım veya ağ kavramıdır, fiziksel donanım değildir." },
  { "aliases": ["apple", "lenovo", "asus", "hp", "dell", "msi", "acer", "casper"], "reason": "Bu bir bilgisayar markasıdır, tekil bir donanım parçası değildir." }
];

})(typeof window !== 'undefined' ? window : globalThis);
