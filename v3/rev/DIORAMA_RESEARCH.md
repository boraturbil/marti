# Diorama / Paper-cut Quiz Game: Research Notes

Scope: web research only. Nothing installed or run. Items marked UNVERIFIED were not opened directly.

## 1. UI/UX traits of layered paper-cut / papercraft style

- Shapes: flat, cut-out silhouettes stacked in depth planes (background, midground, props, foreground). Edges are slightly irregular, not vector-perfect.
- Edges: torn or deckled edges on panels and cards; scissor-cut edges on icons; a thin lighter fibre line along torn edges.
- Shadows: soft, offset drop shadows that grow with layer distance. Contact shadows are tight and dark. Avoid glossy highlights.
- Paper texture: fibre grain and subtle cardboard/kraft tone under colour. Colour is a limited palette of paper tones with one or two saturated accents.
- Colour: warm off-white and kraft base; ink-dark outlines or shadows; accent colours like tomato red, mustard, teal.
- Buttons: chunky, raised paper tabs that "press down" (shadow shrinks, layer shifts) on click.
- Panels: layered sheets with a visible fold or tag; question card can look like a note pinned on the diorama.
- Motion: stop-motion feel (steps at 12-15 fps, small jitter), paper unfold/hinge on panel open, parallax between layers on pointer or scroll, crumpled-ball reveal for results.
- Reference games/sites:
  - Paper Cut Mansion (menus hand-drawn, scanned, then built in engine): https://gamedeveloper.com/art/deep-dive-how-paper-cut-mansion-was-made
  - Papetura (paper world, environment handcrafting): https://www.gamedeveloper.com/design/crafting-world-paper-papetura
  - Collage Atlas (ink cut-outs over watercolour, PC Gamer): https://www.pressreader.com/usa/pc-gamer-us/20190129/282540134477396
  - Aimee's Papercraft World (Awwwards, UNVERIFIED design details): https://www.awwwards.com/inspiration/desktop-aimees-papercraft-world
  - Papercraft Wars concept UI (paper heart HP icons, scissor click sounds): https://www.seeles.ai/games/action/papercraft-wars-online-arcade-tank-battle-game
  - Make Magazine NES paper dioramas (layer and foam spacer logic): https://makezine.com/2014/05/08/classic-nes-games-in-3d-paper-dioramas

## 2. Fonts (OFL, Google Fonts)

Verification method: fetched the raw `METADATA.pb` of each family from github.com/google/fonts (`ofl/<family>/`). A font counts as Turkish-capable only if `latin-ext` is in `subsets` (covers ş ğ ı İ). Font licence is `license: "OFL"`.

| Font | Role | Licence | latin-ext (Turkish) | Verified how |
|---|---|---|---|---|
| Caveat | handwritten (titles, hints) | OFL | yes | google/fonts METADATA.pb |
| Patrick Hand | handwritten (body/buttons) | OFL | yes | google/fonts METADATA.pb |
| Shadows Into Light Two | handwritten (notes) | OFL | yes | google/fonts METADATA.pb |
| Fredoka | rounded display / UI body | OFL | yes | google/fonts METADATA.pb |
| Mansalva | marker/handwritten display | OFL | yes | google/fonts METADATA.pb |

Notes:
- Fontsource pages (fontsource.org) list OFL-1.1 but do not show subsets; not used as proof.
- Google Fonts CSS API responses did not show subset comments in the fetched text, so CSS was not used as proof.
- Sedgwick Ave Display appeared in search (graffiti); Turkish and licence UNVERIFIED, not recommended without checking its METADATA.pb.
- Rule for the build: after picking, confirm the `latin-ext` line in the family's `METADATA.pb` (or the CSS `/* latin-ext */` block when loaded from Google Fonts).

## 3. Techniques and libraries for paper effects

