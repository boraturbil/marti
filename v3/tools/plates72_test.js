/* PUSULLA v3 — 72 levha bağlantı testi.
 * Her sorunun q.scene alanı gerçek diorama çözücüsüyle (plates72.js + diorama.js) kendi levhasına ya da
 * belgelenmiş, anlamca yakın ALIAS levhasına çözülmeli; bogaz'a / alakasız levhaya düşmemeli.
 * Ayrıca: bg_<id>.webp var, kadrodaki (CAST) her sprite dosyası var, kuşların A/B kareleri ve gaga noktası var.
 * Kullanım: node v3/tools/plates72_test.js
 */
'use strict';
var fs = require('fs');
var path = require('path');

var V3 = path.resolve(__dirname, '..');
var PAPER = path.join(V3, 'assets', 'paper');
var errors = [];
function fail(msg) { errors.push(msg); }

// --- tarayıcı ortamı taklidi: diorama.js yalnız mount() içinde document'e dokunur
var sceneState = { id: 'bogaz', home: null, walk: null };
global.window = global;
global.location = { search: '' };
global.document = {};
global.PUSULLA = { scene: { mount: function () {}, state: function () { return sceneState; } } };
function load(rel) { require(path.join(V3, rel)); }
load('scenes/plates72.js');
load('scenes/diorama.js');
var D = global.PUSULLA.scene.diorama;
if (!D || typeof D.hasPlate !== 'function' || typeof D.plateId !== 'function') {
  console.error('FAIL: P.scene.diorama.hasPlate/plateId yok');
  process.exit(1);
}

// --- soruları yükle
global.PUSULLA_QUESTIONS = [];
['data/q_demo.js', 'data/q_demo2.js', 'data/q_new100.js'].forEach(function (f) {
  var src = fs.readFileSync(path.join(V3, f), 'utf8');
  new Function('window', 'globalThis', src)(global, global);
});
var Q = global.PUSULLA_QUESTIONS;
if (!Q.length) { console.error('FAIL: soru yüklenemedi'); process.exit(1); }

function exists(rel) { return fs.existsSync(path.join(PAPER, rel)); }

var fallbacks = [], own = 0, seen = {};
Q.forEach(function (q) {
  if (!q.scene) { fail(q.id + ': scene alanı yok'); return; }
  var sc = q.scene;
  sceneState.home = sc;
  var resolved = D.plateId(sc);
  if (D.hasPlate(sc) && resolved === sc && exists('bg_' + sc + '.webp')) { own++; seen[sc] = (seen[sc] || []).concat(q.id); return; }
  var alias = D.ALIAS[sc];
  if (alias && resolved === alias && exists('bg_' + alias + '.webp')) { fallbacks.push(q.id + ' -> ' + sc + ' (alias ' + alias + ')'); return; }
  fail(q.id + ': scene "' + sc + '" çözülemedi (plateId=' + resolved + ', kayıt=' + D.hasPlate(sc) + ', dosya=' + exists('bg_' + sc + '.webp') + ')');
});

// Tekrarlayan levha (iki soru aynı levhayı paylaşıyor) bilgi amaçlı
var shared = Object.keys(seen).filter(function (k) { return seen[k].length > 1; });

// --- kayıtlı her levha: dosya, f, kadro sprite dosyaları
var plateIds = Object.keys(D.PLATES);
plateIds.forEach(function (id) {
  var pl = D.PLATES[id];
  if (!exists('bg_' + id + '.webp')) fail('levha dosyası yok: bg_' + id + '.webp');
  if (!(pl.f > 0.4 && pl.f < 0.9)) fail(id + ': f değeri şüpheli ' + pl.f);
  var c = D.CAST[id];
  if (!c) { fail(id + ': CAST yok'); return; }
  (c.clouds || []).forEach(function (s) { if (!exists('props/' + s + '.webp')) fail(id + ': bulut dosyası yok props/' + s + '.webp'); });
  if (c.nClouds && !(c.clouds || []).length) fail(id + ': nClouds>0 ama bulut listesi boş');
  (c.movers || []).forEach(function (m) {
    if (!m.src) fail(id + ': src olmayan mover');
    else if (m.frames) { ['_a', '_b'].forEach(function (f) { if (!exists('props/' + m.src + f + '.webp')) fail(id + ': mover karesi yok props/' + m.src + f + '.webp'); }); }
    else if (!exists('props/' + m.src + '.webp')) fail(id + ': mover dosyası yok props/' + m.src + '.webp');
    // yeni levhada su/yol öğesi yalnız ölçülmüş şeritte (MEASURED) ve öndeki korkuluğun üstünde durur
    if (c.plates72 && m.water) {
      var ms = D.MEASURED && D.MEASURED[id];
      if (!ms) fail(id + ': yeni levhada ölçülmemiş su şeridi mover ' + m.src);
      else if (c.front && !(m.water <= c.front)) fail(id + ': ' + m.src + ' şeridi (' + m.water + ') korkuluğun (' + c.front + ') altında');
      else if (!(m.water > 0.4 && m.water < pl.f)) fail(id + ': ' + m.src + ' şeridi ayak çizgisinin altında/üstünde şüpheli ' + m.water);
    }
  });
  if (c.bird) {
    ['A', 'B'].forEach(function (f) { if (!exists('props/' + c.bird.src + f + '.webp')) fail(id + ': kuş karesi yok props/' + c.bird.src + f + '.webp'); });
  }
  if (D.PLATES[id].layout === 'interior' && ((c.clouds || []).length || c.bird)) fail(id + ': iç mekanda bulut/kuş olmamalı');
});

