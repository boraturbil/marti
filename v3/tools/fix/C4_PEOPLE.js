'use strict';
// C4_PEOPLE completeness pass (deterministic, idempotent)
// Owned pools: f1_pilotu, spor_dali, spor_ekipmani, bilim_insani, klasik_besteci, cumhurbaskani, savas_antlasma

const fs = require('fs');
const path = require('path');
const matcher = require('../../matcher.js');

const POOL_DIR = path.join(__dirname, '..', '..', 'data', 'pool');
const nf = (s) => matcher.normFold(s || '');
const GENERIC = new Set(['sehir', 'sarki', 'film', 'dizi', 'oyun', 'dil', 'ulke', 'adam', 'kral', 'sultan', 'bey', 'pasa', 'han', 'sah']);

const SPECS = {
  cumhurbaskani: {
    expect: 12,
    enrichAliases: {
      'Ahmet Necdet Sezer': ['Necdet Sezer']
    },
    remove: [],
    add: []
  },

  f1_pilotu: {
    enrichAliases: {
      'Carlos Sainz': ['Carlos Sainz Jr.', 'Carlos Sainz Jr'],
      'Sergio Pérez': ['Checo']
    },
    stripAliases: {
      'Bruce McLaren': ['McLaren']
    },
    remove: [],
    add: [
      // All remaining World Drivers' Champions (1950-2026)
      ['Giuseppe Farina', ['Nino Farina', 'Farina'], null],
      ['Alberto Ascari', ['Ascari'], null],
      ['Mike Hawthorn', ['Hawthorn'], null],
      ['Jack Brabham', ['Brabham'], null],
      ['Phil Hill', [], null],
      ['Graham Hill', [], null],
      ['Jim Clark', ['Clark'], null],
      ['John Surtees', ['Surtees'], null],
      ['Denny Hulme', ['Hulme'], null],
      ['Jackie Stewart', ['Stewart'], null],
      ['Jochen Rindt', ['Rindt'], null],
      ['Emerson Fittipaldi', ['Fittipaldi'], null],
      ['James Hunt', ['Hunt'], null],
      ['Mario Andretti', ['Andretti'], null],
      ['Jody Scheckter', ['Scheckter'], null],
      ['Alan Jones', ['Jones'], null],
      ['Nelson Piquet', ['Piquet'], null],
      ['Keke Rosberg', [], null],
      ['Nigel Mansell', ['Mansell'], null],
      ['Damon Hill', [], null],
      ['Jacques Villeneuve', [], null],
      ['Andrea Kimi Antonelli', ['Kimi Antonelli', 'Antonelli'], null],
      // All remaining 2024-2026 grid drivers (incl. Cadillac 2026 & subs)
      ['Oscar Piastri', ['Piastri'], null],
      ['Valtteri Bottas', ['Bottas'], null],
      ['Pierre Gasly', ['Gasly'], null],
      ['Nico Hülkenberg', ['Hülkenberg'], null],
      ['Yuki Tsunoda', ['Tsunoda'], null],
      ['Lance Stroll', ['Stroll'], null],
      ['Esteban Ocon', ['Ocon'], null],
      ['Kevin Magnussen', ['Magnussen'], null],
      ['Alexander Albon', ['Alex Albon', 'Albon'], null],
      ['Daniel Ricciardo', ['Ricciardo'], null],
      ['Oliver Bearman', ['Ollie Bearman', 'Bearman'], null],
      ['Franco Colapinto', ['Colapinto'], null],
      ['Zhou Guanyu', ['Guanyu Zhou', 'Zhou'], null],
      ['Liam Lawson', ['Lawson'], null],
      ['Logan Sargeant', ['Sargeant'], null],
      ['Jack Doohan', ['Doohan'], null],
      ['Isack Hadjar', ['Hadjar'], null],
      ['Gabriel Bortoleto', ['Bortoleto'], null],
      ['Arvid Lindblad', ['Lindblad'], null],
      ['Ryo Hirakawa', ['Hirakawa'], null],
      // Famous past drivers
      ['Stirling Moss', ['Moss'], null],
      ['Gilles Villeneuve', [], null],
      ['Rubens Barrichello', ['Barrichello'], null],
      ['Felipe Massa', ['Massa'], null],
      ['David Coulthard', ['Coulthard'], null],
      ['Mark Webber', ['Webber'], null],
      ['Juan Pablo Montoya', ['Montoya'], null],
      ['Gerhard Berger', ['Berger'], null],
      ['Jean Alesi', ['Alesi'], null],
      ['Ralf Schumacher', [], null],
      ['Mick Schumacher', [], null],
      ['Robert Kubica', ['Kubica'], null],
      ['Romain Grosjean', ['Grosjean'], null],
      ['Giancarlo Fisichella', ['Fisichella'], null],
      ['Jarno Trulli', ['Trulli'], null],
      ['Nick Heidfeld', ['Heidfeld'], null],
      ['Eddie Irvine', ['Irvine'], null],
      ['Heinz-Harald Frentzen', ['Frentzen'], null],
      ['Ronnie Peterson', ['Peterson'], null],
      ['Jacky Ickx', ['Ickx'], null],
      ['Bruce McLaren', [], null],
      ['Clay Regazzoni', ['Regazzoni'], null],
      ['Carlos Reutemann', ['Reutemann'], null],
      ['Riccardo Patrese', ['Patrese'], null],
      ['Jules Bianchi', ['Bianchi'], null],
      ['Kamui Kobayashi', ['Kobayashi'], null],
      ['Pastor Maldonado', ['Maldonado'], null],
      ['Nicholas Latifi', ['Latifi'], null],
      ['Nikita Mazepin', ['Mazepin'], null],
      ['Antonio Giovinazzi', ['Giovinazzi'], null],
      ['Daniil Kvyat', ['Kvyat'], null],
      ['Nyck de Vries', ['De Vries'], null],
      ['Heikki Kovalainen', ['Kovalainen'], null],
      ['Takuma Sato', ['Sato'], null]
    ]
  },

  savas_antlasma: {
    enrichAliases: {
      'Lozan Antlaşması': ['Lausanne', 'Lausanne Antlaşması'],
      'Sevr Antlaşması': ['Sèvres Antlaşması', 'Sevres'],
      'Montrö Boğazlar Sözleşmesi': ['Montreux', 'Montrö Antlaşması'],
      'Versay Antlaşması': ['Versailles'],
      'Kadeş Antlaşması': ['Kadesh', 'Kadeş Barış Antlaşması'],
      'Berlin Antlaşması': ['Berlin']
    },
    remove: [],
    add: [
      // Turkish / Ottoman / Republican history treaties (year = signing)
      ['Edirne-Segedin Antlaşması', ['Edirne Segedin', 'Segedin Antlaşması'], 1444],
      ['İstanbul Antlaşması (1533)', ['İbrahim Paşa Antlaşması', '1533 İstanbul Antlaşması'], 1533],
      ['Amasya Antlaşması', ['Amasya'], 1555],
      ['Ferhat Paşa Antlaşması', ['Ferhat Paşa'], 1590],
      ['Zitvatorok Antlaşması', ['Zitvatorok'], 1606],
      ['Nasuh Paşa Antlaşması', ['Nasuh Paşa'], 1612],
      ['Serav Antlaşması', ['Serav'], 1618],
      ['Hotin Antlaşması', ['Hotin'], 1621],
      ['Kasr-ı Şirin Antlaşması', ['Kasr-ı Şirin', 'Kasrı Şirin Antlaşması'], 1639],
      ['Vasvar Antlaşması', ['Vasvar'], 1664],
      ['Bucaş Antlaşması', ['Bucaş'], 1672],
      ['Bahçesaray Antlaşması', ['Bahçesaray', 'Çehrin Antlaşması'], 1681],
      ['Prut Antlaşması', ['Prut'], 1711],
      ['Belgrad Antlaşması', ['Belgrad'], 1739],
      ['Kerden Antlaşması', ['Kerden', 'İkinci Kasr-ı Şirin'], 1746],
      ['Aynalıkavak Tenkihnamesi', ['Aynalıkavak', 'Aynalıkavak Antlaşması'], 1779],
      ['Ziştovi Antlaşması', ['Ziştovi'], 1791],
      ['Kale-i Sultaniye Antlaşması', ['Kale-i Sultaniye', 'Çanakkale Antlaşması'], 1809],
      ['Bükreş Antlaşması', ['Bükreş', '1812 Bükreş Antlaşması'], 1812],
      ['Edirne Antlaşması', ['Edirne', '1829 Edirne Antlaşması'], 1829],
      ['Hünkar İskelesi Antlaşması', ['Hünkar İskelesi'], 1833],
      ['Kütahya Antlaşması', ['Kütahya'], 1833],
      ['Baltalimanı Ticaret Antlaşması', ['Baltalimanı', 'Balta Limanı Antlaşması'], 1838],
      ['Londra Boğazlar Sözleşmesi', ['Londra Boğazlar', '1841 Londra Sözleşmesi'], 1841],
      ['Paris Antlaşması (1856)', ['1856 Paris Antlaşması'], 1856],
      ['Londra Antlaşması (1913)', ['1913 Londra Antlaşması'], 1913],
      ['Atina Antlaşması', ['Atina', '1913 Atina Antlaşması'], 1913],
      ['Brest-Litovsk Antlaşması', ['Brest-Litovsk'], 1918],
      ['1926 Ankara Antlaşması', ['Musul Antlaşması'], 1926],
      ['Balkan Antantı', ['Balkan Paktı'], 1934],
      ['Sadabat Paktı', ['Sadabat', 'Sadabat Antlaşması'], 1937],
      ['Zürih ve Londra Antlaşmaları', ['Zürih Antlaşması', 'Londra ve Zürih Antlaşmaları'], 1959],
      // World history treaties (year = signing)
      ['Hudeybiye Antlaşması', ['Hudeybiye', 'Hudeybiye Barışı'], 628],
      ['Verdun Antlaşması', ['Verdun'], 843],
      ['Magna Carta', ['Magna Karta', 'Büyük Şart'], 1215],
      ['Tordesillas Antlaşması', ['Tordesillas'], 1494],
      ['Vestfalya Antlaşması', ['Vestfalya', 'Westphalia', 'Vestfalya Barışı'], 1648],
      ['Utrecht Antlaşması', ['Utrecht'], 1713],
      ['Paris Antlaşması (1783)', ['1783 Paris Antlaşması'], 1783],
      ['Viyana Kongresi', ['Viyana Antlaşması'], 1815],
      ['Cenevre Sözleşmesi', ['Cenevre', 'Cenevre Sözleşmeleri'], 1864],
      ['Frankfurt Antlaşması', ['Frankfurt'], 1871],
      ['Sykes-Picot Antlaşması', ['Sykes-Picot'], 1916],
      ['Saint-Germain Antlaşması', ['Saint-Germain', 'Sen Jermen', 'Sen Jermen Antlaşması'], 1919],
      ['Neuilly Antlaşması', ['Nöyyi', 'Nöyyi Antlaşması', 'Neuilly'], 1919],
      ['Trianon Antlaşması', ['Trianon', 'Triyanon', 'Triyanon Antlaşması'], 1920],
      ['Münih Antlaşması', ['Münih'], 1938],
      ['Molotov-Ribbentrop Paktı', ['Molotov-Ribbentrop', 'Alman-Sovyet Saldırmazlık Paktı'], 1939],
      ['Kuzey Atlantik Antlaşması', ['NATO Antlaşması', 'Washington Antlaşması'], 1949],
      ['Varşova Paktı', ['Varşova Antlaşması'], 1955],
      ['Roma Antlaşması', ['Roma'], 1957],
      ['Camp David Antlaşması', ['Camp David', 'Kamp David'], 1978],
      ['Schengen Antlaşması', ['Schengen', 'Şengen', 'Şengen Antlaşması'], 1985],
      ['Maastricht Antlaşması', ['Maastricht'], 1992],
      ['Oslo Antlaşmaları', ['Oslo', 'Oslo Antlaşması'], 1993],
      ['Dayton Antlaşması', ['Dayton', 'Dayton Barış Antlaşması'], 1995],
      ['Kyoto Protokolü', ['Kyoto', 'Kyoto Antlaşması'], 1997],
      ['Lizbon Antlaşması', ['Lizbon'], 2007],
      ['Minsk Antlaşması', ['Minsk', 'Minsk Protokolü'], 2014],
      ['Paris İklim Antlaşması', ['Paris İklim', 'Paris Anlaşması'], 2015]
    ]
  },

  bilim_insani: {
    enrichAliases: {
      'Marie Curie': ['Curie'],
      'Aziz Sancar': ['Sancar'],
      'Cahit Arf': ['Arf'],
      'Harezmi': ['Harizmi'],
      'Ali Kuşçu': ['Kuşçu']
    },
    remove: [],
    add: [
      // Physics & Astronomy
      ['Nicolaus Copernicus', ['Kopernik', 'Nikolaus Kopernik', 'Copernicus'], null],
      ['Johannes Kepler', ['Kepler'], null],
      ['Michael Faraday', ['Faraday'], null],
      ['James Clerk Maxwell', ['Maxwell'], null],
      ['Niels Bohr', ['Bohr'], null],
      ['Max Planck', ['Planck'], null],
      ['Werner Heisenberg', ['Heisenberg'], null],
      ['Erwin Schrödinger', ['Schrödinger'], null],
      ['Richard Feynman', ['Feynman'], null],
      ['Robert Oppenheimer', ['Oppenheimer', 'J. Robert Oppenheimer'], null],
      ['Enrico Fermi', ['Fermi'], null],
      ['Paul Dirac', ['Dirac'], null],
      ['Ernest Rutherford', ['Rutherford'], null],
      ['Edwin Hubble', ['Hubble'], null],
      ['Carl Sagan', ['Sagan'], null],
      ['Neil deGrasse Tyson', ['Tyson', 'Neil Tyson'], null],
      ['Peter Higgs', ['Higgs'], null],
      ['Wilhelm Röntgen', ['Röntgen', 'Roentgen', 'Wilhelm Conrad Röntgen'], null],
      ['Heinrich Hertz', ['Hertz'], null],
      ['Alessandro Volta', ['Volta'], null],
      ['André-Marie Ampère', ['Ampère', 'Amper'], null],
      ['Georg Simon Ohm', ['Ohm'], null],
      ['Blaise Pascal', ['Pascal', 'Paskal'], null],
      ['Robert Boyle', ['Boyle'], null],
      ['Robert Hooke', ['Hooke'], null],
      ['Christiaan Huygens', ['Huygens'], null],
      ['Tycho Brahe', ['Brahe'], null],
      ['Subrahmanyan Chandrasekhar', ['Chandrasekhar'], null],
      ['Lise Meitner', ['Meitner'], null],
      ['Pierre Curie', [], null],
      ['Roger Penrose', ['Penrose'], null],
      ['Kip Thorne', ['Thorne'], null],
      ['Michio Kaku', ['Kaku'], null],
      ['Satyendra Nath Bose', ['Bose'], null],
      ['Geoffrey Hinton', ['Hinton'], null],
      ['John Hopfield', ['Hopfield'], null],
      // Chemistry
      ['Dmitri Mendeleyev', ['Mendeleyev', 'Mendeleev'], null],
      ['Antoine Lavoisier', ['Lavoisier'], null],
      ['John Dalton', ['Dalton'], null],
      ['Alfred Nobel', ['Nobel'], null],
      ['Linus Pauling', ['Pauling'], null],
      ['Rosalind Franklin', ['Franklin'], null],
      ['Amedeo Avogadro', ['Avogadro'], null],
      ['Fritz Haber', ['Haber'], null],
      ['Jennifer Doudna', ['Doudna'], null],
      ['Emmanuelle Charpentier', ['Charpentier'], null],
      ['Demis Hassabis', ['Hassabis'], null],
      // Biology & Medicine & Turkish modern scientists
      ['Gregor Mendel', ['Mendel'], null],
      ['James Watson', ['Watson'], null],
      ['Francis Crick', ['Crick'], null],
      ['Robert Koch', ['Koch'], null],
      ['Edward Jenner', ['Jenner'], null],
      ['Hipokrat', ['Hippocrates', 'Hippokrates'], null],
      ['Galen', ['Galenos'], null],
      ['Carl Linnaeus', ['Linnaeus', 'Linne'], null],
      ['Jane Goodall', ['Goodall'], null],
      ['Rachel Carson', ['Carson'], null],
      ['Jonas Salk', ['Salk'], null],
      ['Katalin Karikó', ['Karikó'], null],
      ['Uğur Şahin', ['Şahin'], null],
      ['Özlem Türeci', ['Türeci'], null],
      ['Gazi Yaşargil', ['Yaşargil', 'Mahmut Gazi Yaşargil'], null],
      ['Hulusi Behçet', ['Behçet'], null],
      ['Canan Dağdeviren', ['Dağdeviren'], null],
      ['Oktay Sinanoğlu', ['Sinanoğlu'], null],
      ['Feza Gürsey', ['Gürsey'], null],
      ['Erdal İnönü', [], null],
      ['Feryal Özel', ['Özel'], null],
      ['Mete Atatüre', ['Atatüre'], null],
      ['Celâl Şengör', ['Şengör', 'A. M. Celal Şengör'], null],
      ['Naci Görür', ['Görür'], null],
      ['Daron Acemoğlu', ['Acemoğlu'], null],
      // Mathematics & Computer Science
      ['Öklid', ['Euclid', 'Eukleides'], null],
      ['Carl Friedrich Gauss', ['Gauss'], null],
      ['Leonhard Euler', ['Euler'], null],
      ['Bernhard Riemann', ['Riemann'], null],
      ['Pierre de Fermat', ['Fermat'], null],
      ['René Descartes', ['Descartes', 'Dekart'], null],
      ['Gottfried Wilhelm Leibniz', ['Leibniz'], null],
      ['Srinivasa Ramanujan', ['Ramanujan'], null],
      ['John von Neumann', ['Von Neumann'], null],
      ['Ada Lovelace', ['Lovelace'], null],
      ['Grace Hopper', ['Hopper'], null],
      ['Tim Berners-Lee', ['Berners-Lee'], null],
      ['Claude Shannon', ['Shannon'], null],
      ['John Nash', ['Nash'], null],
      ['Kurt Gödel', ['Gödel'], null],
      ['David Hilbert', ['Hilbert'], null],
      ['Fibonacci', ['Leonardo Fibonacci'], null],
      ['Hypatia', ['Hipatya'], null],
      ['Emmy Noether', ['Noether'], null],
      ['Katherine Johnson', [], null],
      ['Meryem Mirzahani', ['Maryam Mirzakhani', 'Mirzahani'], null],
      // Ancient, Islamic Golden Age, Ottoman & Polymaths
      ['Aristoteles', ['Aristo', 'Aristotle'], null],
      ['Thales', ['Miletli Thales', 'Tales'], null],
      ['Batlamyus', ['Ptolemaios', 'Ptolemy'], null],
      ['İbn-i Heysem', ['Alhazen', 'Hasan bin Heysem'], null],
      ['Biruni', ['El-Biruni', 'Ebu Reyhan el-Biruni'], null],
      ['Farabi', ['El-Farabi', 'Al-Farabi'], null],
      ['Cezeri', ['El-Cezeri', 'İsmail el-Cezeri'], null],
      ['Uluğ Bey', [], null],
      ['Ömer Hayyam', ['Hayyam'], null],
      ['Cabir bin Hayyan', ['Geber'], null],
      ['İbn-i Haldun', [], null],
      ['İbn-i Rüşd', ['Averroes'], null],
      ['Piri Reis', [], null],
      ['Takiyüddin', ['Takiyüddin Mehmet'], null],
      ['Katip Çelebi', [], null],
      ['Hezarfen Ahmed Çelebi', ['Hezarfen'], null],
      ['Alexander Graham Bell', ['Graham Bell', 'Bell'], null],
      ['Benjamin Franklin', [], null],
      ['Leonardo da Vinci', ['Da Vinci'], null],
      ['Wright Kardeşler', ['Orville Wright', 'Wilbur Wright'], null]
    ]
  },

  klasik_besteci: {
    enrichAliases: {},
    remove: [],
    add: [
      // Baroque & Early
      ['Claudio Monteverdi', ['Monteverdi'], null],
      ['Henry Purcell', ['Purcell'], null],
      ['Johann Pachelbel', ['Pachelbel'], null],
      ['Domenico Scarlatti', ['Scarlatti'], null],
      ['Georg Philipp Telemann', ['Telemann'], null],
      ['Jean-Baptiste Lully', ['Lully'], null],
      ['Jean-Philippe Rameau', ['Rameau'], null],
      ['Arcangelo Corelli', ['Corelli'], null],
      ['Tomaso Albinoni', ['Albinoni'], null],
      ['Luigi Boccherini', ['Boccherini'], null],
      // Classical & Romantic
      ['Christoph Willibald Gluck', ['Gluck'], null],
      ['Antonio Salieri', ['Salieri'], null],
      ['Niccolò Paganini', ['Paganini'], null],
      ['Gioachino Rossini', ['Rossini'], null],
      ['Gaetano Donizetti', ['Donizetti'], null],
      ['Vincenzo Bellini', ['Bellini'], null],
      ['Hector Berlioz', ['Berlioz'], null],
      ['Felix Mendelssohn', ['Mendelssohn'], null],
      ['Clara Schumann', [], null],
      ['Georges Bizet', ['Bizet'], null],
      ['Camille Saint-Saëns', ['Saint-Saëns', 'Saint Saens'], null],
      ['Gabriel Fauré', ['Fauré'], null],
      ['César Franck', ['Franck'], null],
      ['Jacques Offenbach', ['Offenbach'], null],
      ['Léo Delibes', ['Delibes'], null],
      ['Giacomo Puccini', ['Puccini'], null],
      ['Antonín Dvořák', ['Dvořák', 'Dvorak'], null],
      ['Bedřich Smetana', ['Smetana'], null],
      ['Edvard Grieg', ['Grieg'], null],
      ['Jean Sibelius', ['Sibelius'], null],
      ['Modest Musorgski', ['Musorgski', 'Mussorgsky'], null],
      ['Nikolai Rimski-Korsakov', ['Rimski-Korsakov', 'Rimsky-Korsakov'], null],
      ['Aleksandr Borodin', ['Borodin'], null],
      ['Mihail Glinka', ['Glinka'], null],
      ['Johann Strauss II', ['Johann Strauss', 'Strauss'], null],
      ['Anton Bruckner', ['Bruckner'], null],
      ['Richard Strauss', [], null],
      ['Edward Elgar', ['Elgar'], null],
      ['Gustav Holst', ['Holst'], null],
      ['Isaac Albéniz', ['Albéniz'], null],
      ['Manuel de Falla', ['De Falla', 'Falla'], null],
      ['Joaquín Rodrigo', ['Rodrigo'], null],
      // 20th Century & Modern Classical
      ['Maurice Ravel', ['Ravel'], null],
      ['Erik Satie', ['Satie'], null],
      ['Igor Stravinski', ['Stravinski', 'Stravinsky'], null],
      ['Sergei Prokofyev', ['Prokofyev', 'Prokofiev'], null],
      ['Dmitri Şostakoviç', ['Şostakoviç', 'Shostakovich'], null],
      ['Béla Bartók', ['Bartók'], null],
      ['Arnold Schönberg', ['Schönberg', 'Schoenberg'], null],
      ['George Gershwin', ['Gershwin'], null],
      ['Aaron Copland', ['Copland'], null],
      ['Leonard Bernstein', ['Bernstein'], null],
      ['Carl Orff', ['Orff'], null],
      ['Aram Haçaturyan', ['Haçaturyan', 'Khachaturian'], null],
      ['Astor Piazzolla', ['Piazzolla'], null],
      ['Philip Glass', ['Glass'], null],
      ['Ludovico Einaudi', ['Einaudi'], null],
      ['Max Richter', ['Richter'], null],
      ['Arvo Pärt', ['Pärt'], null],
      ['John Cage', ['Cage'], null],
      ['Benjamin Britten', ['Britten'], null],
      // Turkish Classical & Polyphonic Composers
      ['Ahmet Adnan Saygun', ['Adnan Saygun', 'Saygun'], null],
      ['Ulvi Cemal Erkin', ['Erkin'], null],
      ['Cemal Reşit Rey', ['Rey'], null],
      ['Hasan Ferit Alnar', ['Alnar'], null],
      ['Necil Kazım Akses', ['Akses'], null],
      ['Muammer Sun', ['Sun'], null],
      ['İlhan Usmanbaş', ['Usmanbaş'], null],
      ['Nevit Kodallı', ['Kodallı'], null],
      ['Dede Efendi', ['Hammamizade İsmail Dede Efendi'], null],
      ['Itri', ['Buhurizade Mustafa Itri'], null]
    ]
  },

  spor_dali: {
    enrichAliases: {
      'uçurtma sörfü': ['kitesurf', 'kitesurfing'],
      'snowboarding': ['snowboard'],
      'duvar tenisi': ['squash'],
      'Körling': ['curling'],
      'jimnastik': ['cimnastik'],
      'sutopu': ['su topu'],
      'atıcılık sporları': ['atıcılık'],
      'Parkour': ['parkur'],
      'Formula 1': ['F1'],
      'rüzgâr sörfü': ['windsurf', 'windsurfing'],
      'futsal': ['salon futbolu'],
      'kick boks': ['kickboxing']
    },
    remove: [
      'satranç tarihi',
      'erkek sporları',
      'Asya Oyunları sporları',
      "Azerbaycan'da güreş",
      'çiftler',
      'Battle rap',
      'hayvan yarışı'
    ],
    add: [
      ['beyzbol', ['baseball'], null],
      ['Amerikan futbolu', ['american football'], null],
      ['binicilik', ['at biniciliği', 'atçılık'], null],
      ['dalış', ['tüplü dalış', 'scuba', 'serbest dalış'], null],
      ['dağcılık', ['tırmanış'], null],
      ['maraton', ['yarı maraton'], null],
      ['koşu', ['sprint', 'kısa mesafe koşu', 'uzun mesafe koşu'], null],
      ['pilates', [], null],
      ['yoga', [], null],
      ['fitness', ['fitnes'], null],
      ['crossfit', [], null],
      ['dart', ['darts'], null],
      ['snooker', ['snuker'], null],
      ['kano', ['kayaking', 'kanoculuk'], null],
      ['aikido', [], null],
      ['kung fu', ['kungfu'], null],
      ['wing chun', [], null],
      ['krav maga', [], null],
      ['Brezilya jiu-jitsu', ['BJJ', 'Brazilian jiu-jitsu'], null],
      ['serbest güreş', ['serbest stil güreş'], null],
      ['trambolin', ['trampolin'], null],
      ['paintball', [], null],
      ['karting', ['go-kart', 'gokart'], null],
      ['MotoGP', [], null],
      ['drift', [], null],
      ['NASCAR', [], null],
      ['dağ bisikleti', ['MTB', 'mountain bike'], null],
      ['BMX', [], null],
      ['plaj futbolu', [], null],
      ['dekatlon', [], null],
      ['heptatlon', [], null],
      ['yüksek atlama', [], null],
      ['uzun atlama', [], null],
      ['sırıkla atlama', [], null],
      ['üç adım atlama', [], null],
      ['gülle atma', [], null],
      ['disk atma', [], null],
      ['cirit atma', [], null],
      ['çekiç atma', [], null],
      ['engelli koşu', [], null],
      ['trekking', ['doğa yürüyüşü', 'hiking'], null],
      ['kır koşusu', ['kros'], null],
      ['buz dansı', [], null],
      ['paten', ['tekerlekli paten', 'rollerblade'], null],
      ['sportif balıkçılık', ['balıkçılık'], null],
      ['at yarışı', [], null]
    ]
  },

  spor_ekipmani: {
    enrichAliases: {},
    remove: [],
    add: [
      ['Kettlebell', ['Girya', 'Çaydanlık ağırlık'], null],
      ['Barfiks barı', ['Barfiks', 'Barfiks demiri'], null],
      ['Pilates topu', ['Jimnastik topu'], null],
      ['Yoga matı', ['Pilates matı', 'Spor matı', 'Mat'], null],
      ['Direnç bandı', ['Pilates bandı', 'Lastik bant'], null],
      ['Kondisyon bisikleti', ['Sabit bisiklet', 'Spinning bisikleti'], null],
      ['Eliptik bisiklet', ['Eliptik'], null],
      ['Kürek makinesi', ['Rowing makinesi'], null],
      ['Ağırlık plakası', ['Plaka', 'Halter plakası'], null],
      ['Ağırlık sehpası', ['Bench', 'Bench press sehpası'], null],
      ['Sağlık topu', ['Medicine ball'], null],
      ['Köpük rulo', ['Foam roller'], null],
      ['Ağırlık kemeri', ['Halter kemeri'], null],
      ['El yayı', ['Bilek yayı'], null],
      ['Karın tekerleği', ['Ab roller'], null],
      ['Kum torbası', ['Boks torbası'], null],
      ['Boks bandajı', ['El bandajı'], null],
      ['Dişlik', ['Ağız koruyucu'], null],
      ['Kask', ['Boks kaskı', 'Bisiklet kaskı', 'Koruyucu kask'], null],
      ['Tekmelik', ['Kaval koruyucu'], null],
      ['Dizlik', ['Diz koruyucu'], null],
      ['Dirseklik', ['Dirsek koruyucu'], null],
      ['Kaleci eldiveni', [], null],
      ['Futbol kalesi', ['Kale'], null],
      ['Basketbol potası', ['Pota'], null],
      ['Tenis topu', [], null],
      ['Masa tenisi topu', ['Pinpon topu'], null],
      ['Masa tenisi masası', ['Pinpon masası'], null],
      ['Badminton raketi', [], null],
      ['Badminton topu', ['Tüy top'], null],
      ['Squash raketi', [], null],
      ['Hentbol topu', [], null],
      ['Ragbi topu', [], null],
      ['Amerikan futbolu topu', [], null],
      ['Beyzbol topu', [], null],
      ['Golf topu', [], null],
      ['Hokey sopası', ['Buz hokeyi sopası'], null],
      ['Hokey diski', ['Pak', 'Puck'], null],
      ['Bilardo ıstakası', ['Istaka'], null],
      ['Bilardo topu', [], null],
      ['Bovling topu', ['Bowling topu'], null],
      ['Lobut', ['Bovling lobutu'], null],
      ['Dart oku', ['Dart'], null],
      ['Dart tahtası', [], null],
      ['Frizbi', ['Frisbee'], null],
      ['Düdük', ['Hakem düdüğü'], null],
      ['Kronometre', [], null],
      ['Antrenman hunisi', ['Koni', 'Huni'], null],
      ['Bisiklet', ['Yarış bisikleti', 'Dağ bisikleti'], null],
      ['Kaykay', ['Skateboard'], null],
      ['Palet', ['Yüzme paleti', 'Dalış paleti'], null],
      ['Şnorkel', [], null],
      ['Dalış maskesi', [], null],
      ['Can yeleği', [], null],
      ['Kano', [], null],
      ['Kürek', ['Kano küreği'], null],
      ['Snowboard', ['Kar tahtası'], null],
      ['Kayak batonu', ['Baton'], null],
      ['Kayak gözlüğü', ['Kar gözlüğü'], null],
      ['Tırmanış ipi', ['Dağcılık ipi'], null],
      ['Karabina', [], null],
      ['Magnezyum tozu', ['Tebeşir tozu'], null],
      ['Paraşüt', [], null],
      ['Koşu ayakkabısı', ['Spor ayakkabısı'], null],
      ['Matara', ['Suluk', 'Su matarası'], null],
      ['Forma', ['Spor forması'], null],
      ['Eşofman', [], null],
      ['Cirit', [], null],
      ['Gülle', [], null],
      ['Atlama sırığı', [], null],
      ['Jimnastik minderi', ['Minder'], null],
      ['Trambolin', [], null],
      ['Eskrim kılıcı', ['Flöre', 'Epe', 'Kılıç'], null],
      ['Eskrim maskesi', [], null],
      ['Hedef tahtası', ['Okçuluk hedefi'], null]
    ]
  }
};

