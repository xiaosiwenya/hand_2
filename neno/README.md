# 立体书 · NEON Serverless Postgres (1080×1080)

A 14.0 s (< 15 s) square (`1080×1080`) stop-motion pop-up book promo video built with [HyperFrames](https://hyperframes.heygen.com) and Three.js, inspired by `nolangz/popup-book-constraints`.

Feed a "spin up a staging DB" note into a clunky cardboard `LEGACY DB` box and it spits out a grey "20 min wait · idle bill" page — stamped with a red `✗`. Switch to **NEON**: four pull-tabs (**极速分支**, **弹性伸缩**, **存算分离**, **秒级回滚**) unfold a glowing electric-mint (`#00E599`) paper-craft Postgres pop-up book complete with a cut-paper Neon elephant, four-branch accordion, venetian-slat telemetry flip, and time-travel storage reel. Buried under a flood of grey legacy bills, only Neon stands up.

## Structure

- `index.html` — `1080×1080` root composition: Three.js paper-craft stage, caption track, and two audio stems
- `compositions/captions.html` — burned-in hand-cut paper-strip captions (7 cues, 0.0 s – 14.0 s)
- `src/timeline.js` — single source of timing truth shared by the 3D scene and audio synthesizer
- `src/handmade.js` — stop-motion layer (TIME cadence, SPACE jitter, FORM boil, MATTER grain, LIGHT flicker, square DoF & spotlight)
- `src/paper.js` — procedural paper stock, deckled cut-paths, typography, and rubber-stamp distress
- `src/art.js` — procedural cut-paper Neon brand art, blueprint branch tree, cut-paper Postgres elephant, branch cards, and tool props
- `src/scene.js` — Three.js 3D pop-up book mechanics calibrated for 1:1 (`1080×1080`) framing
- `scripts/sound.mjs` — deterministic paper foley + electric music-box score → `assets/audio/*.wav`
- `scripts/fetch-fonts.mjs` — fetches exact character-subset web fonts into `assets/fonts/`

## Composition variables

| id | meaning | default |
| --- | --- | --- |
| `captions` | burn in captions | `true` |
| `fps` | TIME: stop-motion frame rate (8 / 12 / 24) | `12` |
| `jitter` | SPACE: hand-placed offset | `1` |
| `boil` | FORM: edge boil | `1` |
| `matter` | MATTER: paper grain | `1` |
| `flicker` | LIGHT: exposure flicker | `1` |

## Commands

```bash
npm run dev      # HyperFrames Studio preview
npm run check    # lint + runtime + layout + motion + contrast
npm run render   # render 1080x1080 MP4 to renders/
npx hyperframes@0.8.64 render --variables '{"captions":false}'   # clean plate
node scripts/sound.mjs                                           # regenerate audio stems
node scripts/fetch-fonts.mjs                                     # regenerate subset fonts
```
