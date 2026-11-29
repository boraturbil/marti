/* PUSULLA PUSULA SPIN — saf çekirdek (DOM yok, zaman dışarıdan verilir). Test: v3/tools/spin_test.js.
 * Dial açısı, eylemsizlik, tur sayımı, combo, kilometre taşı, imleç-turu (hover) ve rekor burada; efektler spin.js'te.
 * Kadran sabit kalır; dönen tek parça iğnedir (açı = dial/iğne açısı). */
(function (g) {
  'use strict';
  var PI = Math.PI, D = 180 / PI;

  // a: yeni açı, prev: önceki açı (radyan). Sarmayı (±π) düzeltir, 90°'den büyük sıçramayı 0 sayar.
  function angDelta(prev, a) {
    var d = a - prev;
    if (d > PI) d -= 2 * PI; else if (d < -PI) d += 2 * PI;
    if (Math.abs(d) > PI / 2) return 0;
    return d;
  }
  function segIndex(deg) { return Math.floor(deg / 45); }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function easeOutQuart(p) { var u = 1 - clamp(p, 0, 1); return 1 - u * u * u * u; }
  // Çark: from (derece) konumundan en az minTurns tam tur sonra, target (derece) açısında duran mutlak açı.
  function landDeg(from, target, minTurns) {
    var delta = ((target - from) % 360 + 360) % 360;
    return from + minTurns * 360 + delta;
  }
  // a (derece) açısına en yakın kadran; list: [{id, ang}]. Dairesel fark kullanılır.
  function nearestId(a, list) {
    var best = null, bd = 1e9, n = ((a % 360) + 360) % 360;
    for (var i = 0; i < list.length; i++) {
      var diff = Math.abs((((n - list[i].ang) % 360) + 540) % 360 - 180);
      if (diff < bd) { bd = diff; best = list[i].id; }
    }
    return best;
  }

  function createCore(opt) {
    opt = opt || {};
    var SHOW_AT = opt.showAt != null ? opt.showAt : 2;
    var MILES = opt.milestones || [5, 10, 20, 30, 50, 100];
    var ENGAGE_DEG = opt.engageDeg != null ? opt.engageDeg : 30;
    var ENGAGE_PX = opt.engagePx != null ? opt.engagePx : 6;
    var REVERSE_DEG = opt.reverseDeg != null ? opt.reverseDeg : 90; // orta: küçük geri dönüşler bozmaz, belirgin yön değişimi sıfırlar
    var HOVER_TURNS = opt.hoverTurns != null ? opt.hoverTurns : 0; // 0: imleç turu oyunu BAŞLATMAZ (yalnız minigame: sayaç+efekt+ses)
    var HOVER_WINDOW = opt.hoverWindowMs || 12000;

    var spin = 0, v = 0, combo = 0, sessionTurns = 0, best = +opt.best || 0;
    var visible = false, engaged = false, armed = false, settling = false;
    var x0 = 0, y0 = 0, prevA = null, gest = 0, net = 0, maxTurns = 0, lastDir = 0, rev = 0;
    var lastT = null, lastSeg = segIndex(0), ms = {}, recordDone = false;
    // imleç turu (hover): basılı tuş yok, daire çizen imleç
    var hovering = false, launched = false, hvDev = 0, hvR0 = 0, hvA = null, hvR = 0, hvStart = 0, hvPend = 0;
    var hvX = 0, hvY = 0, hvHead = null, hvHd = 0;
    var HOVER_START_DEG = 30;

    function turnsOut(out) {
      var t = Math.floor(Math.abs(net) / 360);
      var need = hovering ? 1 : SHOW_AT;
      while (t > maxTurns) {
        maxTurns++; combo++; sessionTurns++;
        out.push({ type: 'turn', n: combo });
        if (!visible && combo >= need) { visible = true; out.push({ type: 'show' }); }
        if (MILES.indexOf(combo) >= 0 && !ms[combo]) { ms[combo] = true; out.push({ type: 'milestone', n: combo }); }
        if (combo > best) {
          if (best > 0 && !recordDone) { recordDone = true; out.push({ type: 'record', n: combo }); }
          best = combo;
        }
      }
    }
    // dd: derece cinsinden adım. Yön değişimi (REVERSE_DEG üstü) turu sıfırlar.
    function applyNet(dd, out) {
      if (dd === 0) return;
      var sg = dd > 0 ? 1 : -1;
      if (lastDir !== 0 && sg !== lastDir) {
        rev += Math.abs(dd);
        if (rev > REVERSE_DEG) { net = 0; maxTurns = 0; combo = 0; rev = 0; lastDir = sg; }
        else net += dd;
      } else { rev = 0; lastDir = sg; net += dd; }
      turnsOut(out);
    }
    function applySpin(dd, out) {
      var before = lastSeg;
      spin += dd;
      var si = segIndex(spin), diff = si - before;
      if (engaged || hovering) for (var i = 0; i < Math.min(Math.abs(diff), 8); i++) out.push({ type: 'seg' });
      lastSeg = si;
    }
    function resetRun() {
      net = 0; maxTurns = 0; combo = 0; rev = 0; lastDir = 0; hvStart = 0; launched = false; visible = false;
    }

    var api = {
      press: function (x, y) {
        armed = true; x0 = x; y0 = y; prevA = null; gest = 0; engaged = false; lastT = null;
      },
      move: function (x, y, cx, cy, rMin, rMax, tMs) {
        var out = [];
        if (!armed) return out;
        var dx = x - cx, dy = y - cy, r = Math.sqrt(dx * dx + dy * dy);
        var a = Math.atan2(dy, dx);
        if (r < rMin || r > rMax) { prevA = null; lastT = tMs; return out; }
        if (prevA !== null) {
          var dd = angDelta(prevA, a) * D;
          var dt = lastT == null ? 0.016 : Math.max(4, tMs - lastT) / 1000;
          if (dd !== 0) {
            v = 0.7 * v + 0.3 * (dd / dt);
            gest += dd;
            applySpin(dd, out);
            applyNet(dd, out);
          }
        }
        prevA = a; lastT = tMs;
        var mx = x - x0, my = y - y0;
        if (!engaged && Math.abs(gest) >= ENGAGE_DEG - 1e-6 && Math.sqrt(mx * mx + my * my) >= ENGAGE_PX) {
          engaged = true;
          out.unshift({ type: 'engage' });
        }
        return out;
      },
      // imleç turu: basılı tuş yoksa çağrılır. Daire dışı/yarıçap sıçraması (düz çizgi) turu iptal eder.
      // 3. tam turda {type:'launch'} üretir (tek sefer). Dönen yalnız iğne; kadran sabit.
      hover: function (x, y, cx, cy, rMin, rMax, tMs) {
        var out = [];
        if (armed || launched) return out;
        var dx = x - cx, dy = y - cy, r = Math.sqrt(dx * dx + dy * dy);
        var a = Math.atan2(dy, dx);
        if (r < rMin || r > rMax) { if (!hovering) hvA = null; return out; }
        var hsx = x - hvX, hsy = y - hvY; hvX = x; hvY = y;
        if (Math.sqrt(hsx * hsx + hsy * hsy) >= 2) { var hdr = Math.atan2(hsy, hsx); if (hvHead !== null) hvHd += angDelta(hvHead, hdr) * D; hvHead = hdr; }
        if (hvA === null) { hvA = a; hvR = r; hvHead = null; hvHd = 0; return out; }
        // daire kontrolü: yarıçap %25'ten fazla oynarsa bu düz bir çizgi, tur sayma
        var hvRef = hovering ? hvR0 : hvR;
        if (Math.abs(r - hvRef) > (hovering ? 0.6 : 0.5) * hvRef) {
          if (hovering) {
            hvA = a; hvR = 0.5 * hvR + 0.5 * r;
            if (++hvDev > 30) { hovering = false; hvA = null; hvDev = 0; resetRun(); out.push({ type: 'hreset' }); } // uzun süre daire dışı: bitti
            return out;
          }
          hvA = a; hvR = r; hvPend = 0; hvHead = null; hvHd = 0;
          return out;
        }
        hvDev = 0;
        hvR = 0.8 * hvR + 0.2 * r;
        var dd = angDelta(hvA, a) * D;
        hvA = a;
        if (dd === 0) return out;
        if (!hovering) {
          // dönüş ancak 30° daireyel yay toplanınca başlar (tek düz harekette kıpırdamaz)
          hvPend += dd;
          // daire: hareket yönü (heading) sapması da süpürmeyle orantılı olmalı; düz çizgide heading sabit
          if (Math.abs(hvPend) < HOVER_START_DEG || Math.abs(hvHd) < 0.5 * Math.abs(hvPend)) return out;
          hvHd = 0;
          dd = hvPend; hvPend = 0;
          hovering = true; hvStart = tMs; hvR0 = hvR;
        }
        if (HOVER_TURNS > 0 && hvStart && tMs - hvStart > HOVER_WINDOW) { resetRun(); hvStart = tMs; }
        applySpin(dd, out);
        applyNet(dd, out);
        if (HOVER_TURNS > 0 && combo >= HOVER_TURNS && !launched) { launched = true; out.push({ type: 'launch' }); }
        return out;
      },
      // imleç turu bitti (ayrıldı/duraksadı/tıkladı): sayaç sıfırlanır, iğne yaylanır (spin.js)
      hoverStop: function () {
        hovering = false; hvA = null; hvPend = 0; hvHead = null; hvHd = 0;
        if (!launched) resetRun();
      },
      release: function (tMs) {
        if (!armed) return { engaged: false, v: 0 };
        armed = false;
        if (!engaged) return { engaged: false, v: 0 };
        if (lastT != null && tMs - lastT > 80) v = 0; // tutup bekledi: fırlatma yok
        v = clamp(v, -1440, 1440);
        return { engaged: true, v: v };
      },
      // eylemsizlik adımı (dtSec saniye). Dönüşler sayılır.
      inertia: function (dtSec) {
        var out = [];
        if (v !== 0) {
          var dd = v * dtSec;
          if (dd !== 0) { applySpin(dd, out); applyNet(dd, out); }
          v *= Math.exp(-2.2 * dtSec);
        }
        return { events: out, done: Math.abs(v) < 90 };
      },
      // yaylanma: spin'i turlamadan (combo sayılmadan) ayarlar; yalnız tik üretir
      settleSet: function (deg) {
        settling = true;
        var out = [];
        var before = lastSeg;
        spin = deg;
        var si = segIndex(spin), diff = si - before;
        if (engaged) for (var i = 0; i < Math.min(Math.abs(diff), 8); i++) out.push({ type: 'seg' });
        lastSeg = si;
        return out;
      },
      settleTarget: function () {
        var k = spin / 360;
        if (v > 0) return Math.ceil(k) * 360;
        if (v < 0) return Math.floor(k) * 360;
        return Math.round(k) * 360;
      },
      settleEnd: function () {
        settling = false; spin = 0; v = 0; lastSeg = segIndex(0); engaged = false;
      },
      // oturum sonu: combo, tur ve görünürlük sıfırlanır; rekor saklanır
      endSession: function () {
        combo = 0; sessionTurns = 0; visible = false; net = 0; maxTurns = 0; rev = 0; lastDir = 0;
        ms = {}; recordDone = false; v = 0; spin = 0; lastSeg = segIndex(0); engaged = false; armed = false; settling = false;
        hovering = false; launched = false; hvA = null; hvStart = 0; hvHead = null; hvHd = 0;
      },
      // pointer olayı dışında dışarıdan zorla durdurma (iptal)
      stop: function () { v = 0; armed = false; engaged = false; }
    };
    Object.defineProperty(api, 'spin', { get: function () { return spin; } });
    Object.defineProperty(api, 'v', { get: function () { return v; } });
    Object.defineProperty(api, 'combo', { get: function () { return combo; } });
    Object.defineProperty(api, 'sessionTurns', { get: function () { return sessionTurns; } });
    Object.defineProperty(api, 'best', { get: function () { return best; } });
    Object.defineProperty(api, 'visible', { get: function () { return visible; } });
    Object.defineProperty(api, 'engaged', { get: function () { return engaged; } });
    Object.defineProperty(api, 'settling', { get: function () { return settling; } });
    Object.defineProperty(api, 'hovering', { get: function () { return hovering; } });
    Object.defineProperty(api, 'launched', { get: function () { return launched; } });
    return api;
  }

  var api = {
    createCore: createCore, angDelta: angDelta, segIndex: segIndex,
    easeOutQuart: easeOutQuart, landDeg: landDeg, nearestId: nearestId
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  g.PUSULLA = g.PUSULLA || {};
  g.PUSULLA.spinCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
