import { test } from 'node:test';
import assert from 'node:assert/strict';
import { combos } from '../experiments/junco/combat.js';
import { make, run, tick, sequence, poses } from './world.js';

test('Atlas completo e âncoras finitas para as duas mãos', () => {
  assert.equal(poses.length, 615);
  for (const p of poses) {
    assert.equal(p.length, 5);
    assert.ok(p.flat().every(Number.isFinite));
    assert.equal(p[3].length + p[4].length, 8);
  }
});
for (const c of combos) {
  test(c.name + ' • treino e campo livre, ambos os lados e nove cadências', () => {
    for (const guided of [true, false])
      for (const facing of [1, -1])
        for (const n of [8, 14, 20, 24, 27, 30, 34, 38, 42]) {
          const w = make();
          w.train(c.id);
          if (!guided) w.practice = null;
          if (facing < 0) w.p.x = 4704 - w.p.x;
          sequence(w, c.keys, n);
          const label = [guided, facing, n].join('/');
          assert.equal(w.hits, 3, label);
          assert.equal(w.stats[c.keys], 1, label);
          assert.equal(w.stats.trained || 0, +guided, label);
          assert.equal(w.p.attack, null);
          assert.equal(w.blade, null);
          assert.equal(w.p.ground?.y, 464);
        }
  });
}
test('Um comando não completa uma série. Intervalo longo quebra a sequência', () => {
  const w = make();
  w.train(0);
  sequence(w, 'X');
  assert.equal(w.hits, 1);
  sequence(w, 'XX', 70);
  assert.equal(w.stats.trained, undefined);
  assert.equal(w.stats.XXX, undefined);
});
test('Nenhum dano é aplicado sem sobreposição', () => {
  for (const c of combos) {
    const w = make();
    sequence(w, c.keys);
    assert.equal(w.hits, 0);
    assert.equal(w.stats[c.keys], 1);
  }
});
test('Rasteira lança o alvo e a lâmina física de Fio volta à mão', () => {
  const events = [];
  const w = make({}, (k) => events.push(k));
  w.train(1);
  sequence(w, 'XXY', 17, 94);
  assert.ok(w.targets.at(-1).air > 0);
  run(w, 110);
  assert.equal(w.targets.at(-1).air, 0);
  w.train(4);
  sequence(w, 'YXX');
  assert.deepEqual(
    events.filter((e) => ['throw', 'return', 'catch'].includes(e)),
    ['throw', 'return', 'catch']
  );
});
test('Aparar no instante certo habilita o vendaval reforçado', () => {
  const w = make();
  w.reset(2069);
  w.targets[5].clock = 2.07;
  tick(w, 0, 'guard', 'guard');
  run(w, 11, 0, 'guard');
  assert.equal(w.stats.parry, 1);
  assert.equal(w.p.hp, 5);
  sequence(w, 'YYY');
  assert.ok(w.damage > 62);
});
test('Defesa mantida, dano e invulnerabilidade têm resultados distintos', () => {
  const w = make();
  w.reset(2070);
  run(w, 262, 0, 'guard');
  assert.equal(w.p.hp, 5);
  assert.equal(w.stats.parry, undefined);
  run(w, 270);
  assert.equal(w.p.hp, 4);
  w.damagePlayer(-1);
  assert.equal(w.p.hp, 4);
  w.opt.god = true;
  run(w, 350);
  assert.equal(w.p.hp, 4);
});
test('O escudo bloqueia o leve e cede ao ataque forte', () => {
  const w = make();
  w.reset(1939);
  sequence(w, 'X');
  assert.equal(w.hits, 0);
  sequence(w, 'Y');
  assert.ok(w.hits > 0);
});
test('Esquiva cancela um corte depois do contato e respeita o finalizador', () => {
  const w = make();
  tick(w, 0, 'x');
  tick(w, 0, 'dash');
  assert.equal(w.p.dash, 0);
  run(w, 15);
  tick(w, 0, 'dash');
  assert.ok(w.p.dash > 0);
  assert.equal(w.p.attack, null);
  w.reset();
  sequence(w, 'XXX', 10, 62);
  assert.equal(w.p.attack.part, 2);
  tick(w, 0, 'dash');
  assert.equal(w.p.dash, 0);
});

test('À queima-roupa, o ajuste dos pés mantém os três contatos', () => {
  for (const c of combos)
    for (const d of [1, 3, 8, 16, 22, 26, 31]) {
      const w = make();
      w.reset(2352 - d);
      sequence(w, c.keys);
      assert.equal(w.hits, 3, c.name + ' a ' + d + ' px');
    }
});
test('O ataque durante a recuperação da esquiva entra na primeira oportunidade', () => {
  const w = make();
  tick(w, 1, 'dash');
  run(w, 11);
  tick(w, 0, 'x');
  assert.equal(w.p.attack, null);
  run(w, 8);
  assert.equal(w.p.attack.keys, 'X');
});
test('O treino só comemora os três contatos e respeita a sequência selecionada', () => {
  const w = make();
  w.train(3);
  w.reset(80);
  sequence(w, 'XYY');
  assert.equal(w.stats.trained, undefined);
  w.train(3);
  sequence(w, 'XXX');
  assert.equal(w.stats.trained, undefined);
});
test('Os bonecos quebram, voltam e zeram os danos acumulados', () => {
  const w = make();
  w.train(0);
  const t = w.targets.at(-1);
  w.hit(t, 100, 1, true);
  assert.ok(t.respawn > 0);
  assert.equal(t.hp, 0);
  run(w, 200);
  assert.equal(t.hp, 100);
  assert.equal(t.total, 0);
});
test('Derrota termina com respawn no marco e todos os corações', () => {
  const w = make();
  w.reset(2071);
  w.p.hp = 1;
  w.damagePlayer(-1);
  tick(w);
  assert.equal(w.p.state, 'death');
  run(w, 200);
  assert.equal(w.p.hp, 5);
  assert.equal(w.p.x, 1468);
});

test('As duas passagens da lâmina são registradas em toda a faixa de velocidades', () => {
  for (let rate = 50; rate <= 200; rate += 5) {
    for (const c of combos) {
      const w = make({ attack: rate / 100 });
      w.train(c.id);
      sequence(w, c.keys, Math.round(2200 / rate), 520);
      assert.equal(w.hits, 3, c.name + ' ' + rate + '%');
      assert.equal(w.stats.trained, 1);
      assert.equal(w.blade, null);
    }
  }
});
