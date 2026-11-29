// FINAL_FIX: repair of the worker passes (hayvan damage, wrong removals, over-flagging, stale question data).
// Deterministic and re-runnable. Run from anywhere: node v3/tools/fix/FINAL_FIX.js
// Prerequisite for hayvan: v3/data/pool/hayvan.js was restored with `git checkout HEAD -- ...` before the first run.
// Removal lists for hayvan come from v3/rev/agy/FINAL_FIX_sources.json (Wikidata P171+ plant/fungi, queried 2026-11-29).
var fs = require('fs'), path = require('path'), cp = require('child_process');
var V3 = path.join(__dirname, '..', '..');
var SRC = JSON.parse(fs.readFileSync(path.join(V3, 'rev', 'agy', 'FINAL_FIX_sources.json'), 'utf8'));
var BASE = SRC.baseCommit;
var OBSCURE = 16;

function parseRow(line) {
  try {
    var a = JSON.parse(line.trim().replace(/,$/, ''));
    return Array.isArray(a) && Array.isArray(a[1]) && a.length >= 6 ? a : null;
  } catch (e) { return null; }
}
function poolFile(id) { return path.join(V3, 'data', 'pool', id + '.js'); }
function headRows(id) {
  var txt = cp.execFileSync('git', ['show', BASE + ':v3/data/pool/' + id + '.js'], { cwd: V3, maxBuffer: 1 << 26 }).toString('utf8');
  return txt.split(/\r?\n/).map(parseRow).filter(Boolean);
}
// fn(rowsArray of {pre, row, line}) mutates the list; rows are written back one per line, untouched lines stay verbatim.
function editPool(id, fn) {
  var raw = fs.readFileSync(poolFile(id), 'utf8');
  var eol = raw.indexOf('\r\n') >= 0 ? '\r\n' : '\n';
  var lines = raw.split(/\r?\n/);
  var first = -1, last = -1;
  lines.forEach(function (l, i) { if (parseRow(l)) { if (first < 0) first = i; last = i; } });
  var items = [];
  for (var i = first; i <= last; i++) {
    var r = parseRow(lines[i]);
    if (!r) throw new Error(id + ': non-row line inside rows block at ' + (i + 1));
    items.push({ pre: lines[i].match(/^\s*/)[0], row: r, line: lines[i], dirty: false });
  }
  var api = {
    items: items,
    find: function (label) { return items.find(function (it) { return it.row[0] === label; }); },
    remove: function (test) { for (var k = items.length - 1; k >= 0; k--) if (test(items[k].row)) items.splice(k, 1); },
    add: function (row) { if (!api.find(row[0])) items.push({ pre: items[0].pre, row: row, line: null, dirty: true }); },
    unflag: function (test) {
      items.forEach(function (it) { if ((it.row[5] & OBSCURE) && test(it.row)) { it.row[5] &= ~OBSCURE; it.dirty = true; } });
    },
    flag: function (test) {
      items.forEach(function (it) { if (!(it.row[5] & OBSCURE) && test(it.row)) { it.row[5] |= OBSCURE; it.dirty = true; } });
    }
  };
  fn(api);
  var out = items.map(function (it, k) {
    var text = it.dirty || !it.line ? it.pre + JSON.stringify(it.row) : it.line.replace(/,\s*$/, '');
    return text + (k < items.length - 1 ? ',' : '');
  });
  var next = lines.slice(0, first).concat(out, lines.slice(last + 1)).join(eol);
  if (next !== raw) { fs.writeFileSync(poolFile(id), next); console.log('wrote ' + id); }
}
function set(s) { var o = {}; s.split('|').forEach(function (x) { o[x] = 1; }); return function (r) { return o[r[0]] === 1; }; }
function not(t) { return function (r) { return !t(r); }; }
function all() { return true; }

