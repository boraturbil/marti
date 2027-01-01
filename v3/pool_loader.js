/* PUSULLA v3 — Istege bagli (lazy) havuz & soru verisi yukleyici.
 * Dinamik <script> etiketi kullanir (file:// ve http(s):// uyumlu),
 * cift yuklemeyi engeller, hata durumunda geri cekilerek yeniden dener.
 */
(function (root) {
  'use strict';

  var P = (root.PUSULLA = root.PUSULLA || {});

  var DEFAULT_RETRIES = 2;
  var DEFAULT_BACKOFF = [300, 900];
  var DEFAULT_TIMEOUT_MS = 10000;

  var loadedUrls = Object.create(null);
  var inFlight = Object.create(null);

  function getRegistry() {
    return P.poolRegistry || root.PUSULLA_POOL_REGISTRY || null;
  }

  function hasDom() {
    return Boolean(root.document && typeof root.document.createElement === 'function' && root.document.head);
  }

  function isHttpProtocol() {
    try {
      var pr = String(root.location && root.location.protocol || '');
      return pr === 'http:' || pr === 'https:';
    } catch (e) {
      return false;
    }
  }

  function getLoadedPool(poolId) {
    if (!poolId) return null;
    if (P.data && P.data.pools && P.data.pools[poolId]) return P.data.pools[poolId];
    if (root.PUSULLA_POOLS && root.PUSULLA_POOLS[poolId]) return root.PUSULLA_POOLS[poolId];
    return null;
  }

  function isPoolLoaded(poolId) {
    return Boolean(getLoadedPool(poolId));
  }

  function isInvalidLoaded(qid) {
    return Boolean(qid && root.PUSULLA_INVALID && root.PUSULLA_INVALID[qid]);
  }

  function isShareLoaded(q) {
    if (!q) return true;
    if (q.share) return true;
    if (q.id && root.PUSULLA_SHARES && root.PUSULLA_SHARES[q.id]) {
      q.share = root.PUSULLA_SHARES[q.id];
      return true;
    }
    return false;
  }

  function poolSrcOf(poolId) {
    var reg = getRegistry();
    var pMeta = reg && reg.pools && reg.pools[poolId];
    if (pMeta && pMeta.src) return pMeta.src;
    return (P.lang === 'en' ? 'data/en/pool/' : 'data/pool/') + encodeURIComponent(poolId) + '.js';
  }

  function invalidSrcOf(q) {
    if (!q) return null;
    var reg = getRegistry();
    var qMeta = reg && reg.questions && q.id && reg.questions[q.id];
    if (qMeta && qMeta.invalid) return qMeta.invalid;
    var pMeta = reg && reg.pools && typeof q.pool === 'string' && reg.pools[q.pool];
    if (pMeta && pMeta.invalid) return pMeta.invalid;
    return null;
  }

  function shareSrcOf(q) {
    if (!q) return null;
    var reg = getRegistry();
    var qMeta = reg && reg.questions && q.id && reg.questions[q.id];
    if (qMeta && qMeta.share) return qMeta.share;
    var pMeta = reg && reg.pools && typeof q.pool === 'string' && reg.pools[q.pool];
    if (pMeta && pMeta.share) return pMeta.share;
    return null;
  }

  function getPoolRowCount(poolId) {
    if (!poolId) return 0;
    var raw = getLoadedPool(poolId);
    if (raw) {
      if (Array.isArray(raw)) return raw.length;
      if (Array.isArray(raw.rows)) return raw.rows.length;
    }
    var reg = getRegistry();
    var pMeta = reg && reg.pools && reg.pools[poolId];
    return (pMeta && typeof pMeta.rows === 'number') ? pMeta.rows : 0;
  }

  function loadScript(url, opts) {
    if (!url) return Promise.resolve(true);
    if (loadedUrls[url]) return Promise.resolve(true);
    if (!hasDom()) return Promise.resolve(false);
    if (inFlight[url]) return inFlight[url];

    var retries = (opts && typeof opts.retries === 'number') ? opts.retries : DEFAULT_RETRIES;
    var backoff = (opts && Array.isArray(opts.backoff)) ? opts.backoff : DEFAULT_BACKOFF;
    var timeoutMs = (opts && typeof opts.timeoutMs === 'number') ? opts.timeoutMs : DEFAULT_TIMEOUT_MS;

    var p = new Promise(function (resolve) {
      var attempt = 0;

      function tryOnce() {
        var script = root.document.createElement('script');
        var src = url;
        if (attempt > 0 && isHttpProtocol()) {
          src = url + (url.indexOf('?') >= 0 ? '&' : '?') + 'retry=' + attempt;
        }
        script.src = src;
        script.async = true;

        var settled = false;
        var timer = null;

        function cleanup() {
          if (timer) {
            root.clearTimeout(timer);
            timer = null;
          }
          script.onload = null;
          script.onerror = null;
        }

        function onSuccess() {
          if (settled) return;
          settled = true;
          cleanup();
          loadedUrls[url] = true;
          delete inFlight[url];
          resolve(true);
        }

        function onFail() {
          if (settled) return;
          settled = true;
          cleanup();
          if (script.parentNode) {
            try { script.parentNode.removeChild(script); } catch (e) { /* ignore */ }
          }
          if (attempt < retries) {
            var delay = backoff[Math.min(attempt, backoff.length - 1)] || 300;
            attempt++;
            root.setTimeout(tryOnce, delay);
            return;
          }
          delete inFlight[url];
          if (root.console && typeof root.console.warn === 'function') {
            root.console.warn('[PUSULLA] Betik yuklenemedi:', url);
          }
          resolve(false);
        }

        script.onload = onSuccess;
        script.onerror = onFail;
        if (timeoutMs > 0) {
          timer = root.setTimeout(onFail, timeoutMs);
        }
        root.document.head.appendChild(script);
      }

      tryOnce();
    });

    inFlight[url] = p;
    return p;
  }

  function ensurePool(poolId, cb, opts) {
    var done = function (ok) {
      if (typeof cb === 'function') cb(ok);
      return ok;
    };
    if (!poolId || isPoolLoaded(poolId)) {
      return Promise.resolve(done(true));
    }
    var url = poolSrcOf(poolId);
    return loadScript(url, opts).then(function (ok) {
      return done(Boolean(ok && isPoolLoaded(poolId)));
    });
  }

  function isQuestionReady(q) {
    if (!q || typeof q.pool !== 'string') return true;
    if (!hasDom()) return true;
    if (!isPoolLoaded(q.pool)) return false;
    var invSrc = invalidSrcOf(q);
    if (invSrc && !loadedUrls[invSrc] && !isInvalidLoaded(q.id)) return false;
    var shSrc = shareSrcOf(q);
    if (shSrc && !loadedUrls[shSrc] && !isShareLoaded(q)) return false;
    return true;
  }

  function ensureQuestion(q, cb, opts) {
    var done = function (ok) {
      if (typeof cb === 'function') cb(ok);
      return ok;
    };
    if (!q || typeof q.pool !== 'string') {
      return Promise.resolve(done(true));
    }
    if (isQuestionReady(q)) {
      return Promise.resolve(done(true));
    }

    var tasks = [];
    if (!isPoolLoaded(q.pool)) {
      tasks.push(ensurePool(q.pool, null, opts));
    }
    var invSrc = invalidSrcOf(q);
    if (invSrc && !loadedUrls[invSrc] && !isInvalidLoaded(q.id)) {
      tasks.push(loadScript(invSrc, opts));
    }
    var shSrc = shareSrcOf(q);
    if (shSrc && !loadedUrls[shSrc] && !isShareLoaded(q)) {
      tasks.push(loadScript(shSrc, opts).then(function () {
        if (q.id && root.PUSULLA_SHARES && root.PUSULLA_SHARES[q.id] && !q.share) {
          q.share = root.PUSULLA_SHARES[q.id];
        }
        return true;
      }));
    }

    if (!tasks.length) {
      return Promise.resolve(done(true));
    }
    return Promise.all(tasks).then(function () {
      return done(isPoolLoaded(q.pool));
    });
  }

  function prefetchQuestion(q) {
    if (!q || typeof q.pool !== 'string' || !hasDom()) return;
    if (isQuestionReady(q)) return;
    ensureQuestion(q).catch(function () {});
  }

  function prefetchQuestions(list) {
    if (!Array.isArray(list) || !hasDom()) return;
    for (var i = 0; i < list.length; i++) {
      prefetchQuestion(list[i]);
    }
  }

  // Testlerde durumu sifirlamak icin yardimci
  function _reset() {
    loadedUrls = Object.create(null);
    inFlight = Object.create(null);
  }

  var loader = {
    loadScript: loadScript,
    ensurePool: ensurePool,
    ensureQuestion: ensureQuestion,
    isQuestionReady: isQuestionReady,
    isPoolLoaded: isPoolLoaded,
    prefetchQuestion: prefetchQuestion,
    prefetchQuestions: prefetchQuestions,
    getPoolRowCount: getPoolRowCount,
    _reset: _reset
  };

  P.poolLoader = loader;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = loader;
  }
})(typeof window !== 'undefined' ? window : globalThis);
