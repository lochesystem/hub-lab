import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { home } from '../experiments/vigilia/scene.js';
import { mini } from '../experiments/vigilia/mini.js';
import { clips } from '../experiments/vigilia/art.js';

const party = JSON.parse(readFileSync(new URL('../experiments/vigilia/atlas.json', import.meta.url))).slice(
  0,
  1,
);
test('Vigília • a guarda mantém os pés no chão, a arma erguida e a cabeça pequena', () => {
  for (const [i, hero] of party.entries()) {
    assert.ok(home[i][1] >= 140);
    for (const [, , , h, , dy, { face, tip, hand, front, rear }] of hero.guarda) {
      assert.equal(h + dy, 1);
      assert.ok(-face[1] >= 30 && -face[1] <= 38);
      assert.ok(front[1] === 0 && rear[1] === 0 && rear[0] - front[0] >= 10);
      assert.ok(tip[1] < hand[1]);
    }
  }
});
test('Duelo • a katana acompanha a virada e a corrida de volta', () => {
  const frames = party[0].voltar;
  assert.equal(frames.length, 24);
  for (let [f, cell] of frames.entries()) {
    const { tip, hand } = cell[6];
    assert.equal(tip[0] > hand[0], f >= 3 && f < 21);
  }
});
test('Vigília • fonte nativa, apoios e recorte de cada quadro da Nara', () => {
  for (const [i, hero] of party.entries())
    for (const [key, frames] of Object.entries(hero)) {
      const unique = new Set();
      for (const [f, [, , w, h, x, y, marks]] of frames.entries()) {
        const pixels = new Uint32Array(96 * 72);
        const ctx = {
          fillRect(a, b, width, height) {
            assert.ok(a >= 0 && a + width <= 96 && b >= 0 && b + height <= 63, key + ' ' + f);
            for (let j = b; j < b + height; j++)
              pixels.fill(parseInt(this.fillStyle.slice(1), 16), j * 96 + a, j * 96 + a + width);
          },
        };
        const anchors = mini(ctx, i, key, f, clips[key], 52, 62);
        assert.equal(JSON.stringify(anchors), JSON.stringify(marks));
        assert.ok(x >= -52 && x + w <= 44 && y >= -62 && y + h <= 1);
        if (key === 'guarda')
          for (const [foot] of [marks.front, marks.rear]) {
            assert.ok(pixels[62 * 96 + 52 + foot]);
          }
        unique.add(Buffer.from(pixels.buffer).toString('base64'));
      }
      assert.equal(unique.size, frames.length, i + ' ' + key);
    }
});
import { Battle } from '../experiments/vigilia/battle.js';
import { pose } from '../experiments/vigilia/scene.js';
test('Duelo • o deslocamento de retorno só acontece durante a corrida à direita', () => {
  for (const [move, counter] of [
    [0, false],
    [1, false],
    [3, false],
    [0, true],
  ]) {
    const b = new Battle(undefined, true);
    b.next(false);
    assert.deepEqual(b.live, [0, 3]);
    b.move = move;
    b.flower = 6;
    b.input('ok');
    b.input('ok');
    if (counter) Object.assign(b, { counter: true, actor: 3, target: 0, impact: 580, length: 1450 });
    const recovered = move === 3 ? 2820 : b.impact;
    let last = pose({ ...b, t: recovered }, 0).x,
      steps = 0;
    for (let t = recovered; t <= b.length; t++) {
      const { x, k, u } = pose({ ...b, t }, 0);
      assert.ok(x >= last);
      if (x !== last) {
        assert.equal(k, 'voltar');
        assert.ok(u >= 4 / 24 && u < 21 / 24);
        steps += x - last;
      }
      last = x;
    }
    assert.equal(last, home[0][0]);
    assert.equal(steps, 128);
  }
});
test('Duelo • ataque marca, a técnica consome a marca e o reinício restaura só os dois', () => {
  const b = new Battle(undefined, true);
  b.next(false);
  b.input('ok');
  b.input('ok');
  b.tick(1700);
  assert.equal(b.mark, 3);
  assert.equal(b.actor, 3);
  b.tick(1200);
  b.tick(1000);
  assert.equal(b.actor, 0);
  b.move = 1;
  assert.equal(b.damage, 118);
  b.input('ok');
  b.input('ok');
  b.tick(1100);
  assert.equal(b.mark, -1);
  b.reset();
  assert.deepEqual(b.live, [0, 3]);
});
for (const hz of [30, 60, 120])
  test('Cortes • contatos, saldo e morte antecipada a ' + hz + ' Hz', () => {
    for (const [move, auto, mark, total, count, life] of [
      [0, false, false, 32, 1, 760],
      [1, false, false, 72, 3, 760],
      [1, true, false, 94, 3, 760],
      [1, true, true, 153, 3, 760],
      [3, false, false, 168, 4, 760],
      [3, false, false, 27, 1, 12],
    ]) {
      const hits = [];
      const b = new Battle((type, i, n) => {
        if (type === 'number') hits.push(n);
      }, true);
      b.next(false);
      b.life[3] = life;
      b.flower = 6;
      b.move = move;
      b.auto = auto;
      if (mark) b.mark = 3;
      b.input('ok');
      b.input('ok');
      for (let n = 0; n < hz * 4 && b.phase === 'attack'; n++) {
        b.tick(1000 / hz);
        assert.ok(Number.isFinite(b.life[3]));
      }
      assert.equal(hits.length, count);
      assert.equal(
        hits.reduce((a, b) => a + b, 0),
        total,
      );
      assert.equal(b.life[3], Math.max(0, life - total));
      assert.equal(b.phase, life <= total ? 'end' : 'enemy');
    }
  });

import { path } from '../experiments/vigilia/mare.js';
test('Iai • saques, travessias, teletransportes e pouso', () => {
  assert.ok(path(700).x > 250 && path(830).x < 60);
  for (const t of [980, 2070]) assert.equal(path(t).alpha, 0);
  assert.ok(path(1500).y < 70);
  assert.equal(path(2450).y, 166);
  assert.equal(path(2820).x, 221);
  const special = party[0].especial;
  assert.ok(special[34][6].face[1] > special[34][6].rear[1]);
});
import { lens } from '../experiments/vigilia/mare.js';
test('Linha de Maré • o quadro inteiro cabe na câmera do especial', () => {
  for (let t = 0; t < 2820; t++) {
    const { x, y, alpha, u } = path(t);
    if (alpha <= 0.1) continue;
    const { zoom, tx, ty } = lens(t);
    const [, , w, h, a, b] = party[0].especial[Math.floor(64 * u)];
    const top = ty + (y + 2 * b) * zoom,
      left = tx + (x + 2 * a) * zoom;
    assert.ok(
      top >= 12 && top + 2 * h * zoom <= 258 && left >= 0 && left + 2 * w * zoom <= 480,
      t + ' ' + [left, top, left + 2 * w * zoom, top + 2 * h * zoom],
    );
  }
});