// ---------- 1. hayvan ----------
editPool('hayvan', function (p) {
  var drop = {};
  SRC.hayvanRemove.forEach(function (x) { drop[x[0]] = x[1]; });
  p.remove(function (r) { return drop[r[0]] === r[3]; });
  var taken = {};
  p.items.forEach(function (it) { [it.row[0]].concat(it.row[1]).forEach(function (x) { taken[x.toLocaleLowerCase('tr-TR')] = 1; }); });
  SRC.hayvanAdd.forEach(function (a) {
    if (taken[a[0].toLocaleLowerCase('tr-TR')]) return;
    p.add([a[0], a[1].filter(function (x) { return !taken[x.toLocaleLowerCase('tr-TR')]; }), null, 'm', 0, 0]);
  });
  var flags = set(SRC.hayvanObscure.join('|'));
  p.flag(flags);
});

// ---------- 2. wrongly removed rows / aliases ----------
function restore(id, labels, flagged) {
  var head = headRows(id);
  editPool(id, function (p) {
    labels.concat(flagged).forEach(function (label) {
      var h = head.find(function (r) { return r[0] === label; });
      if (!h) throw new Error(id + ': not in base: ' + label);
      var row = h.slice();
      if (flagged.indexOf(label) >= 0) row[5] |= OBSCURE;
      p.add(row);
    });
  });
}
restore('meyve', ['Ceviz', 'Badem', 'Fındık', 'Antep fıstığı', 'Kestane'], ['Kaju', 'Makadamya', 'Yer fıstığı', 'Brezilya fındığı']);
restore('icecek', [], ['Hoşaf', 'Churchill', 'Frozen']);
restore('turk_markasi', [], ['Mars Entertainment Group']);
['ankara_ilce', 'para_birimi'].forEach(function (id) {
  var head = headRows(id);
  editPool(id, function (p) {
    p.items.forEach(function (it) {
      var h = head.find(function (r) { return r[0] === it.row[0]; });
      if (!h) return;
      h[1].forEach(function (al) { if (it.row[1].indexOf(al) < 0) { it.row[1].push(al); it.dirty = true; } });
    });
  });
});

// ---------- 3. over-flagging ----------
// 3a. enumerable sets: no hidden rows
['element', 'gezegen', 'super_lig', 'ankara_ilce', 'para_birimi', 'milli_park_tr', 'turk_universitesi',
  // 3b. small curated pools of well-known items
  'insan_organi', 'bilim_insani', 'muzik_aleti', 'bilgisayar_donanimi', 'spor_ekipmani', 'klasik_besteci',
  'dunya_harikasi', 'muzik_turu'
].forEach(function (id) { editPool(id, function (p) { p.unflag(all); }); });

