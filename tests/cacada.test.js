import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { arena, foe, tick, frameFoe, imminent } from '../experiments/cacada/fight.js';
const times = JSON.parse(readFileSync('experiments/cacada/tempos.json'));
function play(s, frames, button = '', hold = '', axis = 0) {
  for (let i = 0; i < frames; i++)
    tick(s, 1 / 120, { press: (b) => i === 0 && b === button, down: (b) => hold === b, axis }, times);
}
test('Caçada • avanço real único, recarga, bordas e espelhamento', () => {
  for (const dir of [-1, 1]) {
    const s = arena();
    s.p.x = 160;
    s.p.dir = dir;
    s.foes = [foe(true, 24, 20)];
    play(s, 166, 'dash');
    assert.equal(s.p.x, 160 + dir * 82);
    assert.ok(s.dash > 0);
    play(s, 1, 'dash');
    assert.equal(s.move, null);
    play(s, 50);
    play(s, 165, 'dash');
    assert.equal(s.p.x, dir > 0 ? 300 : 20);
  }
});
test('Caçada • janela ativa e no máximo um contato por alvo em um giro', () => {
  let s = arena();
  s.foes = [foe(false, s.p.x - 24, 10), foe(false, s.p.x + 24, 10)];
  play(s, 11, 'aim');
  assert.deepEqual(
    s.foes.map((e) => e.hp),
    [7, 7]
  );
  play(s, 110);
  assert.deepEqual(
    s.foes.map((e) => e.hp),
    [4, 4]
  );
});
test('Caçada • X X X, comandos direcionais e salto sem plataformas', () => {
  let s = arena();
  s.foes = [foe(true, 280, 20)];
  play(s, 16, 'x');
  play(s, 14, 'x');
  assert.equal(s.move.key, 'volta');
  play(s, 10);
  play(s, 15, 'x');
  assert.equal(s.move.key, 'giro');
  play(s, 150);
  play(s, 1, 'x', 'down');
  assert.equal(s.move.key, 'baixa');
  play(s, 110);
  play(s, 1, 'x', 'up');
  assert.equal(s.move.key, 'queda');
  play(s, 200);
  s.p.x = 240;
  play(s, 112, 'jump');
  assert.equal(s.p.y, 144);
});
test('Caçada • flecha só é solta depois de armar, alcança a mariposa', () => {
  const s = arena();
  s.foes = [foe(true, 180, 10)];
  play(s, 94, 'y');
  assert.equal(s.shots.length, 0);
  assert.equal(s.foes[0].hp, 5);
  play(s, 85);
  assert.equal(s.foes[0].hp, 2);
  assert.equal(s.shots.length, 0);
});
test('Caçada • oponente sinaliza antes de atacar, há invulnerabilidade e derrota', () => {
  let s = arena(),
    aim = false,
    last = -200;
  for (let i = 0; i < 2700 && !s.result; i++) {
    let prev = s.life;
    play(s, 1);
    if (s.foes[0].state === 'aim') aim = true;
    if (prev !== s.life) {
      assert.ok(aim);
      assert.ok(i - last >= 125);
      last = i;
      aim = false;
    }
    assert.ok(frameFoe(s.foes[0]) < 80);
  }
  assert.equal(s.result, 'Derrota');
});
test('Caçada • partida integral usando apenas comandos', () => {
  const s = arena(),
    actions = {
      106: 'guard',
      120: 'x',
      130: 'x',
      139: 'x',
      267: 'guard',
      282: 'x',
      395: 'dash',
      492: 'y',
      572: 'aim',
      647: 'y',
    };
  for (let i = 0; i < 950; i++) play(s, 2, actions[i], i === 282 ? 'up' : '');
  assert.equal(s.parries, 2);
  assert.equal(s.result, 'Cais protegido');
  assert.equal(s.kills, 4);
  assert.equal(s.life, 3);
});
test('Caçada • o trote acompanha pixels percorridos e para em repouso', () => {
  for (const dir of [-1, 1]) {
    const s = arena();
    s.p.x = 160;
    const e = foe(false, 160 - dir * 130, 10);
    s.foes = [e];
    const seen = new Set();
    for (let i = 0; i < 110; i++) {
      play(s, 1);
      const frame = frameFoe(e);
      seen.add(frame);
      assert.equal(frame, Math.abs(Math.round(e.x) - (160 - dir * 130)) % 32);
    }
    assert.equal(seen.size, 32);
    play(s, 100);
    assert.ok(frameFoe(e) >= 72);
    const x = e.x;
    play(s, 70);
    assert.equal(e.x, x);
  }
});
test('Caçada • arco aponta para cima e para baixo, acompanha a troca de lado e trava ao disparar', () => {
  for (const fly of [false, true])
    for (const dir of [-1, 1]) {
      const s = arena();
      s.p.x = 160;
      const e = foe(fly, 160 - 110 * dir, 10);
      s.foes = [e];
      play(s, 66, 'y');
      assert.equal(s.move.sight.dir, -dir);
      e.x = 160 + dir * 120;
      play(s, 30);
      const sight = s.move.sight;
      assert.equal(sight.dir, dir);
      assert.equal(Math.sign(sight.row - 18), fly ? -1 : 1);
      assert.ok(Math.abs((sight.row - 18) * 5 - (sight.angle * 180) / Math.PI) <= 2.501);
      while (s.move.f < 22) play(s, 1);
      const a = s.shots[0];
      assert.ok(a);
      assert.ok(Math.abs(Math.atan2(a.dy, a.dx * dir) - s.move.sight.angle) < 1e-6);
      const vel = [a.dx, a.dy];
      e.x = 160 - dir * 110;
      play(s, 4);
      assert.deepEqual([a.dx, a.dy], vel);
      assert.equal(s.move.dir, dir);
    }
});

