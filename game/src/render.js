// Ember Vale rendering: the whole vale is drawn in code on one canvas —
// terrain bands, the dirt route, lake, village houses, depth-sorted trees,
// landmarks, characters, HUD, quest tracker and a live minimap.
import { WORLD, LANDMARKS, ROUTE } from './world.js';

const VIEW = { w: 1152, h: 720 };

function terrain(ctx, cam) {
  ctx.fillStyle = '#79a85b';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Meadow patches give the ground a readable texture at a distance.
  ctx.fillStyle = 'rgba(255,255,220,0.10)';
  for (let i = 0; i < 26; i++) {
    const x = ((i * 397) % WORLD.w) - cam.x;
    const y = ((i * 613) % WORLD.h) - cam.y;
    ctx.beginPath();
    ctx.ellipse(x, y, 190, 90, i, 0, Math.PI * 2);
    ctx.fill();
  }
  // The dirt route the quest follows, village to shrine.
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 34;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ROUTE.forEach(([x, y], i) => (i ? ctx.lineTo(x - cam.x, y - cam.y) : ctx.moveTo(x - cam.x, y - cam.y)));
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120,85,40,0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Mirror Lake.
  const l = LANDMARKS.lake;
  const grad = ctx.createRadialGradient(l.x - cam.x, l.y - cam.y, 40, l.x - cam.x, l.y - cam.y, l.rx);
  grad.addColorStop(0, '#7fd4e8');
  grad.addColorStop(1, '#2e7fb8');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(l.x - cam.x, l.y - cam.y, l.rx, l.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Mirror Lake', l.x - cam.x, l.y - cam.y + 6);
  // World border hedge.
  ctx.strokeStyle = '#2f5d33';
  ctx.lineWidth = 26;
  ctx.strokeRect(13 - cam.x, 13 - cam.y, WORLD.w - 26, WORLD.h - 26);
}

function house(ctx, cam, h) {
  const x = h.x - cam.x;
  const y = h.y - cam.y;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x + 6, y + h.h - 4, h.w, 12);
  ctx.fillStyle = '#f3e5c8';
  ctx.fillRect(x, y + 22, h.w, h.h - 22);
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(x - 10, y + 26);
  ctx.lineTo(x + h.w / 2, y - 22);
  ctx.lineTo(x + h.w + 10, y + 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x + h.w / 2 - 11, y + h.h - 34, 22, 34);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(x + 12, y + 40, 18, 18);
  ctx.fillRect(x + h.w - 30, y + 40, 18, 18);
}

