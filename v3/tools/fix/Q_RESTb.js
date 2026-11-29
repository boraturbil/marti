// Q_RESTb: quality pass for pools f1_pilotu, spor_dali, spor_ekipmani, bilim_insani,
// klasik_besteci, meslek, muzik_aleti, muzik_turu, insan_organi.
// C_COMMON.md section 10: a) obscure rows get f |= 16 (kept, still accepted),
// c) Turkish/common aliases for English-only labels (labels never renamed),
// e) out-of-category rows removed, wrong aliases removed.
// Deterministic and idempotent (second run reports zero changes). No share values are written.
// Usage: node v3/tools/fix/Q_RESTb.js
'use strict';
const fs = require('fs');
const path = require('path');
const POOL_DIR = path.resolve(__dirname, '..', '..', 'data', 'pool');
const BIT_OBSCURE = 16;

const key = (s) => String(s).toLocaleLowerCase('tr-TR').trim();

// Well-known sports kept unflagged even when their sl is low (exempt from the sl<45 rule).
const KEEP_SPOR = new Set([
  'Padel', 'Yakartop', 'Cirit', 'Deve yarışı', 'Kokpar', 'Rafting', 'Yat yarışı', 'Yelken',
  'Petank', 'Kroket', 'Tazı yarışı', 'Halı saha futbolu', 'Futsal', 'Espor', 'Sekiz top bilardo',
  'Dokuz top bilardo', 'Bungee jumping', 'Skeleton', 'Bobsled', 'Kızak', 'Hurling',
  'Halat çekme', 'Kaykay', 'Ralli', 'Formula 1', 'Bilardo', 'Yüzme', 'Kayakla atlama',
  'Breakdance', 'Snowboarding', 'Kick boks', 'Taekwondo', 'jujutsu', 'Parkour', 'Ultimate',
  'Basque pelota', 'capoeira', 'Softbol', 'Netbol', 'Lakros', 'Bandy', 'Motokros',
]);