for (const fly of [false, true])
  for (const dir of [-1, 1]) {
    test('Aparo • brilho, contato, contra-ataque e recuperação ' + fly + ' ' + dir, () => {
      const s = arena();
      s.p.x = 160;
      const e = foe(fly, 160 + dir * 99, 0);
      s.foes = [e];
      for (let i = 0; i < 220 && !imminent(e, s.p); i++) play(s, 1);
      assert.ok(imminent(e, s.p));
      s.dash = 1;
      play(s, 28, 'guard');
      assert.equal(s.life, 6);
      assert.equal(s.parries, 1);
      assert.equal(s.dash, 0);
      assert.equal(e.state, 'open');
      play(s, 45, 'x');
      assert.equal(e.hp, e.max - 3);
    });
  }
test('Aparo • segurar cedo não renova a janela nem absorve o dano', () => {
  let s = arena();
  play(s, 241, 'guard', 'guard');
  assert.equal(s.parries, 0);
  assert.equal(s.life, 5);
  play(s, 1, 'guard');
  assert.equal(s.guard, 0);
});

test('Tesoura • ritmo do Junco, dois comandos antecipados e fim sem repetição', () => {
  const s = arena(),
    frames = [];
  for (let n = 1; n <= 120; n++) {
    play(s, 1, [1, 5, 10].includes(n) ? 'x' : '');
    if (frames.at(-1)?.[1] !== s.move?.key) frames.push([n, s.move?.key]);
  }
  assert.deepEqual(frames, [
    [1, 'ponta'],
    [26, 'volta'],
    [51, 'giro'],
    [91, undefined],
  ]);
  assert.equal(s.serial, 3);
});
test('Adagas • aceita o segundo toque durante o impacto, sem inventar o terceiro', () => {
  const s = arena();
  s.foes = [foe(false, s.p.x + 29, 10)];
  play(s, 14, 'x');
  assert.ok(s.pause > 0);
  play(s, 65, 'x');
  assert.equal(s.serial, 2);
  assert.equal(s.foes[0].hp, 3);
  assert.equal(s.move, null);
});
test('Adagas • toque isolado e reinício após a janela', () => {
  const s = arena();
  play(s, 55, 'x');
  assert.equal(s.serial, 1);
  play(s, 1, 'x');
  assert.equal(s.move.key, 'ponta');
});
