// ui/countdown.js testi: Türkiye saatiyle gece yarısına kalan süre, biçim ve gün geçişinde menüye dönüş.
// Kullanım: node v3/tools/countdown_test.js
'use strict';
var assert = require('assert'), path = require('path');
var acts = [], emitted = [], intervalFn = null, dayKey = '2026-12-02';
global.window = global;
var DAILY = require(path.join(__dirname, '..', 'daily.js'));
// Türkiye saati (UTC+3) -> an
function tr(y, mo, d, h, mi, s, ms) { return new Date(Date.UTC(y, mo, d, h - 3, mi, s, ms || 0)); }
global.setInterval = function (fn) { intervalFn = fn; return 1; };
global.clearInterval = function () { intervalFn = null; };
global.PUSULLA = {
  daily: { getTodayKey: function () { return dayKey; }, msToNextDay: DAILY.msToNextDay },
  events: { emit: function (n) { emitted.push(n); } },
  ui: { parts: {}, screen: 'summary', util: { h: function () { return {}; }, act: function (a) { acts.push(a); }, reducedMotion: function () { return true; } } }
};
require(path.join(__dirname, '..', 'ui', 'countdown.js'));
var CD = global.PUSULLA.ui.parts.countdown;
var passed = 0, total = 0;
function test(name, fn) { total++; try { fn(); passed++; } catch (e) { console.error('BAŞARISIZ:', name, '-', e.message); } }

test('18:00 -> 6 saat', function () {
  assert.strictEqual(CD.msLeft(tr(2026, 11, 2, 18, 0, 0)), 6 * 3600 * 1000);
  assert.strictEqual(CD.fmt(CD.msLeft(tr(2026, 11, 2, 18, 0, 0))), '06:00:00');
});
test('23:59:59.5 -> 00:00:01 (yukarı yuvarlanır, 0 gösterilmeden gün döner)', function () {
  assert.strictEqual(CD.fmt(CD.msLeft(tr(2026, 11, 2, 23, 59, 59, 500))), '00:00:01');
});
test('00:00:00 -> tam 24 saat', function () {
  assert.strictEqual(CD.fmt(CD.msLeft(tr(2026, 11, 3, 0, 0, 0))), '24:00:00');
});
test('biçim iki haneli: 9 sa 5 dk 3 sn', function () {
  assert.strictEqual(CD.fmt((9 * 3600 + 5 * 60 + 3) * 1000), '09:05:03');
});
test('gün değişince özet ekranından menüye dönülür', function () {
  var seen = [];
  CD.watch(function (ms) { seen.push(ms); });
  assert.ok(intervalFn, 'saniyelik sayaç kuruldu');
  intervalFn();
  assert.strictEqual(acts.length, 0, 'aynı gün: dönüş yok');
  dayKey = '2026-12-03';
  intervalFn();
  assert.deepStrictEqual(acts, ['toMenu']);
  assert.ok(emitted.indexOf('day:rollover') >= 0);
  assert.ok(seen.length >= 3);
});
test('soru ortasında gün dönerse ekrana dokunulmaz', function () {
  acts = []; global.PUSULLA.ui.screen = 'question'; dayKey = '2026-12-04';
  intervalFn();
  assert.strictEqual(acts.length, 0);
});

test('gün Türkiye saatiyle 00:00da döner', function () {
  assert.strictEqual(DAILY.getTodayKey(tr(2026, 11, 2, 23, 59, 59, 999)), '2026-12-02');
  assert.strictEqual(DAILY.getTodayKey(tr(2026, 11, 3, 0, 0, 0)), '2026-12-03');
  assert.strictEqual(DAILY.getTodayKey(tr(2026, 6, 15, 0, 0, 0)), '2026-07-15', 'yazın da UTC+3');
  assert.strictEqual(DAILY.getTodayKey(tr(2026, 11, 31, 24, 0, 0)), '2027-01-01');
});

console.log('countdown_test: ' + passed + '/' + total);
if (passed !== total) process.exit(1);
