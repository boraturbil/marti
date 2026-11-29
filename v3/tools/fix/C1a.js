// C1a: completes v3/data/pool/turk_universitesi.js from the Turkish Wikipedia
// "Türkiye'deki üniversiteler listesi" (fetched 2026-11-29; YÖK page returned 404).
// Idempotent: existing rows are kept untouched; a name is added only if its label
// and aliases are not already present (tr-TR case-insensitive).
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..', '..');
const POOL = path.join(ROOT, 'data', 'pool', 'turk_universitesi.js');
const SRC_NAME = "tr:Türkiye'deki üniversiteler listesi";

// [official name, founding year or null, extra aliases]
const OFF = [
  // Devlet
  ['Adana Alparslan Türkeş Bilim ve Teknoloji Üniversitesi', 2011],
  ['Çukurova Üniversitesi', 1973],
  ['Adıyaman Üniversitesi', 2006],
  ['Afyon Kocatepe Üniversitesi', 1992],
  ['Afyonkarahisar Sağlık Bilimleri Üniversitesi', 2018],
  ['Ağrı İbrahim Çeçen Üniversitesi', 2007],
  ['Aksaray Üniversitesi', 2006],
  ['Amasya Üniversitesi', 2006],
  ['Jandarma ve Sahil Güvenlik Akademisi', 2016],
  ['Ankara Müzik ve Güzel Sanatlar Üniversitesi', 2017],
  ['Ankara Hacı Bayram Veli Üniversitesi', 2018],
  ['Ankara Sosyal Bilimler Üniversitesi', 2013],
  ['Ankara Yıldırım Beyazıt Üniversitesi', 2010],
  ['Polis Akademisi', 1937],
  ['Akdeniz Üniversitesi', 1982],
  ['Alanya Alaaddin Keykubat Üniversitesi', 2015],
  ['Ardahan Üniversitesi', 2008],
  ['Artvin Çoruh Üniversitesi', 2007],
  ['Aydın Adnan Menderes Üniversitesi', 1992],
  ['Balıkesir Üniversitesi', 1992],
  ['Bandırma Onyedi Eylül Üniversitesi', 2015],
  ['Bartın Üniversitesi', 2008],
  ['Batman Üniversitesi', 2007],
  ['Bayburt Üniversitesi', 2008],
  ['Bilecik Şeyh Edebali Üniversitesi', 2007],
  ['Bingöl Üniversitesi', 2007],
  ['Bitlis Eren Üniversitesi', 2007],
  ['Bolu Abant İzzet Baysal Üniversitesi', 1992],
  ['Burdur Mehmet Akif Ersoy Üniversitesi', 2006],
  ['Bursa Teknik Üniversitesi', 2010],
  ['Bursa Uludağ Üniversitesi', 1975],
  ['Çanakkale Onsekiz Mart Üniversitesi', 1992],
  ['Çankırı Karatekin Üniversitesi', 2007],
  ['Hitit Üniversitesi', 2006],
  ['Pamukkale Üniversitesi', 1992],
  ['Dicle Üniversitesi', 1973],
  ['Düzce Üniversitesi', 2006],
  ['Trakya Üniversitesi', 1982],
  ['Fırat Üniversitesi', 1975],
  ['Erzincan Binali Yıldırım Üniversitesi', 2006],
  ['Erzurum Teknik Üniversitesi', 2010],
  ['Eskişehir Osmangazi Üniversitesi', 1993],
  ['Eskişehir Teknik Üniversitesi', 2018],
  ['Gaziantep Üniversitesi', 1987],
  ['Gaziantep İslam Bilim ve Teknoloji Üniversitesi', 2018],
  ['Giresun Üniversitesi', 2006],
  ['Gümüşhane Üniversitesi', 2008],
  ['Hakkari Üniversitesi', 2008],
  ['İskenderun Teknik Üniversitesi', 2015],
  ['Hatay Mustafa Kemal Üniversitesi', 1992],
  ['Iğdır Üniversitesi', 2008],
  ['Süleyman Demirel Üniversitesi', 1992],
  ['Isparta Uygulamalı Bilimler Üniversitesi', 2018],
  ['İstanbul Medeniyet Üniversitesi', 2010],
  ['İstanbul Üniversitesi-Cerrahpaşa', 2018],
  ['Milli Savunma Üniversitesi', 2016],
  ['Mimar Sinan Güzel Sanatlar Üniversitesi', 1982],
  ['Türk-Alman Üniversitesi', 2010],
  ['Türk-Japon Bilim ve Teknoloji Üniversitesi', 2017],
  ['Sağlık Bilimleri Üniversitesi', 2015],
  ['İzmir Yüksek Teknoloji Enstitüsü', 1992],
  ['İzmir Kâtip Çelebi Üniversitesi', 2010],
  ['İzmir Bakırçay Üniversitesi', 2016],
  ['İzmir Demokrasi Üniversitesi', 2016],
  ['Kahramanmaraş Sütçü İmam Üniversitesi', 1992],
  ['Kahramanmaraş İstiklal Üniversitesi', 2018],
  ['Karabük Üniversitesi', 2007],
  ['Karamanoğlu Mehmetbey Üniversitesi', 2007],
  ['Kafkas Üniversitesi', 1992],
  ['Kastamonu Üniversitesi', 2006],
  ['Abdullah Gül Üniversitesi', 2010],
  ['Erciyes Üniversitesi', 1978],
  ['Kayseri Üniversitesi', 2018],
  ['Kırıkkale Üniversitesi', 1992],
  ['Kırklareli Üniversitesi', 2007],
  ['Kırşehir Ahi Evran Üniversitesi', 2006],
  ['Kilis 7 Aralık Üniversitesi', 2007],
  ['Gebze Teknik Üniversitesi', 1992],
  ['Kocaeli Üniversitesi', 1976],
  ['Konya Teknik Üniversitesi', 2018],
  ['Necmettin Erbakan Üniversitesi', 2010],
  ['Selçuk Üniversitesi', 1975],
  ['Kütahya Dumlupınar Üniversitesi', 1992],
  ['Kütahya Sağlık Bilimleri Üniversitesi', 2018],
  ['İnönü Üniversitesi', 1975],
  ['Malatya Turgut Özal Üniversitesi', 2018],
  ['Manisa Celal Bayar Üniversitesi', 1959],
  ['Mardin Artuklu Üniversitesi', 2007],
  ['Mersin Üniversitesi', 1992],
  ['Tarsus Üniversitesi', 2018],
  ['Muğla Sıtkı Koçman Üniversitesi', 1992],
  ['Muş Alparslan Üniversitesi', 2007],
  ['Nevşehir Hacı Bektaş Veli Üniversitesi', 2007],
  ['Niğde Ömer Halisdemir Üniversitesi', 1992],
  ['Ordu Üniversitesi', 2006],
  ['Osmaniye Korkut Ata Üniversitesi', 2007],
  ['Recep Tayyip Erdoğan Üniversitesi', 2006],
  ['Sakarya Üniversitesi', 1992],
  ['Sakarya Uygulamalı Bilimler Üniversitesi', 2018],
  ['Ondokuz Mayıs Üniversitesi', 1975],
  ['Samsun Üniversitesi', 2018],
  ['Siirt Üniversitesi', 2007],
  ['Sinop Üniversitesi', 2007],
  ['Sivas Cumhuriyet Üniversitesi', 1974],
  ['Sivas Bilim ve Teknoloji Üniversitesi', 2018],
  ['Harran Üniversitesi', 1992],
  ['Şırnak Üniversitesi', 2008],
  ['Tekirdağ Namık Kemal Üniversitesi', 2006],
  ['Tokat Gaziosmanpaşa Üniversitesi', 1992],
  ['Trabzon Üniversitesi', 2018],
  ['Munzur Üniversitesi', 2008],
  ['Uşak Üniversitesi', 2006],
  ['Van Yüzüncü Yıl Üniversitesi', 1982],
  ['Yalova Üniversitesi', 2008],
  ['Yozgat Bozok Üniversitesi', 2006],
  ['Zonguldak Bülent Ecevit Üniversitesi', 1992],
  // Vakıf
  ['Ankara Bilim Üniversitesi', 2020],
  ['Ankara Medipol Üniversitesi', 2018],
  ['Atılım Üniversitesi', 1997],
  ['Başkent Üniversitesi', 1994],
  ['Çankaya Üniversitesi', 1997],
  ['Lokman Hekim Üniversitesi', 2018],
  ['Ostim Teknik Üniversitesi', 2017],
  ['TED Üniversitesi', 2009],
  ['TOBB Ekonomi ve Teknoloji Üniversitesi', 2003],
  ['Ufuk Üniversitesi', 1999],
  ['Türk Hava Kurumu Üniversitesi', 2011],
  ['Yüksek İhtisas Üniversitesi', 2013],
  ['Mudanya Üniversitesi', 2022],
  ['Alanya Üniversitesi', 2011],
  ['Antalya Belek Üniversitesi', 2015],
  ['Antalya Bilim Üniversitesi', 2010],
  ['Acıbadem Üniversitesi', 2007],
  ['Altınbaş Üniversitesi', 2008],
  ['Bahçeşehir Üniversitesi', 1998],
  ['Beykoz Üniversitesi', 2016],
  ['Bezmiâlem Vakıf Üniversitesi', 2010],
  ['Biruni Üniversitesi', 2014],
  ['Demiroğlu Bilim Üniversitesi', 2006],
  ['Doğuş Üniversitesi', 1997],
  ['Fatih Sultan Mehmet Vakıf Üniversitesi', 2010],
  ['Fenerbahçe Üniversitesi', 2016],
  ['Haliç Üniversitesi', 1998],
  ['Hasan Kalyoncu Üniversitesi', null],
  ['Işık Üniversitesi', 1996],
  ['İbn Haldun Üniversitesi', 2015],
  ['İstanbul 29 Mayıs Üniversitesi', 2010],
  ['İstanbul Arel Üniversitesi', 2007],
  ['İstanbul Atlas Üniversitesi', 2018],
  ['İstanbul Aydın Üniversitesi', 2007],
  ['İstanbul Beykent Üniversitesi', 1997],
  ['İstanbul Bilgi Üniversitesi', 1996],
  ['İstanbul Esenyurt Üniversitesi', 2013],
  ['İstanbul Galata Üniversitesi', 2019],
  ['İstanbul Gedik Üniversitesi', 2010],
  ['İstanbul Gelişim Üniversitesi', 2011],
  ['İstanbul Kent Üniversitesi', 2016],
  ['İstanbul Kültür Üniversitesi', 1997],
  ['İstanbul Medipol Üniversitesi', 2009],
  ['İstanbul Nişantaşı Üniversitesi', 2009],
  ['İstanbul Okan Üniversitesi', 1999],
  ['İstanbul Rumeli Üniversitesi', 2015],
  ['İstanbul Sabahattin Zaim Üniversitesi', 2010],
  ['İstanbul Sağlık ve Teknoloji Üniversitesi', 2018],
  ['İstanbul Ticaret Üniversitesi', 2001],
  ['İstanbul Topkapı Üniversitesi', 2016],
  ['İstanbul Yeni Yüzyıl Üniversitesi', 2009],
  ['İstinye Üniversitesi', 2015],
  ['Kadir Has Üniversitesi', 1997],
  ['Kapadokya Üniversitesi', 2017],
  ['Kocaeli Sağlık ve Teknoloji Üniversitesi', 2020],
  ['Konya Gıda ve Tarım Üniversitesi', 2013],
  ['KTO Karatay Üniversitesi', 2009],
  ['Maltepe Üniversitesi', 1997],
  ['MEF Üniversitesi', 2012],
  ['Nuh Naci Yazgan Üniversitesi', 2009],
  ['Özyeğin Üniversitesi', 2007],
  ['Piri Reis Üniversitesi', 2008],
  ['Sanko Üniversitesi', null],
  ['Toros Üniversitesi', 2009],
  ['Üsküdar Üniversitesi', 2011],
  ['Yaşar Üniversitesi', 2001],
  ['Yeditepe Üniversitesi', 1996],
  ['İzmir Ekonomi Üniversitesi', 2001],
  ['İzmir Tınaztepe Üniversitesi', 2018],
  ['Avrasya Üniversitesi', 2010],
  ['Çağ Üniversitesi', 1997],
  ['İhsan Doğramacı Bilkent Üniversitesi', 1984],
];