function unflag(id, list) { editPool(id, function (p) { p.unflag(set(list)); }); }
unflag('f1_pilotu', 'Giuseppe Farina|Alberto Ascari|Mike Hawthorn|Jack Brabham|Phil Hill|John Surtees|Denny Hulme|Jody Scheckter|Alan Jones|Keke Rosberg|Zhou Guanyu|Liam Lawson|Logan Sargeant|Isack Hadjar|Gabriel Bortoleto|Gerhard Berger|Jean Alesi|Ralf Schumacher|Mick Schumacher|Giancarlo Fisichella|Jarno Trulli|Nick Heidfeld|Eddie Irvine|Jacky Ickx|Bruce McLaren|Jules Bianchi|Kamui Kobayashi|Pastor Maldonado|Nicholas Latifi|Nikita Mazepin|Antonio Giovinazzi|Daniil Kvyat|Nyck de Vries|Heikki Kovalainen|Takuma Sato');
unflag('dosya_uzantisi', 'WEBP|BMP|TIFF|ICO|HEIC|RAW|PSD|AI|EPS|AVI|MKV|MOV|WMV|FLV|WEBM|M4V|3GP|MPEG|VOB|SRT|WAV|FLAC|AAC|OGG|WMA|M4A|MIDI|AMR|RTF|ODT|ODS|ODP|EPUB|MOBI|MD|7Z|TAR|GZ|ISO|DMG|IMG|DEB|MSI|IPA|JAR|CSS|JS|TS|PY|JAVA|CPP|CS|PHP|SQL|XML|LOG|SH|BAT|INI|CFG|DLL|SYS|BIN|DAT|DB|BAK|TMP|LNK|TORRENT|REG|OBJ|STL|DWG|TTF|OTF');
unflag('ada', 'Sedef Adası|Sivriada|Tavşan Adası|Giresun Adası|Sedir Adası|Meis|Eğriboz|Taşoz|Semadirek|Limni|Paros|Simi|Minorka|İbiza|Kapri|Elba|Cerbe|Vancouver Adası|Newfoundland|Luzon|Hainan|Sahalin|Trinidad|Barbados|Aruba|Curaçao|Oahu|Maui|Tenerife|Gran Canaria|Lanzarote|Madeira|Phuket|Long Island|Svalbard|Faroe Adaları|Man Adası|Seyşeller|Bahamalar|Singapur Adası');
unflag('dag', 'Tendürek Dağı|Küçük Ağrı Dağı|Beydağları|Tahtalı Dağı|Babadağ|Spil Dağı|Bozdağ|Honaz Dağı|Davraz Dağı|Sultan Dağları|Köroğlu Dağları|Küre Dağları|Canik Dağları|Zigana Dağı|Kop Dağı|Allahuekber Dağları|Munzur Dağları|Bingöl Dağları|Karacadağ|Nur Dağları|Yıldız Dağları|Ganos Dağı|Samanlı Dağları|Kartepe|Bolu Dağı|Yamanlar Dağı|Beşparmak Dağları|Karadağ|Lhotse|Makalu|Nanga Parbat|Eiger|Jungfrau|Zugspitze|Stromboli|Demavend Dağı|St. Helens Dağı|Mauna Loa|Kilauea|Merapi|Cotopaxi|Popocatepetl|Masa Dağı|Apalaş Dağları|Hindukuş|Pamir Dağları|Tanrı Dağları|Altay Dağları|Karakurum');
unflag('nehir', 'Bakırçay|Susurluk Çayı|Gönen Çayı|Filyos Çayı|Bartın Çayı|Harşit Çayı|Melet Irmağı|Kelkit Çayı|Kura Nehri|Zap Suyu|Botan Çayı|Batman Çayı|Karasu Nehri|Göksu Nehri|Asi Nehri|Manavgat Çayı|Köprüçay|Aksu Çayı|Dalaman Çayı|Eşen Çayı|Porsuk Çayı|Ankara Çayı|Delice Irmağı|Tunca Nehri|Arda Nehri|Zamantı Irmağı|Munzur Çayı|Dim Çayı|Lena|Amuderya|Siriderya|Colorado Nehri|Rio Grande|Yukon|Mackenzie|Hudson Nehri|Ebro|Tajo|Dinyester|Sava|Drava|Vardar|Drina|Neretva|Şeria Nehri|Murray Nehri');
unflag('degerli_tas', 'Aleksandrit|Turmalin|Güneş taşı|Malakit|Sedef|Kalsedon|Labradorit|Amazonit|Rodonit|Sodalit|Azurit|Hematit|Pirit|Flüorit|Spinel|Beril|Kedi gözü|Kaplan gözü|Aventurin|Karnelyan|Ametrin|Dumanlı kuvars|Selenit|Sultanit|Necef taşı');
unflag('deniz_okyanus', 'İyon Denizi|Tiren Denizi|Girit Denizi|İrlanda Denizi|Norveç Denizi|Barents Denizi|Beyaz Deniz|Andaman Denizi|Filipin Denizi|Cava Denizi|Timor Denizi|Tazman Denizi|Sargasso Denizi|Grönland Denizi|Hudson Körfezi|Kaliforniya Körfezi|Weddell Denizi|Ross Denizi|Biskay Körfezi|Akabe Körfezi');
unflag('spor_dali', 'kayaklı koşu|Lakros|kabaddi|sambo|akrobasi|Oryantiring|Kuzey kombine|jonglörlük|planörcülük|Airsoft|Kyokushin kaikan|Boccia|Goalball|BASE jump|yağlı güreş|pickleball|K-1|Yakın dövüş|Tekerlekli sandalye basketbolu|Wakeboard|Dans sporu|pencak silat|Hava sporları|disk golfü|Spor tırmanışı|Bouldering|Sualtı hokeyi|Eş taşıma|ofrod|Enduro motosiklet|kanyon geçişi|Bayrak futbolu|Oturarak voleybol|Tekerlekli sandalye tenisi|duatlon|sokak futbolu|Artistik paten kayma|Sualtı ragbisi|Para atletizm|Dağ koşusu|Japon dövüş sanatları|hızlı kayak|drone yarışı|pentatlon|kar voleybolu|kızaklı köpek yarışı|kayakçılık|Plaj tenisi|Arena futbolu|Su basketbolu|Para masa tenisi|Kamyon yarışı|Para tekvando|Tae Bo|raket sporları|Para atıcılık|motosiklet yarışı|Plaj basketbolu|senkronize dalma|Mini futbol|Engelli futbolu|Longboarding|halatla atlama|uzun mesafe buz pateni');
unflag('meslek', 'misyonerlik|kadı|sütanne|hatun|Seyrüseferci|boğa dövüşçüsü|Bakırcılık|astrolog|Hamal|meddah|Sarraf|hokkabaz|paleontolog|Bellboy|Matador|vakanüvis|halkbilimci|Ornitolog|sinirbilimci|biyograf|entomolog|etnograf|judocu|Klimatolog|etnolog|farmakolog|müderris|kriketçi|Kardiyolog|ortodontist|Bakicilik|Romatolog|Sismolog|Ramazan davulcusu|artistik buz patencisi|hentbolcu|onkolog|kaligraf|vatman|Komi|müneccimbaşı|yer bilimci|çekiç atıcı|kısa mesafe koşucu|kickboksçu|orta mesafe koşucusu|yüksek atlamacı|sözlükbilimci|ufolog|Türkolog|uzun atlamacı|tekvandocu|etimolog|grafolog|modern pentatloncu|hattat|aikidoka|snooker oyuncusu|bilardo oyuncusu|powerlifting sporcusu|Divan şairi|Mülki İdare Amiri|uzay bilimci|tıbbi genetikçi|atmosfer fizikçisi|malzeme fizikçisi|neyzen|Tellak|mimarbaşı|ulak');
unflag('antik_kent_tr', 'Anavarza|Telmessos|Kaunos|Tlos|Teos|Alacahöyük|Anemurium');
unflag('tarayici', 'Yaani|DuckDuckGo');
unflag('sosyal_medya', 'Douyin|Nextdoor|Facebook Reels|Houseparty');
unflag('tatli', 'Kâğıt helva|Supangle|Şöbiyet|Pelte|Mevlana şekeri|Şıllık tatlısı|Kerebiç|Bici bici|Cennet çamuru|Magnolia|Peynir şekeri|Ayçöreği|Çatal|Mesir macunu|Kürt böreği|Gelin pastası|Ağlayan pasta|Gerdan tatlısı|Peksimet|Rolo|Celebrations|Kinder Joy|Popsicle|Mentos|Halls|Smarties|Jelly Belly|Petifür|Plombir');
unflag('corba', 'Tuzlama çorbası');
unflag('kahvaltilik', 'acuka|kete|zahter|muhammara');
unflag('turk_kebabi', 'Orman kebabı|Tas kebabı|Kağıt kebabı|Tokat kebabı|Kilis tava|Haşhaş kebabı|Soğan kebabı|Simit kebabı|Manisa kebabı|Elbasan tava|İslim kebabı|Akçaabat köfte|Tekirdağ köftesi|Sultanahmet köftesi|Hasanpaşa köftesi|Dalyan köfte|Islama köfte|Tire köftesi|Kasap köfte|Küşleme');
unflag('peynir_cesidi', 'Divle obruk peyniri|Bergama tulumu|Sepet peyniri|Civil peyniri|Üçgen peynir|Tost peyniri|Keş peyniri|Kolot peyniri|Hatay sünme peyniri');
unflag('baharat', 'Mercanköşk|Aspir|Havlıcan|Damla sakızı|Meyan kökü|Limon otu');
unflag('icecek', 'Oolong çayı|Mate çayı|Flat white|Cortado|Ristretto|Dibek kahvesi|Menengiç kahvesi|Mırra|Kızılcık şerbeti|Karadut suyu|Bubble tea|Kombucha');
unflag('sebze', 'Milano lahanası|Cin biber|Kinoa|Şevketi bostan|Deniz börülcesi|Radika|Cibez|Yer elması|Kapya biber|Çarliston biber|İspir fasulyesi|Kaya koruğu');
unflag('meyve', 'Karayemiş|Kiraz eriği|Malatya kayısısı|Kuş üzümü|Bursa şeftalisi|Golden delicious elması|Yafa portakalı|Kudret narı');
editPool('turk_markasi', function (p) {
  p.unflag(not(set('Osmanlı Bankası|Rumeli Demiryolu|Chemins de Fer Ottomans d\'Anatolie|Bosphorus Gaz Corporation|Mars Entertainment Group')));
});
unflag('havayolu', 'Wizz Air UK|Wizz Air Abu Dhabi|Wizz Air Malta|Ryanair UK|Air Canada Jetz|Saudigulf|Aer Lingus Regional|Scandinavian Airlines Connect|AZALJet|Azal Avia Cargo|Southwind Airlines|VistaJet|AtlasGlobal Ukraine|Avianca Group|Qatar Amiri Flight');