function tree(ctx, cam, t) {
  const x = t.x - cam.x;
  const y = t.y - cam.y;
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath();
  ctx.ellipse(x + 5, y + 4, t.r, t.r * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 3, y - 8, 6, 14);
  if (t.pine) {
    ctx.fillStyle = '#2e6b3e';
    for (let i = 0; i < 3; i++) {
      const w = t.r * (1.15 - i * 0.26);
      const yy = y - 8 - i * t.r * 0.62;
      ctx.beginPath();
      ctx.moveTo(x - w, yy);
      ctx.lineTo(x, yy - t.r * 1.05);
      ctx.lineTo(x + w, yy);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#3f8a4c';
    ctx.beginPath();
    ctx.arc(x, y - t.r * 0.8, t.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#57a75f';
    ctx.beginPath();
    ctx.arc(x - t.r * 0.35, y - t.r * 1.05, t.r * 0.58, 0, Math.PI * 2);
    ctx.fill();
  }
}

function shrine(ctx, cam, lit, time) {
  const s = LANDMARKS.shrine;
  const x = s.x - cam.x;
  const y = s.y - cam.y;
  ctx.fillStyle = '#9aa3ad';
  ctx.beginPath();
  ctx.ellipse(x, y + 26, 96, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  for (const dx of [-62, 62]) {
    ctx.fillStyle = '#c7ced6';
    ctx.fillRect(x + dx - 11, y - 78, 22, 104);
    ctx.fillStyle = '#8b95a1';
    ctx.fillRect(x + dx - 15, y - 90, 30, 14);
  }
  ctx.fillStyle = '#aeb8c2';
  ctx.fillRect(x - 82, y - 108, 164, 18);
  const flame = lit ? 30 + Math.sin(time / 140) * 6 : 11 + Math.sin(time / 300) * 2;
  const grad = ctx.createRadialGradient(x, y - 18, 2, x, y - 18, flame * 2.6);
  grad.addColorStop(0, 'rgba(255,214,120,0.95)');
  grad.addColorStop(0.45, 'rgba(255,130,40,0.75)');
  grad.addColorStop(1, 'rgba(255,90,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y - 18, flame * 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffdf8e';
  ctx.beginPath();
  ctx.ellipse(x, y - 18, flame * 0.42, flame, 0, 0, Math.PI * 2);
  ctx.fill();
  label(ctx, x, y - 128, 'Shrine of Embers');
}

function label(ctx, x, y, text) {
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = 'rgba(20,35,26,0.72)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 15, w, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#fff7e0';
  ctx.fillText(text, x, y + 2);
}

function character(ctx, x, y, body, hat, name) {
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(x, y + 16, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.roundRect(x - 11, y - 8, 22, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(x, y - 18, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hat;
  ctx.beginPath();
  ctx.arc(x, y - 23, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 15, y - 24, 30, 4);
  if (name) label(ctx, x, y - 48, name);
}

function hud(ctx, state) {
  ctx.fillStyle = 'rgba(16,30,22,0.82)';
  ctx.beginPath();
  ctx.roundRect(16, 14, 430, 96, 14);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '800 25px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Ember Vale', 34, 47);
  ctx.fillStyle = '#fff7e0';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText(state.questText, 34, 76);
  ctx.fillText(`💎 ${state.gems} / 12 Ember Gems`, 34, 100);
  // Health hearts.
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('❤️'.repeat(Math.max(0, state.hp)) + '🖤'.repeat(Math.max(0, 5 - state.hp)), 300, 47);
  if (state.toast) {
    ctx.font = '700 19px system-ui, sans-serif';
    const w = ctx.measureText(state.toast).width + 36;
    ctx.fillStyle = 'rgba(16,30,22,0.88)';
    ctx.beginPath();
    ctx.roundRect((VIEW.w - w) / 2, VIEW.h - 64, w, 40, 12);
    ctx.fill();
    ctx.fillStyle = '#fff7e0';
    ctx.textAlign = 'center';
    ctx.fillText(state.toast, VIEW.w / 2, VIEW.h - 37);
  }
  ctx.fillStyle = 'rgba(255,247,224,0.85)';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WASD / arrows move · Shift run · E talk / interact', 18, VIEW.h - 16);
}

function minimap(ctx, world, state, time) {
  const mw = 196;
  const mh = 196;
  const x0 = VIEW.w - mw - 16;
  const y0 = 14;
  const sx = mw / WORLD.w;
  const sy = mh / WORLD.h;
  ctx.fillStyle = 'rgba(16,30,22,0.85)';
  ctx.beginPath();
  ctx.roundRect(x0 - 8, y0 - 8, mw + 16, mh + 16, 14);
  ctx.fill();
  ctx.fillStyle = '#5d8f4e';
  ctx.fillRect(x0, y0, mw, mh);
  const l = LANDMARKS.lake;
  ctx.fillStyle = '#3d9bc4';
  ctx.beginPath();
  ctx.ellipse(x0 + l.x * sx, y0 + l.y * sy, l.rx * sx, l.ry * sy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8cf96';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ROUTE.forEach(([x, y], i) => (i ? ctx.lineTo(x0 + x * sx, y0 + y * sy) : ctx.moveTo(x0 + x * sx, y0 + y * sy)));
  ctx.stroke();
  for (const g of world.gems) {
    if (g.taken) continue;
    ctx.fillStyle = Math.sin(time / 220 + g.id) > 0 ? '#ffe066' : '#ff9f1c';
    ctx.beginPath();
    ctx.arc(x0 + g.x * sx, y0 + g.y * sy, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffb703';
  ctx.fillRect(x0 + LANDMARKS.village.x * sx - 5, y0 + LANDMARKS.village.y * sy - 5, 10, 10);
  ctx.fillStyle = '#ff6b35';
  ctx.beginPath();
  ctx.arc(x0 + LANDMARKS.shrine.x * sx, y0 + LANDMARKS.shrine.y * sy, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#14231a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x0 + state.player.x * sx, y0 + state.player.y * sy, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

// An edge arrow keeps the current objective readable from anywhere in the
// vale: Mira in the village, the nearest sparkling gem, or the shrine.
function objectiveArrow(ctx, world, state, cam) {
  let target = null;
  if (state.stage === 0 || state.stage === 2) target = LANDMARKS.mira;
  else if (state.stage === 3) target = LANDMARKS.shrine;
  else if (state.stage === 1) {
    const open = world.gems.filter((g) => !g.taken);
    if (open.length) {
      target = open.reduce((a, b) =>
        Math.hypot(a.x - state.player.x, a.y - state.player.y) <
        Math.hypot(b.x - state.player.x, b.y - state.player.y) ? a : b);
    }
  }
  if (!target) return;
  const tx = target.x - cam.x;
  const ty = target.y - cam.y;
  if (tx > 40 && tx < VIEW.w - 40 && ty > 40 && ty < VIEW.h - 40) return;
  const cx = VIEW.w / 2;
  const cy = VIEW.h / 2;
  const angle = Math.atan2(ty - cy, tx - cx);
  const ex = Math.max(46, Math.min(VIEW.w - 46, cx + Math.cos(angle) * (VIEW.w / 2 - 46)));
  const ey = Math.max(46, Math.min(VIEW.h - 46, cy + Math.sin(angle) * (VIEW.h / 2 - 46)));
  ctx.save();
  ctx.translate(ex, ey);
  ctx.rotate(angle);
  ctx.fillStyle = '#ffb703';
  ctx.strokeStyle = '#14231a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-12, -13);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, 13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function draw(ctx, world, state, time) {
  const cam = {
    x: Math.max(0, Math.min(WORLD.w - VIEW.w, state.player.x - VIEW.w / 2)),
    y: Math.max(0, Math.min(WORLD.h - VIEW.h, state.player.y - VIEW.h / 2)),
  };
  terrain(ctx, cam);
  for (const f of world.flowers) {
    ctx.fillStyle = f.c;
    ctx.beginPath();
    ctx.arc(f.x - cam.x, f.y - cam.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const h of world.houses) house(ctx, cam, h);
  label(ctx, LANDMARKS.village.x - cam.x, LANDMARKS.village.y - 150 - cam.y, 'Ember Village');
  shrine(ctx, cam, state.won, time);
  for (const rock of world.rocks) {
    ctx.fillStyle = '#8d99a6';
    ctx.beginPath();
    ctx.ellipse(rock.x - cam.x, rock.y - cam.y, rock.r, rock.r * 0.72, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#aeb8c2';
    ctx.beginPath();
    ctx.ellipse(rock.x - cam.x - 3, rock.y - cam.y - 4, rock.r * 0.55, rock.r * 0.36, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const g of world.gems) {
    if (g.taken) continue;
    const bob = Math.sin(time / 260 + g.id * 1.7) * 5;
    ctx.font = '30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💎', g.x - cam.x, g.y - cam.y + bob);
  }
  // Depth-sorted trees and actors so the forest feels like a place.
  const actors = [
    ...world.trees.map((t) => ({ y: t.y, draw: () => tree(ctx, cam, t) })),
    { y: LANDMARKS.mira.y, draw: () => character(ctx, LANDMARKS.mira.x - cam.x, LANDMARKS.mira.y - cam.y, '#7b4b94', '#4a2c5a', 'Elder Mira') },
    ...world.slimes.map((s) => ({
      y: s.y,
      draw: () => {
        ctx.font = '36px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🟢', s.x - cam.x, s.y - cam.y + Math.abs(Math.sin(time / 180 + s.x)) * -6);
      },
    })),
    { y: state.player.y, draw: () => character(ctx, state.player.x - cam.x, state.player.y - cam.y, '#2a9d8f', '#e76f51', null) },
  ].sort((a, b) => a.y - b.y);
  for (const a of actors) a.draw();
  objectiveArrow(ctx, world, state, cam);
  hud(ctx, state);
  minimap(ctx, world, state, time);
  if (state.won) {
    ctx.fillStyle = 'rgba(16,30,22,0.55)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.fillStyle = '#ffd98a';
    ctx.font = '800 54px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🔥 The Ember Flame Burns Again 🔥', VIEW.w / 2, VIEW.h / 2 - 16);
    ctx.fillStyle = '#fff7e0';
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.fillText(`You crossed the whole vale in ${state.elapsed}s — press R to play again`, VIEW.w / 2, VIEW.h / 2 + 34);
  }
}
