import { test } from 'node:test';
import assert from 'node:assert/strict';
import { make, tick, run } from './world.js';
import { crossing, frames, actions } from './route.js';
import { body, overlaps } from '../experiments/junco/combat.js';
import { floor, width } from '../experiments/junco/map.js';

test('Percurso real até os bonecos, sem reposicionar nem alterar a gravidade', () => {
  const w = make(),
    first = w.p;
  let old = '';
  const names = (s) => [...s].map((b) => actions[b]).join(' ');
  for (const held of frames(crossing)) {
    for (let h = 0; h < 2; h++) {
      const diff = (a, b) => names([...a].filter((k) => !b.includes(k)).join(''));
      tick(w, Number(held.includes('r')), diff(held, old), names(held), diff(old, held));
      old = held;
      assert.ok(!w.platforms.some((o) => o.type !== 'pass' && overlaps(body(w.p), o)));
    }
  }
  assert.ok(w.p === first);
  assert.ok(w.p.x >= 1515 && w.p.x <= 1540);
  assert.equal(w.p.ground?.y, floor);
  assert.ok(w.stats.wallJump && w.stats.double && w.stats.airDash);
  assert.equal(w.check, 1468);
});
test('Aceleração, freio, agachamento e fronteiras do mapa', () => {
  const w = make();
  run(w, 15, 1);
  assert.equal(w.p.vx, 185);
  run(w, 14);
  assert.equal(w.p.vx, 0);
  run(w, 3, 0, 'down');
  assert.equal(w.p.state, 'crouch');
  run(w, 150, -1);
  assert.equal(w.p.x, 7);
  w.reset(width - 50);
  run(w, 150, 1);
  assert.equal(w.p.x, width - 7);
});
test('O tempo segurando o salto muda a altura. Terceiro salto é descartado', () => {
  const height = (hold) => {
    const w = make();
    tick(w, 0, 'jump', 'jump');
    tick(w, 0, '', hold ? 'jump' : '', hold ? '' : 'jump');
    let y = floor;
    for (let i = 0; i < 52; i++) {
      tick(w, 0, '', hold ? 'jump' : '');
      y = Math.min(y, w.p.y);
    }
    return floor - y;
  };
  assert.ok(height(true) > height(false) * 2);
  const w = make();
  tick(w, 0, 'jump');
  run(w, 25);
  tick(w, 0, 'jump');
  run(w, 24);
  tick(w, 0, 'jump');
  assert.equal(w.stats.double, 1);
  assert.ok(w.p.vy > -200);
});
test('Salto logo após a borda e comando antecipado antes de tocar o chão', () => {
  const w = make();
  w.reset(711);
  run(w, 15, 1);
  assert.ok(!w.p.ground);
  tick(w, 1, 'jump');
  assert.equal(w.stats.jump, 1);
  w.reset(50, 459);
  w.p.vy = 190;
  w.p.air = false;
  w.p.coyote = 0;
  tick(w, 0, 'jump');
  run(w, 6);
  assert.ok(w.p.vy < 0);
});
test('Plataforma transporta nos dois eixos e permite descer', () => {
  for (const id of [8, 9]) {
    const w = make(),
      o = w.platforms[id];
    w.reset(o.x + 22, o.y);
    run(w, 65);
    assert.ok(Math.abs(w.p.x - o.x - 22) < 0.01);
    assert.equal(w.p.y, o.y);
    tick(w, 0, 'jump', 'down');
    run(w, 12);
    assert.ok(w.p.y > o.y);
  }
});
test('Queda recupera o último marco mesmo ao cruzá-lo pelo ar', () => {
  const w = make();
  w.reset(675);
  run(w, 12);
  assert.equal(w.check, 635);
  run(w, 37, 1);
  run(w, 100);
  assert.equal(w.p.x, 635);
});
test('Recarga da esquiva e limite de uma esquiva no ar', () => {
  const w = make();
  tick(w, 1, 'dash');
  run(w, 19, 1);
  tick(w, 1, 'dash');
  assert.equal(w.stats.dash, 1);
  run(w, 25, 1);
  tick(w, 0, 'jump');
  run(w, 15);
  tick(w, 0, 'dash');
  run(w, 44);
  tick(w, 0, 'dash');
  assert.equal(w.stats.airDash, 1);
});

