# Answer scoring v2 — ordering design (2026-11-29)

Status: design only (no code changed). Scope: the **ordering key** each mode uses before
`applyRankTiers` cuts tiers. Tier counts are fixed by the user rule already in `engine.js`
(`CFG.TAM_BY_MODE`): TAM yaygin 1, nadir 2, eski/yeni 1, combos 3; the remaining rows are split
into 4 EQUAL rank quartiles ÇOK YAKIN / YAKIN / UZAK / ZAYIF (latest user rule, replaces the 2x/4x/8x
bands of 9002ac5). Points = tier points only (percent removed).
This doc keeps those counts and changes only (a) what is ranked, (b) by which key, (c) which rows are
*not* ranked at all, (d) which modes a question may enter.

Simulation script (real data, emulates this design + equal-quartile bands):
`C:\Users\Emir\AppData\Local\Temp\claude\7c598c7f34d36050\4f62c576-b3d8-4568-bce6-4f738c993bf3\scratchpad\v2simq.js`.

## 1. What is wrong today

1. **Combo time axis uses rank, not years.** `computeComboDistances` sets `dt = (rankT-1)/(nTime-1)`.
   In `yapay_zeka_01` (18 rows) the years are 2011, 2014, 2016, 2021x2, 2022x4, 2023x8, 2024.
   For GÜNDEM all eight 2023 rows get rank 2 (dt 0.06) while ChatGPT (2022) gets rank 10 (dt 0.53):
   one calendar year becomes half the axis. Gemini (13%) D=0.29 beats ChatGPT (61%) D=0.38.
2. **Both axes weigh the same** (`sqrt(dt²+dp²)`), so for "common" combos a 1-year gap cancels a
   5x popularity gap.
3. **AI-estimated shares are ranked as if measured.** `95_share_apply.js` rescales the old agy-persona
   list into a "tail" (20%) and mixes it with the measured head (80%) with no per-entry flag. In
   `yapay_zeka_01` 7 of 12 entries are AI (Midjourney, DeepSeek, DALL-E, Siri, Grok, Sora, Stable
   Diffusion — identified because head sums to 80 and tail to 20). In `kahvaltilik_01` 22 of 40
   (yumurta, çay, domates, salatalık, ekmek, simit, menemen, sucuk, omlet, börek, poğaça, sucuklu
   yumurta, tahin-pekmez, patates kızartması, pastırma, sahanda yumurta, tost, gözleme, açma, mıhlama,
   bal-kaymak, biber — identified by new/old ratio = 0.375). Current GÜNDEM on the AI question gives
   TAM to ChatGPT, Gemini **and DeepSeek** (4.08%, an AI number).
4. **Unknown-share rows are ranked.** `rankKey` puts unknowns first in NADİR (ordered by `sl`) and last
   in YAYGIN (ordered by `sl`); with fixed TAM counts they consume TAM/ÇOK YAKIN slots in NADİR.
5. **Equal years get different tiers** (rank is strict, ties broken by pool order): e.g. in YENİ two
   2023 rows land in ÇOK YAKIN and two other 2023 rows in UZAK/ZAYIF.

## 2. Principles

- P1 **Measured only.** Share entries must carry provenance; only measured ones (Trends layer `T`,
  survey/StatCounter layer `B`) are "known". AI / persona / placeholder numbers are treated as absent.
- P2 **Uncertain rows are not ranked.** A row missing the value a mode needs is *pinned* to a fixed
  tier and does not consume band slots. Bands are cut over certain rows only.
- P3 **Real distances, per-question scale.** Years enter as calendar distance divided by a
  question scale `τ`; shares enter as log ratio to the leader. No ranks inside scores.
- P4 **Popularity dominates "common" combos**; rare combos weigh both axes equally.
- P5 **Ties are ties.** Equal primary value -> same rank (competition ranking: 1,2,2,4) except where a
  tie straddles the fixed TAM count; there a deterministic secondary key breaks it.
- P6 **Mode eligibility follows data quality**, so P2 pins stay a minority.

## 3. Axis goodness (each in [0,1], 1 = ideal for the mode)

Notation per question: `K` = rows with a measured share `s` (percent), `smax`, `smin` over `K`.
Year rows `Y` = rows with numeric `year` (capped at `asOf` year).

- Popularity (YAYGIN side), log ratio to leader with floor `smin/2`:
  `gP(s) = 1 + ln(s/smax) / ln(smax / (smin/2))`  -> leader 1, smallest known ≈ 0.13–0.15.
- Rarity (NADİR side), mirror with ceiling `2·smax`:
  `gN(s) = ln(2·smax/s) / ln(2·smax/smin)`  -> rarest known 1, leader ≈ 0.13.
