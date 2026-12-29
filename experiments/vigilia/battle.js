import { attackScore, attackClip } from './cortes.js';
// All times are relative to the currently playing action, in simulation milliseconds.
export const names = ['Nara', 'Brina', 'Seli', 'Cervo das Comportas', 'Pingo', 'Fagulha'];
export const arts = ['Fio de sal', 'Baluarte', 'Alento'];
export const hp = [148, 196, 132, 760, 122, 102],
  power = [32, 39, 24, 26, 22, 20];
export const order = [0, 4, 1, 3, 2, 5];
export const patterns = [
  { name: 'Galhada', beats: [1050] },
  { name: 'Três marés', beats: [900, 1360, 2240] },
  { name: 'Inverno tardio', beats: [1550, 2310] },
  { name: 'Maré rubra', beats: [1100, 1590, 2520, 3050] },
  { name: 'Salto de neve', beats: [1080] },
  { name: 'Estilhaço', beats: [1380] },
];
// Opponents share battle slot 3, each with its own artwork, cues and timings.
export const rivals = [
  {
    id: 'cervo',
    sprite: 3,
    title: names[3],
    hp: hp[3],
    single: 26,
    multi: 18,
    reach: 96,
    plans: patterns.slice(0, 4),
  },
  {
    id: 'coelho',
    sprite: 4,
    title: 'Coelho da Geada',
    hp: 220,
    single: 14,
    multi: 10,
    reach: 68,
    plans: [
      { name: 'Bote curto', beats: [930] },
      { name: 'Patas gêmeas', beats: [940, 1480] },
      { name: 'Salto de gelo', beats: [1280, 1910] },
      { name: 'Geada súbita', beats: [910, 1430, 2160] },
    ],
  },
  {
    id: 'macaco',
    sprite: 5,
    title: 'Macaco de Âmbar',
    hp: 340,
    single: 19,
    multi: 13,
    reach: 79,
    plans: [
      { name: 'Ponta de ouro', beats: [1100] },
      { name: 'Bastão em arco', beats: [1040, 1640] },
      { name: 'Queda da brasa', beats: [1360, 2070] },
      { name: 'Dança do bastão', beats: [1060, 1560, 2390] },
    ],
  },
];
export function judge(key, delta, assist = false) {
  const limit = assist ? 1.4 : 1;
  if (delta > 0 || delta < -(key === 'parry' ? 110 : 280) * limit) return 'miss';
  return key === 'parry' ? 'parry' : delta >= -110 * limit ? 'perfect' : 'dodge';
}
export class Battle {
  constructor(emit = () => {}, duel = false, opponent = 'cervo') {
    this.rival = rivals.find((r) => duel && r.id === opponent) ?? rivals[0];
    this.duel = duel;
    this.emit = emit;
    this.assist = false;
    this.auto = false;
    this.still = false;
    this.practice = -1;
    this.reset();
  }
  reset() {
    this.time = 0;
    this.life = hp.map((v, i) => (!this.duel || i === 0 || i === 3 ? v : 0));
    this.life[3] = this.rival.hp;
    this.pa = [2, 2, 2];
    this.flower = this.duel ? 2 : 0;
    this.mark = -1;
    this.guard = [false, false, false];
    this.cover = -1;
    this.stats = { parry: 0, perfect: 0, dodge: 0, miss: 0, counters: 0 };
    this.turn = 0;
    this.move = 0;
    this.target = 3;
    this.actor = 0;
    this.stag = 0;
    this.hitstop = 0;
    this.death = [];
    this.choose = 0;
    this.change('intro');
  }
  change(state) {
    this.phase = state;
    if (state === 'attack') {
      this.mareCue = 0;
      this.cutIndex = 0;
      this.partial = 0;
      this.whiff = 0;
    }
    this.t = 0;
    this.emit('phase', state);
  }
  get live() {
    return this.life.map((n, i) => (n ? i : -1)).filter((i) => i >= 0);
  }
  get ally() {
    return this.live.filter((i) => i < 3);
  }
  get foes() {
    return this.live.filter((i) => i >= 3);
  }
  get queue() {
    return Array.from({ length: 36 }, (_, j) => order[(this.turn + j) % 6])
      .filter((i) => this.life[i])
      .slice(0, 5);
  }
  get options() {
    return ['Atacar', arts[this.actor], 'Guardar', this.life[0] ? 'Especial' : 'Reanimar'];
  }
  legal(m) {
    return m === 1
      ? this.pa[this.actor] >= 2
      : m === 3
        ? this.flower === 6 && (!this.life[0] || this.actor === 0)
        : true;
  }
  targets() {
    if (this.move === 1 && this.actor === 2) return [0, 1, 2];
    if (this.move === 1 && this.actor === 1) return this.ally;
    return this.foes;
  }
  get counterDamage() {
    return power[this.target] + 14;
  }
  get damage() {
    if (this.move === 3) return 168;
    return this.move === 1 ? [this.mark === this.target ? 118 : 72, 0, 68][this.actor] : power[this.actor];
  }
  get detail() {
    let a = this.actor;
    if (!this.legal(this.move))
      return this.move === 1 ? 'Requer 2 PA' : this.flower < 6 ? 'Requer 6 pétalas' : 'No turno de Nara';
    return [
      this.damage + ' de dano • +1 PA' + (a === 2 || this.duel ? ' • Marca' : ''),
      [
        this.damage + ' de dano • 2 PA • Consome marca',
        'Protege até o turno de Brina • 2 PA',
        'Cura 68 PV ou revive • 2 PA',
      ][a],
      'Metade do dano • +1 PA',
      this.life[0] ? 'Linha de Maré • 168 de dano' : 'Nara retorna com 74 PV',
    ][this.move];
  }
  charge(i, n = 1) {
    this.pa[i] = Math.min(5, this.pa[i] + n);
  }
  next(advance = true) {
    if (!this.foes.length || !this.ally.length) {
      this.choose = 0;
      this.change('end');
      this.emit(this.ally.length ? 'win' : 'lose');
      return;
    }
    if (this.rehearsal && this.practice < 0 && this.life[0]) {
      this.turn = 0;
      this.actor = 0;
      this.target = 3;
      this.move = 3;
      this.flower = 6;
      this.life[3] = this.rival.hp;
      this.change('menu');
      return;
    }
    if (advance) this.turn++;
    if (this.practice >= 0) {
      this.enemy(3, this.practice);
      return;
    }
    while (!this.life[order[this.turn % 6]]) this.turn++;
    let i = (this.actor = order[this.turn % 6]);
    if (i >= 3) {
      const pat =
        i === 3
          ? this.stag++ === 0
            ? this.duel
              ? 0
              : 1
            : this.life[3] <= this.rival.hp / 2 && this.stag % 2 === 0
              ? 3
              : [0, 2, 1][this.stag % 3]
          : i;
      this.enemy(i, pat);
    } else {
      if (i === 1) this.cover = -1;
      this.guard[i] = false;
      this.move = 0;
      this.target = this.foes[0];
      this.change('menu');
    }
  }
  enemy(i, p) {
    this.actor = i;
    this.pattern = p;
    this.plan = this.duel && i === 3 ? this.rival.plans[p] : patterns[p];
    this.beat = 0;
    this.attempt = null;
    this.chain = true;
    let alive = this.ally;
    this.target =
      this.practice >= 0 ? 0 : alive[(Math.floor(this.turn / 6) + [0, 0, 0, 1, 0, 2][i]) % alive.length];
    if (this.cover === this.target && this.life[1]) this.target = 1;
    this.cue = false;
    this.last = -999;
    this.result = '';
    this.change('enemy');
  }
  input(key, offset = 0) {
    const phase = this.phase,
      i = this.actor;
    if (phase === 'enemy') {
      if (!['dodge', 'parry'].includes(key)) return;
      if (
        this.practice >= 0 &&
        this.result === 'miss' &&
        this.t - this.last < 155 &&
        this.lastDelta == null
      ) {
        this.lastDelta = Math.round(this.t - this.last);
        this.emit('late', this.target);
        return;
      }
      if (this.beat >= this.plan.beats.length || this.attempt) return;
      let delta = this.t + offset - this.plan.beats[this.beat];
      if (
        delta <
        -Math.min(540, this.beat ? this.plan.beats[this.beat] - this.plan.beats[this.beat - 1] - 65 : 540)
      )
        return;
      this.attempt = { key, delta, result: judge(key, delta, this.assist) };
      return;
    }
    if (phase === 'intro') {
      if (key === 'ok') this.next(false);
      return;
    }
    if (phase === 'attack' && key === 'ok' && this.move === 1 && i === 0) {
      const j = this.qte.findIndex((v, j) => v == null && Math.abs(this.t + offset - [605, 1020][j]) <= 180);
      if (j >= 0) {
        this.qte[j] = Math.abs(this.t + offset - [605, 1020][j]) <= 100;
        this.emit(this.qte[j] ? 'ok' : 'missQ');
      }
      return;
    }
    if (phase === 'rivals') {
      if (key === 'back') this.change('menu');
      if (key === 'next' || key === 'prev') {
        this.choose = (this.choose + (key === 'next' ? 1 : rivals.length - 1)) % rivals.length;
        this.emit('ui');
      }
      if (key === 'ok') {
        if (this.rival === rivals[this.choose]) this.change('menu');
        else {
          this.rival = rivals[this.choose];
          this.reset();
          this.emit('rival', this.rival.id);
        }
      }
      return;
    }
    if (phase === 'menu' && key === 'rivals' && this.duel && !this.rehearsal) {
      this.choose = rivals.indexOf(this.rival);
      this.change('rivals');
      return;
    }
    if (phase === 'setup') {
      if (key === 'back') {
        this.change('menu');
        return;
      }
      if (key === 'prev' || key === 'next') this.choose = (this.choose + (key === 'next' ? 1 : 5)) % 6;
      if (key === 'ok') {
        if (this.choose < 3) {
          const f = ['assist', 'auto', 'still'][this.choose];
          this[f] = !this[f];
        } else if (this.choose === 3) this.drill = ((this.drill ?? 1) + 1) % 4;
        else if (this.choose === 4) {
          this.practice = this.drill ?? 1;
          this.reset();
          this.next(false);
        } else this.change('menu');
      }
      return;
    }
    if (phase === 'end') {
      if (key === 'next' || key === 'prev') this.choose = 1 - this.choose;
      if (key === 'ok') {
        if (this.choose === 0) this.reset();
        else this.emit('quit');
      }
      return;
    }
    if (phase === 'menu' || phase === 'target') {
      if (key === 'settings' && phase === 'menu') {
        this.choose = 0;
        this.change('setup');
        return;
      }
      if (key === 'back') {
        this.change('menu');
        return;
      }
      if (key === 'prev' || key === 'next') {
        let d = key === 'prev' ? -1 : 1,
          ts = this.targets();
        if (phase === 'menu') {
          this.move = (this.move + d + 4) % 4;
          this.target = this.targets()[0];
        } else this.target = ts[(ts.indexOf(this.target) + ts.length + d) % ts.length];
        this.emit('ui');
      } else if (key === 'ok') {
        if (!this.legal(this.move)) {
          this.emit('invalid');
          return;
        }
        if (phase === 'menu' && this.move !== 2 && !(this.move === 3 && !this.life[0])) {
          this.target = this.targets()[0];
          this.change('target');
          this.emit('ok');
          return;
        }
        this.qte = [null, null];
        this.applied = false;
        this.counter = false;
        this.support = this.move === 2 || (this.move === 1 && i !== 0) || (this.move === 3 && !this.life[0]);
        if (this.move === 2) this.target = i;
        if (this.move === 3) {
          this.flower = 0;
          if (this.support) this.target = 0;
        }
        if (this.move === 1) {
          this.pa[i] -= 2;
          this.flower = Math.min(6, this.flower + 1);
        }
        this.impact = this.support
          ? 560
          : this.actor === 2
            ? 615
            : [825, 1090, 560, this.duel ? 2320 : 1260][this.move];
        this.length = this.support
          ? 1050
          : this.actor === 2
            ? 1200
            : [1680, 2100, 1050, this.duel ? 3450 : 2600][this.move];
        this.change('attack');
        this.emit(this.move === 3 ? 'special' : 'go');
      }
    }
  }
  hurt(i, n) {
    this.life[i] = Math.max(0, this.life[i] - n);
    this.emit('number', i, n);
    if (!this.life[i]) {
      this.death[i] = this.time;
      this.emit('death', i);
      if (this.mark === i) this.mark = -1;
    }
  }
  // Pay the base damage in slices. The last hit settles rounding and rhythm bonuses.
  cuts() {
    const k = attackClip(this),
      beats = attackScore(this).slice(1, -1);
    if (k === 'especial') {
      const cues = [345, 555, 949, 1350, 2030, 2400];
      while (this.mareCue < cues.length && this.t >= cues[this.mareCue]) this.emit('mare', 0, this.mareCue++);
    }
    const parts = k === 'tecnica' ? [0.26, 0.3] : k === 'especial' ? [0.16, 0.18, 0.22] : [];
    while (this.whiff < beats.length && this.t >= beats[this.whiff][0] - 86) {
      if (this.life[3]) this.emit('blade', 3, this.whiff);
      this.whiff++;
    }
    while (this.cutIndex < beats.length && this.t >= beats[this.cutIndex][0]) {
      const j = this.cutIndex++,
        last = j === beats.length - 1;
      if (!this.life[3]) {
        this.applied = true;
        break;
      }
      if (this.practice >= 0) {
        this.emit('hit', 3);
        this.applied = last;
        continue;
      }
      if (last) {
        this.applied = true;
        this.strike();
      } else {
        const n = Math.round((this.counter ? this.counterDamage : this.damage) * parts[j]);
        this.partial += n;
        this.hurt(3, n);
        this.emit('slice', 3, j);
        this.hitstop = 14;
        if (!this.life[3]) {
          this.applied = true;
          break;
        }
      }
    }
  }
  strike() {
    const i = this.counter ? this.target : this.actor,
      j = this.counter ? this.actor : this.target;
    if (this.support) {
      if (this.move === 2) {
        this.guard[i] = true;
        this.charge(i);
        this.emit('label', i, 'Guarda');
      } else if (i === 1 && this.move === 1) {
        this.cover = j;
        this.guard[1] = true;
        this.emit('label', j, 'Proteção');
      } else {
        let n = Math.min(hp[j] - this.life[j], this.move === 3 ? 74 : 68);
        this.life[j] += n;
        this.emit('number', j, -n);
      }
      this.emit('heal', j);
      return;
    }
    let n = this.counter
      ? this.counterDamage
      : Math.round(this.damage * (1 + 0.15 * this.qte.filter(Boolean).length));
    if (!this.counter) {
      if (!this.move) {
        this.charge(i);
        if (i === 2 || this.duel) this.mark = j;
      }
      if (i === 0 && this.move === 1) this.mark = -1;
    }
    this.hurt(j, n - (this.partial || 0));
    this.hitstop = this.move === 3 && !this.counter ? 65 : 40;
    this.emit('hit', j);
  }
  resolve() {
    const j = this.target,
      r = (this.result = this.attempt?.result || 'miss');
    this.stats[r]++;
    this.last = this.t;
    this.lastDelta = this.attempt?.delta;
    this.chain &&= r === 'parry';
    if (r === 'miss') {
      if (this.practice < 0)
        this.hurt(
          j,
          Math.ceil(
            (this.duel
              ? this.plan.beats.length > 1
                ? this.rival.multi
                : this.rival.single
              : this.plan.beats.length > 1
                ? 18
                : power[this.actor]) * (this.guard[j] ? 0.5 : 1),
          ),
        );
    } else if (r === 'parry') {
      this.charge(j);
      this.hitstop = 42;
    }
    this.emit(r, j);
    this.beat++;
    this.attempt = null;
    this.cue = false;
    if (!this.life[j]) this.beat = this.plan.beats.length;
  }
  tick(ms) {
    const stop = Math.min(this.hitstop, ms);
    ms -= stop;
    this.hitstop -= stop;
    this.time += ms;
    this.t += ms;
    if (this.phase === 'intro' && this.t >= 3200) this.next(false);
    else if (this.phase === 'enemy') {
      let at = this.plan.beats[this.beat];
      if (at != null) {
        if (!this.cue && this.t >= at - 300) {
          this.cue = true;
          this.emit('cue', this.actor);
        }
        if (this.t >= at) this.resolve();
      } else if (this.t - this.last >= (this.chain ? 380 : 820)) {
        if (this.chain) {
          this.stats.counters++;
          this.flower = Math.min(6, this.flower + 1);
          this.counter = true;
          this.support = false;
          this.applied = false;
          const score = attackScore(this);
          this.impact = score.at(-2)[0];
          this.length = this.duel ? score.at(-1)[0] + 580 : 1210;
          this.change('attack');
          this.emit('counter', this.target);
        } else this.next();
      }
    } else if (this.phase === 'attack') {
      if (!this.counter && this.move === 1 && this.actor === 0)
        [605, 1020].forEach((t, j) => {
          if (this.qte[j] == null && this.t >= t + (this.auto ? 0 : 100)) {
            this.qte[j] = this.auto;
            if (this.auto) this.emit('ok');
          }
        });
      if (this.duel && !this.support && !this.applied) this.cuts();
      else if (!this.applied && this.t >= this.impact) {
        this.applied = true;
        if (this.practice < 0) this.strike();
        else this.emit('hit', this.actor);
      }
      if (this.t >= this.length) this.next();
    }
  }
}
