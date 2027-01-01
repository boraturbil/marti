/* PUSULLA v3 — Lazy havuz yukleyici ve kayit defteri testleri.
 * Kullanim: node v3/tools/pool_loader_test.js
 */
'use strict';

var fs = require('fs');
var path = require('path');
var assert = require('assert');

var V3 = path.resolve(__dirname, '..');

var passed = 0;
var total = 0;
function test(name, fn) {
  total++;
  return Promise.resolve().then(fn).then(function () {
    passed++;
  }, function (err) {
    console.error('BASARISIZ:', name, '-', err && err.message ? err.message : err);
  });
}

// 1. Cekirdek modulleri yukle
['config.js', 'bus.js', 'store.js', 'daily.js', 'matcher.js', 'engine.js', 'pool_registry.js', 'pool_loader.js'].forEach(function (f) {
  require(path.join(V3, f));
});
['q_demo.js', 'q_demo2.js', 'q_new100.js', 'sibling_map.js'].forEach(function (f) {
  require(path.join(V3, 'data', f));
});

var P = globalThis.PUSULLA;
var ALL_Q = globalThis.PUSULLA_QUESTIONS.slice();
var REG = P.poolRegistry;
var loader = P.poolLoader;

// Sahte DOM script yukleyici (gercek dosyayi require eder veya hata simule eder)
function makeFakeDom(opts) {
  opts = opts || {};
  var injected = [];
  var failCounts = Object.assign({}, opts.failCounts || {});
  var asyncDelayMs = opts.asyncDelayMs || 0;

  var head = {
    children: [],
    appendChild: function (el) {
      el.parentNode = head;
      head.children.push(el);
      injected.push(el.src);
      var cleanSrc = String(el.src || '').split('?')[0];
      var run = function () {
        if (failCounts[cleanSrc] > 0) {
          failCounts[cleanSrc]--;
          if (typeof el.onerror === 'function') el.onerror(new Error('sim fail'));
          return;
        }
        var full = path.join(V3, cleanSrc);
        if (!fs.existsSync(full)) {
          if (typeof el.onerror === 'function') el.onerror(new Error('missing ' + cleanSrc));
          return;
        }
        delete require.cache[require.resolve(full)];
        require(full);
        if (typeof el.onload === 'function') el.onload();
      };
      if (asyncDelayMs > 0) setTimeout(run, asyncDelayMs);
      else setTimeout(run, 0);
      return el;
    },
    removeChild: function (el) {
      var idx = head.children.indexOf(el);
      if (idx >= 0) head.children.splice(idx, 1);
      el.parentNode = null;
    }
  };

  return {
    injected: injected,
    doc: {
      head: head,
      body: { setAttribute: function () {} },
      createElement: function (tag) { return { tagName: tag.toUpperCase(), src: '', async: false, parentNode: null }; },
      getElementById: function () { return null; },
      addEventListener: function () {}
    }
  };
}

