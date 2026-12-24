// Ember Vale game loop: keyboard movement across one open vale, a quest
// chain (talk to Elder Mira -> gather 12 Ember Gems -> relight the shrine),
// slimes that chase you off the route, and screenshot poses for the maker.
import { buildWorld, blocked, LANDMARKS } from './world.js';
import { draw } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const keys = new Set();
let world;
let state;

function freshState() {
  return {
    player: { x: 460, y: 1985 },
    hp: 5,
    gems: 0,
    stage: 0, // 0 talk to Mira, 1 gather gems, 2 return, 3 carry to shrine, 4 won
    questText: 'Quest: Talk to Elder Mira (E)',
    toast: '',
    toastUntil: 0,
    startedAt: performance.now(),
    elapsed: 0,
    won: false,
    hurtAt: 0,
  };
}

function toast(text, now) {
  state.toast = text;
  state.toastUntil = now + 3400;
}

function reset() {
  world = buildWorld();
  state = freshState();
}

// Screenshot poses (?shot=village|lake|forest|shrine): real game states the
// maker photographs, each showing a different leg of the route.
function applyShotPose() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) return;
  const poses = {
    village: { x: 470, y: 2005, gems: 0, stage: 0, quest: 'Quest: Talk to Elder Mira (E)' },
    lake: { x: 800, y: 1140, gems: 3, stage: 1, quest: 'Quest: Gather the 12 Ember Gems' },
    forest: { x: 1390, y: 640, gems: 7, stage: 1, quest: 'Quest: Gather the 12 Ember Gems' },
    shrine: { x: 1975, y: 455, gems: 12, stage: 3, quest: 'Quest: Relight the Shrine of Embers (E)' },
  };
  const pose = poses[shot];
  if (!pose) return;
  state.player = { x: pose.x, y: pose.y };
  state.gems = pose.gems;
  state.stage = pose.stage;
  state.questText = pose.quest;
  world.gems.forEach((g, i) => { g.taken = i < pose.gems; });
  state.toast = shot === 'shrine' ? 'The shrine flame is waiting for the gems…' : '';
  state.toastUntil = performance.now() + 60000;
}

addEventListener('keydown', (e) => {
  keys.add(e.key.toLowerCase());
  if (e.key.toLowerCase() === 'e') interact(performance.now());
  if (e.key.toLowerCase() === 'r' && state.won) { reset(); applyShotPose(); }
  if (e.key.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

function interact(now) {
  const p = state.player;
  const nearMira = Math.hypot(p.x - LANDMARKS.mira.x, p.y - LANDMARKS.mira.y) < 78;
  const nearShrine = Math.hypot(p.x - LANDMARKS.shrine.x, p.y - LANDMARKS.shrine.y) < 120;
  if (nearMira && state.stage === 0) {
    state.stage = 1;
    state.questText = 'Quest: Gather the 12 Ember Gems';
    toast('Mira: “The gems are scattered from lake to pinewood. Follow the dirt route!”', now);
  } else if (nearMira && state.stage === 2) {
    state.stage = 3;
    state.questText = 'Quest: Relight the Shrine of Embers (E)';
    toast('Mira: “All twelve! Carry them north-east to the shrine.”', now);
  } else if (nearMira) {
    toast(`Mira: “${12 - state.gems} gems still sparkle on your minimap.”`, now);
  } else if (nearShrine && state.stage === 3) {
    state.stage = 4;
    state.won = true;
    state.elapsed = Math.round((now - state.startedAt) / 1000);
    state.questText = 'Quest complete: the vale is warm again';
  } else if (nearShrine) {
    toast('The shrine flame is only an ember. It needs all 12 gems.', now);
  }
}

function step(now, dt) {
  if (state.won) return;
  const speed = (keys.has('shift') ? 330 : 205) * dt;
  let dx = 0;
  let dy = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;
  if (dx || dy) {
    const len = Math.hypot(dx, dy);
    const nx = state.player.x + (dx / len) * speed;
    const ny = state.player.y + (dy / len) * speed;
    if (!blocked(world, nx, state.player.y, 14)) state.player.x = nx;
    if (!blocked(world, state.player.x, ny, 14)) state.player.y = ny;
  }
  for (const g of world.gems) {
    if (!g.taken && Math.hypot(state.player.x - g.x, state.player.y - g.y) < 34) {
      g.taken = true;
      state.gems += 1;
      toast(`Ember Gem ${state.gems} of 12 💎`, now);
      if (state.gems === 12 && state.stage === 1) {
        state.stage = 2;
        state.questText = 'Quest: Return to Elder Mira';
      }
    }
  }
  for (const s of world.slimes) {
    const d = Math.hypot(state.player.x - s.x, state.player.y - s.y);
    if (d < 260 && d > 30) {
      s.x += ((state.player.x - s.x) / d) * 88 * dt;
      s.y += ((state.player.y - s.y) / d) * 88 * dt;
    } else if (d >= 420) {
      s.x += (s.home.x - s.x) * dt * 0.4;
      s.y += (s.home.y - s.y) * dt * 0.4;
    }
    if (d < 36 && now - state.hurtAt > 900) {
      state.hurtAt = now;
      state.hp -= 1;
      toast('A slime bumped you! Keep to the route or run (Shift).', now);
      if (state.hp <= 0) {
        state.hp = 5;
        state.player = { x: 460, y: 1985 };
        toast('You fainted and woke in Ember Village — your gems are safe.', now);
      }
    }
  }
  if (state.toast && now > state.toastUntil) state.toast = '';
}

reset();
applyShotPose();
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(now, dt);
  draw(ctx, world, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