// dunya_sehri: unflag by fame proxy (Wikidata sitelinks >= 70), every Turkish province name, and a short explicit list.
var ilNames = {};
headRows('tr_il').forEach(function (r) { ilNames[r[0]] = 1; });
var famousCity = set('Pisa|Cannes|Marbella|Sevastopol|Bodrum|Alanya|Fethiye|Marmaris|Kuşadası|Kerkük|Musul|Halep|Bursa');
editPool('dunya_sehri', function (p) {
  p.unflag(function (r) { return r[4] >= 70 || ilNames[r[0]] === 1 || famousCity(r); });
});

editPool('video_oyunu', function (p) {
  p.unflag(set('Championship Manager|Batman: Arkham Origins Blackgate|Slime Rancher 2|Five Nights at Freddy\'s: Into the Pit|Die Hard Arcade|NHL 15|Just Dance Now|Hearts|Age of Empires: Castle Siege|Spider-Man Unlimited|Halo: Spartan Strike|Gang Beasts|The King of Fighters 2002|The King of Fighters XIV|Fatal Fury: City of the Wolves|Real Bout Fatal Fury 2: The Newcomers|Angry Birds Fight!|Angry Birds Action!|Angry Birds Evolution|Disney Infinity 3.0|Time Crisis|Mission: Impossible – Operation Surma|Two Worlds|Worms 2: Armageddon|Worms Blast|Worms Revolution|Pizza Tycoon|Attack on Titan|Rambo|Rambo: The Video Game|Earth 2160|SSX Tricky|Turok: Evolution|The House of the Dead III|The Sims Social|Asterix|Batman|Lego Rock Band|Top Gear|Top Gear 2|Top Spin 3|Top Spin 4|Virtua Tennis 3|Virtua Fighter 4|Tomb Raider: Curse of the Sword|NBA Live 09|NBA Live 10|NBA Live 2001|Madden NFL 09|Tony Hawk: Ride|Tony Hawk\'s Pro Skater HD|Yu-Gi-Oh! Duel Links|Cars 3: Driven to Win|Cars Mater-National Championship|Chicken Run|Fight Night Round 2|Monument Valley 2|Dragon Ball Z: Budokai 3|Dragon Ball GT: Final Bout|Naruto: The Broken Bond|Naruto Shippuden: Ultimate Ninja Storm Generations|LittleBigPlanet Karting|Monster Truck Madness|Super Bomberman 5|Metal Gear Solid Mobile|Road Rash 3|Digger|DX-Ball|Cities XXL|X-Men|The Flintstones|The Addams Family|Animaniacs|Vikings: War of Clans|Imperia Online|Albion Online|Gothic II: Night of the Raven|WWF SmackDown!|World Cup USA \'94|Amnesia: The Bunker|Silent Hill: The Short Message|Age of Wonders II: Sihirbazın Tahtı|Age of Wonders III|Dead Space: Extraction|Wing Commander III: Heart of the Tiger|Sven Co-op|Raiders of the Lost Ark|The Elder Scrolls Adventures: Redguard|Warhammer 40,000: Dawn of War III|Star Trek: Armada|Armored Core 2|Primal Carnage|Mordhau|Dauntless|Verdun|Hacknet|Beholder|TrackMania Nations|Crayon Physics Deluxe|Dorfromantik|Broken Sword: The Angel of Death|Rayman Raving Rabbids: TV Party|Rabbids Go Home|Crash Team Rumble|Phantasy Star Online 2|WildStar|LawBreakers|Paragon|King\'s Bounty: Armored Princess|The Temple of Elemental Evil|Signalis|Animal Well|Blue Prince|Unicorn Overlord|One Piece Odyssey|One Piece: Pirate Warriors|One Piece: Pirate Warriors 2|Arknights: Endfield|MindsEye|Detective Pikachu Returns|Kirby\'s Dream Buffet|WarioWare: Move It!'));
});