import { demonstration } from './route.js';
test('Os seis combos contra seis bonecos diferentes em uma tomada, incluindo parry', () => {
  const contacts = new Set();
  const w = make({}, (k, b) => {
    if (k === 'hit') contacts.add(w.targets.find((d) => d.x === b.x).i);
  });
  let prev = '';
  const change = (x, y) =>
    [...x]
      .filter((k) => !y.includes(k))
      .map((k) => actions[k])
      .join(' ');
  for (const held of frames(demonstration))
    for (let sub = 0; sub < 2; sub++) {
      if (tick(w, Number(held.includes('r')), change(held, prev), change(held, ''), change(prev, held)))
        prev = held;
    }
  assert.equal(w.p.hp, 5);
  assert.equal(w.hits, 19);
  assert.equal(w.stats.parry, 1);
  assert.equal(w.stats.strikes, 19);
  assert.deepEqual([...contacts], [0, 1, 2, 3, 4, 5]);
  for (const keys of ['XXX', 'XXY', 'XYX', 'XYY', 'YXX', 'YYY']) assert.equal(w.stats[keys], 1);
});

test('Teto da arena mantém as orelhas visíveis com gravidade mínima', () => {
  const w = make({ gravity: 450, jump: 560 });
  w.reset(1182, 107);
  tick(w, 0, 'jump', 'jump');
  for (let i = 0; i < 400; i++) {
    tick(w, 0, i === 90 ? 'jump' : '', 'jump');
    assert.ok(w.p.y >= 50);
  }
  assert.equal(w.p.y, 107);
});

test('Junco • caminhada pelo teclado e transição por distância sem reiniciar a passada', () => {
  const w = make();
  run(w, 27, 1, 'walk');
  assert.equal(w.p.state, 'walk');
  assert.ok(Math.abs(w.p.stride - (w.p.x - 52)) < 1e-6);
  const seen = new Set();
  for (let n = 0; n < 64; n++) {
    const { stride, x } = w.p;
    tick(w, 1);
    const step = w.p.state === 'walk' ? 1 : 3;
    assert.ok(Math.abs(w.p.stride - ((stride + (w.p.x - x) / step) % 16)) < 1e-6);
    if (w.p.state === 'run') seen.add(w.p.frame);
  }
  assert.equal(seen.size, 16);
});

test('Junco • giro de 24 poses nos dois sentidos, com inversão de comando no ar', () => {
  for (const dir of [-1, 1]) {
    const w = make();
    w.reset(120);
    tick(w, dir, 'jump', 'jump');
    run(w, 25, 0, 'jump');
    tick(w, dir, 'jump', 'jump');
    const seen = new Set();
    while (w.p.state === 'roll') {
      assert.equal(w.p.rollDir, dir);
      seen.add(w.p.frame);
      tick(w, -dir, '', 'jump');
    }
    assert.deepEqual(
      [...seen],
      Array.from({ length: 24 }, (_, i) => 695 + i)
    );
    run(w, 100);
    assert.ok(w.p.ground);
    assert.equal(w.p.state, 'idle');
  }
});

test('Junco • o salto continua imediato e o pouso absorve o peso sem bloquear a próxima ação', () => {
  const w = make();
  tick(w, 0, 'jump', 'jump');
  assert.ok(w.p.y < floor && w.p.frame === 663);
  for (let i = 0; i < 110 && !w.p.ground; i++) tick(w, 0, '', 'jump');
  assert.equal(w.p.state, 'land');
  assert.equal(w.p.frame, 687);
  tick(w, 0, 'jump', 'jump');
  assert.equal(w.p.state, 'up');
  assert.equal(w.stats.jump, 2);
});

test('Junco • agachar e levantar parado preserva os apoios nos dois sentidos', () => {
  for (const dir of [-1, 1]) {
    const w = make();
    w.p.dir = dir;
    const { x, y } = w.p;
    const frames = new Set();
    for (let i = 0; i < 120; i++) {
      tick(w, 0, '', 'down');
      const p = w.p;
      assert.deepEqual([p.x, p.y, p.dir, p.state], [x, y, dir, 'crouch']);
      const [, , , near, far] = w.poses[p.frame];
      assert.ok(near[0] <= 0 && far[0] > 0 && far[0] <= 12);
      frames.add(p.frame);
    }
    assert.equal(frames.size, 12);
    tick(w);
    assert.deepEqual([w.p.x, w.p.y, w.p.dir, w.p.state], [x, y, dir, 'idle']);
  }
});