// Names already present under another label/alias: map to the existing label.
const EXISTING_MAP = {
  'İhsan Doğramacı Bilkent Üniversitesi': 'Bilkent Üniversitesi',
};

// Official names treated as well known (f stays 0). Everything else gets f|16 (obscure).
const KNOWN = new Set([
  'Çukurova Üniversitesi', 'Akdeniz Üniversitesi', 'Bursa Uludağ Üniversitesi', 'Erciyes Üniversitesi',
  'Selçuk Üniversitesi', 'Gaziantep Üniversitesi', 'İnönü Üniversitesi', 'Kocaeli Üniversitesi',
  'Sakarya Üniversitesi', 'Mersin Üniversitesi', 'Trakya Üniversitesi', 'Dicle Üniversitesi',
  'Fırat Üniversitesi', 'Pamukkale Üniversitesi', 'Balıkesir Üniversitesi', 'Eskişehir Osmangazi Üniversitesi',
  'Afyon Kocatepe Üniversitesi', 'Ondokuz Mayıs Üniversitesi', 'Sivas Cumhuriyet Üniversitesi',
  'Kütahya Dumlupınar Üniversitesi', 'Abdullah Gül Üniversitesi', 'Çanakkale Onsekiz Mart Üniversitesi',
  'Bolu Abant İzzet Baysal Üniversitesi', 'Hatay Mustafa Kemal Üniversitesi', 'Aydın Adnan Menderes Üniversitesi',
  'Manisa Celal Bayar Üniversitesi', 'Süleyman Demirel Üniversitesi', 'Tokat Gaziosmanpaşa Üniversitesi',
  'Milli Savunma Üniversitesi', 'Polis Akademisi', 'Jandarma ve Sahil Güvenlik Akademisi',
  'Gebze Teknik Üniversitesi', 'Erzurum Teknik Üniversitesi', 'Bursa Teknik Üniversitesi',
  'İzmir Yüksek Teknoloji Enstitüsü', 'İstanbul Medeniyet Üniversitesi', 'İstanbul Üniversitesi-Cerrahpaşa',
  'Mimar Sinan Güzel Sanatlar Üniversitesi', 'Kırıkkale Üniversitesi', 'Niğde Ömer Halisdemir Üniversitesi',
  'Harran Üniversitesi', 'Van Yüzüncü Yıl Üniversitesi', 'Muğla Sıtkı Koçman Üniversitesi',
  'Necmettin Erbakan Üniversitesi', 'Recep Tayyip Erdoğan Üniversitesi', 'Bahçeşehir Üniversitesi',
  'Başkent Üniversitesi', 'Işık Üniversitesi', 'Haliç Üniversitesi', 'Kadir Has Üniversitesi',
  'Maltepe Üniversitesi', 'Fenerbahçe Üniversitesi', 'Yeditepe Üniversitesi', 'Özyeğin Üniversitesi',
  'Acıbadem Üniversitesi', 'Atılım Üniversitesi', 'Çankaya Üniversitesi', 'TOBB Ekonomi ve Teknoloji Üniversitesi',
  'Ufuk Üniversitesi', 'MEF Üniversitesi', 'İzmir Ekonomi Üniversitesi', 'Doğuş Üniversitesi',
  'Antalya Bilim Üniversitesi', 'Altınbaş Üniversitesi', 'TED Üniversitesi', 'Ankara Medipol Üniversitesi',
  'Biruni Üniversitesi', 'Piri Reis Üniversitesi', 'İbn Haldun Üniversitesi', 'Yaşar Üniversitesi',
  'İstanbul Medipol Üniversitesi', 'İstanbul Okan Üniversitesi', 'İstanbul Gelişim Üniversitesi',
  'İstanbul Kültür Üniversitesi', 'İstanbul Aydın Üniversitesi', 'İstanbul Bilgi Üniversitesi',
  'İstanbul Beykent Üniversitesi', 'Beykoz Üniversitesi', 'Fatih Sultan Mehmet Vakıf Üniversitesi',
  'Ostim Teknik Üniversitesi', 'Üsküdar Üniversitesi', 'Hasan Kalyoncu Üniversitesi',
]);

