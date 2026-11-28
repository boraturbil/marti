/* PUSULLA v3 — game.js duman testi (node, bagimsiz; sahte sayac/saat/UI yok).
 * Kullanim: node v3/tools/game_smoke.js
 */
'use strict';

var fs = require('fs');
var path = require('path');
var assert = require('assert');

var V3 = path.resolve(__dirname, '..');

// --- Sahte saat + sahte interval (arka plan sekmesi kisilmasi simulasyonu icin elle ilerletilir)
var fakeNow = Date.UTC(2026, 11, 1, 12, 0, 0);
Date.now = function () { return fakeNow; };
var intervals = [];
var intId = 1;
globalThis.setInterval = function (fn, ms) { var id = intId++; intervals.push({ id: id, fn: fn, ms: ms }); return id; };
globalThis.clearInterval = function (id) { intervals = intervals.filter(function (i) { return i.id !== id; }); };
globalThis.setTimeout = (function (orig) { return orig; })(globalThis.setTimeout);

// Zamani ms kadar ilerlet; her stepMs'de interval callback'lerini bir kez calistir (stepMs=1000: kisilmis sekme)
function advance(ms, stepMs) {
  stepMs = stepMs || 250;
  var left = ms;
  while (left > 0) {
    var d = Math.min(stepMs, left);
    fakeNow += d;
    left -= d;
    intervals.slice().forEach(function (i) { i.fn(); });
  }
}

// --- Modulleri yukle (tarayici sirasi)
['config.js', 'bus.js', 'store.js', 'daily.js', 'matcher.js', 'engine.js'].forEach(function (f) { require(path.join(V3, f)); });
['q_demo.js'].forEach(function (f) { require(path.join(V3, 'data', f)); });
fs.readdirSync(path.join(V3, 'data', 'pool')).forEach(function (f) {
  if (/\.js$/.test(f)) require(path.join(V3, 'data', 'pool', f));
});
var P = globalThis.PUSULLA;
P.config.DAILY_AUTOCHAIN = false;
require(path.join(V3, 'game.js'));
var bus = P.events;
var ALL_Q = globalThis.PUSULLA_QUESTIONS.slice();

var passed = 0;
var total = 0;
function test(name, fn) {
  total++;
  try { fn(); passed++; } catch (err) { console.error('BASARISIZ:', name, '-', err.message); }
}

// --- Olay kaydi
var log = [];
['mode:start', 'question:show', 'result:show', 'round:end', 'day:complete', 'answer:timeout', 'answer:invalid',
 'answer:valid', 'answer:confirm', 'answer:none', 'timer:tick', 'menu:show'].forEach(function (n) {
  bus.on(n, function (d) { log.push({ n: n, d: d }); });
});
function evs(n, from) { return log.slice(from || 0).filter(function (e) { return e.n === n; }); }
function mark() { return log.length; }

function resetAll() {
  P.store.reset();
  P.questionsOverride = null;
  globalThis.PUSULLA_QUESTIONS = ALL_Q.slice();
  P.actions.toMenu();
  intervals = [];
}
function answerLabelFor(qid) {
  var q = ALL_Q.filter(function (x) { return x.id === qid; })[0];
  if (q && typeof q.pool === 'string' && globalThis.PUSULLA_POOLS[q.pool]) return globalThis.PUSULLA_POOLS[q.pool].rows[0][0];
  return q && q.items && q.items[0].label;
}
// Mevcut soruyu cevapla -> result:show
function answerCurrent(labelOverride) {
  var st = P.state.get();
  assert.strictEqual(st.phase, 'question', 'soru fazinda olmali (faz=' + st.phase + ')');
  var m = mark();
  P.actions.submit(labelOverride || answerLabelFor(st.question.id));
  fakeNow += 800; // ayni metin cift tetik korumasi
  assert.strictEqual(P.state.get().phase, 'result', 'cevap sonuca gitmeli');
  return m;
}
function playLeg(legId) {
  P.actions.startDailyLeg(legId);
  for (var i = 0; i < 5; i++) {
    answerCurrent();
    P.actions.next();
  }
}
function storeDay() {
  var s = P.store.read();
  return s.days[P.daily.getTodayKey()];
}

