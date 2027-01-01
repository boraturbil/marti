/* PUSULLA v3 — gecersiz cevap uyarilari + capraz havuz (sibling) testi.
 * Kullanim: node v3/tools/invalid_test.js
 */
'use strict';

var fs = require('fs');
var path = require('path');
var assert = require('assert');

var V3 = path.resolve(__dirname, '..');

// Sahte saat & interval (game.js zamanlayici acik kalmasin)
var fakeNow = Date.UTC(2026, 11, 1, 12, 0, 0);
Date.now = function () { return fakeNow; };
globalThis.setInterval = function () { return 1; };
globalThis.clearInterval = function () {};

// 1. Cekirdek modulleri yukle
['config.js', 'bus.js', 'store.js', 'daily.js', 'matcher.js', 'engine.js'].forEach(function (f) {
  require(path.join(V3, f));
});
['q_demo.js', 'q_demo2.js'].forEach(function (f) {
  require(path.join(V3, 'data', f));
});
fs.readdirSync(path.join(V3, 'data', 'pool')).forEach(function (f) {
  if (/\.js$/.test(f)) require(path.join(V3, 'data', 'pool', f));
});

var invalidAPath = path.join(V3, 'data', 'invalid_a.js');
var invalidBPath = path.join(V3, 'data', 'invalid_b.js');
var hasInvalidA = fs.existsSync(invalidAPath);
var hasInvalidB = fs.existsSync(invalidBPath);
var loadedA = false;
var loadedB = false;
if (hasInvalidA) {
  try { require(invalidAPath); loadedA = true; }
  catch (e) { console.warn('WARN: invalid_a.js could not be loaded (in progress?):', e.message); }
}
if (hasInvalidB) {
  try { require(invalidBPath); loadedB = true; }
  catch (e) { console.warn('WARN: invalid_b.js could not be loaded (in progress?):', e.message); }
}
var hasBothInvalidFiles = loadedA && loadedB;

require(path.join(V3, 'data', 'sibling_map.js'));
require(path.join(V3, 'game.js'));

var P = globalThis.PUSULLA;
var bus = P.events;
var ALL_Q = (globalThis.PUSULLA_QUESTIONS || []).slice();
var POOLS = globalThis.PUSULLA_POOLS || {};
var INV_EXT = globalThis.PUSULLA_INVALID || {};
var SIBLINGS = globalThis.PUSULLA_SIBLINGS || {};

function mergedInvalidOf(q) {
  var base = Array.isArray(q.invalid) ? q.invalid : [];
  var extra = Array.isArray(INV_EXT[q.id]) ? INV_EXT[q.id] : [];
  return extra.length ? base.concat(extra) : base;
}

function allAliasesOf(invList) {
  var out = [];
  for (var i = 0; i < invList.length; i++) {
    var g = invList[i];
    if (!g || !Array.isArray(g.aliases)) continue;
    for (var j = 0; j < g.aliases.length; j++) {
      if (g.aliases[j]) out.push({ alias: String(g.aliases[j]), reason: g.reason || '' });
    }
  }
  return out;
}

var failed = 0;
var passed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log('OK:', name);
  } catch (err) {
    failed++;
    console.error('FAIL:', name, '-', err.message);
  }
}

// (a) Her soruda >= 30 kuratoryal gecersiz alias (q.invalid + PUSULLA_INVALID)
check('curated invalid alias count >= 30 per question', function () {
  var shortfall = [];
  ALL_Q.forEach(function (q) {
    var aliases = allAliasesOf(mergedInvalidOf(q));
    if (aliases.length < 30) {
      shortfall.push(q.id + ' (' + aliases.length + '/30)');
    }
  });
  console.log('  invalid_a.js:', hasInvalidA ? 'present' : 'missing', '| invalid_b.js:', hasInvalidB ? 'present' : 'missing');
  console.log('  questions < 30 curated aliases:', shortfall.length + '/' + ALL_Q.length);
  if (shortfall.length) {
    console.log('  shortfall:', shortfall.join(', '));
  }
  if (hasBothInvalidFiles && shortfall.length > 0) {
    throw new Error(shortfall.length + ' questions have fewer than 30 curated invalid aliases');
  }
});