const SPEC = {
  f1_pilotu: {
    flag: [
      'Giuseppe Farina', 'Alberto Ascari', 'Mike Hawthorn', 'Jack Brabham', 'Phil Hill',
      'John Surtees', 'Denny Hulme', 'Jody Scheckter', 'Alan Jones', 'Keke Rosberg',
      'Ryo Hirakawa', 'Arvid Lindblad', 'Isack Hadjar', 'Gabriel Bortoleto', 'Logan Sargeant',
      'Jack Doohan', 'Liam Lawson', 'Zhou Guanyu', 'Nyck de Vries', 'Heikki Kovalainen',
      'Takuma Sato', 'Daniil Kvyat', 'Antonio Giovinazzi', 'Nikita Mazepin', 'Nicholas Latifi',
      'Pastor Maldonado', 'Kamui Kobayashi', 'Jules Bianchi', 'Bruce McLaren', 'Clay Regazzoni',
      'Carlos Reutemann', 'Jacky Ickx', 'Ronnie Peterson', 'Eddie Irvine', 'Nick Heidfeld',
      'Jarno Trulli', 'Giancarlo Fisichella', 'Mick Schumacher', 'Ralf Schumacher',
      'Gerhard Berger', 'Riccardo Patrese', 'Heinz-Harald Frentzen', 'Jean Alesi',
    ],
  },

  spor_dali: {
    // 'sanat' is the target of share.list in question spor_dali_01, so it cannot be removed here:
    // kept accepted, flagged 16, and reported for the coordinator to fix the question.
    restore: [['sanat', ['sanatsal', 'beceri', 'ustalık'], null, 'Q735', 302, 16]],
    flagRule: (r) => String(r[3]).startsWith('Q') && r[4] < 45 && !KEEP_SPOR.has(r[0]),
    flag: [
      'Bandy', 'Lakros', 'Kayaklı koşu', 'Kuzey kombine', 'Oryantiring', 'Jonglörlük',
      'Netbol', 'Kabaddi', 'Sambo', 'Akrobasi', 'Bowls', 'Ofrod', 'Baguazhang', 'Cuju',
      'Kızak hokeyi', 'Kuzey disiplini', 'Kayakçılık', 'Enduro motosiklet',
    ],
    remove: {
      'Uzay atlayışı': 'stunt/event, not a sport category member',
      'futbol sporları': 'category label, not a sport',
      'bireysel spor': 'category label, not a sport',
    },
    aliasAdd: {
      'Breakdance': ['Breakdans'],
      'Bobsled': ['Bobsleigh'],
      'Snowboarding': ['Snowboard'],
      'Bungee jumping': ['Bungee'],
      'Ultimate': ['Ultimate frizbi'],
      'Basque pelota': ['Pelota vasca'],
      'Kick boks': ['Kickboks'],
      'jujutsu': ['Ju-jitsu'],
      'Taekwondo': ['Tekvando'],
      'capoeira': ['Kapoeyra'],
      'Parkour': ['Parkur'],
      'Softbol': ['Softball'],
      'Lakros': ['Lacrosse'],
      'Netbol': ['Netball'],
      'Sutopu': ['Water polo'],
      'Motokros': ['Motocross'],
      'Ofrod': ['Off-road'],
      'Halat çekme': ['Tug of war'],
      'Paraşütle atlama': ['Skydiving'],
      'Motor sporları': ['Motorsport'],
    },
  },

  spor_ekipmani: {
    flag: [
      'Sağlık topu', 'Köpük rulo', 'El yayı', 'Karın tekerleği', 'Ağırlık sehpası',
      'Kondisyon bisikleti', 'Eliptik bisiklet', 'Kürek makinesi', 'Direnç bandı',
      'Pilates topu', 'Tekmelik', 'Dirseklik', 'Squash raketi', 'Lobut', 'Antrenman hunisi',
      'Palet', 'Kayak gözlüğü', 'Karabina', 'Magnezyum tozu',
    ],
    aliasRemove: {
      'Atlama ipi': ['İp'],
      'Kayak takımı': ['Kayak'],
      'Yüzücü gözlüğü': ['Bone'],
      'Beyzbol sopası': ['Beyzbol eldiveni'],
    },
  },

  bilim_insani: {
    flag: [
      'Nicolaus Copernicus', 'Johannes Kepler', 'Michael Faraday', 'James Clerk Maxwell',
      'Niels Bohr', 'Max Planck', 'Werner Heisenberg', 'Erwin Schrödinger', 'Richard Feynman',
      'Robert Oppenheimer', 'Enrico Fermi', 'Paul Dirac', 'Ernest Rutherford', 'Edwin Hubble',
      'Heinrich Hertz', 'André-Marie Ampère', 'Georg Simon Ohm', 'Robert Boyle', 'Robert Hooke',
      'Christiaan Huygens', 'Tycho Brahe', 'Subrahmanyan Chandrasekhar', 'Lise Meitner',
      'Roger Penrose', 'Kip Thorne', 'Michio Kaku', 'Satyendra Nath Bose', 'Geoffrey Hinton',
      'John Hopfield', 'Antoine Lavoisier', 'John Dalton', 'Linus Pauling', 'Rosalind Franklin',
      'Amedeo Avogadro', 'Fritz Haber', 'Jennifer Doudna', 'Emmanuelle Charpentier',
      'Demis Hassabis', 'Gregor Mendel', 'James Watson', 'Francis Crick', 'Robert Koch',
      'Edward Jenner', 'Hipokrat', 'Galen', 'Carl Linnaeus', 'Jane Goodall', 'Rachel Carson',
      'Jonas Salk', 'Katalin Karikó', 'Özlem Türeci', 'Gazi Yaşargil', 'Canan Dağdeviren',
      'Oktay Sinanoğlu', 'Feza Gürsey', 'Erdal İnönü', 'Feryal Özel', 'Mete Atatüre',
      'Celâl Şengör', 'Naci Görür', 'Carl Friedrich Gauss', 'Leonhard Euler', 'Bernhard Riemann',
      'Pierre de Fermat', 'Gottfried Wilhelm Leibniz', 'Srinivasa Ramanujan', 'John von Neumann',
      'Grace Hopper', 'Claude Shannon', 'Kurt Gödel', 'David Hilbert', 'Emmy Noether',
      'Katherine Johnson', 'Meryem Mirzahani', 'Biruni', 'Farabi', 'Cezeri', 'Uluğ Bey',
      'Cabir bin Hayyan', 'İbn-i Rüşd', 'İbn-i Heysem', 'Takiyüddin', 'Katip Çelebi',
    ],
  },

  klasik_besteci: {
    flag: [
      'Claudio Monteverdi', 'Henry Purcell', 'Domenico Scarlatti', 'Georg Philipp Telemann',
      'Jean-Baptiste Lully', 'Jean-Philippe Rameau', 'Arcangelo Corelli', 'Luigi Boccherini',
      'Christoph Willibald Gluck', 'Gaetano Donizetti', 'Vincenzo Bellini', 'Hector Berlioz',
      'Clara Schumann', 'Camille Saint-Saëns', 'Gabriel Fauré', 'César Franck',
      'Jacques Offenbach', 'Léo Delibes', 'Bedřich Smetana', 'Nikolai Rimski-Korsakov',
      'Aleksandr Borodin', 'Mihail Glinka', 'Anton Bruckner', 'Richard Strauss', 'Gustav Holst',
      'Isaac Albéniz', 'Manuel de Falla', 'Joaquín Rodrigo', 'Erik Satie', 'Béla Bartók',
      'Arnold Schönberg', 'Aaron Copland', 'Aram Haçaturyan', 'Astor Piazzolla', 'Philip Glass',
      'Max Richter', 'Arvo Pärt', 'John Cage', 'Ahmet Adnan Saygun', 'Ulvi Cemal Erkin',
      'Hasan Ferit Alnar', 'Necil Kazım Akses', 'Muammer Sun', 'İlhan Usmanbaş', 'Nevit Kodallı',
      'Itri',
    ],
  },

  meslek: {
    flag: [
      'kadı', 'naip', 'mandarin', 'sütanne', 'misyonerlik', 'Condottieri', 'Skald', 'Griot',
      'Hospodar', 'Somatophylakes', 'Poskim', 'Bendahara', 'Komi', 'Diener', 'Intendant',
      'Reader', 'Barback', 'Bellboy', 'Loadmaster', 'Lüterci pastör', 'Man at arms',
      'Ansiklopedistler', 'Protestan Reformcular', 'Aramiyatçı', 'Aircraft marshalling',
      'Kholmogory kemik oymacılığı', 'Eyüp oyuncakçılığı', 'müceddid', 'müzehhip', 'kutval',
      'Mohel', 'Maître d\'hôtel', 'Traiteur', 'Raf İstifleme İşlerinde Nitelik Gerektirmeyen İşlerde Çalışanlar',
      'Diez Kontu', 'Nassau-Siegen Kontu', 'Mülki İdare Amiri', 'cünd', 'falerist', 'azeb',
      'beldar', 'Makastar', 'Kassam', 'ulak', 'bazdar', 'çeribaşı', 'cuma vaizliği',
      'reisülkurra', 'mimarbaşı', 'Kürdolog', 'sahibe', 'Tavananna', 'Matagi', 'kanetataki',
      'Buşi', 'Sabuni', 'Kelamcı', 'Dâî', 'kari', 'Seyrüseferci', 'Hamal', 'Lâik okuyucu',
      'Laik kişi', 'İkameci', 'Muhtesip', 'müderris', 'mürşit', 'müneccimbaşı', 'yarıcı',
      'Lehçe Koçu', 'Asker imparator', 'Gruppenkommandeur', 'Onna-musha', 'kōdanshi',
      'jōrurikatari', 'kantor', 'Vatman', 'hidrograf', 'Tellak', 'hatun', 'Bakicilik',
      'Kıdemli okutman', 'vicar', 'chamberlain', 'Prefect', 'Ornitolog', 'herpetolog',
      'Lepidopterist', 'miriapodolog', 'araknolog', 'karsinolog', 'limnolojist', 'mikolojist',
      'taksonomist', 'etimolog', 'kinesiyolojist', 'entomolog', 'paleornitolog', 'paleontolog',
      'mikropaleontolog', 'atmosfer fizikçisi', 'akışkan dinamikçisi', 'metaleksikograf',
      'condirettore', 'astrolog', 'asurolog', 'ufolog', 'demonolog', 'bibliyoterapist',
      'etolojist', 'nöroetolojist', 'sismolog', 'klimatolog', 'su bilimcisi', 'toponimist',
      'ikonograf', 'grafolog', 'adbilimci', 'fiziki coğrafyacı', 'kültürel coğrafyacı',
      'ekonomik coğrafyacı', 'vakanüvis', 'biyograf', 'soybilimci', 'halkbilimci', 'etnograf',
      'etnolog', 'Türkolog', 'Arabist', 'sözlükbilimci', 'edebiyat kuramcısı',
      'toplumdilbilimist', 'siyaset felsefecisi', 'bilim felsefecisi', 'biyometrisyen',
      'radyokimyacı', 'tıbbi kimyager', 'farmakolog', 'osteopat', 'ortodontist', 'kardiyolog',
      'onkolog', 'romatolog', 'sinirbilimci', 'uzay bilimci', 'malzeme fizikçisi',
      'tıbbi genetikçi', 'disiplinlerarası bilimci', 'yaşam bilimci', 'akademik profesyonel',
      'yer bilimci', 'hukuk psikoloğu', 'matematiksel istatistikçi', 'landinspektør',
      'kantitatif analist', 'Kanadalı futbol oyuncusu', 'Avustralya futbolcusu',
      'ragbi ligi oyuncusu', 'sambocu', 'xiangqi oyuncusu', 'snooker oyuncusu',
      'bilardo oyuncusu', 'kriketçi', 'kriket hakemi', 'modern pentatloncu', 'hentbolcu',
      'kickboksçu', 'aikidoka', 'judocu', 'tekvandocu', 'çekiç atıcı', 'uzun atlamacı',
      'üç adım atlamacı', 'yüksek atlamacı', 'kısa mesafeli sürat patencisi',
      'kısa mesafe koşucu', 'orta mesafe koşucusu', 'Veledrom bisikletçisi',
      'cyclo-cross bisikletçi', 'yat yarışçısı', 'atletizm direktörü', 'boğa dövüşçüsü',
      'Matador', 'powerlifting sporcusu', 'akrobatik jimnastik', 'artistik buz patencisi',
      'Nazi avcısı', 'Nazi toplama kamplarındaki kadın gardiyanlar', 'Siyasi komiser',
      'Aparatçik', 'kraliyet muhafızı', 'Halk noteri', 'Sevk memuru', 'kadın edebiyatçı',
      'Sağlık adamı', 'Gönüllü Editör', 'hattat', 'kaligraf', 'Gerçek hayat süper kahramanı',
      'Hukukçu şair', 'Divan şairi', 'Ramazan davulcusu', 'neyzen', 'hanende', 'meddah',
      'hokkabaz', 'Luthier', 'kabzımal', 'saraç', 'Bakırcılık', 'Sarraf', 'Körük yapımı',
      'Bilimi halka sevdiren', 'ansiklopedist',
    ],
    remove: {
      'Kira': 'not a job (rent)',
      'İzleme': 'not a job (monitoring)',
      'kanunsuz': 'not a job (lawless person)',
      'Medya ilişkileri': 'function/field, not a job',
      'Büro idaresi': 'function/field, not a job',
      'Doğal kaynak yönetimi': 'field, not a job',
      'Medikal teknolojisi': 'field, not a job',
      'Moda tasarımı': 'field, not a job',
      'Marksoloji': 'field, not a job',
      'Veteriner tıpta uzmanlık': 'specialty, not a job title',
      'Yaşam tarzı koçluğu': 'service/field, not a job title',
      'Oyuncu koçluğu': 'service/field, not a job title',
      'İlişki koçluğu': 'service/field, not a job title',
      'Toplum Çevirmenliği': 'field, not a job title',
      'Hırvat dili ve edebiyatı': 'academic field, not a job',
      'Üreticiler': 'generic group label, not a job',
      'Şekspir filozofları': 'group label, not a job',
      'Tereyağı makinesi': 'object, not a job',
      'Zımpara taşı': 'object, not a job',
      'Korsan gemisi': 'object, not a job',
    },
    // pre-existing alias collisions (same key on two rows) resolved by dropping the weaker alias
    aliasRemove: {
      'jeolog': ['yerbilimci'],
      'futbol hakemi': ['Yan hakem'],
      'aktris': ['kadın oyuncu'],
      'dizi oyuncusu': ['aktör'],
      'dublaj sanatçısı': ['seslendirme sanatçısı'],
      'rehber': ['kılavuz'],
      'film ya da televizyon yönetmeni': ['TV yönetmeni'],
      'satıcı': ['tüccar'],
    },
    aliasAdd: {
      'Condottieri': ['Kondotyer'],
      'Prefect': ['Prefekt'],
      'chamberlain': ['Şambelan'],
      'Barback': ['Barmen yardımcısı'],
      'Tutor': ['Özel öğretmen'],
      'Webmaster': ['Web yöneticisi'],
      'broker': ['Komisyoncu'],
      'Dedektif': ['Detektif'],
      'Gig çalışanları': ['Gig işçisi'],
      'Luthier': ['Lutiye'],
    },
  },

  muzik_aleti: {
    flag: [
      'Banjo', 'Lavta', 'Kopuz', 'Rebab', 'Lir', 'Çeng', 'Koto', 'Erhu', 'Klavsen', 'Melodika',
      'Çelesta', 'Fagot', 'Pikolo', 'Sipsi', 'Okarina', 'Didgeridoo', 'Kornet', 'Vuvuzela',
      'Kazoo', 'Def', 'Bendir', 'Erbane', 'Kudüm', 'Trampet', 'Marimba', 'Metalofon', 'Cajon',
      'Kaşık', 'Kalimba', 'Handpan', 'Teremin', 'Şeykır', 'Duduk', 'Mey', 'Cümbüş', 'Santur',
      'Buzuki', 'Viyola', 'Kontrbas', 'Tanbur', 'Sitar', 'Pan flüt', 'Mızıka', 'Gayda',
    ],
    aliasAdd: {
      'Ukulele': ['Ukelele'],
      'Metalofon': ['Metalophone'],
      'Kazoo': ['Kazu'],
      'Org': ['Organ'],
    },
  },

  muzik_turu: {
    flag: [
      'Fantezi müzik', 'Özgün müzik', 'Bozlak', 'Oyun havası', 'Roman havası',
      'Saykedelik rock', 'Garage rock', 'Glam rock', 'Shoegaze', 'Emo', 'Gotik rock',
      'Power metal', 'Nu metal', 'Senfonik metal', 'Doom metal', 'Metalcore', 'Drill',
      'Neo-soul', 'Dream pop', 'Electro pop', 'Latin pop', 'Afrobeats', 'Dancehall', 'Ska',
      'Dub', 'Drum and bass', 'Chillout', 'Deep house', 'Tech house', 'Synthwave', 'Vaporwave',
      'Endüstriyel müzik', 'Hardstyle', 'Phonk', 'Oda müziği', 'Balkan müziği', 'New age',
      'Bebop', 'Rembetiko',
    ],
    aliasAdd: {
      'Alternatif rock': ['Alternatif rok'],
      'Hard rock': ['Hard rok'],
      'Soft rock': ['Soft rok'],
      'Pop rock': ['Pop rok'],
      'Folk rock': ['Folk rok'],
      'Glam rock': ['Glam rok'],
      'Thrash metal': ['Trash metal'],
      'Death metal': ['Ölüm metali'],
      'Black metal': ['Kara metal'],
      'New wave': ['Yeni dalga'],
      'Post-punk': ['Postpunk'],
      'Metalcore': ['Metal kor'],
      'Neo-soul': ['Neo soul'],
      'Reggaeton': ['Reggaetón'],
      'Dancehall': ['Dansholl'],
      'Gospel': ['Gospel müzik'],
      'Deep house': ['Dip haus'],
      'Tech house': ['Tek haus'],
      'Hardstyle': ['Hard style'],
      'Opera': ['Opera müziği'],
      'Tango': ['Tango müziği'],
      'New age': ['Yeni çağ'],
      'Bebop': ['Bibop'],
      'Nu metal': ['Nü metal'],
      'Indie rock': ['İndi rok'],
      'Synth-pop': ['Synth pop'],
      'Electro pop': ['Elektro pop'],
    },
  },

  insan_organi: {
    flag: [
      'Hipofiz bezi', 'Hipotalamus', 'Epifiz bezi', 'Amigdala', 'Hipokampus', 'Talamus',
      'Paratiroid bezi', 'Timus', 'Onikiparmak bağırsağı', 'Geniz eti', 'Üreter', 'Üretra',
      'Fallop tüpü', 'Lenf düğümü', 'Kemik iliği', 'Kıkırdak', 'Tendon', 'Bağ', 'Kornea',
      'Retina', 'Periton', 'Plevra', 'Perikard', 'Mezenter', 'Yutak', 'Bronş', 'Beyin sapı',
      'Kulak zarı', 'Sinüs',
    ],
    aliasRemove: {
      'Mide': ['Karın'],
      'Meme': ['Göğüs'],
    },
  },
};