// ---------- 4. question data: stale share labels, closed-set counts, non-sport row ----------
editPool('spor_dali', function (p) { p.remove(set('sanat')); });

var STALE = {
  super_lig_01: ['Kayserispor', 'Antalyaspor', 'Fatih Karagümrük'],
  para_birimi_01: ['Yatırım olarak gümüş'],
  spor_dali_01: ['sanat'],
  havayolu_01: ['AnadoluJet']
};
var EXPECT = { para_birimi_01: 163, pixar_01: 31 };
['q_demo.js', 'q_demo2.js'].forEach(function (f) {
  var file = path.join(V3, 'data', f), raw = fs.readFileSync(file, 'utf8');
  var next = raw.split('\n').map(function (line) {
    var m = line.match(/^(.*?\.push\()(\{.*\})(\);\s*)$/);
    if (!m) return line;
    var q = JSON.parse(m[2]);
    if (!STALE[q.id] && !EXPECT[q.id]) return line;
    if (JSON.stringify(q) !== m[2]) throw new Error(q.id + ': JSON round trip differs');
    if (EXPECT[q.id]) q.expect = EXPECT[q.id];
    if (STALE[q.id] && q.share && q.share.list) {
      q.share.list = q.share.list.filter(function (e) { return STALE[q.id].indexOf(e[0]) < 0; });
    }
    return m[1] + JSON.stringify(q) + m[3];
  }).join('\n');
  if (next !== raw) { fs.writeFileSync(file, next); console.log('wrote ' + f); }
});