function loadPool(id) {
  const filePath = path.join(POOL_DIR, id + '.js');
  const code = fs.readFileSync(filePath, 'utf8');
  const g = {};
  new Function('globalThis', code.replace(/typeof window!=='undefined'\?window:globalThis/, 'globalThis'))(g);
  return { filePath, pool: g.PUSULLA_POOLS[id] };
}

function serializePool(pool) {
  const meta = {};
  for (const k of Object.keys(pool)) {
    if (k !== 'rows') meta[k] = pool[k];
  }
  const head = Object.entries(meta).map(([k, v]) => `${k}:${JSON.stringify(v)}`).join(',');
  const rowsStr = pool.rows.map((r) => JSON.stringify(r)).join(',\n');
  return `(function(r){(r.PUSULLA_POOLS=r.PUSULLA_POOLS||{})[${JSON.stringify(pool.id)}]={${head},rows:[\n${rowsStr}\n]};})(typeof window!=='undefined'?window:globalThis);\n`;
}

function buildKeySet(rows) {
  const keys = new Set();
  const tokenCount = new Map();
  for (const r of rows) {
    const lk = nf(r[0]);
    if (lk) {
      keys.add(lk);
      keys.add(lk.replace(/\s+/g, ''));
      for (const t of new Set(lk.split(' '))) tokenCount.set(t, (tokenCount.get(t) || 0) + 1);
    }
    for (const a of (r[1] || [])) {
      const ak = nf(a);
      if (ak) {
        keys.add(ak);
        keys.add(ak.replace(/\s+/g, ''));
      }
    }
  }
  return { keys, tokenCount };
}

