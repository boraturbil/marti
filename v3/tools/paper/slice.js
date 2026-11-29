'use strict';
// Cut a transparent sprite sheet into aligned frames.
// node tools/paper/slice.js sheet.png cols rows outDir name
// Output: <name>.png (one horizontal strip, equal cells) + <name>.json {n,w,h,heights}
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const [sheet, C, R, outDir, name] = process.argv.slice(2), cols = +C, rows = +R, n = cols * rows;
const [W, H] = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', sheet]).toString().trim().split(',').map(Number);
const px = execFileSync('ffmpeg', ['-v', 'error', '-i', sheet, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 30 });
// connected components of solid alpha; the n largest are the cats, small pieces join the nearest one
const lab = new Int32Array(W * H), stack = new Int32Array(W * H), comps = [];
for (let s = 0; s < W * H; s++) {
  if (lab[s] || px[s * 4 + 3] <= 40) continue;
  const c = { id: comps.length + 1, area: 0, x0: W, y0: H, x1: 0, y1: 0 };
  let top = 0; stack[top++] = s; lab[s] = c.id;
  while (top) {
    const p = stack[--top], x = p % W, y = (p / W) | 0; c.area++;
    if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
    for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1])
      if (q >= 0 && !lab[q] && px[q * 4 + 3] > 40) { lab[q] = c.id; stack[top++] = q; }
  }
  comps.push(c);
}
const main = [...comps].sort((a, b) => b.area - a.area).slice(0, n);
if (main.length < n || main[n - 1].area < main[0].area * 0.35) { console.error('frames touch or are missing', main.map(m => m.area)); process.exit(1); }
const cell = m => Math.floor(((m.y0 + m.y1) / 2) / (H / rows)) * cols + Math.floor(((m.x0 + m.x1) / 2) / (W / cols));
main.sort((a, b) => cell(a) - cell(b));
const owner = new Int16Array(comps.length + 1).fill(-1);
main.forEach((m, i) => { owner[m.id] = i; });
for (const c of comps) {
  if (owner[c.id] >= 0 || c.area < 30) continue;
  let best = -1, bd = 60;
  main.forEach((m, i) => { const d = Math.hypot(Math.max(m.x0 - c.x1, c.x0 - m.x1, 0), Math.max(m.y0 - c.y1, c.y0 - m.y1, 0)); if (d < bd) { bd = d; best = i; } });
  owner[c.id] = best;
}
// anchor x = centre of the hat/head (top 30% of the body), y = ground line shared by the sheet row
const frames = main.map((m, i) => {
  let sx = 0, k = 0;
  for (let y = m.y0; y < m.y0 + (m.y1 - m.y0) * 0.3; y++) for (let x = m.x0; x <= m.x1; x++) if (lab[y * W + x] === m.id) { sx += x; k++; }
  const row = Math.floor(i / cols);
  return { m, ax: Math.round(sx / k), ground: Math.max(...main.slice(row * cols, row * cols + cols).map(o => o.y1)), air: name === 'happy' };
});
const gy = f => (f.air ? f.ground : f.m.y1);
const left = Math.max(...frames.map(f => f.ax - f.m.x0)) + 12, right = Math.max(...frames.map(f => f.m.x1 - f.ax)) + 12;
const up = Math.max(...frames.map(f => gy(f) - f.m.y0)) + 12, fw = left + right, fh = up + 6;
const out = Buffer.alloc(fw * n * fh * 4);
for (let p = 0; p < W * H; p++) {
  if (!lab[p]) continue; const i = owner[lab[p]]; if (i < 0) continue;
  const f = frames[i], x = (p % W) - f.ax + left, y = ((p / W) | 0) - gy(f) + up;
  if (x >= 0 && x < fw && y >= 0 && y < fh) px.copy(out, (y * fw * n + i * fw + x) * 4, p * 4, p * 4 + 4);
}
fs.mkdirSync(outDir, { recursive: true });
execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${fw * n}x${fh}`, '-i', '-', '-frames:v', '1', path.join(outDir, name + '.png')], { input: out });
const heights = frames.map(f => f.m.y1 - f.m.y0);
fs.writeFileSync(path.join(outDir, name + '.json'), JSON.stringify({ n, w: fw, h: fh, ax: left, gy: up, heights }));
console.log(name, `${n} frames ${fw}x${fh}`, 'height spread %', (100 * (Math.max(...heights) - Math.min(...heights)) / Math.max(...heights)).toFixed(1));