// ---------- 5. a label that has a measured share (share.list) is never hidden ----------
global.window = global;
require(path.join(V3, 'data', 'q_demo.js'));
require(path.join(V3, 'data', 'q_demo2.js'));
var KEEP_HIDDEN = { Fragaria: 1 }; // Latin genus name, never shown as an example
(global.PUSULLA_QUESTIONS || []).forEach(function (q) {
  if (!q.share || !q.share.list || !fs.existsSync(poolFile(q.pool))) return;
  var listed = {};
  q.share.list.forEach(function (e) { if (!KEEP_HIDDEN[e[0]]) listed[e[0]] = 1; });
  editPool(q.pool, function (p) { p.unflag(function (r) { return listed[r[0]] === 1; }); });
});

// ---------- 6. INV_FIX: curated "invalid" aliases that now match a valid answer of the same question ----------
var INVALID_DROP = {
  kahvaltilik_01: ['pide', 'ayran'],
  nba_takimi_01: ['vancouver grizzlies', 'charlotte bobcats', 'new orleans hornets', 'washington bullets'],
  spor_ekipmani_01: ['kürek', 'snowboard'],
  bilim_insani_01: ['nobel'],
  insan_organi_01: ['kıkırdak', 'tendon', 'tırnak', 'kaş'],
  baharat_01: ['hardal'],
  deniz_okyanus_01: ['aral gölü', 'basra körfezi', 'meksika körfezi', 'bengal körfezi', 'hudson körfezi'],
  savas_antlasma_01: ['magna carta'],
  bilgisayar_donanimi_01: ['tarayıcı']
};
['invalid_a.js', 'invalid_b.js'].forEach(function (f) {
  var file = path.join(V3, 'data', f), raw = fs.readFileSync(file, 'utf8'), next = raw;
  Object.keys(INVALID_DROP).forEach(function (qid) {
    var start = next.indexOf('o["' + qid + '"]');
    if (start < 0) return;
    var end = next.indexOf('];', start);
    var block = next.slice(start, end);
    INVALID_DROP[qid].forEach(function (a) {
      var lit = JSON.stringify(a); // aliases here contain no regex metacharacters
      // string splitting instead of regex: first the "x", form, then the trailing , "x"] form
      block = block.split(lit + ', ').join('').split(lit + ',').join('').split(', ' + lit + ']').join(']').split(',' + lit + ']').join(']')
        .split(',  ' + lit + ']').join(']');
    });
    next = next.slice(0, start) + block + next.slice(end);
  });
  if (next !== raw) { fs.writeFileSync(file, next); console.log('wrote ' + f); }
});

