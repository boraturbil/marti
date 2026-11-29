// spin_test: PUSULLA pusula dönüş çekirdeği (v3/ui/spin_core.js). Çalıştırma: node v3/tools/spin_test.js
'use strict';
var path = require('path');
var core = require(path.join(__dirname, '..', 'ui', 'spin_core.js'));
var D = Math.PI / 180;
var passed = 0, total = 0, failed = [];

function test(name, fn) {
  total++;
  try { fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failed.push(name); console.log('  FAIL ' + name + ': ' + (e && e.message)); }
}
function eq(a, b, msg) { if (a !== b) throw new Error((msg || '') + ' beklenen ' + b + ', gelen ' + a); }
function near(a, b, tol, msg) { if (Math.abs(a - b) > (tol || 1e-6)) throw new Error((msg || '') + ' beklenen ~' + b + ', gelen ' + a); }
function count(list, type) { return list.filter(function (e) { return e.type === type; }).length; }

// Merkez (0,0), r=100: açı (derece) ekran koordinatı, saat yönü = artan açı
var R = 100, T = 0;
function step(c, state, deg, out) {
  T += 16;
  var a = deg * D;
  var evs = c.move(R * Math.cos(a), R * Math.sin(a), 0, 0, 35, 230, T);
  for (var i = 0; i < evs.length; i++) out.push(evs[i]);
}
// from -> to (derece), adım stepDeg; yön işaretinden
function arc(c, out, from, to, stepDeg) {
  var dir = to >= from ? 1 : -1, n = Math.round(Math.abs(to - from) / stepDeg);
  for (var i = 1; i <= n; i++) step(c, null, from + dir * Math.abs(to - from) * i / n, out);
  return to;
}
function fresh(opt) { T = 0; return core.createCore(opt); }

console.log('spin_test');

test('angDelta: sarma ve 90 derece üstü sıçrama', function () {
  near(core.angDelta(179 * D, -179 * D) / D, 2, 1e-6, 'sarma');
  eq(core.angDelta(0, 100 * D), 0, 'sıçrama');
  near(core.angDelta(10 * D, 30 * D) / D, 20, 1e-6, 'normal');
});

test('titreme (±3px) motoru açmaz; release engaged=false', function () {
  var c = fresh(), out = [];
  c.press(100, 0);
  for (var i = 0; i < 40; i++) {
    var x = (i % 2 ? 103 : 97);
    T += 16; var evs = c.move(x, 0, 0, 0, 35, 230, T); out.push.apply(out, evs);
  }
  var r = c.release(T + 16);
  eq(r.engaged, false, 'engaged');
  eq(count(out, 'engage'), 0, 'engage olayı');
});

test('30 derece ve 6px hareket tam bir kez engage eder', function () {
  var c = fresh(), out = [];
  c.press(R, 0);
  step(c, null, 0, out); // tohum
  arc(c, out, 0, 30, 10);
  eq(count(out, 'engage'), 1, 'engage sayısı');
});

test('3 saat yönü turu: 3 turn, show tam bir kez, combo 3', function () {
  var c = fresh(), out = [];
  c.press(R, 0); step(c, null, 0, out);
  arc(c, out, 0, 1085, 10);
  eq(count(out, 'turn'), 3, 'turn');
  eq(count(out, 'show'), 1, 'show');
  eq(c.combo, 3, 'combo');
  // show, 2. turda gelmeli
  var idxShow = out.findIndex(function (e) { return e.type === 'show'; });
  var turnsBefore = out.slice(0, idxShow).filter(function (e) { return e.type === 'turn'; }).length;
  eq(turnsBefore, 2, 'show 2. turda');
});

test('saat yönünün tersi de tur sayar', function () {
  var c = fresh(), out = [];
  c.press(R, 0); step(c, null, 0, out);
  arc(c, out, 0, -1085, 10);
  eq(count(out, 'turn'), 3, 'turn');
  eq(c.combo, 3, 'combo');
});

test('ters yön: 2.5 tur, 170 derece geri -> combo 0; sonra 2 tur geri -> combo 2, show tekrar yok', function () {
  var c = fresh(), out = [];
  c.press(R, 0); step(c, null, 0, out);
  var at = arc(c, out, 0, 900, 10); // 2.5 tur, show 2. turda
  eq(c.combo, 2, 'iki tur sonrası combo');
  eq(count(out, 'show'), 1, 'ilk show');
  var at2 = arc(c, out, at, at - 170, 10); // geri 170 derece (> REVERSE_DEG 140)
  eq(c.combo, 0, 'yön değişince combo sıfır');
  arc(c, out, at2, at2 - 730, 10); // geri 2+ tur
  eq(c.combo, 2, 'geri iki tur combo');
  eq(count(out, 'show'), 1, 'show bir daha gelmez');
});