// 1. Ayaklar herhangi sirada ve KAYITLI
test('ayaklar karisik sirada oynanir ve kaydedilir', function () {
  resetAll();
  var m0 = mark();
  playLeg('eski');
  var re = evs('round:end', m0);
  assert.strictEqual(re.length, 1);
  assert.strictEqual(re[0].d.modeId, 'eski');
  assert.strictEqual(re[0].d.nextLeg, 'yeni', 'eski sonrasi siradaki bitmemis ayak (basa sarar)');
  assert.ok(storeDay().legs.eski.completed, 'eski kayitli');
  assert.ok(!storeDay().legs.yaygin || !storeDay().legs.yaygin.completed);
  var m1 = mark();
  assert.strictEqual(evs('mode:start', m0)[0].d.daily, true);
  playLeg('yeni');
  playLeg('yaygin');
  assert.strictEqual(evs('day:complete', m1).length, 0, 'gun daha bitmedi');
  var m2 = mark();
  playLeg('nadir');
  var dc = evs('day:complete', m2);
  assert.strictEqual(dc.length, 1);
  assert.ok(dc[0].d.legs && Object.keys(dc[0].d.legs).length === 4, 'day:complete legs');
  assert.strictEqual(dc[0].d.rows.length, 20, 'day:complete rows');
  assert.strictEqual(evs('round:end', m2)[0].d.nextLeg, null);
  assert.ok(storeDay().completed);
});