// Abbreviations players type (added only if free of collisions).
const ABBR = {
  'Bahçeşehir Üniversitesi': ['BAU'],
  'İzmir Demokrasi Üniversitesi': ['İDÜ', 'IDU'],
  'Kocaeli Üniversitesi': ['KOÜ'],
  'Sakarya Üniversitesi': ['SAÜ'],
  'Bursa Uludağ Üniversitesi': ['UÜ'],
  'Çukurova Üniversitesi': ['ÇÜ'],
  'Dicle Üniversitesi': ['DÜ'],
  'Fırat Üniversitesi': ['FÜ'],
  'Erciyes Üniversitesi': ['ERÜ'],
  'Selçuk Üniversitesi': ['SÜ'],
  'Trakya Üniversitesi': ['TÜ'],
  'Niğde Ömer Halisdemir Üniversitesi': ['NÖHÜ'],
  'Pamukkale Üniversitesi': ['PAÜ'],
  'Ondokuz Mayıs Üniversitesi': ['OMÜ'],
  'Süleyman Demirel Üniversitesi': ['SDÜ'],
  'Bolu Abant İzzet Baysal Üniversitesi': ['AİBÜ'],
  'Gaziantep Üniversitesi': ['GAÜN'],
  'Fenerbahçe Üniversitesi': ['FBÜ'],
  'İstanbul Medeniyet Üniversitesi': ['İMÜ'],
  'Balıkesir Üniversitesi': ['BAÜ'],
  'Aydın Adnan Menderes Üniversitesi': ['ADÜ'],
  'Çanakkale Onsekiz Mart Üniversitesi': ['ÇOMÜ'],
  'Zonguldak Bülent Ecevit Üniversitesi': ['BEÜ'],
  'Kırıkkale Üniversitesi': ['KKÜ'],
  'Karabük Üniversitesi': ['KBÜ'],
  'Kastamonu Üniversitesi': ['KÜ'],
  'Necmettin Erbakan Üniversitesi': ['NEÜ'],
  'Recep Tayyip Erdoğan Üniversitesi': ['RTEÜ'],
  'Erzincan Binali Yıldırım Üniversitesi': ['EBYÜ'],
  'Harran Üniversitesi': ['HRÜ'],
  'Eskişehir Osmangazi Üniversitesi': ['ESOGÜ'],
  'Ankara Yıldırım Beyazıt Üniversitesi': ['AYBÜ'],
  'Muğla Sıtkı Koçman Üniversitesi': ['MSKÜ'],
  'Sivas Cumhuriyet Üniversitesi': ['CÜ'],
  'Tekirdağ Namık Kemal Üniversitesi': ['NKÜ'],
  'Osmaniye Korkut Ata Üniversitesi': ['OKÜ'],
  'Yozgat Bozok Üniversitesi': ['BOÜ'],
  'Milli Savunma Üniversitesi': ['MSÜ'],
  'TOBB Ekonomi ve Teknoloji Üniversitesi': ['TOBB ETÜ'],
  'Atılım Üniversitesi': ['ATÜ'],
  'Hasan Kalyoncu Üniversitesi': ['HKÜ'],
  'İstanbul Gelişim Üniversitesi': ['İGÜ'],
  'İstanbul Kültür Üniversitesi': ['İKÜ'],
  'İstanbul Aydın Üniversitesi': ['İAÜ'],
  'İzmir Ekonomi Üniversitesi': ['İEÜ'],
  'İzmir Kâtip Çelebi Üniversitesi': ['İKÇÜ'],
  'Bursa Teknik Üniversitesi': ['BTÜ'],
  'Gebze Teknik Üniversitesi': ['GTÜ'],
  'Eskişehir Teknik Üniversitesi': ['ESTÜ'],
  'Karamanoğlu Mehmetbey Üniversitesi': ['KMÜ'],
  'Antalya Bilim Üniversitesi': ['ABÜ'],
  'Kocaeli Sağlık ve Teknoloji Üniversitesi': [],
  'Ankara Bilim Üniversitesi': [],
  'Sağlık Bilimleri Üniversitesi': [],
  'Kadir Has Üniversitesi': [],
};
// Short names players type that are not derived by the rule above.
const EXTRA = {
  'İzmir Demokrasi Üniversitesi': ['Demokrasi', 'Demokrasi Üniversitesi'],
  'Bahçeşehir Üniversitesi': ['Bahçeşehir Üniversitesi'.replace(' Üniversitesi', '')],
};

