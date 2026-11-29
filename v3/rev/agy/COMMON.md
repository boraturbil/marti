# Common rules for all agy workers (Pusulla v3, repo D:\martı, branch entegrasyon)
- Game: Turkish browser game in D:\martı\v3 (plain HTML/CSS/JS, classic scripts, no libraries, no network). Players type an answer to "Bir tane X söyle.".
- Edit ONLY the files listed as yours. Never restore other files from backups, never reformat other files. Other agents are editing data/q_demo*.js share fields, data/pool/*.js, data/share/*, tools/check.js, tools/harvest/*: do NOT touch those.
- Do not change UI text/layout except where your brief says so.
- Node only (no Python). After work run: `node v2/tools/check.js` (must say 868/868), `node v3/tools/game_smoke.js` (9/9), `node v3/tools/score_test.js`, `node v3/tools/match_test.js`; `node --check` every JS file you edited.
- Git: `git fetch && git merge origin/main` (resolve only conflicts in your files), `git pull --rebase` (use --autostash), `git add` ONLY your files, commit message ending with a blank line + `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`, `git push`.
- Turkish text must keep correct characters (ş ı ğ ü ö ç İ).
- At the end write a short English report to v3/rev/agy/<YOUR_ID>_REPORT.md (what changed, tests, what is unverified).
