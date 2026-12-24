# Ember Vale — A Tiny Open World

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/JunShe986/ember-vale/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/JunShe986/ember-vale/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

A complete, original open-world mini-game that plays offline in a desktop
browser from its own static files. No dependencies, no network, no build step.

## How to play

Serve the `game/` folder with any static server (or open `game/index.html`
through one) and play:

- **WASD / Arrow keys** — move · **Shift** — run · **E** — talk / interact
- Talk to **Elder Mira** in Ember Village to start the quest.
- Follow the dirt route across the whole vale — village, Mirror Lake,
  Pinewood, the north-east hill — and collect **12 Ember Gems**. The minimap
  sparkles where gems hide and shows the route, lake and landmarks.
- Avoid the slimes: they chase you off the route and cost health. Fainting
  respawns you in the village with your gems kept.
- Return to Mira, then carry the gems to the **Shrine of Embers** and press
  **E** to relight the flame and win.

## What's inside

- `game/` — the playable game: `index.html` plus ES modules in `game/src/`
  (`world.js` builds the vale, `render.js` draws it, `main.js` runs the quest)
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output and writes the dossier with the vendored make.fun library
- `vendor/makefun-game.ts` — the kit's library, unchanged
- `screenshots/` — real renders of the game: village, lake, forest, shrine

The world is 2400×2400 with camera scrolling: five village houses, a lake
you cannot cross, 300 depth-sorted trees, rocks, flowers, a dirt route,
chasing slimes, a quest tracker, health hearts and a live minimap. All art
is drawn in code; there are zero external assets.

## License

MIT — see `LICENSE`.