const trLower = (s) => s.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase();
const asciiFold = (s) => s
  .replace(/ç/g, 'c').replace(/Ç/g, 'C').replace(/ğ/g, 'g').replace(/Ğ/g, 'G')
  .replace(/ı/g, 'i').replace(/İ/g, 'I').replace(/ö/g, 'o').replace(/Ö/g, 'O')
  .replace(/ş/g, 's').replace(/Ş/g, 'S').replace(/ü/g, 'u').replace(/Ü/g, 'U')
  .replace(/â/g, 'a').replace(/Â/g, 'A').replace(/î/g, 'i').replace(/û/g, 'u');

// Load the current pool data (IIFE writes to window.PUSULLA_POOLS).
const src = fs.readFileSync(POOL, 'utf8');
const sandbox = {};
sandbox.window = sandbox;
vm.runInNewContext(src, sandbox);
const pool = sandbox.PUSULLA_POOLS.turk_universitesi;
const rows = pool.rows.map((r) => r.slice());

// Index of every label and alias currently taken.
const taken = new Map(); // trLower(text) -> label owner
const labelOf = new Set();
for (const r of rows) {
  labelOf.add(trLower(r[0]));
  taken.set(trLower(r[0]), r[0]);
  for (const a of r[1]) taken.set(trLower(a), r[0]);
}