test('merkez ölü bölgesi (r<35) dönüş eklemez, sıçrama yaratmaz', function () {
  var c = fresh(), out = [];
  c.press(R, 0); step(c, null, 0, out);
  arc(c, out, 0, 30, 10);            // +30
  for (var i = 0; i < 3; i++) { T += 16; out.push.apply(out, c.move(20 * Math.cos((40 + 10 * i) * D), 20 * Math.sin((40 + 10 * i) * D), 0, 0, 35, 230, T)); }
  step(c, null, 70, out);            // tohum (yeniden başlar, delta yok)
  step(c, null, 80, out);            // +10
  near(c.spin, 40, 1e-6, 'toplam dönüş');
});

test('10 tur: milestone tam [5,10]; 11. turda yeni yok', function () {
  var c = fresh(), out = [];
  c.press(R, 0); step(c, null, 0, out);
  var at = arc(c, out, 0, 3600 + 5, 10);
  var ms = out.filter(function (e) { return e.type === 'milestone'; }).map(function (e) { return e.n; });
  eq(JSON.stringify(ms), '[5,10]', 'milestone 10 turda');
  arc(c, out, at, at + 360, 10);
  var ms2 = out.filter(function (e) { return e.type === 'milestone'; }).map(function (e) { return e.n; });
  eq(JSON.stringify(ms2), '[5,10]', 'milestone 11. turda');
});

test('inertia: 1000 derece/sn -> done < 3 sn, |v| azalan, hedef 360 katı', function () {
  var c = fresh(), out = [];
  c.press(R, 0); step(c, null, 0, out);
  for (var i = 1; i <= 30; i++) step(c, null, i * 16, out); // 16 derece / 16 ms ~ 1000 derece/sn
  var r = c.release(T);
  eq(r.engaged, true, 'engaged');
  if (r.v < 700) throw new Error('v düşük: ' + r.v);
  var prev = Math.abs(r.v), done = false, frames = 0, spinAtStart = c.spin, positiveV = r.v > 0;
  while (frames < 300 && !done) {
    var s = c.inertia(1 / 60);
    var cur = Math.abs(c.v);
    if (cur > prev + 1e-9) throw new Error('|v| arttı');
    prev = cur; frames++;
    done = s.done;
  }
  if (!done) throw new Error('5 sn içinde bitmedi');
  if (frames / 60 > 3) throw new Error('süre ' + frames / 60 + ' sn');
  var tgt = c.settleTarget();
  eq(tgt % 360, 0, 'hedef 360 katı');
  if (positiveV && tgt < c.spin) throw new Error('hedef spin\'in altında');
});

test('inertia: 5000 derece/sn -> v 1440 ile sınırlanır', function () {
  var c = fresh(), out = [];
  c.press(R, 0); step(c, null, 0, out);
  for (var i = 1; i <= 30; i++) step(c, null, i * 80, out); // 80 derece / 16 ms ~ 5000
  var r = c.release(T);
  eq(r.v, 1440, 'clamp');
});

test('rekor: best 3, 4 tur -> tek record n=4', function () {
  var c = fresh({ best: 3 }), out = [];
  c.press(R, 0); step(c, null, 0, out);
  arc(c, out, 0, 1440 + 5, 10);
  eq(count(out, 'record'), 1, 'record');
  eq(out.filter(function (e) { return e.type === 'record'; })[0].n, 4, 'record n');
});

test('segment: bir tam turda 8 seg (±1)', function () {
  var c = fresh(), out = [];
  c.press(R, 0); step(c, null, 0, out);
  arc(c, out, 0, 365, 10);
  var n = count(out, 'seg');
  if (Math.abs(n - 8) > 1) throw new Error('seg sayısı ' + n);
});

// --- imleç turu (basılı tuş yok) ---
function hstep(c, out, deg) {
  T += 16;
  var a = deg * D;
  var evs = c.hover(R * Math.cos(a), R * Math.sin(a), 0, 0, 35, 230, T);
  for (var i = 0; i < evs.length; i++) out.push(evs[i]);
}
function harc(c, out, from, to, stepDeg) {
  var dir = to >= from ? 1 : -1, n = Math.round(Math.abs(to - from) / stepDeg);
  for (var i = 1; i <= n; i++) hstep(c, out, from + dir * Math.abs(to - from) * i / n);
}