- Time: `τ = max(10, P95(Y) − P5(Y))` (nearest-rank percentiles; robust to one ancient outlier,
  never below 10 years so a dense axis cannot turn 1 year into a big gap).
  `y* = max(Y)` for YENİ side, `min(Y)` for ESKİ side; `gT(y) = max(0, 1 − |y* − y| / τ)`.
  If a row has `date` (YYYY-MM), use fractional years `y + (month−0.5)/12` for both `y` and `y*`.

Log is used for share because Trends/StatCounter shares span ~2 orders of magnitude and the player
question is "how many times less said than the top"; linear share would compress everything below the
leader to ≈0 and make bands meaningless.

## 4. Ordering key per mode

`S` = mode score (higher is better). Sort certain rows by `S` desc, then the secondary key,
then `sl` desc, then pool index. Rank = competition rank on `S` (P5); TAM-straddling ties use the
secondary key (and pool index as last resort) so exactly `TAM_BY_MODE[mode]` rows are TAM.

| mode | certain rows | S | secondary key (TAM ties only) | pinned (uncertain) rows |
|---|---|---|---|---|
| YAYGIN | measured share | `gP(s)` | higher year (newer = more current) | **ZAYIF** |
| NADİR | measured share | `gN(s)` | lower `sl` (less known) | **YAKIN** |
| ESKİ | has year | `gT(y)` toward min | higher measured share, then `sl` | ZAYIF (as today, "yılsız") |
| YENİ | has year | `gT(y)` toward max | higher measured share, then `sl` | ZAYIF |
| KLASİK (old+common) | year AND share | `0.7·gP + 0.3·gT(old)` | higher share | **ZAYIF** |
| GÜNDEM (new+common) | year AND share | `0.7·gP + 0.3·gT(new)` | higher share | **ZAYIF** |
| ANTİKA (old+rare) | year AND share | `0.5·gN + 0.5·gT(old)` | older year | **UZAK** |
| KEŞİF (new+rare) | year AND share | `0.5·gN + 0.5·gT(new)` | newer year | **UZAK** |

Notes
- A weighted sum with positive weights is Pareto-consistent: a row that is both newer and more common
  than another can never rank below it. A separate Pareto-front step is therefore not needed; the
  weights only decide between non-dominated rows (ChatGPT vs Gemini), which is exactly the case the
  user flagged. With `0.7/0.3` and `τ ≥ 10`, one year is worth `0.3/τ ≤ 0.03` of S, while ChatGPT vs
  Gemini popularity is worth `0.7·0.35 = 0.24`. A newer item wins only with a large year gap and a
  modest popularity gap (e.g. 10 years ≈ a 2.6x share ratio when `ln(smax/(smin/2)) ≈ 4.5`).
