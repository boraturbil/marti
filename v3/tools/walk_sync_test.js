/* PUSULLA v3 — Headless Edge test for cat walk & background plate direction sync.
 * Usage: node v3/tools/walk_sync_test.js
 */
'use strict';

var fs = require('fs');
var path = require('path');
var os = require('os');
var http = require('http');
var assert = require('assert');
var cp = require('child_process');

var V3_DIR = path.resolve(__dirname, '..');
var SHOTS_DIR = path.join(V3_DIR, 'shots', 'walksync');
var VIEWPORT = { width: 1280, height: 784 };

var MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2'
};

function findEdge() {
  var candidates = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  for (var i = 0; i < candidates.length; i++) {
    if (fs.existsSync(candidates[i])) return candidates[i];
  }
  throw new Error('Microsoft Edge not found');
}

function startStaticServer(rootDir) {
  return new Promise(function (resolve, reject) {
    var server = http.createServer(function (req, res) {
      var reqPath = (req.url || '/').split('?')[0];
      if (reqPath === '/') reqPath = '/index.html';
      var rel = decodeURIComponent(reqPath).replace(/^\/+/, '');
      var full = path.resolve(rootDir, rel);
      if (full.indexOf(rootDir) !== 0) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      fs.readFile(full, function (err, data) {
        if (err) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        var ext = path.extname(full).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', function () {
      resolve({ server: server, port: server.address().port });
    });
  });
}

function launchEdge(edgePath, userDataDir) {
  return new Promise(function (resolve, reject) {
    var args = [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--remote-debugging-port=0',
      '--window-size=' + VIEWPORT.width + ',' + VIEWPORT.height,
      '--user-data-dir=' + userDataDir,
      'about:blank'
    ];
    var proc = cp.spawn(edgePath, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    var stderr = '';
    var done = false;
    var timer = setTimeout(function () {
      if (!done) { done = true; reject(new Error('Edge CDP timeout: ' + stderr)); }
    }, 15000);
    proc.stderr.on('data', function (chunk) {
      stderr += chunk.toString();
      var m = /DevTools listening on (ws:\/\/[^\s]+)/.exec(stderr);
      if (m && !done) {
        done = true;
        clearTimeout(timer);
        resolve({ proc: proc, wsUrl: m[1] });
      }
    });
    proc.on('exit', function (code) {
      if (!done) {
        done = true;
        clearTimeout(timer);
        reject(new Error('Edge exited early (' + code + '): ' + stderr));
      }
    });
  });
}

function connectCDP(browserWsUrl) {
  return fetch(browserWsUrl.replace(/^ws:/, 'http:').replace(/\/devtools\/browser\/.*$/, '/json/list'))
    .then(function (r) { return r.json(); })
    .then(function (targets) {
      var page = targets.find(function (t) { return t.type === 'page'; }) || targets[0];
      if (!page || !page.webSocketDebuggerUrl) throw new Error('No page target found');
      return new Promise(function (resolve, reject) {
        var ws = new WebSocket(page.webSocketDebuggerUrl);
        var nextId = 1;
        var pending = {};
        ws.addEventListener('open', function () {
          resolve({
            send: function (method, params) {
              return new Promise(function (res, rej) {
                var id = nextId++;
                pending[id] = { res: res, rej: rej };
                ws.send(JSON.stringify({ id: id, method: method, params: params || {} }));
              });
            },
            close: function () { try { ws.close(); } catch (e) {} }
          });
        });
        ws.addEventListener('message', function (ev) {
          var msg = JSON.parse(ev.data);
          if (msg.id && pending[msg.id]) {
            var p = pending[msg.id];
            delete pending[msg.id];
            if (msg.error) p.rej(new Error(msg.error.message || JSON.stringify(msg.error)));
            else p.res(msg.result);
          }
        });
        ws.addEventListener('error', reject);
      });
    });
}

function evalJs(cdp, expr) {
  return cdp.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })
    .then(function (r) {
      if (r.exceptionDetails) {
        throw new Error('Page JS error: ' + JSON.stringify(r.exceptionDetails));
      }
      return r.result ? r.result.value : undefined;
    });
}

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function saveShot(cdp, filename) {
  return cdp.send('Page.captureScreenshot', { format: 'png' }).then(function (res) {
    fs.writeFileSync(path.join(SHOTS_DIR, filename), Buffer.from(res.data, 'base64'));
  });
}

function parseTranslateX(tr) {
  var m = /translate3d\(\s*([-\d.]+)px/.exec(tr || '');
  return m ? parseFloat(m[1]) : null;
}

async function runWalkAndSample(cdp, targetYear, label, shotPrefix) {
  // Start in-page rAF sampler, trigger walkTo(targetYear), and take 3 screenshots during/after walk
  await evalJs(cdp, '(' + function (yr) {
    window.__walkSamples = [];
    window.__walkDone = false;
    var startTs = performance.now();
    function parseX(tr) {
      var m = /translate3d\(\s*([-\d.]+)px/.exec(tr || '');
      return m ? parseFloat(m[1]) : null;
    }
    var plates = document.querySelectorAll('.dio-plate');
    var cat = document.querySelector('.dio-cat');
    function sample() {
      var st = window.PUSULLA.scene.state();
      var w = st.walk;
      window.__walkSamples.push({
        t: performance.now() - startTs,
        wDir: w ? w.dir : null,
        wP: w ? w.p : null,
        from: w ? w.from : null,
        to: w ? w.to : null,
        catDir: cat ? parseInt(cat.dataset.dir || '0', 10) : 0,
        catAnim: cat ? cat.dataset.anim : '',
        catX: cat ? parseX(cat.style.transform) : null,
        p0x: plates[0] ? parseX(plates[0].style.transform) : null,
        p1x: plates[1] ? parseX(plates[1].style.transform) : null,
        p1disp: plates[1] ? plates[1].style.display : '',
        p1FromLeft: plates[1] ? plates[1].classList.contains('from-left') : false
      });
      if (!w && (performance.now() - startTs) > 150) {
        window.__walkDone = true;
        return;
      }
      requestAnimationFrame(sample);
    }
    window.PUSULLA.scene.walkTo(yr);
    requestAnimationFrame(sample);
  }.toString() + ')(' + JSON.stringify(targetYear) + ')');

  // Capture f00 immediately, f05 mid-walk (~450ms), f10 after walk finishes
  await sleep(60);
  await saveShot(cdp, shotPrefix + '_f00.png');
  await sleep(420);
  await saveShot(cdp, shotPrefix + '_f05.png');

  // Wait for walk completion
  for (var i = 0; i < 60; i++) {
    var done = await evalJs(cdp, 'window.__walkDone');
    if (done) break;
    await sleep(80);
  }
  await saveShot(cdp, shotPrefix + '_f10.png');

  var samples = await evalJs(cdp, 'window.__walkSamples');
  var active = samples.filter(function (s) { return s.wDir !== null && s.wP < 1; });
  assert(active.length >= 5, label + ': expected >= 5 active walk frames, got ' + active.length);

  var expectedDir = active[0].wDir;
  var firstActive = active[0];
  var lastActive = active[active.length - 1];

  // (a) cat facing sign == walk direction sign on EVERY active frame
  var faceMismatches = active.filter(function (s) { return s.catDir !== expectedDir; });
  assert.strictEqual(faceMismatches.length, 0,
    label + ': cat facing mismatch on ' + faceMismatches.length + ' frames (expected ' + expectedDir + ', got ' + JSON.stringify(faceMismatches[0]) + ')');

  // (a2) cat anim is 'walk' during active walk and stops when walk ends
  var nonWalkFrames = active.filter(function (s) { return s.catAnim !== 'walk'; });
  assert.strictEqual(nonWalkFrames.length, 0,
    label + ': cat anim not walk during active walk: ' + JSON.stringify(nonWalkFrames[0]));

  var settled = samples.filter(function (s) { return s.wDir === null; });
  assert(settled.length >= 1, label + ': expected settled frame after walk');
  assert.notStrictEqual(settled[settled.length - 1].catAnim, 'walk',
    label + ': cat still walking after plate transition ended');

  // (b) new plate enters from walk-direction side (+W for right, -W for left) and moves toward 0;
  //     old plate moves the opposite way.
  assert.strictEqual(firstActive.p1disp, 'block', label + ': incoming plate should be visible');
  assert.strictEqual(firstActive.p1FromLeft, expectedDir < 0, label + ': from-left class mismatch');

  if (expectedDir > 0) {
    assert(firstActive.p1x > 0, label + ': walking RIGHT -> new plate must start at +x (>0), got ' + firstActive.p1x);
    assert(lastActive.p1x < firstActive.p1x, label + ': walking RIGHT -> new plate must move left toward rest');
    assert(lastActive.p0x < firstActive.p0x, label + ': walking RIGHT -> old plate must move left (< start)');
  } else {
    assert(firstActive.p1x < 0, label + ': walking LEFT -> new plate must start at -x (<0), got ' + firstActive.p1x);
    assert(lastActive.p1x > firstActive.p1x, label + ': walking LEFT -> new plate must move right toward rest');
    assert(lastActive.p0x > firstActive.p0x, label + ': walking LEFT -> old plate must move right (> start)');
  }

  // (c) start/end timing: first frame has both cat walk & plate motion; first settled frame has both stopped
  assert(firstActive.t < 80, label + ': walk should start immediately, first frame at ' + firstActive.t.toFixed(1) + 'ms');

  console.log('PASS [' + label + ']: dir=' + expectedDir +
    ', frames=' + active.length +
    ', catDir=' + firstActive.catDir + '..' + lastActive.catDir +
    ', p1x=' + firstActive.p1x.toFixed(1) + '->' + lastActive.p1x.toFixed(1) +
    ', p0x=' + firstActive.p0x.toFixed(1) + '->' + lastActive.p0x.toFixed(1) +
    ', dur=' + lastActive.t.toFixed(0) + 'ms');
}

async function main() {
  fs.mkdirSync(SHOTS_DIR, { recursive: true });
  var tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'pusulla-walksync-'));
  var srv = await startStaticServer(V3_DIR);
  var edge = null;
  var cdp = null;
  try {
    var edgePath = findEdge();
    edge = await launchEdge(edgePath, tmpProfile);
    cdp = await connectCDP(edge.wsUrl);

    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: VIEWPORT.width, height: VIEWPORT.height, deviceScaleFactor: 1, mobile: false
    });
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');

    var url = 'http://127.0.0.1:' + srv.port + '/index.html';
    await cdp.send('Page.navigate', { url: url });

    // Wait for PUSULLA.scene.walkTo and start button
    for (var w = 0; w < 50; w++) {
      var ready = await evalJs(cdp, 'Boolean(window.PUSULLA && PUSULLA.scene && PUSULLA.scene.walkTo && document.querySelector(".dio-cat"))');
      if (ready) break;
      await sleep(100);
    }

    // Enter question phase through the game action (menu markup changes broke the old button click)
    await evalJs(cdp, 'PUSULLA.actions.startDaily()');
    var phase = '';
    for (var q = 0; q < 80; q++) {
      phase = await evalJs(cdp, 'document.body.dataset.phase');
      if (phase === 'question') break;
      await sleep(100);
    }
    assert.strictEqual(phase, 'question', 'game did not reach question phase, got ' + phase);
    await sleep(400);

    // Wait for initial question walk (if any) to settle
    for (var s = 0; s < 50; s++) {
      var idle = await evalJs(cdp, 'PUSULLA.scene.state().walk === null');
      if (idle) break;
      await sleep(100);
    }

    // Establish baseline year -2560 (misir) so both directions change plates
    await evalJs(cdp, 'PUSULLA.scene.walkTo(-2560)');
    for (var b = 0; b < 50; b++) {
      if (await evalJs(cdp, 'PUSULLA.scene.state().walk === null')) break;
      await sleep(100);
    }
    await sleep(200);

    // 1) Walk RIGHT: -2560 (misir) -> 1969 (uzay)
    await runWalkAndSample(cdp, 1969, 'question-right', 'right');

    // 2) Walk LEFT: 1969 (uzay) -> -2560 (misir)
    await runWalkAndSample(cdp, -2560, 'question-left', 'left');

    // 3) Result phase forced walk RIGHT while cat slides 0.5 -> 0.2: -2560 (misir) -> 1969 (uzay)
    await evalJs(cdp, 'document.body.dataset.phase = "result"');
    await runWalkAndSample(cdp, 1969, 'result-right-slide', 'result_right');

    console.log('ALL WALK SYNC CHECKS PASSED (3/3)');
  } finally {
    if (cdp) cdp.close();
    if (edge && edge.proc) { try { edge.proc.kill('SIGKILL'); } catch (e) {} }
    srv.server.close();
    try { fs.rmSync(tmpProfile, { recursive: true, force: true }); } catch (e) {}
  }
}

main().catch(function (err) {
  console.error('WALK SYNC TEST FAILED:', err);
  process.exit(1);
});
