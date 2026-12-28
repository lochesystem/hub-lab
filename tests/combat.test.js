import {test} from 'node:test';
import assert from 'node:assert/strict';
import {combos} from '../experiments/junco/combat.js';
import {make,run,tick,sequence,poses} from './world.js';

test('Atlas completo e âncoras finitas para as duas mãos',()=>{
 assert.equal(poses.length,615);
 for(const p of poses){
  assert.equal(p.length,5);
  assert.ok(p.flat().every(Number.isFinite));
  assert.equal(p[3].length+p[4].length,8);
 }
});
for(const c of combos){
 test(c.name+' • treino e campo livre, ambos os lados e nove cadências',()=>{
  for(const guided of [true,false])for(const facing of [1,-1])for(const n of [8,14,20,24,27,30,34,38,42]){
   const w=make();w.train(c.id);
   if(!guided)w.practice=null;
   if(facing<0)w.p.x=4704-w.p.x;
   sequence(w,c.keys,n);
   const label=[guided,facing,n].join('/');
   assert.equal(w.hits,3,label);
   assert.equal(w.stats[c.keys],1,label);
   assert.equal(w.stats.trained||0,+guided,label);
   assert.equal(w.p.attack,null);
   assert.equal(w.blade,null);
   assert.equal(w.p.ground?.y,464)
  }
 })
}
test('Um comando não completa uma série. Intervalo longo quebra a sequência',()=>{
 const w=make();w.train(0);
 sequence(w,'X');assert.equal(w.hits,1);
 sequence(w,'XX',70);
 assert.equal(w.stats.trained,undefined);
 assert.equal(w.stats.XXX,undefined);
});
test('Nenhum dano é aplicado sem sobreposição',()=>{
 for(const c of combos){
  const w=make();sequence(w,c.keys);
  assert.equal(w.hits,0);assert.equal(w.stats[c.keys],1)
 }
});
test('Rasteira lança o alvo e a lâmina física de Fio volta à mão',()=>{
 const events=[];
 const w=make({},k=>events.push(k));w.train(1);
 sequence(w,'XXY',17,94);assert.ok(w.targets.at(-1).air>0);
 run(w,110);assert.equal(w.targets.at(-1).air,0);
 w.train(4);sequence(w,'YXX');
 assert.deepEqual(events.filter(e=>['throw','return','catch'].includes(e)),['throw','return','catch']);
});
test('Aparar no instante certo habilita o vendaval reforçado',()=>{
 const w=make();w.reset(2069);w.targets[5].clock=2.07;
 tick(w,0,'guard','guard');run(w,11,0,'guard');
 assert.equal(w.stats.parry,1);assert.equal(w.p.hp,5);
 sequence(w,'YYY');assert.ok(w.damage>62);
});
test('Defesa mantida, dano e invulnerabilidade têm resultados distintos',()=>{
 const w=make();w.reset(2070);run(w,262,0,'guard');assert.equal(w.p.hp,5);
 assert.equal(w.stats.parry,undefined);run(w,270);assert.equal(w.p.hp,4);
 w.damagePlayer(-1);assert.equal(w.p.hp,4);
 w.opt.god=true;run(w,350);assert.equal(w.p.hp,4)
});
test('O escudo bloqueia o leve e cede ao ataque forte',()=>{
 const w=make();w.reset(1939);sequence(w,'X');
 assert.equal(w.hits,0);sequence(w,'Y');assert.ok(w.hits>0)
});
test('Esquiva cancela um corte depois do contato e respeita o finalizador',()=>{
 const w=make();tick(w,0,'x');tick(w,0,'dash');assert.equal(w.p.dash,0);
 run(w,15);tick(w,0,'dash');assert.ok(w.p.dash>0);assert.equal(w.p.attack,null);
 w.reset();sequence(w,'XXX',10,62);assert.equal(w.p.attack.part,2);
 tick(w,0,'dash');assert.equal(w.p.dash,0)
});