- Why pins differ by side: absence from a measured list is evidence of *low* popularity (Trends
  returns the head), so in "common" modes an unknown is pessimistically ZAYIF. In "rare" modes the
  same absence suggests rarity but is unverified, so it gets a middle tier (YAKIN in NADİR, UZAK in
  rare combos where the year part is also unverified-in-combination). This replaces KARAR 9 ("unknown
  = TAM") which can no longer hold under fixed TAM counts. The pin tiers are config
  (`CFG.PIN_TIER = {yaygin:'zayif', nadir:'yakin', klasik:'zayif', gundem:'zayif', antika:'uzak',
  kesif:'uzak', eski:'zayif', yeni:'zayif'}`).
- Rows that map to the same share entry (Chrome / Google Chrome) keep sharing one rank (9002ac5).

## 5. Band cut (user rule, new population)

`applyRankTiers` runs over **certain rows only** (`n` = certain count): ranks `1..T` are TAM
(`T = TAM_BY_MODE[mode]`); a rest row with competition rank `r` gets
`['cokyakin','yakin','uzak','zayif'][min(3, floor((r − T − 1) / (n − T) · 4))]`.
Pinned rows get `PIN_TIER[mode]` afterwards and do not shift the quartiles. Competition ranks mean a
tie group sits wholly in the quartile of its first member (quartiles can overflow by the tie size;
preferred to splitting equal answers).

## 6. Mode eligibility (`axesOf`)

Current: pop needs `MIN_POP_LIST` positive entries summing to 99–101; time needs `yearKind` and ≥90%
of rows with year. Proposed:
- **pop (YAYGIN/NADİR)**: measured entries `|K| ≥ 8` AND `|K| / rows ≥ 0.6` (row coverage, after
  dropping AI entries). Drop the sum 99–101 check (real-only lists no longer sum to 100; renormalise
  `K` to 100 for display only).
- **time (ESKİ/YENİ)**: unchanged (≥90% years, `yearKind` set) plus ≥4 distinct years.
- **combos**: pop AND time eligible AND `|K ∩ Y| ≥ 8`.
- NADİR may additionally require `|K| ≥ 12` (it spends 2 TAM + 4 + 8 slots on knowns).

Impact (computed from current data, AI tail removed via the `(N names)` count in `share.by`):
21 of 72 questions pass pop at 0.6 coverage (e.g. super_lig, cumhurbaskani, ist_ilce fails at 0.51,
kahvaltilik_01 fails at 0.31, yapay_zeka_01 fails at 0.28). The answer to that is more Trends
harvesting (chained 5-term comparisons over all pool rows), not lowering the gate: with 31% coverage,
YAYGIN would pin yumurta / çay / ekmek to ZAYIF, which players will rightly reject. Until
re-harvested those questions run as time-only (or are left out of pop legs of the daily route).

## 7. Worked examples (real data, AI entries removed)

### 7.1 yapay_zeka_01 — measured: ChatGPT 61.03, Gemini 12.73, Claude 2.49, Copilot 2.39, Perplexity 1.37
`τ = max(10, 2024−2011) = 13`. Note: the question fails the 0.6 pop gate (5/18); shown to compare
orderings, as if it passed.

GÜNDEM (TAM 3; rest of 2 certain rows -> quartiles):

| rank | tier | row | year | share | gP | gT | S |
|---|---|---|---|---|---|---|---|
| 1 | TAM | ChatGPT | 2022 | 61.03 | 1.000 | 0.846 | 0.954 |
| 2 | TAM | Gemini | 2023 | 12.73 | 0.651 | 0.923 | 0.733 |
| 3 | TAM | Claude | 2023 | 2.49 | 0.287 | 0.923 | 0.478 |
| 4 | ÇOK YAKIN | Copilot | 2021 | 2.39 | 0.278 | 0.769 | 0.426 |
| 5 | UZAK | Perplexity | 2022 | 1.37 | 0.154 | 0.846 | 0.362 |
| – | ZAYIF (pin) | Sora, DeepSeek, Grok, Midjourney, … (13 rows without measured share) | | | | | |

ChatGPT now leads by 0.22 S. Old engine: Gemini D-best, and DeepSeek (AI 4.08%) TAM.
If the user prefers fewer TAM where the gap is large, that is a TAM-count question, not ordering.

KLASİK (old+common): ChatGPT 0.746, Gemini 0.479, Copilot 0.264 (TAM), Claude 0.224, Perplexity 0.154.
Siri (2011, oldest) is pinned ZAYIF because its share is unmeasured — a visible symptom of low
coverage, another reason for the gate.

YAYGIN (TAM 1): ChatGPT TAM; Gemini ÇOK YAKIN; Claude YAKIN; Copilot UZAK; Perplexity ZAYIF;
13 pinned ZAYIF.

YENİ (TAM 1; n=18, rest 17) with competition ranks:
Sora 2024 TAM; all eight 2023 rows share rank 2 -> ÇOK YAKIN (tie group overflows the quartile; no
lottery between Gemini and Cursor); 2022 rows rank 10 -> YAKIN; 2021 rank 14 -> UZAK; 2016/2014/2011
-> ZAYIF. (Strict ranking would split the 2023 group across two or three tiers.)

ESKİ: Siri 2011 TAM; Alexa 2014, Google Asistan 2016, the 2021 pair and the 2022 group (ranks 2–6)
ÇOK YAKIN; 2023 group rank 10 -> YAKIN; Sora 2024 rank 18 -> ZAYIF (UZAK empty because of ties).

### 7.2 kahvaltilik_01 — 18 measured Trends entries (59 pool rows; 41 unmeasured incl. the 22 AI)
Fails the 0.6 gate (0.31); shown as if it passed. `smax = 20.35` (bal), `smin = 0.23` (marmelat).

YAYGIN (TAM 1; n=18, rest 17 -> quartiles of ~4–5):
TAM bal (1.000) · ÇOK YAKIN zeytin 0.985, peynir 0.928, tahin 0.723, tereyağı 0.673, helva 0.663 ·
YAKIN pekmez 0.643, kaymak 0.613, yeşil zeytin 0.474, labne 0.469 · UZAK beyaz peynir, kaşar peyniri,
reçel = siyah zeytin (tie, 1.04) · ZAYIF çökelek, hellim = krem peynir (tie, 0.46), marmelat ·
pinned ZAYIF: 41 rows (yumurta, çay, ekmek, simit, menemen, …).

NADİR (TAM 2; rest 16 -> quartiles of 4):
TAM marmelat (1.000) + one of hellim / krem peynir (tie 0.866 straddles TAM=2; secondary key lower
`sl`, both 0, then pool index -> krem peynir TAM, hellim first ÇOK YAKIN) · ÇOK YAKIN hellim,
çökelek 0.799, siyah zeytin = reçel 0.708 · YAKIN kaşar 0.701, beyaz peynir 0.694, labne 0.665,
yeşil zeytin 0.660 · UZAK kaymak, pekmez, helva, tereyağı · ZAYIF tahin, peynir, zeytin, bal ·
pinned YAKIN: 41 unmeasured rows (incl. yumurta — the known
weakness of pins at low coverage; with the gate those questions do not reach NADİR).

## 8. Data change (prerequisite for P1)

- `95_share_apply.js` / `96_share_v2.js`: stop writing the AI tail, or write per-entry provenance
  `[label, share, 'T'|'B'|'A']`; engine `buildShareLookup` ignores `'A'` (and lists with layer `EST`/
  `C`). One-off migration for existing lists: tail entries = the last `N` (from `"(N names)"` in
  `share.by`) identified by the constant new/old ratio against `data/share/<id>.js` (the method used
  above).
- `axesOf`: new gate (section 6); expose `knownCount`, `coverage` for `tools/demo_report.js`.

## 9. Engine change list (for the implementer)

1. `buildShareLookup`: skip non-measured entries; keep `rankP`.
2. New `axisScores(rows, q, pool)` -> per row `{gP, gN, gT_old, gT_new, certainPop, certainTime}`
   with `τ`, `smax`, `smin` as above. Replace `computeComboDistances` (rank-based `dt`, sqrt) and the
   tail `TAIL_SPAN` logic.
3. `rankKey(mode)` -> `[-S, secondary, -sl]` over certain rows only; competition rank on `S`
   (`|ΔS| < 1e-9` = tie); TAM-straddling tie resolved by secondary key.
4. `applyRankTiers`: run over certain rows; then assign `PIN_TIER[mode]` to the rest; keep `rankAll`
   (pinned rows `rankAll = null`, UI shows "veri yok").
5. Remove `scoreComboRow` percent path, `comboPercentPoints`, `percentTierId`, `scorePopRow` KARAR-9
   branch, `THRESH.combo/popNadir` (or leave unused); `game.js:827` `percent:` flag becomes dead.
6. Config: `COMBO_WEIGHTS = {klasik:[0.7,0.3], gundem:[0.7,0.3], antika:[0.5,0.5], kesif:[0.5,0.5]}`,
   `TIME_TAU_MIN = 10`, `PIN_TIER`, `POP_MIN_KNOWN = 8`, `POP_MIN_COVERAGE = 0.6`.
7. `ui/tiers.js` "Her katmandan bir örnek": exclude pinned rows from the sample unless the player's
   answer is pinned; then show the pin reason ("pay verisi yok").

## 10. Tests (`v3/tools/`)

Changing:
- `score_test.js`
  - "YAYGIN ve NADİR (pay listesi dışı = 100 TAM PUAN)" -> unknown = ZAYIF in YAYGIN, YAKIN in NADİR.
  - "Karma modlarda her alt mod için >=1 satır 100 ve Dmin tutarlılığı" -> exactly `TAM_BY_MODE` TAM
    among certain rows; `D`/`dMin` fields gone (assert `S` monotone with rank).
  - "Klasik: pv 0 pay-dışı eski satır…" -> pay-dışı row is pinned ZAYIF.
  - "Tüm modlar: en çok 3 TAM…" -> TAM == TAM_BY_MODE; tie groups never split across bands.
  - "Karma popülerlik: tek pay ve eşit paylar NaN üretmez" -> keep (guard `smax == smin`: gP = gN = 1).
  - Open-set time tests: competition ranks (equal year = equal tier).
- `check.js` aggregate count changes with the above; `game_smoke.js` / `daily_sim.js` only if they
  assert combo percent points or mode lists (daily route must skip ineligible legs).
- `demo_report.js` / `pool_report.js`: report `knownCount`, `coverage`, eligible modes.

New:
- `yapay_zeka_01` GÜNDEM: ChatGPT rank 1; Gemini not above ChatGPT; no AI-tail row TAM.
- Dense-years fixture (all rows within 2 years): ordering in common combos equals YAYGIN ordering.
- Pareto property test (random pools): if a dominates b on both axes, rank(a) < rank(b).
- `τ` floor: pool with years 2020–2023 -> τ = 10.
- Provenance: `'A'` entries ignored; question with coverage < 0.6 has no pop modes.
- Pins: pinned rows never TAM, never consume band slots.

## 11. Open decisions for the user

1. Pin tiers (ZAYIF for common, YAKIN for NADİR, UZAK for rare combos) — accept or adjust.
2. Coverage gate 0.6 (only 21 of 72 questions keep pop modes until more Trends data) vs a lower gate
   accepting more ZAYIF pins for obviously common answers.
3. Common-combo weights 0.7/0.3 (current choice) vs 0.6/0.4.
