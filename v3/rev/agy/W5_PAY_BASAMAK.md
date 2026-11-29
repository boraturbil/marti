# W5: share percentages need enough decimals to show the difference
Repo D:/martı, work only in v3/. Commit, do not push. Report in 3 lines.

User request (verbatim Turkish): "ikisi de 0 kırşehir de kilis de ama biri üstte biri altta ... küçük farklar varsa yanda ekstra basamak atarak göster. örneğin kırşehir 0.08 kilis 0.59 ise bunları göster, ikisinde de 0 yazmasın. yakınlığa bağlı"

## Problem
In the tier example list on the result screen, two answers both show "%0", yet one is ranked above the other.

## Rule
- Show shares with adaptive precision. Each value gets as many decimals as needed (max 3) to be distinguishable from the values shown next to it in the same list.
- A non-zero value must never display as "%0". Use enough significant digits: 0.08 → "%0,08", 0.004 → "%0,004". Values below 0.001 show "<%0,001".
- Values >= 10 stay integers unless a neighbour needs a decimal to differ.
- Use a Turkish decimal comma.

## Where
Implement one shared formatter, e.g. in ui/util or wherever the ui helpers live. Make these use it, passing the list of displayed values so precision adapts across the list:
- ui/tiers.js line ~29 (pct)
- ui/charts.js line ~20
- ui/question.js line ~326: '%' + player.share
No other UI changes.

## Tests
Run node v3/tools/game_smoke.js and node v3/tools/score_test.js. Commit only the touched ui files.

## Clarification from the user (exact semantics)
Precision is decided per value against its nearest neighbours in the displayed list. Use the smallest number of decimals at which the value's rounded form differs from each neighbour's rounded form at that same precision.
- Ordu 0.22, Kilis 0.21 → at 1 decimal both round to "0,2", so show 2 decimals: Ordu "%0,22", Kilis "%0,21".
- Ordu 0.22, Kilis 0.19 → at 1 decimal they differ (0,2 vs 0,2? no: 0.19 rounds to 0,2 as well). Compare carefully with real rounding; if the 1-decimal forms differ, 1 decimal is enough. The user's intent: add a digit only when needed to tell neighbours apart.
- Each value may have its own precision. A value only needs extra digits if it would otherwise look equal to an adjacent value.
- Truly equal values may look equal.

## Scope (user rule)
Apply this game-wide. The examples are only illustrations. Every place that shows a percentage or share must use the adaptive formatter: tier list, charts, result meta, end-of-day/mode summary boards, info panels, share text. Find them all with grep for '%' string building.