// ---------- helpers ----------
function loadPool(id) {
  const file = path.join(POOL_DIR, id + '.js');
  const src = fs.readFileSync(file, 'utf8');
  const win = {};
  new Function('window', src)(win);
  return { file, src, pool: win.PUSULLA_POOLS[id] };
}

function rewriteRows(src, rows) {
  // Keep the file's own line endings (CRLF in most pools) and its row indentation.
  const eol = src.includes('\r\n') ? '\r\n' : '\n';
  const mo = /rows:\s*\[/.exec(src);
  if (!mo) throw new Error('rows array not found');
  const openEnd = mo.index + mo[0].length;
  const mc = [...src.matchAll(/\r?\n[ \t]*\](?=\s*\}\s*;)/g)].pop();
  if (!mc || mc.index < openEnd) throw new Error('unexpected pool file layout');
  const first = /^\r?\n([ \t]*)\[/.exec(src.slice(openEnd));
  const indent = first ? first[1] : '';
  const body = rows.map((r) => indent + JSON.stringify(r)).join(',' + eol);
  return src.slice(0, openEnd) + eol + body + src.slice(mc.index);
}

function checkCollisions(id, rows) {
  const seen = new Map();
  const problems = [];
  rows.forEach((r, i) => {
    for (const n of [r[0], ...r[1]]) {
      const k = key(n);
      if (seen.has(k) && seen.get(k) !== i) problems.push(`${id}: "${n}" collides rows ${seen.get(k)} and ${i}`);
      else seen.set(k, i);
    }
  });
  return problems;
}

