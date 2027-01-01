// Pusulla sıralama sunucusu. Bağımlılık yok: Node 22.13+ (node:sqlite).
//   PORT=5178 VERI=./siralama.db node sunucu/siralama.mjs
// Yalnız 127.0.0.1 dinler; dışarıya Caddy "/api/*" ile açılır (sunucu/KURULUM.md).
// Saklanan: rastgele oyuncu numarası, anahtarın özeti, oyunun verdiği takma ad, günlük puan. IP adresi, e-posta, cihaz bilgisi YAZILMAZ.
import http from 'node:http';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const PORT = +(process.env.PORT || 5178);
const IZINLI = new Set((process.env.KAYNAK || 'https://pusulla.com,https://www.pusulla.com,https://localhost,capacitor://localhost').split(','));
const YEREL = process.env.YEREL === '1'; // geliştirme: http://localhost:* da kabul
const PUAN = { tam: 100, cokyakin: 70, yakin: 50, uzak: 30, zayif: 10, pas: 0, sure: 0 };
const MODLAR = ['yaygin', 'nadir', 'eski', 'yeni', 'klasik', 'gundem', 'antika', 'kesif'];
const SIFAT = 'Çevik,Neşeli,Meraklı,Bilge,Sakin,Cesur,Uykucu,Hızlı,Parlak,Gezgin,Şanslı,Kurnaz,Nazik,Coşkun,Dalgın,Atılgan,Sabırlı,Güleç,Yıldızlı,Rüzgârlı,Becerikli,Tatlı,Ufak,Heybetli,Gizemli,Pratik,Dikkatli,Afacan,Zarif,Keyifli'.split(',');
const HAYVAN = 'Martı,Kedi,Tilki,Sincap,Ceylan,Tavşan,Kaplumbağa,Yunus,Kirpi,Baykuş,Serçe,Leylek,Kunduz,Panda,Koala,Penguen,Vaşak,Karaca,Kumru,Flamingo,Kapibara,Turna,Kelebek,Fok,Ördek,Kanguru,Zürafa,Papağan,Su Samuru,Yengeç'.split(',');

