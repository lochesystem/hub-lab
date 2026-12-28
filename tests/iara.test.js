import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initial, advance, sample, ground, width, decks } from '../experiments/iara/motion.js';
const art = { groups: {} };
for (const f of JSON.parse(readFileSync('experiments/iara/art/motion.json')))
  (art.groups[f.name] ??= []).push(f);
function step(p, n, axis = 0, tap = '', hold = '') {
  for (let j = 0; j < n; j++) {
    advance(p, 1 / 120, { axis, press: (key) => !j && tap === key, down: (key) => key === hold });
    const f = sample(p, art);
    assert.ok(
      Number.isFinite(p.y) && p.y <= ground && f.id >= 0 && f.id < (f.sheet === 'Iara' ? 104 : 32)
    );
  }
}
test('Iara • distância controla as passadas, com limites e repouso', () => {
  const p = initial();
  step(p, 120, 1, '', 'guard');
  assert.equal(p.action, 'Andar');
  assert.equal(p.vx, 30);
  step(p, 30, 1);
  assert.equal(p.action, 'Correr');
  step(p, 1000, 1);
  assert.equal(p.x, width - 19);
  step(p, 1100, -1);
  assert.equal(p.x, 19);
  assert.equal(p.dir, -1);
  step(p, 90);
  assert.equal(p.action, 'Idle');
});
test('Iara • salto simples, segundo impulso único e volta ao chão', () => {
  const p = initial();
  step(p, 1, 0, 'jump');
  assert.equal(p.phase, 'prep');
  step(p, 45);
  assert.ok(Math.abs(p.y - 102) < 1);
  step(p, 1, 0, 'jump');
  assert.equal(p.action, 'Duplo');
  step(p, 30);
  const v = p.vy;
  step(p, 1, 0, 'jump');
  assert.ok(p.vy > v);
  step(p, 5);
  assert.ok(p.y < 64);
  step(p, 135);
  assert.equal(p.phase, 'ground');
  assert.equal(p.y, ground);
});
test('Iara • mortal de 360° centrado e sem terceiro impulso', () => {
  const p = initial(),
    angles = new Set();
  for (let n = 0; n < 110; n++) {
    step(p, 1, 0, n === 0 ? 'dash' : n === 40 ? 'jump' : '');
    if (p.phase === 'air') {
      assert.equal(p.action, 'Mortal');
      const f = sample(p, art);
      assert.deepEqual(f.center, [40, 40]);
      angles.add(art.groups.Mortal[f.frame - 1].angle);
    }
  }
  assert.equal(angles.size, 20);
  assert.ok(angles.has(360));
  assert.equal(p.x, 86);
  assert.equal(p.y, 144);
});
test('Iara • pouso por cima, descida e tolerância de borda', () => {
  const p = initial();
  p.x = 250;
  step(p, 120, 0, 'jump');
  assert.equal(p.y, decks[0][1]);
  step(p, 70, 0, 'jump', 'down');
  assert.equal(p.y, 144);
  step(p, 120, 0, 'jump');
  step(p, 43, 1);
  assert.ok(p.grace > 0);
  step(p, 1, 1, 'jump');
  assert.ok(p.vy < 0);
});
test('Iara • é possível tocar os cinco sinos a partir da entrada', () => {
  const p = initial();
  for (const target of [160, 365, 550, 690, 950]) {
    for (let n = 0; n < 310 && p.x < target - 7; n++) step(p, 1, 1);
    step(p, 70);
    step(p, 46, 0, 'jump');
    step(p, 150, 0, 'jump');
  }
  assert.equal(p.mask, 31);
});
test('Iara • ao sair da borda o giro continua no mesmo sentido', () => {
  const p = initial();
  p.x = 286;
  let prior = 0;
  for (let j = 0; j < 90; j++) {
    if (j > 11) assert.equal(p.phase, "air");
    step(p, 1, j > 57 ? 1 : 0, j === 0 ? 'dash' : '');
    if (p.phase === 'air') {
      let f = sample(p, art);
      assert.ok(f.frame >= prior);
      prior = f.frame;
    }
  }
});