// ---------- main ----------
// Labels are matched case-insensitively (tr-TR) because pool files mix capitalisation.
const report = {};
for (const id of Object.keys(SPEC)) {
  const spec = SPEC[id];
  const { file, src, pool } = loadPool(id);
  const st = { before: pool.rows.length, flagged: 0, removed: [], aliasAdded: [], aliasRemoved: [], missing: [] };
  let rows = pool.rows.map((r) => [r[0], r[1].slice(), r[2], r[3], r[4], r[5]]);
  for (const nr of spec.restore || []) {
    if (!rows.some((r) => key(r[0]) === key(nr[0]))) rows.unshift(nr.map((x) => (Array.isArray(x) ? x.slice() : x)));
  }
  const byLabel = (lab) => rows.find((r) => key(r[0]) === key(lab));

  // a) obscure flag: f = f | 16 (idempotent)
  const flagKeys = new Set((spec.flag || []).map(key));
  const labelKeys = new Set(rows.map((r) => key(r[0])));
  for (const lab of spec.flag || []) if (!labelKeys.has(key(lab))) st.missing.push('flag:' + lab);
  rows.forEach((r) => {
    const want = flagKeys.has(key(r[0])) || (spec.flagRule ? spec.flagRule(r) : false);
    if (want && (r[5] & BIT_OBSCURE) === 0) { r[5] = r[5] | BIT_OBSCURE; st.flagged++; }
  });

  // e) out-of-category removals
  for (const lab of Object.keys(spec.remove || {})) {
    const n = rows.length;
    rows = rows.filter((r) => key(r[0]) !== key(lab));
    if (rows.length < n) st.removed.push(`${lab} (${spec.remove[lab]})`);
    else st.missing.push('remove:' + lab);
  }

  // wrong or colliding aliases removed
  for (const lab of Object.keys(spec.aliasRemove || {})) {
    const row = byLabel(lab);
    if (!row) { st.missing.push('aliasRemove:' + lab); continue; }
    for (const a of spec.aliasRemove[lab]) {
      const i = row[1].findIndex((x) => key(x) === key(a));
      if (i >= 0) { row[1].splice(i, 1); st.aliasRemoved.push(`${row[0]}: ${a}`); }
    }
  }

  // c) Turkish / common aliases for English-only labels (added only if not taken in pool)
  for (const lab of Object.keys(spec.aliasAdd || {})) {
    const row = byLabel(lab);
    if (!row) { st.missing.push('aliasAdd:' + lab); continue; }
    for (const a of spec.aliasAdd[lab]) {
      const taken = rows.some((r) => key(r[0]) === key(a) || r[1].some((x) => key(x) === key(a)));
      if (!taken) { row[1].push(a); st.aliasAdded.push(`${row[0]} += ${a}`); }
    }
  }

  st.collisionsLeft = checkCollisions(id, rows);
  const out = rewriteRows(src, rows);
  if (out !== src) fs.writeFileSync(file, out, 'utf8');
  st.after = rows.length;
  st.changes = st.flagged + st.removed.length + st.aliasAdded.length + st.aliasRemoved.length;
  report[id] = st;
}

console.log(JSON.stringify(report, null, 1));
