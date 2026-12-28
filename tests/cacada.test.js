import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { arena, foe, tick, frameFoe } from '../experiments/cacada/fight.js';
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
  play(s, 24, 'aim');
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
  play(s, 72, 'x');
  play(s, 22, 'x');
  assert.equal(s.move.key, 'volta');
  play(s, 46);
  play(s, 35, 'x');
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
  play(s, 118, 'y');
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
      128: 'dash',
      208: 'aim',
      392: 'y',
      524: 'x',
      655: 'dash',
      733: 'aim',
      793: 'x',
      830: 'x',
      883: 'jump',
      954: 'y',
    };
  for (let i = 0; i < 1200; i++)
    play(s, 2, actions[i], i === 524 ? 'up' : '', i === 655 ? 1 : i >= 883 && i < 928 ? -1 : 0);
  assert.equal(s.result, 'Cais protegido');
  assert.equal(s.kills, 4);
  assert.equal(s.life, 4);
});
test('Caçada • o trote acompanha pixels percorridos e para em repouso', () => {
  for (const dir of [-1, 1]) {
    const s = arena();
    s.p.x = 160;
    const e = foe(false, 160 - dir * 130, 10);
    s.foes = [e];
    const seen = new Set();
    for (let i = 0; i < 150; i++) {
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
      play(s, 99, 'y');
      assert.equal(s.move.sight.dir, -dir);
      e.x = 160 + dir * 120;
      play(s, 38);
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
