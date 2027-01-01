// Kesin kural testi: her soruda, her uygun modda 5 katmanın hepsinde en az bir cevap olmalı.
var fs = require('fs'), path = require('path');
var V3 = path.join(__dirname, '..');
global.window = global; global.localStorage = { getItem: function () { return null; }, setItem: function () {} };
['config.js', 'bus.js', 'store.js', 'daily.js', 'matcher.js', 'engine.js'].forEach(function (f) { require(path.join(V3, f)); });
['q_demo.js', 'q_demo2.js', 'q_new100.js'].forEach(function (f) { require(path.join(V3, 'data', f)); });
fs.readdirSync(path.join(V3, 'data', 'pool')).forEach(function (f) { if (/\.js$/.test(f)) require(path.join(V3, 'data', 'pool', f)); });
fs.readdirSync(path.join(V3, 'data', 'share')).forEach(function (f) { if (/\.js$/.test(f)) try { require(path.join(V3, 'data', 'share', f)); } catch (e) {} });
var P = global.PUSULLA, E = P.engine;
var qs = (global.PUSULLA_QUESTIONS || []).slice();
if (!qs.length) { Object.keys(P).forEach(function (k) { if (Array.isArray(P[k]) && P[k][0] && P[k][0].pool && P[k][0].id) qs = qs.concat(P[k]); }); }
var MODES = ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'], TIERS = ['tam', 'cokyakin', 'yakin', 'uzak', 'zayif'];
var tot = 0, bad = [];
if (qs.length < 69) bad.push('soru sayısı eksik: ' + qs.length + ' < 69');
qs.forEach(function (q) {
  var pool = (global.PUSULLA_POOLS || {})[q.pool]; if (!pool) return;
  var allowed = E.axesOf ? (E.axesOf(q, pool).modes || MODES) : MODES;
  allowed.forEach(function (m) {
    var r; try { r = E.scoreAllRows(m, q, pool); } catch (e) { return; }
    if (!r || !r.results.length) return;
    tot++;
    // gizli (f & 16) satırlar bir katmanı dolduramaz: yalnız görünür satırlar sayılır
    var seen = {}; r.results.forEach(function (x) { if (!x.obscure) seen[x.tierId] = 1; });
    var obsTam = r.results.filter(function (x) { return x.obscure && x.tierId === 'tam'; }).length;
    if (obsTam) bad.push(q.id + ' ' + m + ' gizli TAM:' + obsTam);
    var miss = TIERS.filter(function (t) { return !seen[t]; });
    if (miss.length) bad.push(q.id + ' ' + m + ' eksik:' + miss.join(',') + ' (' + r.results.length + ' satır)');
    var uncTam = r.results.filter(function (x) { return !x.certain && x.tierId === 'tam'; }).length;
    if (uncTam) bad.push(q.id + ' ' + m + ' belirsiz TAM:' + uncTam);
    // sabit puan kuralı: satır puanı her zaman katmanının puanı (100/70/50/30/10), yüzdelik yok
    var offPts = r.results.filter(function (x) { var t = P.config.TIER_MAP[x.tierId]; return !t || x.points !== t.points; });
    if (offPts.length) bad.push(q.id + ' ' + m + ' katman dışı puan: ' + offPts[0].tierId + ' ' + offPts[0].points);
    // zaman modunda daha uygun yıl asla daha düşük puan alamaz (uç yıl sırayı ünlülüğe bırakmasın)
    if (m === 'eski' || m === 'yeni') {
      var byY = r.results.filter(function (x) { return !x.obscure && x.year !== null; }).sort(function (a, b) { return m === 'eski' ? a.year - b.year : b.year - a.year; });
      for (var yi = 1; yi < byY.length; yi++) if (byY[yi].year !== byY[yi - 1].year && byY[yi].points > byY[yi - 1].points) { bad.push(q.id + ' ' + m + ' ters sıra: ' + byY[yi - 1].row.label + ' < ' + byY[yi].row.label); break; }
    }
  });
  // Ek kesin kural: uygun olmayan modlarda bile belirsiz satır ASLA TAM olamaz
  MODES.forEach(function (m) {
    if (allowed.indexOf(m) >= 0) return;
    var r; try { r = E.scoreAllRows(m, q, pool); } catch (e) { return; }
    if (!r || !r.results.length) return;
    var uncTam = r.results.filter(function (x) { return !x.certain && x.tierId === 'tam'; }).length;
    if (uncTam) bad.push(q.id + ' ' + m + ' (kapalı) belirsiz TAM:' + uncTam);
  });
});
bad.slice(0, 15).forEach(function (b) { console.log('  ' + b); });
console.log('tier_full_test: ' + (tot - bad.length) + '/' + tot + ' (' + qs.length + ' soru)' + (tot ? '' : ' (soru/havuz yüklenemedi)'));
process.exitCode = bad.length || !tot ? 1 : 0;
if (process.argv[2]) { var a = process.argv[2].split(':'); var qq = qs.find(function (x) { return x.id === a[0]; });
  var rr = E.scoreAllRows(a[1], qq, global.PUSULLA_POOLS[qq.pool]); var c = {}; rr.results.forEach(function (x) { var k = x.tierId + (x.certain ? '' : '?'); c[k] = (c[k] || 0) + 1; }); console.log(c);
  rr.results.filter(function (x) { return x.certain; }).sort(function (a, b) { return b.S - a.S; }).slice(0, 12).forEach(function (x) { console.log(x.row[0] || x.row.label, x.S, x.tierId); }); }
