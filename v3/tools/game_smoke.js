/* PUSULLA v3 — game.js duman testi (node, bagimsiz; sahte sayac/saat/UI yok).
 * Kullanim: node v3/tools/game_smoke.js
 */
'use strict';

var fs = require('fs');
var path = require('path');
var assert = require('assert');

var V3 = path.resolve(__dirname, '..');

// --- Sahte saat + sahte interval (tarihten bagimsiz; arka plan sekmesi kisilmasi simulasyonu icin elle ilerletilir)
var fakeNow = Date.UTC(2026, 11, 1, 12, 0, 0);
var RealDate = Date;
function FakeDate() {
  if (!(this instanceof FakeDate)) return new RealDate(fakeNow).toString();
  if (arguments.length === 0) return new RealDate(fakeNow);
  if (arguments.length === 1) return new RealDate(arguments[0]);
  return new (Function.prototype.bind.apply(RealDate, [null].concat(Array.prototype.slice.call(arguments))))();
}
FakeDate.prototype = RealDate.prototype;
FakeDate.now = function () { return fakeNow; };
FakeDate.UTC = RealDate.UTC;
FakeDate.parse = RealDate.parse;
globalThis.Date = FakeDate;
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
 'answer:valid', 'answer:confirm', 'answer:none', 'timer:tick', 'menu:show', 'daily:modeEnd'].forEach(function (n) {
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
// Gunun oyunu: mevcut bacagin kalan sorularini cevapla (her cevaptan sonra next)
function playLegQuestions(n) {
  for (var i = 0; i < n; i++) {
    answerCurrent();
    P.actions.next();
  }
}
function playRound(modeId) {
  P.actions.selectMode(modeId);
  for (var i = 0; i < 5; i++) {
    answerCurrent();
    P.actions.next();
  }
}
function storeDay() {
  var s = P.store.read();
  return s.days[P.daily.getTodayKey()];
}

// 1. Gunun oyunu: 8 mod x 3 soru, sabit saat yonu
test('gunun oyunu 8 mod x 3 soru sabit sirada oynanir ve kaydedilir', function () {
  resetAll();
  var route = P.config.DAILY_ROUTE;
  assert.strictEqual(route.length, 8);
  var m0 = mark();
  P.actions.startDaily();
  for (var leg = 0; leg < 8; leg++) {
    var starts = evs('mode:start', m0);
    assert.strictEqual(starts[starts.length - 1].d.modeId, route[leg], 'sira ' + leg);
    assert.strictEqual(starts[starts.length - 1].d.daily, true);
    assert.strictEqual(starts[starts.length - 1].d.total, 3);
    playLegQuestions(3);
    if (leg < 7) {
      var me = evs('daily:modeEnd', m0);
      assert.strictEqual(me.length, leg + 1, 'mod sonucu tablosu');
      assert.strictEqual(me[leg].d.rows.length, 3);
      // mod toplamı = görünen satır puanlarının toplamı (GÜNDEM 50+70+70 ≠ 204 hatası)
      var rs = me[leg].d.rows.reduce(function (t, r) { return t + (r.points || 0); }, 0);
      assert.strictEqual(me[leg].d.score, rs, 'mod toplamı satır toplamına eşit');
      me[leg].d.rows.forEach(function (r) {
        assert.strictEqual(r.points, P.config.TIER_MAP[r.tierId] ? P.config.TIER_MAP[r.tierId].points : 0, 'satır puanı katman puanı: ' + r.tierId + ' ' + r.points);
      });
      assert.strictEqual(me[leg].d.nextModeId, route[leg + 1]);
      assert.strictEqual(P.state.get().phase, 'summary');
      P.actions.nextDailyMode();
    }
  }
  var dc = evs('day:complete', m0);
  assert.strictEqual(dc.length, 1);
  assert.strictEqual(dc[0].d.legs.length, 8, 'day:complete legs');
  assert.strictEqual(dc[0].d.rows.length, 24, 'day:complete rows');
  assert.strictEqual(dc[0].d.max, 2400);
  var legSum = dc[0].d.legs.reduce(function (t, L) { return t + L.score; }, 0);
  var rowSum = dc[0].d.rows.reduce(function (t, r) { return t + (r.points || 0); }, 0);
  assert.strictEqual(dc[0].d.score, legSum, 'gün toplamı = mod toplamları');
  assert.strictEqual(dc[0].d.score, rowSum, 'gün toplamı = satır toplamı');
  dc[0].d.legs.forEach(function (L) {
    assert.strictEqual(L.score, L.points.reduce(function (t, p) { return t + p; }, 0), L.modeId + ' kare puanları toplamı');
  });
  assert.ok(storeDay().completed);
  assert.strictEqual(evs('round:end', m0).length, 0, 'gunluk bacak round:end yaymaz');
});

// 2. Biten gun tekrar oynanamaz
test('biten gun tekrar oynanamaz', function () {
  var before = JSON.stringify(P.store.read());
  var m = mark();
  P.actions.startDaily();
  assert.strictEqual(evs('mode:start', m).length, 0, 'startDaily mode:start yaymamali');
  assert.strictEqual(evs('day:complete', m).length, 1, 'kayitli sonuc gosterilmeli');
  assert.strictEqual(JSON.stringify(P.store.read()), before, 'depo degismemeli');
  var share = storeDay().shareText;
  assert.ok(share && /\/2400/.test(share));
  assert.ok(/^PUSULLA #1 /.test(share), 'EPOCH oncesi #1');
  assert.strictEqual(share.split('\n').length, 9, 'baslik + 8 satir');
});

// 3. Esc + yeniden giris: kaldigi yerden devam
test('Esc ve yeniden yukleme sonrasi kaldigi sorudan devam eder', function () {
  resetAll();
  P.actions.startDaily();
  answerCurrent(); P.actions.next();
  answerCurrent(); P.actions.next();
  var qid = P.state.get().question.id;
  var modeId = P.state.get().modeId;
  assert.strictEqual(P.state.get().index, 2);
  var scoreBefore = P.state.get().score;
  advance(10000);
  P.actions.toMenu();
  var m = mark();
  P.actions.startDaily();
  var st = P.state.get();
  assert.strictEqual(st.index, 2, 'ayni index');
  assert.strictEqual(st.question.id, qid, 'ayni soru');
  assert.strictEqual(st.modeId, modeId);
  assert.strictEqual(st.score, scoreBefore, 'puan korunur');
  assert.strictEqual(P.store.read().days[P.daily.getTodayKey()].legs[modeId].rows.length, 2, 'cevaplanmis satirlar korunur');
  assert.strictEqual(evs('mode:start', m)[0].d.tiers.length, 2, 'mode:start onceki katmanlari tasir');
  // yeniden yukleme: bellek durumu sifirlanir, menuye duser; OYNA kaldigi yerden surdurur
  P.actions.toMenu();
  var m2 = mark();
  P.game.init();
  assert.strictEqual(P.state.get().phase, 'menu');
  P.actions.startDaily();
  assert.strictEqual(P.state.get().index, 2);
  assert.strictEqual(P.state.get().question.id, qid);
  assert.strictEqual(evs('question:show', m2).length, 1);
  // Sure dolarsa 0 puanla biter
  var m3 = mark();
  advance(31000);
  assert.strictEqual(evs('answer:timeout', m3).length, 1, 'sure dolunca zamanasimi');
  assert.strictEqual(P.state.get().phase, 'result');
  // tablodayken cikis: tablo yeniden gelir
  P.actions.next();
  assert.strictEqual(P.state.get().phase, 'summary', 'mod sonucu tablosu');
  P.actions.toMenu();
  var m4 = mark();
  P.actions.startDaily();
  assert.strictEqual(evs('daily:modeEnd', m4).length, 1, 'tablo yeniden gelir');
  assert.strictEqual(evs('mode:start', m4).length, 0);
});

// 4. Kisilmis sekme: 1 sn adimlarla yine 30 sn'de sure dolar
test('1 sn adimli (kisilmis) tick ile 30 sn sonra sure dolar', function () {
  resetAll();
  P.actions.startDaily();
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
  P.actions.startDaily();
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

// 8. Mod sonucundan sonraki moda gecis; eski 4x5 bekleyen kayit temizlenir
test('mod sonucundan sonraki moda gecilir, eski gunluk pending temizlenir', function () {
  resetAll();
  P.actions.startDaily();
  playLegQuestions(3);
  var m = mark();
  P.actions.nextDailyMode();
  var starts = evs('mode:start', m);
  assert.strictEqual(starts.length, 1);
  assert.strictEqual(starts[0].d.modeId, P.config.DAILY_ROUTE[1]);
  assert.strictEqual(starts[0].d.routeIndex, 1);
  assert.strictEqual(P.state.get().phase, 'question');
  P.actions.nextDailyMode(); // soru fazinda etkisiz
  assert.strictEqual(P.state.get().phase, 'question');
  resetAll();
  var raw = P.store.read();
  raw.pending = { ref: true, daily: true, dayKey: P.daily.getTodayKey(), modeId: 'yaygin', questionIds: ['x'] };
  P.store.write(raw);
  P.game.init();
  assert.strictEqual(P.store.read().pending, null, 'eski gunluk pending silinir');
  assert.strictEqual(P.state.get().phase, 'menu');
});

// 9. Mod ortalamasi soru basi 0-100
test('mod ortalamasi (modeTotals/modeCounts) <= 100, eski kayit onarilir', function () {
  resetAll();
  playRound('yaygin'); playRound('eski');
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

// 9b. Günün oyunu da mod ortalamasını besler (serbest tur kalktı)
test('gunluk cevaplar mod ortalamasina girer', function () {
  resetAll();
  P.actions.startDaily();
  var m0 = P.state.get().modeId;
  answerCurrent();
  var st = P.store.read().stats;
  assert.strictEqual(st.modeCounts[m0], 1);
  assert.strictEqual(st.modeTotals[m0], P.state.get().lastResult.points);
});

// 1b. Gün içinde soru tekrarı yok (kullanıcı kuralı 2026-12-02): çapraz modlar şimdilik kendi aralarında paylaşabilir
var COMBO = ['klasik', 'gundem', 'antika', 'kesif'];
function checkNoRepeat(qids, label) {
  var seen = {}, comboSeen = {};
  Object.keys(qids).forEach(function (m) {
    var inLeg = {};
    qids[m].forEach(function (id) {
      assert.ok(!inLeg[id], label + ': ' + m + ' modunda ' + id + ' iki kez');
      inLeg[id] = true;
      if (COMBO.indexOf(m) >= 0) comboSeen[id] = true;
      else { assert.ok(!seen[id], label + ': ' + id + ' iki çapraz olmayan modda'); seen[id] = true; }
    });
  });
  Object.keys(comboSeen).forEach(function (id) { assert.ok(!seen[id], label + ': çapraz soru ' + id + ' başka modda da'); });
}
test('gunluk rota: soru tekrari yok, oynanan sorular da tekrarsiz', function () {
  resetAll();
  P.actions.startDaily();
  var rec = storeDay();
  checkNoRepeat(rec.qids, 'kayit');
  var played = {};
  for (var leg = 0; leg < 8; leg++) {
    var m = P.config.DAILY_ROUTE[leg];
    played[m] = [];
    for (var i = 0; i < 3; i++) { played[m].push(P.state.get().question.id); answerCurrent(); P.actions.next(); }
    if (leg < 7) P.actions.nextDailyMode();
  }
  checkNoRepeat(played, 'oynanan');
});
test('tekrar iceren yarim gun kaydi acilista onarilir (cevaplananlar yerinde)', function () {
  resetAll();
  P.actions.startDaily();
  answerCurrent(); P.actions.next(); // yaygın 1. soru cevaplandı
  var s = P.store.read(), key = P.daily.getTodayKey(), rec = s.days[key];
  var first = rec.legs.yaygin.rows[0].qId;
  rec.qids.nadir = [rec.qids.yaygin[1], rec.qids.yaygin[1], rec.qids.nadir[2]]; // bozuk: tekrar
  P.store.write(s);
  P.actions.toMenu();
  P.actions.startDaily();
  var fixed = storeDay();
  checkNoRepeat(fixed.qids, 'onarim');
  assert.strictEqual(fixed.qids.yaygin[0], first, 'cevaplanan soru yerinde');
});

console.log('game_smoke: ' + passed + '/' + total);
process.exit(passed === total ? 0 : 1);
