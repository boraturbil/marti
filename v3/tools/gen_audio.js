'use strict';
// ElevenLabs SFX + music for the paper diorama style. Reads ELEVENLABS_API_KEY from env or the repo root .env (never printed).
// node tools/gen_audio.js <rawDir> [name ...]   -> raw mp3 per item; existing files are skipped
const fs = require('fs'), path = require('path');
const ENV = path.join(__dirname, '../../.env'); // not in git; see .env.example
if (fs.existsSync(ENV)) process.loadEnvFile(ENV);
const KEY = process.env.ELEVENLABS_API_KEY;
const raw = process.argv[2], only = process.argv.slice(3);
const P = ' Real handmade paper and cardboard foley, close mic, dry, clean, no voice, no music.';
const W = ' Warm acoustic wooden and paper game sound, short, no voice.';
const SFX = {
  ui_hover: [0.5, 'Very soft single fingertip brush on thick paper, tiny and quiet.' + P],
  ui_click: [0.5, 'Crisp small cardboard tap, button press on a paper card.' + P],
  mode_select: [1.0, 'A travel journal page flipping open quickly with a soft cardboard thump.' + P],
  paper_throw: [0.8, 'A crumpled paper ball thrown through the air, quick light whoosh with paper rustle.' + P],
  paper_bounce: [0.5, 'A crumpled paper ball landing once on a wooden table, soft crinkly thud.' + P],
  paper_unfold: [1.2, 'A crumpled paper ball being unfolded and smoothed flat, quick crinkling that ends with a flat tap.' + P],
  paper_crumple: [0.8, 'A sheet of paper crumpled fast into a ball in one hand.' + P],
  paper_tear: [0.8, 'One clean sharp tear of thick paper.' + P],
  era_change: [1.2, 'A large sheet of heavy paper sliding across a table like a stage scene change.' + P],
  confirm: [0.6, 'Rubber stamp pressing once on paper, solid soft thud.' + P],
  invalid: [0.6, 'Two short dull cardboard knocks, gentle wrong signal.' + P],
  none: [0.8, 'Pencil scribbling out a word quickly on paper.' + P],
  pass: [0.7, 'A paper page flicked away quickly.' + P],
  timeout: [1.5, 'Small mechanical pocket watch ring winding down then paper rustle.' + W],
  warn: [0.5, 'Single clear pocket watch tick, woody.' + W],
  tam: [2.2, 'Joyful bright success flourish: kalimba and small bells arpeggio rising, with a burst of paper confetti flutter.' + W],
  cokyakin: [1.4, 'Happy kalimba three note rise with a soft paper rustle.' + W],
  yakin: [1.0, 'Gentle two note marimba rise, positive.' + W],
  uzak: [1.0, 'Soft low two note marimba descending, mild disappointment, friendly.' + W],
  streak: [1.2, 'Sparkling quick qanun glissando upward.' + W],
  round_end: [2.5, 'Short warm closing phrase on oud and kalimba, journey leg completed.' + W],
  day_complete: [4.0, 'Celebratory acoustic fanfare: oud, qanun, hand claps, frame drum and bells, paper confetti.' + W]
};
const STYLE = ' Handmade storybook adventure mood for a paper diorama travel game with a cat explorer. Acoustic instruments only, instrumental, warm, seamless loop, consistent energy, no intro and no ending.';
const MUSIC = {
  muzik_menu: [48, 'Charming Istanbul traveller theme: oud and qanun melody, kalimba, pizzicato strings, soft frame drum, 96 BPM, hopeful and curious.' + STYLE],
  muzik_soru: [48, 'Calm focused thinking music: sparse kalimba and soft oud ostinato, gentle pizzicato, very light brushed percussion, 84 BPM, unobtrusive background.' + STYLE],
  muzik_gerilim: [20, 'Playful tension: quick pizzicato ostinato, ticking woodblock, darbuka rising pulse, 128 BPM, urgent but friendly.' + STYLE]
};
async function post(url, body) {
  for (let a = 0; a < 4; a++) {
    const r = await fetch(url, { method: 'POST', headers: { 'xi-api-key': KEY, 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(180000) });
    if (r.ok) return { buf: Buffer.from(await r.arrayBuffer()), cost: r.headers.get('character-cost') };
    const t = (await r.text()).slice(0, 300);
    if (r.status !== 429 && r.status < 500) throw new Error(r.status + ' ' + t);
    await new Promise(s => setTimeout(s, 5000 * (a + 1)));
  }
  throw new Error('retries exhausted');
}
async function main() {
  if (!KEY) throw new Error('ELEVENLABS_API_KEY missing');
  fs.mkdirSync(raw, { recursive: true });
  const items = [...Object.entries(SFX).map(([n, v]) => ['sfx', n, v]), ...Object.entries(MUSIC).map(([n, v]) => ['music', n, v])]
    .filter(i => !only.length || only.includes(i[1]));
  let cost = 0, i = 0;
  async function worker() {
    while (i < items.length) {
      const [kind, name, [sec, prompt]] = items[i++];
      const out = path.join(raw, name + '.mp3');
      if (fs.existsSync(out)) continue;
      try {
        const res = kind === 'sfx'
          ? await post('https://api.elevenlabs.io/v1/sound-generation', { text: prompt, duration_seconds: sec, prompt_influence: 0.45 })
          : await post('https://api.elevenlabs.io/v1/music', { prompt, music_length_ms: sec * 1000 });
        fs.writeFileSync(out, res.buf); cost += +res.cost || 0;
        console.log('ok', name, res.buf.length, 'cost', res.cost || '?');
      } catch (e) { console.log('FAIL', name, e.message); }
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  fs.writeFileSync(path.join(raw, 'prompts.json'), JSON.stringify({ SFX, MUSIC }, null, 1));
  console.log('reported character-cost total', cost);
}
main().catch(e => { console.error(e.message); process.exit(1); });
