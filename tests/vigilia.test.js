import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pose } from '../experiments/vigilia/scene.js';
import { Battle, judge, hp } from '../experiments/vigilia/battle.js';
import { actions, clips } from '../experiments/vigilia/art.js';
import { readFileSync } from 'node:fs';
function start() {
  const b = new Battle();
  b.input('ok');
  return b;
}
function settle(b) {
  let stop = 0;
  while (['attack', 'enemy'].includes(b.phase) && stop++ < 2000) b.tick(1000 / 120);
  assert.ok(stop < 2000);
}
test('Vigília • limites inclusivos, início tardio e assistência', () => {
  for (let [key, ms, edge] of [
    ['dodge', 280, 'dodge'],
    ['parry', 110, 'parry'],
    ['dodge', 110, 'perfect'],
  ]) {
    assert.equal(judge(key, -ms), edge);
    assert.notEqual(judge(key, -ms - 1), edge);
    assert.equal(judge(key, -ms + 1), edge);
    assert.equal(judge(key, 1), 'miss');
    assert.equal(judge(key, -ms * 1.4, true), edge);
  }
});
for (let hz of [30, 60, 120])
  for (let keys of ['ppp', 'p-p', 'ddp', '---']) {
    test('Vigília • ' + keys + ' a ' + hz + ' Hz', () => {
      const b = start();
      b.enemy(3, 1);
      const id = b.target,
        dt = 1000 / hz;
      let tries = new Set();
      while (b.phase === 'enemy') {
        let j = b.beat,
          d = b.plan.beats[j] - b.t;
        if (!tries.has(j) && d <= 90 + dt && keys[j] !== '-') {
          b.input(keys[j] === 'p' ? 'parry' : 'dodge', d - 90);
          b.input('dodge', d - 80);
          tries.add(j);
        }
        b.tick(dt);
      }
      assert.equal(b.life[id], hp[id] - 18 * (keys.split('-').length - 1));
      assert.equal(b.stats.parry, keys.split('p').length - 1);
      assert.equal(b.stats.perfect, keys.split('d').length - 1);
      assert.equal(b.stats.counters, keys === 'ppp' ? 1 : 0);
      if (keys === 'ppp') {
        assert.equal(b.phase, 'attack');
        settle(b);
        assert.equal(b.life[3], hp[3] - 53);
      }
    });
  }
test('Vigília • toque prematuro consome uma tentativa e só uma', () => {
  const b = start();
  b.enemy(3, 1);
  b.tick(530);
  b.input('parry');
  b.tick(300);
  b.input('parry');
  b.tick(70);
  assert.equal(b.stats.miss, 1);
  assert.equal(b.beat, 1);
  b.tick(400);
  b.input('parry');
  b.tick(60);
  assert.equal(b.stats.parry, 1);
});
test('Vigília • cancelar conserva recursos, QTE e marca não duplicam dano', () => {
  let b = start();
  b.mark = 3;
  b.move = 1;
  b.input('ok');
  b.input('back');
  assert.equal(b.pa[0], 2);
  b.input('ok');
  b.input('ok');
  b.tick(600);
  b.input('ok');
  b.tick(420);
  b.input('ok');
  b.tick(100);
  b.tick(140);
  assert.equal(b.life[3], hp[3] - 153);
  assert.equal(b.mark, -1);
  assert.equal(b.pa[0], 0);
});
test('Vigília • proteção, cura, guarda e reanimação', () => {
  const b = start();
  b.actor = 1;
  b.move = 1;
  b.input('ok');
  b.target = 0;
  b.input('ok');
  b.tick(600);
  assert.equal(b.cover, 0);
  b.enemy(4, 4);
  assert.equal(b.target, 1);
  b.tick(1080);
  assert.equal(b.life[1], hp[1] - 11);
  b.actor = 2;
  b.change('menu');
  b.life[0] = 0;
  b.move = 1;
  b.input('ok');
  b.input('ok');
  b.tick(600);
  assert.equal(b.life[0], 68);
  b.life[0] = 0;
  b.flower = 6;
  b.move = 3;
  b.change('menu');
  b.input('ok');
  b.tick(600);
  assert.equal(b.life[0], 74);
});
test('Vigília • fim por contra-ataque, sem redirecionar golpes', () => {
  let b = start();
  b.life.splice(3, 3, 1, 0, 0);
  b.enemy(3, 0);
  b.tick(1000);
  b.input('parry');
  settle(b);
  assert.equal(b.phase, 'end');
  assert.equal(b.foes.length, 0);
  b.reset();
  b.life[1] = 1;
  b.enemy(3, 1);
  b.tick(900);
  assert.equal(b.beat, 3);
  assert.equal(b.stats.miss, 1);
});
test('Vigília • vitórias, derrota e reinício', () => {
  for (let key of ['dodge', 'parry', null]) {
    let b = start();
    for (let n = 0; n < 40000 && b.phase !== 'end'; n++) {
      if (b.phase === 'menu') b.move = key ? 0 : 2;
      if (['menu', 'target'].includes(b.phase)) b.input('ok');
      if (key && b.phase === 'enemy' && b.plan.beats[b.beat] - b.t < 89) b.input(key);
      b.tick(16);
    }
    assert.equal(b.phase, 'end');
    assert.equal(!b.foes.length, !!key);
    b.input('ok');
    assert.deepEqual(b.life, hp);
  }
});
test('Vigília • dimensões e contagens das folhas', () => {
  let index = JSON.parse(readFileSync(new URL('../experiments/vigilia/atlas.json', import.meta.url)));
  assert.equal(index.length, 6);
  let count = 0;
  index.forEach((entry, i) => {
    for (let k of actions(i)) {
      assert.equal(entry[k].length, clips[k]);
      count += entry[k].length;
      for (let [x, y, w, h] of entry[k]) assert.ok(w > 0 && h > 0 && x + w <= 2048 && y + h <= 4096);
    }
  });
  assert.equal(count, 1016);
});
test('Vigília • Fio de sal após aparo preserva marca e PA, sem bônus de ritmo', () => {
  for (const move of [0, 1, 2, 3]) {
    const hits = [];
    const b = new Battle((type, i, n) => {
      if (type === 'number') hits.push([i, n]);
    }, true);
    b.input('ok');
    b.move = move;
    b.mark = 3;
    b.pa[0] = 0;
    b.qte = [true, true];
    b.enemy(3, 0);
    b.tick(1000);
    b.input('parry');
    b.tick(50);
    b.tick(422);
    assert.equal(b.counter, true);
    for (const [ms, frame] of [
      [450, 8],
      [620, 18],
      [810, 29],
    ]) {
      b.tick(ms - b.t + b.hitstop);
      const p = pose(b, 0);
      assert.equal(p.k, 'tecnica');
      assert.equal(Math.round(p.u * 48), frame);
      assert.equal(pose(b, 3).k, 'dano');
    }
    assert.deepEqual(hits, [
      [3, 12],
      [3, 14],
      [3, 20],
    ]);
    assert.equal(b.pa[0], 1);
    assert.equal(b.mark, 3);
    b.tick(1300 - b.t + b.hitstop);
    assert.equal(pose(b, 0).k, 'voltar');
  }
});

