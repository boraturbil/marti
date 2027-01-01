// Simge ve açılış görsellerini Android/iOS projelerine yerleştirir (önce simge.mjs). node yayin/yerel-gorsel.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const M = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../mobil'); const sharp = createRequire(path.join(M, 'package.json'))('sharp');
const K = path.join(M, 'kaynak'), R = path.join(M, 'android/app/src/main/res'), A = path.join(M, 'ios/App/App/Assets.xcassets');
const yuvarlak = (n) => Buffer.from(`<svg width="${n}" height="${n}"><circle cx="${n / 2}" cy="${n / 2}" r="${n / 2}"/></svg>`);
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  const o = path.join(R, 'mipmap-' + d), n = 48 * k, u = 108 * k; fs.mkdirSync(o, { recursive: true });
  const t = await sharp(path.join(K, 'simge-1024.png')).resize(n).png().toBuffer();
  fs.writeFileSync(path.join(o, 'ic_launcher.png'), t);
  await sharp(t).composite([{ input: yuvarlak(n), blend: 'dest-in' }]).png().toFile(path.join(o, 'ic_launcher_round.png'));
  await sharp(path.join(K, 'on.png')).resize(u).png().toFile(path.join(o, 'ic_launcher_foreground.png'));
  await sharp(path.join(K, 'arka.png')).resize(u).png().toFile(path.join(o, 'ic_launcher_background.png'));
}
fs.mkdirSync(path.join(R, 'drawable-nodpi'), { recursive: true });
await sharp(path.join(K, 'acilis-simge.png')).resize(864).png().toFile(path.join(R, 'drawable-nodpi/acilis_simge.png'));
await sharp(path.join(K, 'simge-1024.png')).removeAlpha().png().toFile(path.join(A, 'AppIcon.appiconset/AppIcon-512@2x.png'));
for (const f of ['splash-2732x2732-1.png', 'splash-2732x2732-2.png', 'splash-2732x2732.png']) fs.copyFileSync(path.join(K, 'acilis-2732.png'), path.join(A, 'Splash.imageset', f));
console.log('yerel görseller yerleşti');
