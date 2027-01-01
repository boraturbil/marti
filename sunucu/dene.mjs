// Sıralama sunucusu testi: node sunucu/dene.mjs
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import assert from 'node:assert/strict';
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'siralama-'));
const p = spawn(process.execPath, [path.join(import.meta.dirname, 'siralama.mjs')], { env: { ...process.env, PORT: '0', VERI: path.join(d, 'x.db'), YEREL: '1' } });
const port = await new Promise((o, n) => { p.stdout.on('data', (b) => { const m = /(\d+)/.exec(b); if (m) o(m[1]); }); p.stderr.on('data', (b) => process.stderr.write(b)); p.on('exit', n); });
const K = `http://127.0.0.1:${port}/api/`;
const al = async (y, b, h = {}) => { const r = await fetch(K + y, b ? { method: 'POST', body: JSON.stringify(b), headers: { 'content-type': 'application/json', ...h } } : { headers: h }); return [r.status, r.status === 204 ? null : await r.json(), r.headers]; };
const M = ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'], sonuc = (k) => Object.fromEntries(M.map((m) => [m, [k, k, k]]));
const gun = new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10); let n = 0; const ok = (a) => { n++; console.log('  ✓ ' + a); };
try {
  const [, a] = await al('katil', {}), [, b] = await al('katil', {}), [, c] = await al('katil', {});
  assert.match(a.ad, /^\S+ .+ \d+$/); assert.notEqual(a.ad, b.ad); ok('katılınca ad verilir: ' + a.ad);
  let r = await al('puan', { ...a, gun, sonuc: sonuc('yakin') }); assert.deepEqual(r[1], { oyuncu: 1, ben: { sira: 1, puan: 1200 } });
  r = await al('puan', { ...b, gun, sonuc: sonuc('tam') }); assert.equal(r[1].ben.puan, 2400);
  r = await al('puan', { ...c, gun, sonuc: sonuc('yakin') }); assert.deepEqual(r[1], { oyuncu: 3, ben: { sira: 2, puan: 1200 } }); ok('puan sunucuda hesaplanır, eşit puan aynı sıra');
  r = await al('puan', { ...a, gun, sonuc: sonuc('tam') }); assert.equal(r[1].ben.puan, 1200); ok('aynı gün ikinci gönderim sayılmaz');
  r = await al('tablo?tur=gun&gun=' + gun + '&id=' + a.id); assert.deepEqual(r[1].ilk.map((x) => x.sira), [1, 2, 2]); assert.equal(r[1].ilk.filter((x) => x.ben).length, 1); assert.ok(!JSON.stringify(r[1]).includes(b.id)); ok('tabloda başkasının numarası sızmaz');
  r = await al('tablo?tur=hafta&gun=' + gun + '&id=' + b.id); assert.equal(r[1].ben.sira, 1); ok('haftalık tablo');
  assert.equal((await al('puan', { ...a, anahtar: 'x', gun, sonuc: sonuc('tam') }))[0], 401);
  assert.equal((await al('puan', { ...a, gun: '2020-01-01', sonuc: sonuc('tam') }))[0], 422);
  assert.equal((await al('puan', { ...a, gun, sonuc: { yaygin: ['tam'] } }))[0], 400);
  assert.equal((await al('puan', { ...a, gun, sonuc: sonuc('constructor') }))[0], 400);
  assert.equal((await al('constructor'))[0], 404); ok('yanlış anahtar, eski gün, eksik ve uydurma sonuç reddedilir');
  assert.equal((await al('saglik', null, { origin: 'https://kotu.example' }))[0], 403);
  for (const o of ['https://localhost', 'capacitor://localhost', 'https://pusulla.com']) assert.equal((await al('saglik', null, { origin: o }))[2].get('access-control-allow-origin'), o); ok('yalnız site ve telefon uygulaması bağlanır');
  const eski = a.ad; r = await al('ad', a); assert.notEqual(r[1].ad, eski); ok('ad değişir');
  await al('sil', a); assert.equal((await al('puan', { ...a, gun, sonuc: sonuc('tam') }))[0], 401); r = await al('tablo?tur=gun&gun=' + gun); assert.equal(r[1].oyuncu, 2); ok('silince puanlar da silinir');
  let s429 = 0; for (let i = 0; i < 25; i++) if ((await al('katil', {}))[0] === 429) s429++; assert.ok(s429 > 0); ok('hız sınırı');
  console.log(`siralama: ${n}/${n}`);
} finally { p.kill(); await new Promise((o) => setTimeout(o, 200)); fs.rmSync(d, { recursive: true, force: true }); }
