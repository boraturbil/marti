/* İki dilli altyapı testi: node v3/tools/i18n_test.js
 * Sözlük anahtarları, İngilizce metinde Türkçe harf, İngilizce eşleştirici, örnek veriyle tam bir İngilizce gün
 * (24 soru) ve iki dilin kayıtlarının birbirine dokunmaması. Her dil ayrı bir vm bağlamında çalışır. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const V3 = path.resolve(__dirname, '..'), FX = path.join(__dirname, 'fixtures', 'en');
let passed = 0, total = 0;
function test(name, fn) { total++; try { fn(); passed++; console.log('  ok  ' + name); } catch (e) { console.error('BAŞARISIZ: ' + name + ' - ' + e.message); } }
const TR_LETTERS = /[çğıöşüÇĞİÖŞÜâîû]/;

const disk = {}; // iki sürümün ortak localStorage'ı
function open(env, files, storage) {
  const store = storage || disk, timers = [];
  let now = Date.UTC(2027, 0, 5, 12);
  const RealDate = Date;
  class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } }
  const g = Object.assign({ console, Date: FakeDate, navigator: {},
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    setInterval: (fn) => timers.push(fn), clearInterval: () => { timers.length = 0; }, setTimeout: () => 0, clearTimeout: () => {} }, env);
  g.window = g;
  vm.createContext(g);
  (files || []).forEach((f) => vm.runInContext(fs.readFileSync(path.isAbsolute(f) ? f : path.join(V3, f), 'utf8'), g, { filename: f }));
  g.tick = (ms) => { now += ms; timers.slice().forEach((f) => f()); };
  return g;
}
const CORE = (l) => ['i18n.js', 'lang/' + l + '.js', 'bus.js', 'config.js', 'store.js', 'matcher.js', 'engine.js', 'daily.js'];
const POOLS = fs.readdirSync(path.join(FX, 'pool')).map((f) => path.join(FX, 'pool', f));
const EN_DATA = [path.join(FX, 'pool_registry.js'), path.join(FX, 'questions.js'), ...POOLS];

/* ---------- sözlük ---------- */
const tr = require('../lang/tr.js'), en = require('../lang/en.js');
test('tr ve en anahtarları aynı', () => {
  assert.deepStrictEqual(Object.keys(tr).filter((k) => !(k in en)), [], 'en içinde eksik');
  assert.deepStrictEqual(Object.keys(en).filter((k) => !(k in tr)), [], 'en içinde fazla');
});
test('en metninde Türkçe harf yok (dil düğmesindeki "Türkçe" adı dışında)', () => {
  assert.deepStrictEqual(Object.keys(en).filter((k) => k !== 'o.lang' && TR_LETTERS.test(en[k])), []);
  assert.strictEqual(en['o.lang'], 'Türkçe');
});
test('{değişken} adları iki dilde aynı, boş metin yok', () => {
  const vars = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  Object.keys(tr).forEach((k) => { assert.ok(en[k] && tr[k], k); assert.strictEqual(vars(en[k]), vars(tr[k]), k); });
});
test('koddaki her anahtar sözlükte var, sözlükteki her anahtar kullanılıyor', () => {
  const code = fs.readdirSync(V3).filter((f) => /\.js$/.test(f)).concat(fs.readdirSync(path.join(V3, 'ui')).filter((f) => /\.js$/.test(f)).map((f) => 'ui/' + f)).map((f) => fs.readFileSync(path.join(V3, f), 'utf8')).join('\n');
  const used = [...code.matchAll(/\b(?:t|tx)\('([a-z]\w*(?:\.[\w-]+)*[^.'])'/g)].map((m) => m[1]);
  assert.ok(used.length > 200, 'bulunan: ' + used.length);
  assert.deepStrictEqual(used.filter((k) => !(k in tr) && k !== 'anahtar'), []); // 'anahtar': i18n.js başındaki örnek
  const dyn = /^(tier|mode|scene|yk|src|dir|era)\./;
  assert.deepStrictEqual(Object.keys(tr).filter((k) => !dyn.test(k) && !code.includes("'" + k + "'")), []);
});
test('scenes/core.js sahne adları sözlükte ve Türkçesi birebir aynı', () => {
  const src = fs.readFileSync(path.join(V3, 'scenes/core.js'), 'utf8');
  const labels = vm.runInNewContext('(' + /labels: (\{[\s\S]*?\}),\s*show/.exec(src)[1] + ')');
  Object.keys(labels).forEach((k) => assert.strictEqual(tr['scene.' + k], labels[k], k));
});
test('data/_meta.js yıl türlerinin hepsi çevrilmiş, Türkçe atıf metni aynı', () => {
  const meta = require('../data/_meta.js');
  Object.keys(meta.YEAR_KINDS).forEach((k) => assert.ok(en['yk.' + k], k));
  assert.strictEqual(tr['o.attr'], meta.ATTRIBUTION);
});

/* ---------- dil seçimi ---------- */
test('dil seçimi sözleşmedeki sırayla', () => {
  const L = (env, st) => open(env, ['i18n.js'], st || {}).PUSULLA.lang;
  const app = { PUSULLA_RELEASE: true, PUSULLA_EN_READY: true, PUSULLA_APP: true };
  assert.strictEqual(L({}), 'tr');
  assert.strictEqual(L({ location: { search: '?lang=en' } }), 'en');
  assert.strictEqual(L({ PUSULLA_RELEASE: true, PUSULLA_EN_READY: true, location: { search: '?lang=en' } }), 'tr', 'yayında ?lang yok sayılır');
  assert.strictEqual(L({ PUSULLA_RELEASE: true, PUSULLA_EN_READY: true, PUSULLA_LANG: 'en' }), 'en');
  assert.strictEqual(L({ PUSULLA_RELEASE: true, PUSULLA_EN_READY: true, navigator: { language: 'en-US' } }), 'tr', 'web kökü hep Türkçe');
  assert.strictEqual(L(Object.assign({ navigator: { language: 'de-DE' } }, app)), 'en');
  assert.strictEqual(L(Object.assign({ navigator: { language: 'tr-TR' } }, app)), 'tr');
  assert.strictEqual(L(Object.assign({ navigator: { language: 'tr-TR' } }, app), { 'pusulla.lang': 'en' }), 'en', 'kayıtlı seçim');
  assert.strictEqual(L({ PUSULLA_RELEASE: true, PUSULLA_APP: true, PUSULLA_LANG: 'en', navigator: { language: 'en-US' } }, { 'pusulla.lang': 'en' }), 'tr', 'EN_READY kapalıyken');
});
test('dile göre ayarlar: kayıt anahtarı, tohum, başlangıç günü, büyük harf', () => {
  const T = open({}, CORE('tr')).PUSULLA, E = open({ PUSULLA_LANG: 'en' }, CORE('en')).PUSULLA;
  assert.deepStrictEqual([T.config.STORAGE_KEY, T.config.REPORTS_STORAGE_KEY, T.config.SEED_PREFIX, T.config.EPOCH], ['pusulla.v3', 'pusulla.v3.reports', 'pusulla|', '2026-12-01']);
  assert.deepStrictEqual([E.config.STORAGE_KEY, E.config.REPORTS_STORAGE_KEY, E.config.SEED_PREFIX, E.config.EPOCH], ['pusulla.v3.en', 'pusulla.v3.en.reports', 'pusulla-en|', '2027-01-01']);
  assert.strictEqual(E.daily.dayKeyToEpochDay('2027-01-01') + 1, 1);
  assert.strictEqual(T.upper('ispir'), 'İSPİR'); assert.strictEqual(E.upper('iris'), 'IRIS'); assert.strictEqual(E.lower('DISCOVERY'), 'discovery');
  assert.strictEqual(E.config.MODES.kesif.name, 'DISCOVERY'); assert.strictEqual(T.config.MODES.kesif.name, 'KEŞİF');
});
test('piksel yazı tipi İngilizce alfabeyi kapsıyor', () => {
  const g = open({ PUSULLA_LANG: 'en' }, ['i18n.js', 'lang/en.js']); g.PUSULLA.ui = { parts: {} };
  vm.runInContext(fs.readFileSync(path.join(V3, 'ui/pixfont.js'), 'utf8'), g);
  const names = Object.keys(en).filter((k) => /^(mode\.\w+\.name|rose\.done)$/.test(k)).map((k) => en[k]).join('');
  assert.strictEqual(g.PUSULLA.ui.parts.pixfont.missing('abcdefghijklmnopqrstuvwxyz0123456789/%' + names).length, 0);
});

/* ---------- İngilizce eşleştirici ---------- */
const M = open({ PUSULLA_LANG: 'en' }, CORE('en')).PUSULLA.matcher;
function ask(pool, labels, subject, q) {
  const rows = labels.map((l, i) => (Array.isArray(l) ? [l[0], l.slice(1), null, null, 100 - i, 0] : [l, [], null, null, 100 - i, 0]));
  const idx = M.createIndex({ id: pool, cols: ['label', 'aliases', 'year', 'src', 'sl', 'f'], rows }, Object.assign({ id: pool + '_01', pool, subject }, q));
  return (s) => { const r = M.matchAnswer(s, idx, { poolId: pool, subject }); return r.type === 'valid' ? r.label : r.type === 'confirm' ? '?' + r.label : r.type; };
}
test('eşleştirici: büyük harf, aksan, article, & ve noktalama', () => {
  const a = ask('marka', ["McDonald's", 'Dunkin’', 'H&M', 'Johnson & Johnson', 'Coca-Cola', 'Nestlé', 'The North Face', 'IKEA', "Levi's", '7-Eleven', 'Dr. Martens'], 'BRAND');
  const want = { 'mcdonalds': "McDonald's", "MCDONALD'S": "McDonald's", 'mcdonald’s': "McDonald's", 'dunkin': 'Dunkin’', 'h and m': 'H&M', 'H & M': 'H&M', 'h&m': 'H&M', 'johnson and johnson': 'Johnson & Johnson', 'coca cola': 'Coca-Cola', 'cocacola': 'Coca-Cola', 'nestle': 'Nestlé', 'north face': 'The North Face', 'the ikea': 'IKEA', 'ikea': 'IKEA', 'IKEA brand': 'IKEA', 'levis': "Levi's", '7 eleven': '7-Eleven', 'dr martens': 'Dr. Martens' };
  Object.keys(want).forEach((k) => assert.strictEqual(a(k), want[k], k));
  const c = ask('ulke', [['United States', 'U.S.A.', 'US'], 'Türkiye', "Côte d'Ivoire", 'Saint Lucia', 'The Gambia', 'Ireland', 'Iran', 'United Kingdom'], 'COUNTRY');
  const w2 = { 'usa': 'United States', 'u.s.a': 'United States', 'U.S.': 'United States', 'the united states': 'United States', 'turkiye': 'Türkiye', 'cote divoire': "Côte d'Ivoire", 'st. lucia': 'Saint Lucia', 'St Lucia': 'Saint Lucia', 'gambia': 'The Gambia', 'IRAN': 'Iran', 'ireland country': 'Ireland', 'united': 'none', 'the': 'none', 'country': 'invalid' };
  Object.keys(w2).forEach((k) => assert.strictEqual(c(k), w2[k], k));
});
test('eşleştirici: çoğul s yalnız cins isimlerde', () => {
  const f = ask('meyve', ['Strawberry', 'Peach', 'Grapes', 'Apple', 'Mango', 'Olive'], 'FRUIT');
  const want = { strawberries: 'Strawberry', peaches: 'Peach', grape: 'Grapes', apples: 'Apple', mangoes: 'Mango', mangos: 'Mango', 'an apple': 'Apple', olives: 'Olive' };
  Object.keys(want).forEach((k) => assert.strictEqual(f(k), want[k], k));
  const h = ask('hayvan', ['Mouse', 'Wolf', 'Walrus'], 'ANIMAL');
  assert.deepStrictEqual(['mice', 'wolves', 'walrus', 'the wolf'].map(h), ['Mouse', 'Wolf', 'Walrus', 'Wolf']);
  const films = ask('film', ['Cars', 'Alien', 'Up', 'The Batman', 'Batman'], 'FILM');
  assert.deepStrictEqual(['car', 'ups', 'the batman', 'batman', 'Alien movie'].map(films), ['none', 'none', 'The Batman', 'Batman', 'Alien']);
});
test('eşleştirici: yer adında tür kelimesi, Türkçe ek soyma yok', () => {
  const r = ask('nehir', ['Nile', 'Amazon River', 'River Thames', 'Yellow River'], 'RIVER');
  assert.deepStrictEqual(['nile river', 'amazon', 'thames', 'the thames', 'yellow', 'Nileden'].map(r), ['Nile', 'Amazon River', 'River Thames', 'River Thames', 'none', 'none']);
  const k = ask('dag', ['Mount Everest', 'K2', 'Mont Blanc'], 'MOUNTAIN');
  assert.deepStrictEqual(['everest', 'mt everest', 'Mt. Everest', 'k2'].map(k), ['Mount Everest', 'Mount Everest', 'Mount Everest', 'K2']);
});
test('eşleştirici: yazım hatası Türkçedeki eşiklerle (1 harf kabul, belirsizse sor)', () => {
  const a = ask('ulke', ['Germany', 'Switzerland', 'Australia', 'Austria', 'Niger', 'Nigeria', 'Chad'], 'COUNTRY', { invalid: [{ aliases: ['Scotland'], reason: 'Part of the United Kingdom.' }] });
  assert.deepStrictEqual(['germnay', 'swizerland', 'chda', 'scotland', 'qwertyuiop'].map(a), ['Germany', 'Switzerland', 'none', 'invalid', 'none']);
  assert.strictEqual(a('australa'), '?Australia', 'iki yakın ad: sorulur'); assert.strictEqual(a('austraia'), 'none', 'eşit uzaklık: kabul yok');
});

/* ---------- tam bir İngilizce gün ve kayıtların ayrılığı ---------- */
function playDay(g) {
  const P = g.PUSULLA, ev = { invalid: 0, text: [] }, rows = [];
  let share = null, n = 0;
  P.events.on('answer:invalid', (d) => { ev.invalid++; ev.text.push(d.reason); });
  P.events.on('question:show', (d) => ev.text.push(d.text, d.subject));
  P.events.on('daily:modeEnd', (d) => ev.text.push(d.nextModeName));
  P.events.on('day:complete', (d) => { share = d; });
  P.game.init();
  P.actions.startDaily();
  for (let guard = 0; guard < 200 && !share; guard++) {
    const s = P.state.get();
    if (s.phase === 'question') {
      const q = g.PUSULLA_QUESTIONS.find((x) => x.id === s.question.id), pool = g.PUSULLA_POOLS[q.pool];
      rows.push(q.id);
      if (n === 1) P.actions.pass();
      else if (n === 2) g.tick(31000);
      else { P.actions.submit('zzqqxx'); g.tick(1000); P.actions.submit(pool.rows[n % pool.rows.length][0]); }
      n++;
    } else if (s.phase === 'result') P.actions.next();
    else if (s.phase === 'summary') P.actions.nextDailyMode();
  }
  return { n, share, rows, ev };
}
test('örnek veriyle tam bir İngilizce gün: 24 farklı soru, İngilizce metin, #5', () => {
  disk['pusulla.v3'] = JSON.stringify({ version: 3, days: {}, stats: { playedDays: 7, streak: 7 } });
  disk['pusulla.v3.reports'] = '[{"q":"x"}]';
  const before = JSON.stringify([disk['pusulla.v3'], disk['pusulla.v3.reports']]);
  const g = open({ PUSULLA_LANG: 'en', PUSULLA_RELEASE: true, PUSULLA_EN_READY: true }, CORE('en').concat(EN_DATA, ['game.js']));
  const r = playDay(g);
  assert.strictEqual(r.n, 24); assert.strictEqual(new Set(r.rows).size, 24);
  assert.ok(r.share, 'gün bitmedi'); assert.strictEqual(r.share.dayNumber, 5); assert.ok(r.share.score > 0);
  assert.strictEqual(r.share.streak, 1);
  assert.strictEqual(r.share.legs.map((l) => l.name).join(), 'COMMON,TRENDING,NEWEST,DISCOVERY,RARE,ANTIQUE,OLDEST,CLASSIC');
  assert.strictEqual(r.share.rows.slice(1, 3).map((x) => x.answer + x.points).join(), '(passed)0,(time up)0');
  assert.strictEqual(r.ev.text.concat(r.share.shareText).filter((s) => TR_LETTERS.test(s || '')).join(' | '), '');
  assert.match(r.share.shareText, /^PUSULLA #5 · \d+\/2400\n/);
  g.PUSULLA.actions.showStats();
  assert.strictEqual(JSON.stringify([disk['pusulla.v3'], disk['pusulla.v3.reports']]), before, 'Türkçe kayıt değişti');
  assert.strictEqual(JSON.parse(disk['pusulla.v3.en']).stats.playedDays, 1);
  console.log('      puan ' + r.share.score + '/2400');
});
test('Türkçe gün İngilizce kaydı değiştirmez ve seri ayrıdır', () => {
  const before = disk['pusulla.v3.en'];
  const pools = fs.readdirSync(path.join(V3, 'data/pool')).map((f) => 'data/pool/' + f);
  const g = open({ PUSULLA_RELEASE: true }, CORE('tr').concat(['pool_registry.js', 'data/q_demo.js', 'data/q_demo2.js', 'data/q_new100.js'], pools, ['game.js']));
  const r = playDay(g);
  assert.strictEqual(r.n, 24); assert.strictEqual(r.share.dayNumber, 36); assert.strictEqual(r.share.legs[0].name, 'YAYGIN');
  assert.strictEqual(disk['pusulla.v3.en'], before, 'İngilizce kayıt değişti');
  assert.strictEqual(JSON.parse(disk['pusulla.v3']).stats.playedDays, 8);
});

console.log('i18n_test: ' + passed + '/' + total);
if (passed !== total) process.exit(1);