// 2. Biten gun tekrar oynanamaz
test('biten gun tekrar oynanamaz', function () {
  var before = JSON.stringify(P.store.read());
  var m = mark();
  P.actions.startDaily();
  assert.strictEqual(evs('mode:start', m).length, 0, 'startDaily mode:start yaymamali');
  assert.strictEqual(evs('day:complete', m).length, 1, 'kayitli sonuc gosterilmeli');
  P.actions.startDailyLeg('eski');
  assert.strictEqual(evs('mode:start', m).length, 0, 'tamam ayak yeniden baslamaz');
  assert.strictEqual(JSON.stringify(P.store.read()), before, 'depo degismemeli');
  assert.ok(storeDay().shareText && /\/2000/.test(storeDay().shareText));
  assert.ok(/^PUSULLA #1 /.test(storeDay().shareText), 'EPOCH oncesi #1');
});

// 3. Esc + yeniden giris: ayni index, cevaplanmis satirlar korunur; sure kalan korunur (reload dahil)
test('Esc sonrasi ayni soruya doner, satirlar ve kalan sure korunur', function () {
  resetAll();
  P.actions.startDailyLeg('nadir');
  answerCurrent(); P.actions.next();
  answerCurrent(); P.actions.next();
  var qid = P.state.get().question.id;
  assert.strictEqual(P.state.get().index, 2);
  var scoreBefore = P.state.get().score;
  advance(10000);
  P.actions.toMenu();
  advance(3000);
  var m = mark();
  P.actions.startDailyLeg('nadir');
  var st = P.state.get();
  assert.strictEqual(st.index, 2, 'ayni index');
  assert.strictEqual(st.question.id, qid, 'ayni soru');
  assert.strictEqual(st.score, scoreBefore, 'puan korunur');
  assert.strictEqual(P.store.read().days[P.daily.getTodayKey()].legs.nadir.rows.length, 2, 'cevaplanmis satirlar korunur');
  var tk = evs('timer:tick', m);
  assert.ok(Math.abs(tk[0].d.left - 17) < 0.3, 'kalan sure ~17 (duvar saati): ' + tk[0].d.left);
  assert.strictEqual(evs('mode:start', m)[0].d.daily, true);
  // yeniden yukleme: bellek durumu sifirlanir, init pending'den surdurur
  advance(5000);
  P.actions.toMenu();
  var m2 = mark();
  P.game.init();
  var st2 = P.state.get();
  assert.strictEqual(st2.phase, 'question');
  assert.strictEqual(st2.index, 2);
  var tk2 = evs('timer:tick', m2);
  assert.ok(Math.abs(tk2[0].d.left - 12) < 0.3, 'reload kalan sure ~12: ' + tk2[0].d.left);
  // Sure dolarsa devam ederken 0 puanla biter
  P.actions.toMenu();
  advance(40000);
  var m3 = mark();
  P.actions.startDailyLeg('nadir');
  assert.strictEqual(evs('answer:timeout', m3).length, 1, 'sure dolmus soru zamanasimi olur');
  assert.strictEqual(P.state.get().phase, 'result');
});

// 4. Kisilmis sekme: 1 sn adimlarla yine 30 sn'de sure dolar
test('1 sn adimli (kisilmis) tick ile 30 sn sonra sure dolar', function () {
  resetAll();
  P.actions.startDailyLeg('yaygin');
  var m = mark();
  advance(29000, 1000);
  assert.strictEqual(evs('answer:timeout', m).length, 0, '29 sn de dolmamali');
  advance(1000, 1000);
  assert.strictEqual(evs('answer:timeout', m).length, 1, '30 sn de dolmali');
});

function onlyQuestions(ids) {
  globalThis.PUSULLA_QUESTIONS = ALL_Q.filter(function (q) { return ids.indexOf(q.id) >= 0; });
}

// 5. 1 karakterli cevaplar
test('1 karakterli cevap kabul, bos/bosluk red', function () {
  resetAll();
  onlyQuestions(['sosyal_medya_01']);
  P.actions.selectMode('yaygin');
  assert.strictEqual(P.state.get().question.id, 'sosyal_medya_01');
  var m = mark();
  P.actions.submit('   ');
  P.actions.submit('');
  assert.strictEqual(evs('result:show', m).length, 0, 'bos cevap sonuc vermemeli');
  P.actions.submit('X');
  assert.strictEqual(evs('result:show', m).length, 1, 'X kabul edilmeli');
  assert.strictEqual(evs('answer:valid', m)[0].d.label, 'X');
  resetAll();
  onlyQuestions(['prog_dili_01']);
  P.actions.selectMode('yaygin');
  var m2 = mark();
  P.actions.submit('C');
  assert.strictEqual(evs('result:show', m2).length, 1, 'C kabul edilmeli');
});

// 6. pending kucuk kalir (video_oyunu ~4.8k nokta)
test('video_oyunu sorusunda pending JSON < 50 KB', function () {
  resetAll();
  onlyQuestions(['video_oyunu_01']);
  P.actions.selectMode('yaygin');
  answerCurrent('Minecraft');
  var pend = P.store.read().pending;
  var size = JSON.stringify(pend).length;
  assert.ok(size < 50000, 'pending ' + size + ' bayt');
  var res = P.state.get().lastResult;
  assert.ok(res.dots.length > 100, 'bellekteki sonuc kirpilmamali (' + res.dots.length + ')');
  assert.ok(pend.lastResult.dots.some(function (d) { return d.isPlayer; }), 'oyuncu noktasi korunur');
  assert.ok(pend.lastResult.dots.length <= 62 + 25, 'nokta sayisi sinirli: ' + pend.lastResult.dots.length);
  // gunluk ayakta da ayni sinir
  resetAll();
  onlyQuestions(['video_oyunu_01']);
  P.actions.startDailyLeg('yaygin');
  answerCurrent('Minecraft');
  assert.ok(JSON.stringify(P.store.read()).length < 50000, 'tum depo < 50 KB');
});

// 7. Yazim onerisi reddi: soru bitmez, sure akar
test('oneri reddi yeniden yazmaya izin verir (0 puan yok)', function () {
  resetAll();
  onlyQuestions(['sosyal_medya_01']);
  P.actions.selectMode('yaygin');
  var m = mark();
  // Eslestirici belirsiz (onay isteyen) sonuc dondursun diye gecici sarmalayici
  var origMatch = P.matcher.matchAnswer;
  P.matcher.matchAnswer = function (raw) {
    if (raw === 'yotubee') return { type: 'confirm', label: 'YouTube', suggestion: 'YouTube' };
    return origMatch.apply(P.matcher, arguments);
  };
  try {
    P.actions.submit('yotubee');
    assert.strictEqual(evs('answer:confirm', m).length, 1, 'onay istenmeli');
    advance(1000);
  P.actions.confirmSuggestion(false);
  assert.strictEqual(P.state.get().phase, 'question', 'soru surmeli');
  assert.strictEqual(evs('result:show', m).length, 0);
  var m2 = mark();
  advance(2000);
  assert.ok(evs('timer:tick', m2).length > 0, 'sayac akmaya devam eder');
  fakeNow += 800;
  P.actions.submit('YouTube');
  assert.strictEqual(P.state.get().phase, 'result', 'yeniden yazabilir');
  } finally { P.matcher.matchAnswer = origMatch; }
});

// 8. Otomatik gecis (varsayilan) hala calisir
test('DAILY_AUTOCHAIN=true siradaki ayagi baslatir', function () {
  resetAll();
  P.config.DAILY_AUTOCHAIN = true;
  try {
    var m = mark();
    playLeg('yeni');
    var starts = evs('mode:start', m);
    assert.strictEqual(starts[starts.length - 1].d.modeId, 'yaygin');
    assert.strictEqual(P.state.get().phase, 'question');
  } finally { P.config.DAILY_AUTOCHAIN = false; }
});

// 9. Mod ortalamasi soru basi 0-100
test('mod ortalamasi (modeTotals/modeCounts) <= 100, eski kayit onarilir', function () {
  resetAll();
  playLeg('yaygin'); playLeg('eski');
  var st = P.store.read().stats;
  Object.keys(st.modeCounts).forEach(function (k) {
    var avg = st.modeTotals[k] / st.modeCounts[k];
    assert.ok(avg >= 0 && avg <= 100, k + ' ort=' + avg);
  });
  assert.ok(st.modeCounts.yaygin === 5, 'sayac soru bazli');
  var raw = P.store.read();
  raw.stats.modeTotals = { yaygin: 1285 }; raw.stats.modeCounts = { yaygin: 5 }; delete raw.stats.modeAvgV;
  P.store.write(raw);
  var fixed = P.store.read().stats;
  assert.ok(fixed.modeTotals.yaygin / fixed.modeCounts.yaygin <= 100, 'migrasyon');
});

console.log('game_smoke: ' + passed + '/' + total);
process.exit(passed === total ? 0 : 1);