- Torn edges with SVG filters: feTurbulence + feDisplacementMap (scale about 10, baseFrequency about 0.05), then feMorphology/blur to soften. MDN: https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDisplacementMap ; filter region clipping: https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/Filters . Example snippets (UNVERIFIED, read only as search results): https://gist.github.com/pqoqubbw/983bc453255e28eb04749bc347c38401 , https://codepen.io/thebabydino/pen/LYgqPbQ . Licence: MDN/web standard (no licence issue); snippets unlicensed unless stated.
- Paper grain: feTurbulence + lighting filter for fibre texture. Codrops: https://tympanus.net/codrops/2019/02/19/svg-filter-effects-creating-texture-with-feturbulence/ (Codrops tutorial code, check its licence before copying).
- Crumpled-paper ball unfold: no dedicated open-source library found. Options:
  - 21st.dev "Crumpled Paper Hover Reveal": three.js + GSAP, listed MIT: https://21st.dev/@kedhareswer/components/crumpled-paper-reveal.md (licence stated on listing; UNVERIFIED on repo).
  - Codrops VAT crumpling (three.js, baked vertex animation textures): https://tympanus.net/codrops/2026/09/19/crumbled-paper-houdini-vat-threejs/ (UNVERIFIED body).
  - Simpler route for a no-build game: pre-rendered frame sequence or CSS/GSAP keyframe unfold of a ball sprite.
- Folding DOM panels: OriDomi (Dan Motzenbecker), CSS/JS paper folding: https://www.sitepoint.com/creating-folded-paper-effect-oridomi (licence to check on source repo; UNVERIFIED).
- Paper confetti: canvas-confetti (npm, ISC, widely used; UNVERIFIED in this session). Use a cdnjs URL with an exact version if loaded.
- Animation base: GSAP (timelines, stagger, parallax) for unfold/press/parallax. Site: https://gsap.com ; licence: GSAP standard "no charge" licence (check current terms for commercial use).
- No build step: all of the above can load from cdnjs/jsdelivr with pinned versions.

## 4. GitHub / skill packs

- anthropics/skills (official). Stars about 202k (fetched 2026-11-29). Last update not shown on page. Licence: Apache-2.0 per README for docx/pdf/pptx/xlsx; page does not state a repo licence. Contains `skills/frontend-design/SKILL.md` (mirror sites confirm; repo page did not list the folder). Safety: skill is instructions only; check any bundled scripts before use. URL: https://github.com/anthropics/skills
- frontend-design (mirrors, UNVERIFIED as separate repos): https://www.skills.sh/anthropics/claude-code/frontend-design . Same content as official; use official.
- threejs-game-ui-designer, majidmanzarpour/threejs-game-skills: HUD, menus, overlays, responsive layout; listed MIT. Listing: https://claudemarketplaces.com/skills/majidmanzarpour/threejs-game-skills/threejs-game-ui-designer . Stars/last update UNVERIFIED.
- game-ui-design, omer-metin/skills-for-antigravity: install via `npx skills add ...` (installs code; do NOT run without review). Listing: https://claudemarketplaces.com/skills/omer-metin/skills-for-antigravity/game-ui-design . UNVERIFIED stars/licence.
- papercraft-stop-motion-explainer (MiniMax H3 / badgids): cut-paper and layered diorama look for explainers, not for web UI. Listing: https://www.skills.sh/mika6941/comfy-h3-director/papercraft-stop-motion-explainer . UNVERIFIED stars/licence.
- papercut-explainer (0xS4N4TG): Claude skill plus Remotion library for cut-paper reels; about 52 stars per registry. Needs Node 20+, ffmpeg, Python 3. Listing: https://skillsllm.com/skill/papercut-explainer . UNVERIFIED repo details.
- Safety: installer commands and any skill with scripts run code on the machine. Review SKILL.md and scripts first; treat registries as unverified.
- Conclusion: no papercraft-specific UI skill for web games was found. The nearest is the papercraft stop-motion explainer (video, not UI). For UI, use anthropics/skills frontend-design plus own CSS/SVG.

## Recommended stack (no build step)
- HTML/CSS/JS; layers as absolutely positioned sheets with SVG torn-edge filter; GSAP (cdnjs, pinned version) for motion; Caveat or Patrick Hand for handwritten accents, Fredoka for UI labels (all latin-ext verified).
- Crumple reveal: sprite sequence or small GSAP keyframes first; three.js only if needed.
- Check each library licence before copying code.