// ---------- 7. common animals that were already missing before today (manual rows) ----------
editPool('hayvan', function (p) {
  ['Hamsi', 'Sivrisinek', 'Akrep', 'Manda', 'Katır', 'Zebra', 'Hamster', 'Kanarya', 'Alabalık', 'Levrek', 'Çipura', 'Somon',
    'Denizanası', 'Bukalemun', 'İguana', 'Sırtlan', 'Fok', 'Mors', 'Deniz atı', 'Uğur böceği', 'Çekirge', 'Ateş böceği'
  ].forEach(function (label) {
    var key = label.toLocaleLowerCase('tr-TR');
    var taken = p.items.some(function (it) {
      return [it.row[0]].concat(it.row[1]).some(function (x) { return x.toLocaleLowerCase('tr-TR') === key; });
    });
    if (!taken) p.add([label, [], null, 'm', 0, 0]);
  });
});

// ---------- 8. abbreviation collisions introduced today ----------
editPool('turk_universitesi', function (p) {
  [['Balıkesir Üniversitesi', 'BAÜ'], ['Sivas Cumhuriyet Üniversitesi', 'CÜ']].forEach(function (x) {
    var it = p.find(x[0]);
    if (it && it.row[1].indexOf(x[1]) >= 0) { it.row[1] = it.row[1].filter(function (a) { return a !== x[1]; }); it.dirty = true; }
  });
});

// ---------- 9. Turkish / KKTC towns in dunya_sehri are never hidden (Wikidata P17, see sources) ----------
var trTown = {};
(SRC.turkishCities || []).forEach(function (n) { trTown[n] = 1; });
editPool('dunya_sehri', function (p) { p.unflag(function (r) { return trTown[r[0]] === 1; }); });

// ---------- 10. sinan_yapisi: labels are share keys, restore the two measured HEAD labels ----------
editPool('sinan_yapisi', function (p) {
  [['Haseki Hürrem Sultan Hamamı', 'Hürrem Sultan Hamamı'], ['Atik Valide Nurbanu Sultan Camii', 'Eski Valide Camii']].forEach(function (x) {
    var it = p.find(x[0]);
    if (!it) return;
    it.row[1] = [x[0]].concat(it.row[1].filter(function (a) { return a !== x[1]; }));
    it.row[0] = x[1];
    it.dirty = true;
  });
});
// put the two measured entries back, taken verbatim from the base commit (no value is changed)
(function () {
  var wanted = ['Hürrem Sultan Hamamı', 'Eski Valide Camii'];
  var file = path.join(V3, 'data');
  ['q_demo.js', 'q_demo2.js'].forEach(function (f) {
    var raw = fs.readFileSync(path.join(file, f), 'utf8');
    var base = cp.execFileSync('git', ['show', BASE + ':v3/data/' + f], { cwd: V3, maxBuffer: 1 << 26 }).toString('utf8');
    function lineOf(t) { return t.split('\n').find(function (l) { return l.indexOf('"id":"sinan_yapisi_01"') >= 0; }); }
    var cur = lineOf(raw), old = lineOf(base);
    if (!cur || !old) return;
    var re = /^(.*?\.push\()(\{.*\})(\);\s*)$/;
    var m = cur.match(re), q = JSON.parse(m[2]), h = JSON.parse(old.match(re)[2]);
    // base order is preserved: the whole list equals the base list
    q.share.list = h.share.list.filter(function (e) {
      return wanted.indexOf(e[0]) >= 0 || q.share.list.some(function (c) { return c[0] === e[0]; });
    });
    var next = raw.replace(cur, function () { return m[1] + JSON.stringify(q) + m[3]; });
    if (next !== raw) { fs.writeFileSync(path.join(file, f), next); console.log('wrote ' + f); }
  });
})();