test('Cervo • cada contato coincide com a pose central e termina em recuo', () => {
  for (const [pattern, sequence] of [
    ['golpe'],
    ['tecnica', 'golpe', 'especial'],
    ['especial', 'tecnica'],
    ['golpe', 'tecnica', 'especial', 'golpe'],
  ].entries()) {
    const b = new Battle(undefined, true);
    b.enemy(3, pattern);
    for (const [i, t] of b.plan.beats.entries()) {
      for (const dt of [-1, 0, 1]) {
        b.t = t + dt;
        const { k, u } = pose(b, 3);
        assert.equal(k, sequence[i]);
        assert.equal(Math.floor(clips[k] * u), clips[k] / 2 - (dt < 0 ? 1 : 0));
      }
    }
    for (const chain of [true, false]) {
      b.chain = chain;
      b.t = b.plan.beats.at(-1) + (chain ? 380 : 820);
      const p = pose(b, 3);
      assert.deepEqual([p.k, p.x, p.y], ['voltar', 121, 166]);
    }
  }
});
test('Cervo • cascos no chão em guarda e galhada dentro da área de jogo', () => {
  const stag = JSON.parse(readFileSync(new URL('../experiments/vigilia/atlas.json', import.meta.url)))[3];
  for (const [key, frames] of Object.entries(stag)) {
    for (const [, , w, h, x, y, marks] of frames) {
      assert.ok(x >= -48 && x + w <= (key === 'especial' ? 60 : 56) && y >= -61 && y + h <= 0, key);
      if (key === 'guarda') assert.equal(marks.rear[1], 0);
      for (const p of [marks.nose, marks.tip, marks.front, marks.rear, marks.eye])
        assert.ok(p.every(Number.isFinite));
    }
  }
});

test('Rivais • voltar conserva o duelo e trocar reinicia os dois lados', () => {
  const b = new Battle(undefined, true);
  b.input('ok');
  b.life[3] = 51;
  b.life[0] = 25;
  for (const [id, pv] of [
    ['coelho', 220],
    ['macaco', 340],
    ['cervo', 760],
  ]) {
    const before = b.life.slice();
    for (const key of ['rivals', 'next', 'back', 'rivals', 'ok']) b.input(key);
    assert.deepEqual(b.life, before);
    for (const key of ['rivals', 'next', 'ok']) b.input(key);
    assert.equal(b.phase, 'intro');
    assert.deepEqual([b.rival.id, b.life[0], b.life[3]], [id, 148, pv]);
    b.input('ok');
  }
});
for (const id of ['coelho', 'macaco'])
  test(id + ' • cada contato tem pose de impacto e permite aparo até Fio de sal', () => {
    for (let i = 0; i < 4; i++) {
      const b = new Battle(undefined, true, id);
      b.input('ok');
      b.turn = 3;
      b.enemy(3, i);
      for (const t of b.plan.beats) {
        b.t = t;
        const { k, u } = pose(b, 3);
        assert.ok(['golpe', 'tecnica', 'especial'].includes(k));
        assert.equal(Math.floor(clips[k] * u), clips[k] / 2);
      }
      b.t = 0;
      for (let n = 0; n < 500 && b.phase === 'enemy'; n++) {
        if (b.plan.beats[b.beat] - b.t <= 80 && !b.attempt) b.input('parry');
        b.tick(10);
      }
      assert.equal(b.stats.parry, b.plan.beats.length);
      assert.equal(b.counter, true);
      settle(b);
      assert.deepEqual([b.life[0], b.life[3]], [148, b.rival.hp - 46]);
    }
  });
