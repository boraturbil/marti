# English edition: shared contract (2027-01-01)
Goal: one codebase, two EDITIONS of the daily game Pusulla: `tr` (live at pusulla.com, must not change) and `en` (web `/en/`, and inside the same Android/iOS app, chosen by device language with a manual switch).
An edition is more than translation: it has its own question set, pools, popularity shares, daily route, streak and saved progress.

## Contract (both workers rely on this; do not change it alone)
- `PUSULLA.lang` = 'tr' | 'en', decided once at start by `v3/i18n.js`, the first game script. Order: `window.PUSULLA_LANG` (set by the packager for /en/), `?lang=en|tr` (dev only, ignored when PUSULLA_RELEASE), saved choice `pusulla.lang` (app only), app: navigator.language starts with 'tr' ? 'tr' : 'en', otherwise 'tr'.
- `PUSULLA.t(key, vars)` returns interface text. Dictionaries: `v3/lang/tr.js`, `v3/lang/en.js`.
- English data: `v3/data/en/questions.js` (pushes to `PUSULLA_QUESTIONS`, same shape as q_new100.js), `v3/data/en/pool/<poolId>.js` (same row format, registers the same `PUSULLA_POOLS[poolId]` key), `v3/data/en/pool_registry.js` (same shape as `v3/pool_registry.js`, `src` paths under data/en/). Question ids, pool ids and `scene` ids are THE SAME as Turkish, so all background art is reused. No new art, no paid generation.
- Only one edition's questions/registry are loaded at run time.
- Saved progress: tr keeps key `pusulla.v3` and its daily seed exactly; en uses `pusulla.v3.en` and its own seed prefix. Daily numbering of en starts at its own EPOCH 2027-01-01 = #1.
- Names in en: the game stays "Pusulla". Modes: yaygin COMMON, nadir RARE, eski OLDEST, yeni NEWEST, klasik CLASSIC (common+old), gundem TRENDING (common+new), antika ANTIQUE (rare+old), kesif DISCOVERY (rare+new). Tiers: tam BULLSEYE, cokyakin VERY CLOSE, yakin CLOSE, uzak FAR, zayif WEAK. Question text pattern: "Name a COUNTRY." / "Name an ELEMENT.". Plain international English, short, no idioms.
## Rules
- Work only in `D:\pusulla-en` (branch claude/ingilizce) and only in your own files. Do NOT commit, push, or run git checkout/stash/reset. Never touch `D:\pusulla-yayin` or `D:\martı`.
- Turkish strings keep their letters (ş ı ğ İ) byte for byte. Files are UTF-8.
- No personal data, no keys, no project name or contact address in outgoing requests; User-Agent is a generic `quiz-data-builder/1.0`.
- No new dependencies. Plain classic scripts (no modules) as in the rest of v3.
