// 2K (2560x1440) ekran görüntüleri: headless Edge + CDP. Kullanım: node tools/shots2k.js [url]
// Varsayılan url http://localhost:5175/ (çalışan sunucu gerekir). Çıktı: shots/2k/*.png
'use strict';
var cp = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
var URL0 = process.argv[2] || 'http://localhost:5175/';
var SIZES = [[2560, 1440], [1920, 1080]];
var W = 2560, H = 1440;
var OUT = path.join(__dirname, '..', 'shots', '2k');
fs.mkdirSync(OUT, { recursive: true });
var EDGE = ['C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'].find(fs.existsSync);

function launch() {
  return new Promise(function (resolve, reject) {
    var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shots2k-'));
    var p = cp.spawn(EDGE, ['--headless=new', '--no-first-run', '--hide-scrollbars', '--remote-debugging-port=0', '--window-size=' + W + ',' + H, '--user-data-dir=' + dir, 'about:blank'], { stdio: ['ignore', 'pipe', 'pipe'] });
    var err = '';
    p.stderr.on('data', function (c) { err += c; var m = /DevTools listening on (ws:\/\/\S+)/.exec(err); if (m) resolve({ p: p, ws: m[1] }); });
    setTimeout(function () { reject(new Error('edge timeout ' + err)); }, 15000);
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
var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
async function shot(c, name) {
  var r = await c.send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(r.data, 'base64'));
  console.log('yazıldı', name);
}
var DAY = "(function(){var L=['yaygin','nadir','eski','yeni','klasik','gundem','antika','kesif'],T=['tam','cokyakin','yakin','uzak','zayif'],P={tam:100,cokyakin:70,yakin:50,uzak:30,zayif:10};" +
  "var legs=L.map(function(id,i){var t=[0,1,2].map(function(j){return T[(i+j*2)%5]});return {modeId:id,tiers:t,score:t.reduce(function(s,x){return s+P[x]},0),max:300}});" +
  "PUSULLA.bus.emit('day:complete',{legs:legs,score:legs.reduce(function(s,l){return s+l.score},0),max:2400,streak:3,dayNumber:12,shareText:'Pusulla #12',rows:[{answer:'Paris',points:100,tierId:'tam',subject:'Olimpiyat'},{answer:'ChatGPT',points:70,tierId:'cokyakin',subject:'Yapay zeka'},{answer:'Bal',points:100,tierId:'tam',subject:'Kahvaltılık'}]});})()";

async function run(w, h) {
  W = w; H = h;
  var e = await launch();
  try {
    var c = await cdp(e.ws);
    await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    await c.send('Page.enable');
    await c.send('Page.navigate', { url: URL0 });
    await sleep(4000);
    await shot(c, 'menu_' + W);
    await c.send('Runtime.evaluate', { expression: "PUSULLA.actions.selectMode('yaygin')" });
    await sleep(3500);
    await shot(c, 'soru_' + W);
    await c.send('Runtime.evaluate', { expression: DAY });
    await sleep(2500);
    await shot(c, 'oyun_sonu_' + W);
    c.close();
  } finally { e.p.kill(); }
}
(async function () { for (var i = 0; i < SIZES.length; i++) await run(SIZES[i][0], SIZES[i][1]); })().catch(function (err) { console.error(err); process.exit(1); });
