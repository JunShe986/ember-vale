# Ember Vale — A Tiny Open World

A complete, original open-world mini-game in **one self-contained HTML file**.
No dependencies, no network, no build step — open `index.html` in any desktop
browser and play offline.

## How to play
- **WASD / Arrow keys** — move · **Shift** — run · **E** — talk / interact
- Talk to **Elder Mira** in the village to start the quest.
- Explore the whole vale (village, lake, forest, shrine) and collect
  **12 Ember Gems** 💎. The minimap sparkles where gems hide.
- Avoid the slimes 🟢 — they chase you and cost health. Fainting respawns
  you in the village with your gems kept.
- Return to Mira, then carry the gems to the **Shrine of Embers** in the
  north-east and press **E** to relight the flame and win.

## Features
- 2400×2400 open world with camera scrolling: village houses, lake, dirt
  path, 260 trees, rocks, flowers, world border
- Full quest chain (talk → collect → return → shrine → win screen + timer)
- HUD: quest tracker, gem counter, level, health bar, message toasts
- Live minimap (player, Mira, shrine, houses, lake, sparkling gems)
- Chasing slime enemies, collision with houses/rocks, depth-sorted trees
- All art drawn in code (canvas + emoji); zero external assets

## Run
Just open `index.html`. Works offline from `file://`.