const added = [];
const skipped = [];
const aliasDropped = [];
const addAlias = (rowLabel, aliasList, text) => {
  const key = trLower(text);
  if (!text || text === rowLabel) return;
  if (taken.has(key)) {
    if (taken.get(key) !== rowLabel) aliasDropped.push(`${text} -> ${rowLabel} (taken by ${taken.get(key)})`);
    return;
  }
  taken.set(key, rowLabel);
  aliasList.push(text);
};

for (const [name, year] of OFF) {
  if (EXISTING_MAP[name]) {
    const row = rows.find((r) => r[0] === EXISTING_MAP[name]);
    if (row) addAlias(row[0], row[1], name);
    skipped.push(`${name} -> alias of ${EXISTING_MAP[name]}`);
    continue;
  }
  if (labelOf.has(trLower(name))) { skipped.push(`${name} (exists)`); continue; }

  const aliases = [];
  const short = name.replace(/ Üniversitesi$/, '').replace(/ Vakıf Üniversitesi$/, '');
  const shortOk = short !== name && short.length > 2;
  // Short form without suffix; also a form with " Üni".
  if (shortOk) {
    addAlias(name, aliases, short);
    addAlias(name, aliases, short + ' Üni');
  }
  for (const ab of (ABBR[name] || [])) addAlias(name, aliases, ab);
  for (const ex of (EXTRA[name] || [])) addAlias(name, aliases, ex);
  addAlias(name, aliases, asciiFold(name));
  if (shortOk) addAlias(name, aliases, asciiFold(short));

  const kn = KNOWN.has(name);
  const row = [name, aliases, year, SRC_NAME.startsWith('tr:') ? SRC_NAME : 'm', 0, kn ? 0 : 16];
  rows.push(row);
  labelOf.add(trLower(name));
  taken.set(trLower(name), name);
  added.push(name);
}

// Extra aliases also apply to rows that already existed before this run.
for (const [label, extras] of Object.entries(EXTRA)) {
  const row = rows.find((r) => r[0] === label);
  if (!row) continue;
  for (const ex of extras) addAlias(label, row[1], ex);
}

// Write back: keep the file header and footer, replace only the rows array.
const head = src.slice(0, src.indexOf('rows:[') + 'rows:['.length);
const footIdx = src.lastIndexOf('\n]};');
if (footIdx < 0) throw new Error('footer not found');
const foot = src.slice(footIdx);
const body = rows.map((r) => JSON.stringify(r)).join(',\n');
const out = head + '\n' + body + foot;
fs.writeFileSync(POOL, out, 'utf8');

const obscure = rows.filter((r) => (r[5] & 16) === 16).length;
console.log(`rows before=${pool.rows.length} after=${rows.length} added=${added.length} skipped=${skipped.length}`);
console.log(`obscure flagged (f&16) total=${obscure}`);
console.log(`alias collisions dropped=${aliasDropped.length}`);
if (aliasDropped.length) console.log(aliasDropped.join('\n'));
console.log(`skipped: ${skipped.join(' | ')}`);
