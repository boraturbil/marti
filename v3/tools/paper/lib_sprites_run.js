// lib_sprites.js içindeki kodla çizilmiş sprite'ları headless Edge'de çizer, saydam kenarları kırpar,
// assets/paper/props/lib/<ad>.webp olarak yazar. Kullanım: node tools/paper/lib_sprites_run.js [kontak.png]
'use strict';
var cp = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
var V3 = path.join(__dirname, '..', '..');
var OUT = path.join(V3, 'assets', 'paper', 'props', 'lib');
var SHEET = process.argv[2] || null;
var EDGE = ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'].find(fs.existsSync);
var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

function launch() {
  return new Promise(function (resolve, reject) {
    var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'libspr-'));
    var p = cp.spawn(EDGE, ['--headless=new', '--no-first-run', '--remote-debugging-port=0', '--user-data-dir=' + dir, 'about:blank'], { stdio: ['ignore', 'pipe', 'pipe'] });
    var err = '';
    p.stderr.on('data', function (c) { err += c; var m = /DevTools listening on (ws:\/\/\S+)/.exec(err); if (m) resolve({ p: p, ws: m[1] }); });
    setTimeout(function () { reject(new Error('edge timeout')); }, 20000);
  });
}
async function cdp(wsUrl) {
  var list = await (await fetch(wsUrl.replace(/^ws:/, 'http:').replace(/\/devtools\/browser\/.*$/, '/json/list'))).json();
  var page = list.find(function (t) { return t.type === 'page'; });
  var ws = new WebSocket(page.webSocketDebuggerUrl), id = 1, pend = {};
  await new Promise(function (r) { ws.addEventListener('open', r); });
  ws.addEventListener('message', function (e) { var m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m.result || m.error); delete pend[m.id]; } });
  return { send: function (method, params) { return new Promise(function (r) { var i = id++; pend[i] = r; ws.send(JSON.stringify({ id: i, method: method, params: params || {} })); }); }, close: function () { ws.close(); } };
}
// sayfada: çiz, alfa > 8 olan sınırlara kırp (+4 px pay), webp dataURL döndür
var PAGE_FN = function (sheet) {
  var out = {}, crops = [];
  PAPERLIB.names.forEach(function (n) {
    var cv = PAPERLIB.render(n), c = cv.getContext('2d'), d = c.getImageData(0, 0, cv.width, cv.height).data;
    var x0 = cv.width, y0 = cv.height, x1 = -1, y1 = -1;
    for (var y = 0; y < cv.height; y++) for (var x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(cv.width - 1, x1 + 4); y1 = Math.min(cv.height - 1, y1 + 4);
    var o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
    o.getContext('2d').drawImage(cv, -x0, -y0);
    out[n] = o.toDataURL('image/webp', 0.9);
    crops.push([n, o]);
  });
  if (sheet) {
    var W = 1400, pad = 14, x = pad, y = pad, rowH = 0, cells = [];
    crops.forEach(function (it) { var s = Math.min(1, 200 / it[1].height, 300 / it[1].width), w = it[1].width * s, h = it[1].height * s; if (x + w > W - pad) { x = pad; y += rowH + 30; rowH = 0; } cells.push([it, x, y, w, h]); x += w + pad; rowH = Math.max(rowH, h); });
    var sh = document.createElement('canvas'); sh.width = W; sh.height = y + rowH + 40;
    var c2 = sh.getContext('2d'); c2.fillStyle = '#9d90b4'; c2.fillRect(0, 0, W, sh.height); c2.font = '14px sans-serif'; c2.fillStyle = '#20142a';
    cells.forEach(function (cl) { c2.drawImage(cl[0][1], cl[1], cl[2], cl[3], cl[4]); c2.fillText(cl[0][0], cl[1], cl[2] + cl[4] + 16); });
    out.__sheet = sh.toDataURL('image/png');
  }
  return out;
};
(async function () {
  fs.mkdirSync(OUT, { recursive: true });
  var e = await launch();
  try {
    var c = await cdp(e.ws);
    await c.send('Runtime.enable');
    await c.send('Runtime.evaluate', { expression: fs.readFileSync(path.join(__dirname, 'lib_sprites.js'), 'utf8') });
    var r = await c.send('Runtime.evaluate', { expression: '(' + PAGE_FN.toString() + ')(' + JSON.stringify(!!SHEET) + ')', returnByValue: true });
    if (!r || !r.result || !r.result.value) throw new Error('çizim başarısız: ' + JSON.stringify(r).slice(0, 400));
    var v = r.result.value;
    Object.keys(v).forEach(function (n) {
      var buf = Buffer.from(v[n].replace(/^data:[^,]+,/, ''), 'base64');
      if (n === '__sheet') { fs.writeFileSync(SHEET, buf); console.log('kontak', SHEET); return; }
      fs.writeFileSync(path.join(OUT, n + '.webp'), buf);
      console.log(n, buf.length);
    });
    c.close();
  } finally { e.p.kill(); }
})().catch(function (err) { console.error(err); process.exit(1); });