function runAll() {
  var chain = Promise.resolve();

  chain = chain.then(function () {
    return test('index.html baslangicta havuz ve invalid betiklerini yuklemez', function () {
      var html = fs.readFileSync(path.join(V3, 'index.html'), 'utf8');
      assert.ok(!/src="data\/pool\//.test(html), 'index.html icinde data/pool/* olmamali');
      assert.ok(!/src="data\/invalid_/.test(html), 'index.html icinde data/invalid_* olmamali');
      assert.ok(/src="pool_registry\.js(\?[^"]*)?"/.test(html), 'pool_registry.js olmali');
      assert.ok(/src="pool_loader\.js(\?[^"]*)?"/.test(html), 'pool_loader.js olmali');
    });
  });

  chain = chain.then(function () {
    return test('pool_registry.js tum 69 soru/havuz icin engine.axesOf ile birebir uyumlu', function () {
      var poolFiles = fs.readdirSync(path.join(V3, 'data', 'pool')).filter(function (f) { return /\.js$/.test(f); });
      assert.strictEqual(Object.keys(REG.pools).length, poolFiles.length, 'havuz sayisi');
      assert.strictEqual(Object.keys(REG.questions).length, ALL_Q.length, 'soru sayisi');

      // Tum havuzlari gecici yukleyip canli axesOf ile karsilastir
      globalThis.PUSULLA_POOLS = {};
      poolFiles.forEach(function (f) {
        var full = path.join(V3, 'data', 'pool', f);
        delete require.cache[require.resolve(full)];
        require(full);
      });
      ALL_Q.forEach(function (q) {
        var live = P.engine.axesOf(q, globalThis.PUSULLA_POOLS[q.pool]);
        var rec = REG.questions[q.id];
        assert.ok(rec, 'kayit eksik: ' + q.id);
        assert.strictEqual(rec.axis, live.axis, q.id + ' axis');
        assert.deepStrictEqual(rec.modes, live.modes, q.id + ' modes');
        assert.strictEqual(rec.time, live.time, q.id + ' time');
        assert.strictEqual(rec.pop, live.pop, q.id + ' pop');
        assert.strictEqual(rec.combo, live.combo, q.id + ' combo');
      });
      // Temizle (lazy testleri bos baslasin)
      globalThis.PUSULLA_POOLS = {};
      globalThis.PUSULLA_INVALID = {};
    });
  });

  chain = chain.then(function () {
    return test('cift yukleme engellenir (es zamanli 3 cagri = 1 <script>)', function () {
      loader._reset();
      globalThis.PUSULLA_POOLS = {};
      var dom = makeFakeDom({ asyncDelayMs: 10 });
      globalThis.document = dom.doc;
      return Promise.all([
        loader.ensurePool('ada'),
        loader.ensurePool('ada'),
        loader.ensurePool('ada')
      ]).then(function (results) {
        assert.deepStrictEqual(results, [true, true, true]);
        assert.strictEqual(dom.injected.length, 1, 'tek script etiketi eklenmeli');
        assert.ok(globalThis.PUSULLA_POOLS.ada, 'havuz yuklenmis olmali');
      });
    });
  });

  chain = chain.then(function () {
    return test('hata durumunda yeniden dener ve basarili olur; tumu duserse sonraki cagri tekrar deneyebilir', function () {
      loader._reset();
      globalThis.PUSULLA_POOLS = {};
      var dom = makeFakeDom({ failCounts: { 'data/pool/dag.js': 1 }, asyncDelayMs: 5 });
      globalThis.document = dom.doc;
      return loader.ensurePool('dag', null, { retries: 2, backoff: [5, 5] }).then(function (ok) {
        assert.strictEqual(ok, true, '1 hata sonrasi retry ile basarmali');
        assert.strictEqual(dom.injected.length, 2, '2 deneme yapilmali');
        assert.ok(globalThis.PUSULLA_POOLS.dag, 'dag yuklenmeli');
      }).then(function () {
        // Tum denemeler basarisiz olursa false doner, sonra tekrar denenebilir
        loader._reset();
        globalThis.PUSULLA_POOLS = {};
        var dom2 = makeFakeDom({ failCounts: { 'data/pool/nehir.js': 3 }, asyncDelayMs: 2 });
        globalThis.document = dom2.doc;
        return loader.ensurePool('nehir', null, { retries: 1, backoff: [2] }).then(function (ok1) {
          assert.strictEqual(ok1, false, 'tum retry tukenince false');
          // 1 hata hakki kaldi, simdi 1 retry ile basarmali
          return loader.ensurePool('nehir', null, { retries: 1, backoff: [2] });
        }).then(function (ok2) {
          assert.strictEqual(ok2, true, 'sonraki cagri tekrar deneyip basarmali');
          assert.ok(globalThis.PUSULLA_POOLS.nehir, 'nehir yuklenmeli');
        });
      });
    });
  });

  chain = chain.then(function () {
    return test('ensureQuestion havuz + invalid betigini birlikte yukler', function () {
      loader._reset();
      globalThis.PUSULLA_POOLS = {};
      globalThis.PUSULLA_INVALID = {};
      var dom = makeFakeDom({ asyncDelayMs: 5 });
      globalThis.document = dom.doc;
      var q = ALL_Q.find(function (x) { return x.id === 'ist_ilce_01'; });
      assert.strictEqual(loader.isQuestionReady(q), false);
      return loader.ensureQuestion(q).then(function (ok) {
        assert.strictEqual(ok, true);
        assert.strictEqual(loader.isQuestionReady(q), true);
        assert.ok(globalThis.PUSULLA_POOLS.ist_ilce, 'havuz yuklendi');
        assert.ok(globalThis.PUSULLA_INVALID.ist_ilce_01, 'invalid listesi yuklendi');
      });
    });
  });

  chain = chain.then(function () {
    return test('game.js bos havuzla baslar: gunluk rota + prefetch + async submit calisir', function () {
      loader._reset();
      globalThis.PUSULLA_POOLS = {};
      globalThis.PUSULLA_INVALID = {};
      var dom = makeFakeDom({ asyncDelayMs: 15 });
      globalThis.document = dom.doc;
      // game.js yukle (henuz yuklenmediyse)
      if (!P.actions || typeof P.actions.startDaily !== 'function') {
        globalThis.setInterval = function () { return 1; };
        globalThis.clearInterval = function () {};
        P.ui = { mount: function () {} };
        require(path.join(V3, 'game.js'));
      }
      P.store.reset();
      P.actions.toMenu();
      P.actions.startDaily();
      var st = P.state.get();
      assert.strictEqual(st.phase, 'question', 'soru acilmali');
      var q = ALL_Q.find(function (x) { return x.id === st.question.id; });
      // Havuz henuz yuklenmeden (15ms gecikmeli) cevap gonder -> yuklenince sonuca gitmeli
      assert.strictEqual(loader.isQuestionReady(q), false, 'baslangicta havuz henuz yuklenmemis');
      // Ilk soru + sonraki 2 soru icin script enjekte edilmis olmali (en az 2 farkli havuz)
      var poolScripts = dom.injected.filter(function (u) { return u.indexOf('data/pool/') === 0; });
      assert.ok(poolScripts.length >= 2, 'en az mevcut + sonraki havuz prefetch edilmeli (' + poolScripts.length + ')');
      // Gecerli bir cevap bulmak icin havuz yuklenmesini beklemeden once raw dosyadan ilk etiketi oku
      var tmpPools = globalThis.PUSULLA_POOLS;
      var qPoolPath = path.join(V3, 'data', 'pool', q.pool + '.js');
      var rawText = fs.readFileSync(qPoolPath, 'utf8');
      var mLabel = /rows:\s*\[\s*\["([^"]+)"/.exec(rawText);
      assert.ok(mLabel, 'ornek etiket bulundu');
      P.actions.submit(mLabel[1]);
      return new Promise(function (resolve) { setTimeout(resolve, 60); }).then(function () {
        assert.strictEqual(P.state.get().phase, 'result', 'havuz yuklenince cevap sonuca gitmeli');
        assert.ok(tmpPools[q.pool], 'havuz bellege gelmis olmali');
        P.actions.toMenu();
      });
    });
  });

  chain.then(function () {
    delete globalThis.document;
    console.log('pool_loader_test: ' + passed + '/' + total);
    process.exit(passed === total ? 0 : 1);
  });
}

runAll();
