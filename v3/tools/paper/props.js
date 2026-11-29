'use strict';
// Cuts the 3x2 prop sheets (shots/ai_bg/diorama/v2/props) into assets/paper/props/<sheet>_<name>.webp
// node tools/paper/props.js   (prints bird anchors = beak tip, used in scenes/diorama.js)
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const SRC = 'shots/ai_bg/diorama/v2/props', OUT = 'assets/paper/props';
const SHEETS = {
  bogaz: ['vapur', 'balikci', 'bulut1', 'bulut2', 'kusA', 'kusB'],
  gobeklitepe: ['bulut1', 'bulut2', 'suru', 'kusA', 'kusB', 'ceylan'],
  misir: ['felucca', 'kayik', 'bulut1', 'bulut2', 'kusA', 'kusB'],
  roma: ['bulut1', 'bulut2', 'ucurtma', 'kusA', 'kusB', 'yaprak'],
  cumhuriyet: ['vapur', 'ucak', 'bulut1', 'bulut2', 'kusA', 'kusB'],
  uzay: ['roket', 'uydu', 'gezegen', 'bulut1', 'astronot', 'kuyruklu']
};
const size = f => execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f]).toString().trim().split(',').map(Number);
const raw = (f) => execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 30 });
function save(buf, w, h, file, maxW) {
  const vf = w > maxW ? ['-vf', `scale=${maxW}:-2:flags=lanczos`] : [];
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-i', '-', ...vf, '-c:v', 'libwebp', '-quality', '88', '-frames:v', '1', file], { input: buf });
  return w > maxW ? maxW / w : 1;
}
fs.mkdirSync(OUT, { recursive: true });
const anchors = {};
for (const [sheet, names] of Object.entries(SHEETS)) {
  const f = path.join(SRC, sheet + '.png'), [W, H] = size(f), px = raw(f);
  const seen = new Uint8Array(W * H), st = new Int32Array(W * H), cells = names.map(() => ({ pts: [], x0: W, y0: H, x1: 0, y1: 0 }));
  for (let s = 0; s < W * H; s++) {
    if (seen[s] || px[s * 4 + 3] <= 24) continue;
    let top = 0, sx = 0, sy = 0; const comp = []; st[top++] = s; seen[s] = 1;
    while (top) {
      const p = st[--top], x = p % W, y = (p / W) | 0; comp.push(p); sx += x; sy += y;
      for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1])
        if (q >= 0 && !seen[q] && px[q * 4 + 3] > 24) { seen[q] = 1; st[top++] = q; }
    }
    if (comp.length < 40) continue;
    const c = cells[Math.min(1, Math.floor(sy / comp.length / (H / 2))) * 3 + Math.min(2, Math.floor(sx / comp.length / (W / 3)))];
    for (const p of comp) { const x = p % W, y = (p / W) | 0; c.pts.push(p); if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y; }
  }
  names.forEach((name, i) => {
    const c = cells[i]; if (!c.pts.length) throw new Error(sheet + ' empty cell ' + name);
    const w = c.x1 - c.x0 + 3, h = c.y1 - c.y0 + 3, out = Buffer.alloc(w * h * 4);
    let ys = 0, n = 0;
    for (const p of c.pts) {
      const x = p % W, y = (p / W) | 0;
      px.copy(out, ((y - c.y0 + 1) * w + (x - c.x0 + 1)) * 4, p * 4, p * 4 + 4);
      if (x >= c.x1 - 8) { ys += y - c.y0 + 1; n++; }
    }
    const k = save(out, w, h, `${OUT}/${sheet}_${name}.webp`, 640);
    if (/^kus[AB]$/.test(name)) anchors[sheet + '_' + name] = [Math.round((w - 2) * k), Math.round(ys / n * k), Math.round(w * k), Math.round(h * k)];
  });
}
// compass dial: crop to its alpha box (square)
{
  const f = path.join(SRC, 'pusula.png'), [W, H] = size(f), px = raw(f);
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 200) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, s = Math.max(w, h), out = Buffer.alloc(s * s * 4), ox = (s - w) >> 1, oy = (s - h) >> 1;
  for (let y = 0; y < h; y++) px.copy(out, ((y + oy) * s + ox) * 4, ((y + y0) * W + x0) * 4, ((y + y0) * W + x0 + w) * 4);
  save(out, s, s, 'assets/paper/pusula.webp', 880);
  console.log('compass box', w, h);
}
console.log(JSON.stringify(anchors));