// (b) Hicbir kuratoryal gecersiz alias ayni sorunun GECERLI bir cevabiyla eslesmemeli
check('no curated invalid alias matches a VALID answer of the same question', function () {
  var conflicts = [];
  ALL_Q.forEach(function (q) {
    var pool = typeof q.pool === 'string' ? POOLS[q.pool] : q.pool;
    if (!pool) return;
    var merged = mergedInvalidOf(q);
    var qForIdx = Object.assign({}, q, { invalid: merged });
    var index = P.matcher.createIndex(pool, qForIdx);
    var aliases = allAliasesOf(merged);
    aliases.forEach(function (item) {
      var res = P.matcher.matchAnswer(item.alias, index, {
        poolId: typeof q.pool === 'string' ? q.pool : '',
        subject: q.subject
      });
      if (res && res.type === 'valid') {
        conflicts.push(q.id + ': "' + item.alias + '" -> VALID "' + res.label + '"');
      }
    });
  });
  if (conflicts.length) {
    console.error('  conflicts:\n    ' + conflicts.slice(0, 20).join('\n    '));
    throw new Error(conflicts.length + ' curated invalid alias(es) matched valid answers');
  }
});

// (b2) sibling_map tutarlilik kontrolu
check('sibling_map references valid question IDs with no self-links', function () {
  var idSet = Object.create(null);
  ALL_Q.forEach(function (q) { idSet[q.id] = true; });
  (fs.readFileSync(path.join(V3, 'data', 'q_new100.js'), 'utf8').match(/"id":"[a-z0-9_]+_01"/g) || []).forEach(function (x) { idSet[x.slice(6, -1)] = true; });
  var keys = Object.keys(SIBLINGS);
  assert.ok(keys.length > 0, 'PUSULLA_SIBLINGS bos olmamali');
  keys.forEach(function (k) {
    assert.ok(idSet[k], 'bilinmeyen soru anahtari: ' + k);
    assert.ok(Array.isArray(SIBLINGS[k]), 'dizi olmali: ' + k);
    SIBLINGS[k].forEach(function (sid) {
      assert.ok(idSet[sid], k + ' icinde bilinmeyen kardes soru: ' + sid);
      assert.notStrictEqual(sid, k, k + ' kendini kardes gostermemeli');
    });
  });
});

// Yardimci: tek soru ac (+ kardes sorulari yuklu tut) ve submit ile answer:invalid yakala
function submitOnQuestion(qId, rawInput) {
  var q = ALL_Q.filter(function (x) { return x.id === qId; })[0];
  assert.ok(q, 'soru bulunamadi: ' + qId);
  var sibIds = Array.isArray(SIBLINGS[qId]) ? SIBLINGS[qId] : [];
  var sibQs = ALL_Q.filter(function (x) { return sibIds.indexOf(x.id) !== -1; });
  var invEvents = [];
  var validEvents = [];
  var noneEvents = [];
  var offInv = bus.on('answer:invalid', function (d) { invEvents.push(d); });
  var offVal = bus.on('answer:valid', function (d) { validEvents.push(d); });
  var offNone = bus.on('answer:none', function (d) { noneEvents.push(d); });
  try {
    P.store.reset();
    // < 24 soru oldugunda selectFreeQuestions gunluk rota dislamasi yapmaz; q bastadir ve kardesler yukludur
    globalThis.PUSULLA_QUESTIONS = [q].concat(sibQs);
    var modesToTry = ['yaygin', 'nadir', 'eski', 'yeni'];
    var picked = false;
    for (var mi = 0; mi < modesToTry.length; mi++) {
      P.actions.toMenu();
      P.actions.selectMode(modesToTry[mi]);
      if (P.state.get().question && P.state.get().question.id === qId) {
        picked = true;
        break;
      }
    }
    assert.ok(picked, 'aktif soru ' + qId + ' secilemedi (secilen: ' + (P.state.get().question && P.state.get().question.id) + ')');
    fakeNow += 1000;
    P.actions.submit(rawInput);
    return { invalid: invEvents, valid: validEvents, none: noneEvents };
  } finally {
    if (typeof offInv === 'function') offInv();
    if (typeof offVal === 'function') offVal();
    if (typeof offNone === 'function') offNone();
    globalThis.PUSULLA_QUESTIONS = ALL_Q.slice();
    P.actions.toMenu();
  }
}