const db = new DatabaseSync(process.env.VERI || 'siralama.db');
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS oyuncu(id TEXT PRIMARY KEY, ozet TEXT NOT NULL, ad TEXT NOT NULL UNIQUE, son TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS puan(id TEXT NOT NULL REFERENCES oyuncu(id) ON DELETE CASCADE, gun TEXT NOT NULL, puan INTEGER NOT NULL, PRIMARY KEY(id, gun)) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS puan_gun ON puan(gun, puan DESC);`);
const S = {
  ekle: db.prepare('INSERT INTO oyuncu(id, ozet, ad, son) VALUES(?,?,?,?)'),
  bul: db.prepare('SELECT id, ozet, ad FROM oyuncu WHERE id=?'),
  ad: db.prepare('UPDATE oyuncu SET ad=? WHERE id=?'),
  son: db.prepare('UPDATE oyuncu SET son=? WHERE id=?'),
  sil: db.prepare('DELETE FROM oyuncu WHERE id=?'),
  yaz: db.prepare('INSERT OR IGNORE INTO puan(id, gun, puan) VALUES(?,?,?)'),
  ilk: db.prepare('SELECT o.id, o.ad, SUM(p.puan) AS puan FROM puan p JOIN oyuncu o ON o.id=p.id WHERE p.gun BETWEEN ? AND ? GROUP BY p.id ORDER BY puan DESC, o.ad LIMIT 50'),
  sayi: db.prepare('SELECT COUNT(DISTINCT id) AS n FROM puan WHERE gun BETWEEN ? AND ?'),
  ben: db.prepare('SELECT SUM(puan) AS puan FROM puan WHERE id=? AND gun BETWEEN ? AND ?'),
  ustte: db.prepare('SELECT COUNT(*) AS n FROM (SELECT SUM(puan) AS t FROM puan WHERE gun BETWEEN ? AND ? GROUP BY id) WHERE t > ?'),
  eskiPuan: db.prepare('DELETE FROM puan WHERE gun < ?'),
  eskiOyuncu: db.prepare('DELETE FROM oyuncu WHERE son < ?')
};

const ozet = (s) => crypto.createHash('sha256').update(s).digest('hex');
const gunEkle = (g, n) => new Date(Date.parse(g + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const bugun = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10); // Türkiye günü
const gunMu = (g) => typeof g === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(g) && !isNaN(Date.parse(g)) && gunEkle(g, 0) === g;
const sec = (a) => a[crypto.randomInt(a.length)];
class Hata extends Error { constructor(kod, m) { super(m); this.kod = kod; } }

function yeniAd(dene) { // benzersiz ad bulana kadar dener
  for (let i = 0; i < 40; i++) {
    const ad = `${sec(SIFAT)} ${sec(HAYVAN)} ${crypto.randomInt(i < 20 ? 10 : 1000, i < 20 ? 1000 : 100000)}`;
    try { dene(ad); return ad; } catch (e) { if (!/UNIQUE/.test(e.message)) throw e; }
  }
  throw new Hata(503, 'ad bulunamadı');
}
function kimlik(b) {
  const o = typeof b.id === 'string' && typeof b.anahtar === 'string' && S.bul.get(b.id);
  if (!o || !crypto.timingSafeEqual(Buffer.from(o.ozet), Buffer.from(ozet(b.anahtar)))) throw new Hata(401, 'oyuncu tanınmadı');
  return o;
}
function topla(s) { // puanı istemciden almayız; 8 mod x 3 katmandan kendimiz hesaplarız
  if (!s || typeof s !== 'object') throw new Hata(400, 'sonuç eksik');
  let t = 0;
  for (const m of MODLAR) {
    const k = s[m];
    if (!Array.isArray(k) || k.length !== 3) throw new Hata(400, 'sonuç eksik');
    for (const x of k) { if (!Object.hasOwn(PUAN, x)) throw new Hata(400, 'bilinmeyen katman'); t += PUAN[x]; }
  }
  return t;
}
function aralik(tur, g) {
  if (tur !== 'hafta') return [g, g];
  const bas = gunEkle(g, -((new Date(g + 'T00:00:00Z').getUTCDay() + 6) % 7)); // pazartesi
  return [bas, gunEkle(bas, 6)];
}
function tablo(tur, g, id) {
  const [a, z] = aralik(tur, g);
  const sira = (p) => S.ustte.get(a, z, p).n + 1;
  let once = null, s = 0;
  const ilk = S.ilk.all(a, z).map((r, i) => { if (r.puan !== once) { s = i + 1; once = r.puan; } return { sira: s, ad: r.ad, puan: r.puan, ben: r.id === id || undefined }; });
  const benP = id ? S.ben.get(id, a, z).puan : null;
  return { tur: tur === 'hafta' ? 'hafta' : 'gun', gun: g, oyuncu: S.sayi.get(a, z).n, ilk, ben: benP === null ? null : { sira: sira(benP), puan: benP } };
}

const YOL = {
  'POST /api/katil': () => {
    const id = crypto.randomUUID(), anahtar = crypto.randomBytes(24).toString('base64url');
    const ad = yeniAd((x) => S.ekle.run(id, ozet(anahtar), x, bugun()));
    return { id, anahtar, ad };
  },
  'POST /api/ad': (b) => { const o = kimlik(b); return { ad: yeniAd((x) => S.ad.run(x, o.id)) }; },
  'POST /api/puan': (b) => {
    const o = kimlik(b), g = b.gun, t = bugun();
    if (!gunMu(g) || g < gunEkle(t, -2) || g > gunEkle(t, 1)) throw new Hata(422, 'gün geçersiz');
    S.yaz.run(o.id, g, topla(b.sonuc)); // ilk gönderim geçerli
    S.son.run(t, o.id);
    const r = tablo('gun', g, o.id);
    return { oyuncu: r.oyuncu, ben: r.ben };
  },
  'POST /api/sil': (b) => { S.sil.run(kimlik(b).id); return { silindi: true }; },
  'GET /api/tablo': (_, q) => {
    const g = q.get('gun'), t = bugun();
    if (!gunMu(g) || g > gunEkle(t, 1) || g < gunEkle(t, -60)) throw new Hata(422, 'gün geçersiz');
    return tablo(q.get('tur'), g, q.get('id') || null);
  },
  'GET /api/saglik': () => ({ iyi: true })
};

// hız sınırı: yalnız bellekte, dakikada bir sıfırlanır
let sayac = new Map();
setInterval(() => { sayac = new Map(); }, 60e3).unref();
function sinir(ip, agir) {
  const k = (agir ? 'k' : 'g') + ip, n = (sayac.get(k) || 0) + 1;
  sayac.set(k, n);
  if (n > (agir ? 20 : 120)) throw new Hata(429, 'çok fazla istek');
}
function temizle() { const t = bugun(); S.eskiPuan.run(gunEkle(t, -90)); S.eskiOyuncu.run(gunEkle(t, -365)); }
temizle(); setInterval(temizle, 6 * 36e5).unref();

const sunucu = http.createServer(async (q, r) => {
  const kaynak = q.headers.origin;
  const izin = kaynak && (IZINLI.has(kaynak) || (YEREL && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(kaynak)));
  const bas = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', vary: 'Origin' };
  if (izin) Object.assign(bas, { 'access-control-allow-origin': kaynak, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST', 'access-control-max-age': '86400' });
  const cevap = (kod, o) => { r.writeHead(kod, bas); r.end(o === null ? '' : JSON.stringify(o)); };
  try {
    if (q.method === 'OPTIONS') return cevap(204, null);
    if (kaynak && !izin) throw new Hata(403, 'kaynak izinli değil');
    const u = new URL(q.url, 'http://x'), ad = `${q.method} ${u.pathname}`;
    if (!Object.hasOwn(YOL, ad)) throw new Hata(404, 'yok');
    sinir(String(q.headers['x-forwarded-for'] || q.socket.remoteAddress).split(',').pop().trim(), ad === 'POST /api/katil' || ad === 'POST /api/ad');
    let b = {};
    if (q.method === 'POST') {
      let ham = '';
      for await (const p of q) { ham += p; if (ham.length > 4096) throw new Hata(413, 'istek büyük'); }
      try { b = JSON.parse(ham || '{}'); } catch { throw new Hata(400, 'bozuk istek'); }
      if (!b || typeof b !== 'object' || Array.isArray(b)) throw new Hata(400, 'bozuk istek');
    }
    cevap(200, YOL[ad](b, u.searchParams));
  } catch (e) {
    if (!(e instanceof Hata)) console.error(e);
    if (!r.headersSent) cevap(e instanceof Hata ? e.kod : 500, { hata: e instanceof Hata ? e.message : 'sunucu hatası' });
  }
});
sunucu.listen(PORT, '127.0.0.1', () => console.log('sıralama ' + sunucu.address().port));