// --- yeni 100 levha: her biri kendi kimliğiyle kayıtlı ve kendine çözülüyor; eski "stadyum" levhası değişmiyor
var NEW100 = JSON.parse(fs.readFileSync(path.join(V3, 'rev', 'levha100_manifest.json'), 'utf8')).plates
  .map(function (p) { return p.plate_id === 'stadyum' ? 'atletizm_stadyumu' : p.plate_id; });
NEW100.forEach(function (id) {
  if (!D.hasPlate(id) || D.plateId(id) !== id || !D.CAST[id] || !D.CAST[id].plates72) fail('yeni levha kayıtlı değil: ' + id);
  if (!D.ALIAS[id] || NEW100.indexOf(D.ALIAS[id]) >= 0) fail('yeni levha yedeği eski bir levha olmalı: ' + id);
});
if (D.PLATES.stadyum.tod === 'dusk' || D.CAST.stadyum.plates72) fail('eski stadyum levhasının kaydı değişmiş');

// --- ALIAS hedefleri gerçek levha olmalı
Object.keys(D.ALIAS).forEach(function (k) {
  var a = D.ALIAS[k];
  if (!D.hasPlate(a) || !exists('bg_' + a + '.webp')) fail('ALIAS ' + k + ' -> ' + a + ' geçerli levha değil');
});
// her yeni levhanın belgelenmiş bir yakın ALIAS'ı olmalı (dosya kaybolursa bogaz'a düşmesin)
plateIds.forEach(function (id) {
  if (D.CAST[id] && D.CAST[id].plates72 && !D.ALIAS[id]) fail(id + ': yedek ALIAS tanımsız');
});

// --- kırık levha senaryosu: dosya yoksa ALIAS'a gider, bogaz'a değil
var probe = Q.filter(function (q) { return D.CAST[q.scene] && D.CAST[q.scene].plates72; })[0];
if (probe) {
  sceneState.home = probe.scene;
  // diorama içindeki broken haritasına erişim yok; ALIAS zincirini plateId üzerinden kontrol et
  var a = D.ALIAS[probe.scene];
  if (D.plateId('olmayan_levha_xyz') !== probe.scene) fail('bilinmeyen tema ev levhasına (' + probe.scene + ') düşmeli, gelen ' + D.plateId('olmayan_levha_xyz'));
  if (D.plateId(a) !== a) fail('ALIAS hedefi kendine çözülmeli: ' + a);
}

console.log('Sorular: ' + Q.length + ', kendi levhası: ' + own + ', ALIAS yedeği: ' + fallbacks.length + ', kayıtlı levha: ' + plateIds.length);
if (fallbacks.length) { console.log('Yedek kullanan sorular:'); fallbacks.forEach(function (f) { console.log('  - ' + f); }); }
else console.log('Yedek kullanan soru yok.');
if (shared.length) console.log('Paylaşılan levhalar: ' + shared.map(function (k) { return k + '(' + seen[k].join(',') + ')'; }).join('; '));
if (errors.length) {
  console.error('FAIL (' + errors.length + '):');
  errors.forEach(function (e) { console.error(' - ' + e); });
  process.exit(1);
}
console.log('PASS: plates72 bağlantısı temiz.');
