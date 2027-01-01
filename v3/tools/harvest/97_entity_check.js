'use strict';
// 97_entity_check.js - Trends "konu" eşleşme denetimi (2026-12-03).
// 92_trends_v2.js her cevabı bir Google Knowledge Graph konusuyla ölçer; yanlış konu = yanlış pay.
// Bu araç her ölçülmüş cevabın konusunu kurallarla denetler, insan gözüne kalanı ayrı listeler.
// Kesin hata (HATA): aynı konu iki cevapta | model/tür/ofis gibi yanlış tür | film/dizi yılı havuz yılından >1 farklı |
//   yer sorusunda Türkiye dışı yer | sinyalsiz konu (ölçülemedi, cevap ölçüsüz kalır).
// Gözle bak (BAK): konu adı Türkçe etiket, takma adlar ve İngilizce adla hiç kelime paylaşmıyor (çeviri olabilir).
// Kullanım (v3/): node tools/harvest/97_entity_check.js [--only id1,id2] [--quiet]
//   Çıkış kodu: herhangi bir soruda HATA varsa 1.
const fs = require('fs'), path = require('path'), vm = require('vm');
const V3 = path.resolve(__dirname, '..', '..');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const ONLY = arg('--only') ? new Set(arg('--only').split(',')) : null;
const QUIET = process.argv.includes('--quiet');

function loadGlobal(file) { const sb = {}; sb.window = sb.self = sb.globalThis = sb; vm.runInNewContext(fs.readFileSync(file, 'utf8'), sb); return sb; }
const fold = s => String(s || '').toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/ı/g, 'i').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const words = s => fold(s).split(' ').filter(w => w.length > 2 || /^\d+$/.test(w));

// yanlış tür: bir markanın yerine tek model, bir eserin yerine tür, yerin yerine kurum
const BAD_TYPE = /\b(car model|compact car|subcompact|crossover suv|film genre|music genre\b(?!.*instrument)|government office|city government|political party|sports team(?! national)|record label)\b/i;
// yer soruları: konu Türkiye'de olmalı
const TR_PLACE = { ist_ilce: 1, tr_il: 1, ankara_ilce: 1, milli_park_tr: 1, antik_kent_tr: 1, izmir_ilce: 1, antalya_ilce: 1, bursa_ilce: 1, ist_semti: 1, tr_golu: 1 };
const TR_RE = /turkey|turkiye|türkiye|istanbul|İstanbul|ankara|anatolia|anadolu/i;
const WORK = /\b(film|movie|series|drama|sitcom|show|song|single|album|video game|game)\b/i;

const T2 = JSON.parse(fs.readFileSync(path.join(__dirname, 'out', 'trends_v2.json'), 'utf8')).questions;
// share_drop.json'daki cevaplar zaten paysız kalır, denetime girmez
const DROP = JSON.parse(fs.readFileSync(path.join(__dirname, 'share_drop.json'), 'utf8'));
T2.forEach(t => { const s = new Set((DROP[t.id] || []).map(x => x.toLocaleLowerCase('tr'))); if (s.size) Object.values(t.runs || {}).forEach(r => { r.candidates = r.candidates.filter(c => !s.has(c.label.toLocaleLowerCase('tr'))); }); });
const QS = {};
['q_demo.js', 'q_demo2.js', 'q_new100.js'].forEach(f => (loadGlobal(path.join(V3, 'data', f)).PUSULLA_QUESTIONS || []).forEach(q => { QS[q.id] = q; }));
const poolCache = {};
function pool(id) {
  if (!poolCache[id]) {
    const p = loadGlobal(path.join(V3, 'data', 'pool', id + '.js')).PUSULLA_POOLS[id];
    const c = p.cols, iL = c.indexOf('label'), iA = c.indexOf('aliases'), iY = c.indexOf('year');
    const m = new Map();
    p.rows.forEach(r => m.set(fold(r[iL]), { label: r[iL], aliases: r[iA] || [], year: iY >= 0 ? r[iY] : null }));
    poolCache[id] = m;
  }
  return poolCache[id];
}

let total = 0, bad = 0;
const summary = [];
for (const t of T2) {
  if (ONLY && !ONLY.has(t.id)) continue;
  const q = QS[t.id]; if (!q) continue;
  const P = pool(q.pool), errs = [], look = [];
  for (const [sc, run] of Object.entries(t.runs || {})) {
    if (!run || !run.candidates || run.mode !== 'topic') continue;
    const byMid = new Map();
    run.candidates.forEach(c => { if (c.kw) (byMid.get(c.kw) || byMid.set(c.kw, []).get(c.kw)).push(c.label); });
    for (const c of run.candidates) {
      if (!c.kw) continue; // konu bulunamadı: zaten ölçüsüz, 96 bunu raporluyor
      total++;
      const row = P.get(fold(c.label)) || {};
      const note = String(c.note || ''), tag = `${c.label} -> ${note}`;
      const same = byMid.get(c.kw);
      if (same.length > 1) errs.push(`aynı konu ${same.length} cevapta (${same.join(' = ')}): ${tag}`);
      if (BAD_TYPE.test(note)) errs.push(`yanlış tür: ${tag}`);
      const ym = note.match(/\b(1[89]\d\d|20[0-3]\d)\b/);
      if (ym && WORK.test(note) && typeof row.year === 'number' && Math.abs(+ym[1] - row.year) > 1) errs.push(`yıl tutmuyor (havuz ${row.year}): ${tag}`);
      if (TR_PLACE[q.pool] && !TR_RE.test(note) && !/\[wikidata Q\d+\]/.test(note)) errs.push(`Türkiye dışı yer: ${tag}`);
      if (!c.signal) continue; // sinyalsiz: pay almaz, cevap ölçüsüz kalır (konusu yanlış olsa da paya etkisi yok)
      // ad benzerliği: etiket + takma adlar + İngilizce ad ile konu adı en az bir kelime paylaşmalı
      const mine = new Set([c.label, ...(row.aliases || [])].flatMap(words));
      const ent = words(c.en || note.replace(/\s*\[.*$/, ''));
      if (ent.length && !ent.some(w => mine.has(w))) look.push(tag);
    }
  }
  const uniq = a => [...new Set(a)];
  const E = uniq(errs), L = uniq(look);
  if (E.length) bad++;
  summary.push({ id: t.id, errs: E.length, look: L.length });
  if (!QUIET || E.length) {
    console.log(`\n## ${t.id}  ${E.length ? 'HATA ' + E.length : 'temiz'}${L.length ? '  | gözle bak ' + L.length : ''}`);
    E.forEach(x => console.log('  HATA  ' + x));
    if (!QUIET) L.forEach(x => console.log('  BAK   ' + x));
  }
}
console.log(`\nÖzet: ${summary.length} soru, ${total} konu; HATA olan soru ${bad}. Temiz: ${summary.filter(s => !s.errs).map(s => s.id).join(', ')}`);
process.exit(bad ? 1 : 0);