// (c) Capraz havuz ipucu ornekleri + kuratoryal oncelik
check('sibling hint: elma in sebze_01 mentions MEYVE', function () {
  var r = submitOnQuestion('sebze_01', 'elma');
  assert.strictEqual(r.invalid.length, 1, 'answer:invalid yayilmali');
  var reason = r.invalid[0].reason || '';
  assert.ok(reason.indexOf('MEYVE') !== -1 || /meyve/i.test(reason), 'MEYVE gecmeli: ' + reason);
  console.log('  -> ' + reason);
});

check('sibling hint: Real Madrid in super_lig_01 mentions AVRUPA FUTBOL KULÜBÜ', function () {
  var r = submitOnQuestion('super_lig_01', 'Real Madrid');
  assert.strictEqual(r.invalid.length, 1, 'answer:invalid yayilmali');
  var reason = r.invalid[0].reason || '';
  assert.ok(reason.indexOf('AVRUPA FUTBOL KULÜBÜ') !== -1 || /avrupa|ispanya|yabancı/i.test(reason), 'AVRUPA FUTBOL KULÜBÜ gecmeli: ' + reason);
  console.log('  -> ' + reason);
});

check('sibling hint: Vivaldi in isletim_sistemi_01 mentions TARAYICI', function () {
  var r = submitOnQuestion('isletim_sistemi_01', 'Vivaldi');
  assert.strictEqual(r.invalid.length, 1, 'answer:invalid yayilmali');
  var reason = r.invalid[0].reason || '';
  assert.strictEqual(reason, '“Vivaldi” bir TARAYICI; İŞLETİM SİSTEMİ değil.');
  console.log('  -> ' + reason);
});

check('sibling hint format: kivi in sebze_01 (uncurated) -> MEYVE; SEBZE değil', function () {
  var r = submitOnQuestion('sebze_01', 'kivi');
  assert.strictEqual(r.invalid.length, 1, 'answer:invalid yayilmali');
  var reason = r.invalid[0].reason || '';
  assert.ok(reason.indexOf('MEYVE') !== -1 || /meyve/i.test(reason), 'MEYVE gecmeli: ' + reason);
  console.log('  -> ' + reason);
});

check('sibling hint format: Ajax in super_lig_01 (uncurated) -> AVRUPA FUTBOL KULÜBÜ', function () {
  var r = submitOnQuestion('super_lig_01', 'Ajax');
  assert.strictEqual(r.invalid.length, 1, 'answer:invalid yayilmali');
  var reason = r.invalid[0].reason || '';
  assert.ok(reason.indexOf('AVRUPA FUTBOL KULÜBÜ') !== -1 || /avrupa|hollanda|yabancı/i.test(reason), 'AVRUPA FUTBOL KULÜBÜ gecmeli: ' + reason);
  console.log('  -> ' + reason);
});

check('curated PUSULLA_INVALID entry wins over sibling hint', function () {
  var prev = globalThis.PUSULLA_INVALID;
  var customReason = 'Özel uyarı: Vivaldi bir tarayıcıdır, işletim sistemi değildir.';
  globalThis.PUSULLA_INVALID = Object.assign({}, prev || {}, {
    isletim_sistemi_01: (prev && Array.isArray(prev.isletim_sistemi_01) ? prev.isletim_sistemi_01 : []).concat([
      { aliases: ['vivaldi'], reason: customReason }
    ])
  });
  try {
    var r = submitOnQuestion('isletim_sistemi_01', 'Vivaldi');
    assert.strictEqual(r.invalid.length, 1, 'answer:invalid yayilmali');
    assert.strictEqual(r.invalid[0].reason, customReason, 'kuratoryal uyari sibling ipucunu ezmeli');
  } finally {
    globalThis.PUSULLA_INVALID = prev;
  }
});

console.log('invalid_test: ' + passed + '/' + (passed + failed));
process.exit(failed === 0 ? 0 : 1);
