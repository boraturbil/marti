/* PUSULLA v3 — pool_registry.js uretici.
 * data/pool/*.js, data/q_*.js ve data/invalid_*.js dosyalarini okuyup
 * lazy yukleme icin kucuk v3/pool_registry.js dosyasini olusturur.
 * Kullanim: node v3/tools/gen_pool_registry.js
 */
'use strict';

var fs = require('fs');
var path = require('path');

var V3 = path.resolve(__dirname, '..');
var DATA = path.join(V3, 'data');

// Cekirdek moduller (engine.axesOf icin)
require(path.join(V3, 'config.js'));
var engine = require(path.join(V3, 'engine.js'));

globalThis.PUSULLA_POOLS = {};
globalThis.PUSULLA_QUESTIONS = [];
globalThis.PUSULLA_INVALID = {};

// 1. Havuzlar
var poolDir = path.join(DATA, 'pool');
var poolFiles = fs.existsSync(poolDir)
  ? fs.readdirSync(poolDir).filter(function (f) { return /\.js$/i.test(f); }).sort()
  : [];

var poolsMeta = {};
poolFiles.forEach(function (f) {
  var full = path.join(poolDir, f);
  delete require.cache[require.resolve(full)];
  require(full);
  var pid = f.replace(/\.js$/i, '');
  var pool = globalThis.PUSULLA_POOLS[pid];
  if (pool) {
    var rows = engine.getPoolRows(pool);
    poolsMeta[pid] = { rows: rows.length };
  }
});

// 2. Invalid dosyalari (data/invalid_*.js ve varsa data/invalid/*.js) -> qid -> script yolu
var invalidSrcByQid = {};
var invRootFiles = fs.readdirSync(DATA)
  .filter(function (f) { return /^invalid_.+\.js$/i.test(f); })
  .sort();

invRootFiles.forEach(function (f) {
  var before = Object.keys(globalThis.PUSULLA_INVALID);
  var beforeSet = Object.create(null);
  before.forEach(function (k) { beforeSet[k] = true; });
  var full = path.join(DATA, f);
  delete require.cache[require.resolve(full)];
  require(full);
  Object.keys(globalThis.PUSULLA_INVALID).forEach(function (qid) {
    if (!beforeSet[qid]) invalidSrcByQid[qid] = 'data/' + f;
  });
});

var invSubDir = path.join(DATA, 'invalid');
if (fs.existsSync(invSubDir)) {
  fs.readdirSync(invSubDir)
    .filter(function (f) { return /\.js$/i.test(f); })
    .sort()
    .forEach(function (f) {
      var qid = f.replace(/\.js$/i, '');
      invalidSrcByQid[qid] = 'data/invalid/' + f;
    });
}

// 3. Sorular (data/q_*.js) -> eksen/mod ozeti
var qFiles = fs.readdirSync(DATA)
  .filter(function (f) { return /^q_.+\.js$/i.test(f); })
  .sort();

qFiles.forEach(function (f) {
  var full = path.join(DATA, f);
  delete require.cache[require.resolve(full)];
  require(full);
});

var questionsMeta = {};
(globalThis.PUSULLA_QUESTIONS || []).forEach(function (q) {
  if (!q || !q.id) return;
  var pool = typeof q.pool === 'string' ? globalThis.PUSULLA_POOLS[q.pool] : q.pool;
  var ax = pool ? engine.axesOf(q, pool) : null;
  var entry = {
    axis: ax ? (ax.axis || null) : null,
    modes: ax && Array.isArray(ax.modes) ? ax.modes : [],
    time: Boolean(ax && ax.time),
    pop: Boolean(ax && ax.pop),
    combo: Boolean(ax && ax.combo)
  };
  if (invalidSrcByQid[q.id]) entry.invalid = invalidSrcByQid[q.id];
  questionsMeta[q.id] = entry;
});

var registry = {
  pools: poolsMeta,
  questions: questionsMeta
};

var outPath = path.join(V3, 'pool_registry.js');
var content =
  '/* PUSULLA v3 — Otomatik uretilen havuz & soru kayit defteri (node tools/gen_pool_registry.js). */\n' +
  '(function (root) {\n' +
  "  'use strict';\n" +
  '  var reg = ' + JSON.stringify(registry) + ';\n' +
  '  root.PUSULLA_POOL_REGISTRY = reg;\n' +
  '  root.PUSULLA = root.PUSULLA || {};\n' +
  '  root.PUSULLA.poolRegistry = reg;\n' +
  "  if (typeof module !== 'undefined' && module.exports) module.exports = reg;\n" +
  "})(typeof window !== 'undefined' ? window : globalThis);\n";

fs.writeFileSync(outPath, content, 'utf8');
var kb = (Buffer.byteLength(content, 'utf8') / 1024).toFixed(1);
console.log('pool_registry.js yazildi: ' + Object.keys(poolsMeta).length + ' havuz, ' +
  Object.keys(questionsMeta).length + ' soru (' + kb + ' KB)');
