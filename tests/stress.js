// Repeatable fuzz of Junco's motion, attack buffers and collision recovery.
// Runs outside the game, without a display, and does not change player settings.
import assert from 'node:assert/strict';
import { make, tick } from './world.js';
import { body, overlaps } from '../experiments/junco/combat.js';
import { routes, width } from '../experiments/junco/map.js';
const seeds = [3912990, 933, 74, 128, 3669, 1990];
const profiles = [
  {},
  { run: 230, jump: 370, gravity: 1200, dash: 555, dashTime: 120, cooldown: 255, attack: 1.2 },
  { run: 150, jump: 315, gravity: 885, dash: 380, dashTime: 130, cooldown: 440, attack: 0.85 },
  { gravity: 680, jump: 330, run: 175, dashTime: 165 },
  { run: 360, jump: 560, gravity: 450, dash: 850, dashTime: 260, cooldown: 50, attack: 2 },
  { run: 80, jump: 200, gravity: 1800, dash: 220, dashTime: 60, attack: 0.5 },
];
const max = Number(process.env.LAB_TICKS || 180000);
const keys = ['jump', 'jump', 'jump', 'dash', 'x', 'x', 'y', 'guard', 'aim', ''];
for (let j = 0; j < profiles.length; j++) {
  let seed = seeds[j];
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const w = make(profiles[j]);
  let previous = '',
    axis = 0;
  for (let i = 0; i < max; i++) {
    if (i % 900 === 0) w.reset(routes[Math.floor(random() * routes.length)][1]);
    if (i % 12 === 0) axis = random() > 0.34 ? 1 : -1;
    const pressed = i % 16 === 0 ? keys[Math.floor(random() * keys.length)] : '';
    const held = i % 16 === 0 ? pressed : random() < 0.85 ? previous : '';
    if (tick(w, axis, pressed, held, held !== previous ? previous : '')) previous = held;
    const p = w.p;
    assert.ok(Number.isFinite(p.x + p.y + p.vx + p.vy));
    assert.ok(p.x >= 7 && p.x <= width - 7 && p.y >= 50 && p.y <= 550);
    assert.ok(p.frame >= 0 && p.frame < 743 && w.boxes.length <= 2);
    for (const o of w.platforms) {
      if (o.type === 'pass' || !overlaps(body(p), o)) continue;
      const depth = Math.min(p.y - o.y, o.y + o.h - p.y + p.h, o.x + o.w - p.x + 6, p.x + 6 - o.x);
      assert.ok(
        depth < 0.001,
        'Perfil ' + j + ' passo ' + i + ' plataforma ' + o.id + ' estado ' + p.state
      );
    }
  }
  console.log('OK • perfil', j + 1, '•', max, 'passos •', w.hits, 'contatos');
}