function canAddAlias(alias, rowLabel, rowExistingKeys, globalKeys, tokenCount) {
  const k = nf(alias);
  if (!k) return false;
  const kc = k.replace(/\s+/g, '');
  if (rowExistingKeys.has(k) || rowExistingKeys.has(kc)) return false;
  if (globalKeys.has(k) || globalKeys.has(kc)) return false;
  const toks = k.split(' ');
  const labelToks = nf(rowLabel).split(' ');
  if (toks.length === 1 && labelToks.length > 1) {
    const n = (tokenCount.get(k) || 0) - (labelToks.includes(k) ? 1 : 0);
    if (GENERIC.has(k) || k.length <= 2 || n >= 2) return false;
  }
  return true;
}

const summary = {};

for (const [id, spec] of Object.entries(SPECS)) {
  const { filePath, pool } = loadPool(id);
  const before = pool.rows.length;
  let removed = 0;
  let addedRows = 0;
  let addedAliases = 0;

  // 1. Remove explicitly listed wrong rows
  if (spec.remove && spec.remove.length) {
    const remSet = new Set(spec.remove.map(nf));
    const kept = [];
    for (const r of pool.rows) {
      if (remSet.has(nf(r[0]))) {
        removed++;
      } else {
        kept.push(r);
      }
    }
    pool.rows = kept;
  }

  // Build index of existing labels
  const existingLabels = new Set(pool.rows.map((r) => nf(r[0])));

  // 2. Append new rows (without aliases first, so tokenCount sees all labels)
  const pendingAliases = [];
  for (const [label, aliases, year] of (spec.add || [])) {
    const lk = nf(label);
    if (existingLabels.has(lk)) {
      if (aliases && aliases.length) pendingAliases.push([label, aliases]);
      continue;
    }
    pool.rows.push([label, [], year, 'm', 0, 0]);
    existingLabels.add(lk);
    addedRows++;
    if (aliases && aliases.length) pendingAliases.push([label, aliases]);
  }

  // Rebuild global keys + tokenCount across all labels & existing aliases
  const { keys: globalKeys, tokenCount } = buildKeySet(pool.rows);

  // 3. Apply stripAliases + enrichAliases on existing rows
  const rowByNorm = new Map(pool.rows.map((r) => [nf(r[0]), r]));
  for (const [label, aliases] of Object.entries(spec.stripAliases || {})) {
    const row = rowByNorm.get(nf(label));
    if (!row) continue;
    const stripSet = new Set(aliases.map(nf));
    row[1] = row[1].filter((a) => !stripSet.has(nf(a)));
  }
  for (const [label, aliases] of Object.entries(spec.enrichAliases || {})) {
    const row = rowByNorm.get(nf(label));
    if (!row) continue;
    const rowKeys = new Set([nf(row[0]), nf(row[0]).replace(/\s+/g, '')]);
    for (const a of row[1]) {
      const ak = nf(a);
      if (ak) { rowKeys.add(ak); rowKeys.add(ak.replace(/\s+/g, '')); }
    }
    for (const a of aliases) {
      if (canAddAlias(a, row[0], rowKeys, globalKeys, tokenCount)) {
        row[1].push(a);
        const ak = nf(a);
        rowKeys.add(ak); rowKeys.add(ak.replace(/\s+/g, ''));
        globalKeys.add(ak); globalKeys.add(ak.replace(/\s+/g, ''));
        addedAliases++;
      }
    }
  }

  // 4. Apply aliases on newly added rows
  for (const [label, aliases] of pendingAliases) {
    const row = rowByNorm.get(nf(label));
    if (!row) continue;
    const rowKeys = new Set([nf(row[0]), nf(row[0]).replace(/\s+/g, '')]);
    for (const a of row[1]) {
      const ak = nf(a);
      if (ak) { rowKeys.add(ak); rowKeys.add(ak.replace(/\s+/g, '')); }
    }
    for (const a of aliases) {
      if (canAddAlias(a, row[0], rowKeys, globalKeys, tokenCount)) {
        row[1].push(a);
        const ak = nf(a);
        rowKeys.add(ak); rowKeys.add(ak.replace(/\s+/g, ''));
        globalKeys.add(ak); globalKeys.add(ak.replace(/\s+/g, ''));
        addedAliases++;
      }
    }
  }

  if (spec.expect !== undefined) pool.expect = spec.expect;

  const out = serializePool(pool);
  fs.writeFileSync(filePath, out, 'utf8');
  summary[id] = {
    before,
    after: pool.rows.length,
    removed,
    addedRows,
    addedAliases,
    bytes: Buffer.byteLength(out, 'utf8')
  };
}

console.log(JSON.stringify(summary, null, 2));