test('hover: 3 saat yönü turu -> launch tam bir kez, combo 3, hovering', function () {
  var c = fresh({ hoverTurns: 3 }), out = [];
  harc(c, out, 0, 365, 10);
  harc(c, out, 365, 725, 10);
  harc(c, out, 725, 1085, 10);
  harc(c, out, 1085, 1090, 10);
  eq(count(out, 'launch'), 1, 'launch sayısı');
  eq(c.combo, 3, 'combo');
  eq(c.hovering, true, 'hovering');
});

test('hover: düz çizgi (yarıçap %25 üstü değişim) tur saymaz', function () {
  var c = fresh(), out = [];
  // y=60 hattı, x: -100 -> 100: r 60..117 (oran ~1.95), tur ve seg üretmez
  for (var x = -100; x <= 100; x += 4) { T += 16; out.push.apply(out, c.hover(x, 60, 0, 0, 35, 230, T)); }
  eq(count(out, 'turn'), 0, 'düz çizgide turn');
  eq(count(out, 'seg'), 0, 'düz çizgide seg');
  eq(c.hovering, false, 'hovering kapalı');
});

test('hover: hoverStop progress sıfırlar; rekor (best) korunur', function () {
  var c = fresh(), out = [];
  harc(c, out, 0, 375, 10);
  eq(c.combo, 1, 'combo 1');
  c.hoverStop();
  eq(c.combo, 0, 'combo sıfır');
  eq(c.visible, false, 'görünmez');
  eq(c.best >= 1, true, 'best en az 1');
});

test('hover: hoverTurns:0 -> imleç turu oyunu başlatmaz', function () {
  var c = fresh({ hoverTurns: 0 }), out = [];
  harc(c, out, 0, 1500, 10);
  eq(count(out, 'launch'), 0, 'launch yok');
  eq(c.combo >= 4, true, 'turlar sayılmaya devam eder');
});

test('hover: 3. tur sonrası yeni launch yok', function () {
  var c = fresh({ hoverTurns: 3 }), out = [];
  harc(c, out, 0, 1100, 10);
  var more = [];
  harc(c, more, 1100, 1500, 10);
  eq(count(out, 'launch') + count(more, 'launch'), 1, 'toplam launch');
});

test('easeOutQuart: 0 -> 0, 1 -> 1, monoton artan', function () {
  var E = core.easeOutQuart;
  near(E(0), 0, 1e-9, 'e0'); near(E(1), 1, 1e-9, 'e1');
  var prev = -1;
  for (var i = 0; i <= 20; i++) { var v = E(i / 20); if (v < prev) throw new Error('azalan'); prev = v; }
});

test('landDeg: en az 1 tam tur, hedef açıda durur', function () {
  var cases = [[10, 0], [350, 0], [0, 0], [123, 45], [-200, 0]];
  cases.forEach(function (cs) {
    var f = core.landDeg(cs[0], cs[1], 1), mod = ((f % 360) + 360) % 360;
    near(mod, ((cs[1] % 360) + 360) % 360, 1e-9, 'hedef mod 360 ' + cs[0]);
    if (f - cs[0] < 360 - 1e-9) throw new Error('tam tur yok ' + cs[0]);
    if (f - cs[0] > 720 + 1e-9) throw new Error('fazla dönüş ' + cs[0]);
  });
});

test('nearestId: iğne açısına en yakın kadran (dairesel)', function () {
  var list = [{ id: 'yaygin', ang: 0 }, { id: 'yeni', ang: 90 }, { id: 'nadir', ang: 180 }, { id: 'eski', ang: 270 }];
  eq(core.nearestId(5, list), 'yaygin', '5');
  eq(core.nearestId(-5, list), 'yaygin', '-5');
  eq(core.nearestId(355, list), 'yaygin', '355');
  eq(core.nearestId(100, list), 'yeni', '100');
  eq(core.nearestId(1000 + 185, list), 'yeni', '1185 = 105 derece -> yeni');
  eq(core.nearestId(1000 + 265, list), 'nadir', '1265 = 185 derece -> nadir');
  eq(core.nearestId(200, []), null, 'boş liste');
});

console.log('spin_test: ' + passed + '/' + total);
if (failed.length) { console.log('basarisiz: ' + failed.join(' | ')); process.exit(1); }
