import { floor, width, makeMap, dummies, advanceMap, checkpoints } from './map.js';
import { body, combos, clamp, sign, postBody, overlaps, pick, frameAt, daggerBox } from './combat.js';
const decay = (n, dt) => Math.max(0, n - dt);
const approach = (n, target, v) => (n < target ? Math.min(target, n + v) : Math.max(target, n - v));
function animationState(p, crouch) {
  if (p.stun) return 'hurt';
  if (p.dash) return 'dash';
  if (p.attack) return 'attack';
  if (p.guard) return 'guard';
  if (p.wall && !p.ground && p.vy > 0) return 'wall';
  if (p.roll) return 'roll';
  if (!p.ground) {
    if (p.vy < -45) return 'up';
    return p.vy < 60 ? 'apex' : 'fall';
  }
  if (crouch) return 'crouch';
  if (p.land) return 'land';
  if (p.turn) return 'turn';
  if (p.brake) return 'brake';
  if (Math.abs(p.vx) > 80) return 'run';
  return Math.abs(p.vx) > 5 ? 'walk' : 'idle';
}
export class World {
  constructor(poses, opts, events = () => {}) {
    this.poses = poses;
    this.opt = opts;
    this.emit = events;
    this.platforms = makeMap();
    this.targets = dummies();
    this.time = 0;
    this.hits = 0;
    this.max = 0;
    this.damage = 0;
    this.streak = 0;
    this.freeze = 0;
    this.practice = null;
    this.last = '';
    this.lastTime = 0;
    this.stats = {};
    this.reset();
  }
  reset(x = 52, y = floor) {
    this.p = {
      x,
      y,
      vx: 0,
      vy: 0,
      h: 26,
      dir: 1,
      hp: 5,
      ground: this.platforms.find((o) => o.y === y && x >= o.x && x <= o.x + o.w),
      air: true,
      airDash: true,
      anim: 0,
      state: 'idle',
      frame: 615,
      stride: 0,
      rollDir: 1,
      rotation: 0,
      landingTime: 0,
      wall: 0,
      wallCd: 0,
      land: 0,
      step: 0,
      roll: 0,
      brake: 0,
      turn: 0,
      guard: false,
      parry: 0,
      power: 0,
      dash: 0,
      dashCd: 0,
      inv: 0,
      stun: 0,
      dead: 0,
      jump: 0,
      coyote: 0.1,
      drop: 0,
      attack: null,
      lock: false,
    };
    this.link = null;
    this.buffer = null;
    this.chain = 0;
    this.last = '';
    this.lastTime = 0;
    this.check = checkpoints.filter((v) => v <= x).at(-1) || 52;
    this.blade = null;
    this.boxes = [];
    this.streak = 0;
    this.freeze = 0;
    this.emit('reset');
  }
  stat(name) {
    this.stats[name] = (this.stats[name] || 0) + 1;
  }
  train(i) {
    this.practice = i;
    this.last = '';
    this.lastTime = 0;
    this.targets = dummies();
    this.reset(2352 - (i === 4 ? 38 : 26));
    this.p.lock = true;
  }
  nearest() {
    const p = this.p;
    return this.targets
      .filter((t) => !t.respawn)
      .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
  }
  face() {
    const d = this.nearest();
    if (d && Math.abs(d.x - this.p.x) < 130 && Math.abs(d.x - this.p.x) > 1)
      this.p.dir = sign(d.x - this.p.x);
  }
  moveX(dx) {
    const p = this.p;
    p.x = clamp(p.x + dx, 7, width - 7);
    if (!dx) return;
    for (const o of this.platforms)
      if (o.type !== 'pass' && overlaps(body(p), o)) {
        if (p.y - o.y <= 3 && p.y >= o.y && p.vy >= 0) {
          p.y = o.y;
          p.ground = o;
          continue;
        }
        p.x = dx > 0 ? o.x - 6 : o.x + o.w + 6;
        p.vx = 0;
      }
  }
  moveY(dy) {
    const p = this.p,
      prev = p.y;
    p.y += dy;
    if (p.y < 50) {
      p.y = 50;
      p.vy = Math.max(0, p.vy);
    }
    p.ground = null;
    for (const o of this.platforms) {
      if (p.x + 6 <= o.x || p.x - 6 >= o.x + o.w) continue;
      if (o.type === 'pass' && p.drop > 0) continue;
      if (dy >= 0 && prev <= o.y + 0.6 && p.y >= o.y) {
        p.y = o.y;
        p.vy = 0;
        p.ground = o;
      } else if (o.type !== 'pass' && dy < 0 && prev - p.h >= o.y + o.h - 0.5 && p.y - p.h < o.y + o.h) {
        if (p.x + 6 - o.x <= 3) p.x = o.x - 6;
        else if (o.x + o.w - p.x + 6 <= 3) p.x = o.x + o.w + 6;
        else {
          p.y = o.y + o.h + p.h;
          p.vy = 0;
        }
      }
    }
  }
  start(keys, part = 0, queued = '') {
    const p = this.p,
      prev = part ? p.attack || this.link : null;
    const powered = (keys === 'Y' && p.power > 0) || (keys.startsWith('YY') && !!prev?.powered);
    const idx = pick(keys, null, powered);
    if (idx < 0) return false;
    if (!part) {
      this.comboHits = 0;
      if (p.lock) this.face();
      if (this.blade) {
        this.blade.state = 'in';
        this.blade.harmless = true;
      }
    }
    const dir = prev?.dir ?? p.dir;
    this.link = null;
    const C = combos[idx],
      k = C.cut[part];
    p.attack = {
      keys,
      part,
      queued,
      idx,
      dir,
      e: 0,
      frame: k,
      hit: new Set(),
      powered,
      root: this.poses[C.start + k],
      duration: C.durations[part],
      launched: false,
      hitstop: false,
      impact: false,
    };
    // Shared prefixes must play the same in guided training and free play.
    // Spread a change of side over the dash leading into the reverse cut.
    const target = this.nearest();
    const ahead = target ? (target.x - p.x) * dir : Infinity;
    // Make room for an actual dagger stroke when standing inside the dummy.
    if (!part && target && ahead >= 0 && ahead < 18 && Math.abs(p.y - target.y) < 28) {
      const room = keys === 'Y' && !powered ? 28 : 18;
      p.attack.retreat = room - ahead;
    }
    if (keys === 'YX' && ahead >= 0 && ahead < 24) p.attack.retreat = 24 - ahead;
    if (keys === 'XYY') {
      p.attack.cross = ahead > 0 && ahead < 29 ? ahead + 17 : 32;
      p.attack.high = prev?.high || 0;
      p.inv = Math.max(p.inv, 0.16);
    }
    if (keys === 'XY') p.attack.rise = 13;
    if (keys === 'YY' && this.blade) {
      this.blade.state = 'in';
      this.blade.harmless = true;
    }
    p.guard = false;
    p.roll = 0;
    p.vx = 0;
    p.anim = 0;
    if (!part && powered) p.power = 0;
    this.emit('swing', keys.at(-1));
    return true;
  }
  stopAttack() {
    const p = this.p,
      a = p.attack;
    if (!a) return;
    const c = combos[a.idx];
    this.last = a.keys;
    this.lastTime = 0.78;
    if (a.part === 2) {
      this.stat(a.keys);
      this.emit('finish', c);
      if (this.practice != null && combos[this.practice].keys === a.keys) {
        if (this.comboHits >= 3) {
          this.stat('trained');
          this.emit('trained');
        } else this.emit('miss');
      }
    }
    this.link =
      a.part < 2 ? { keys: a.keys, dir: a.dir, powered: a.powered, t: 0.18, high: a.high || 0 } : null;
    p.attack = null;
    this.boxes = [];
    p.anim = 0;
  }
  hit(d, damage, dir, heavy = false, lift = 0) {
    if (d.respawn) return;
    if (d.i === 4 && !heavy && !d.guard) {
      this.emit('block', d);
      d.flash = 0.07;
      return;
    }
    if (d.i === 4 && heavy) d.guard = 1.3;
    d.hp -= damage;
    d.flash = 0.075;
    d.recoil = dir * (heavy ? 5 : 3);
    d.hurt = 0.19;
    d.total += damage;
    if (lift) d.vy = -lift;
    if (this.p.attack) this.comboHits++;
    this.damage += damage;
    this.streak = this.chain > 0 ? this.streak + 1 : 1;
    this.chain = 1.15;
    this.max = Math.max(this.max, this.streak);
    this.hits++;
    const stop = heavy ? 0.045 : 0.025;
    this.freeze = Math.max(this.freeze, stop * this.opt.stop);
    this.emit('hit', { x: d.x, y: d.y - 16, heavy, dir, damage });
    if (d.hp <= 0) {
      d.hp = 0;
      d.respawn = 1.25;
      this.emit('shatter', d);
    }
  }
  tickAttack(dt, key) {
    const p = this.p,
      a = p.attack;
    if (key && a.keys.length + a.queued.length < 3) {
      const next = a.keys + a.queued + key;
      if (pick(next, this.practice, a.powered) >= 0) {
        a.queued += key;
      }
    }
    const c = combos[a.idx];
    a.e += dt * this.opt.attack;
    const u = clamp(a.e / a.duration, 0, 1);
    let frame = frameAt(a.idx, a.part, u);
    if (a.keys === 'XXY' && u < 0.47) {
      // The opening shared cuts feed into a crouched sweep before the launcher.
      frame = Math.round(15 + 25 * Math.min(1, u / 0.47));
    }
    const pose = this.poses[c.start + frame];
    const last = a.root;
    const airborne = a.idx === 2 || a.idx === 5 || a.idx === 3;
    const delta = (pose[0] - last[0]) * a.dir;
    if (a.retreat > 0) {
      const dx = Math.min(a.retreat, dt * this.opt.attack * 190);
      this.moveX(-a.dir * dx);
      a.retreat -= dx;
    }
    if (a.cross) {
      const advance = Math.min(a.cross, dt * this.opt.attack * 310);
      this.moveX(a.dir * advance);
      a.cross -= advance;
      if (a.high) {
        const dy = Math.min(a.high, advance);
        this.moveY(dy);
        a.high -= dy;
      }
    }
    if (a.rise) {
      const dy = Math.min(a.rise, dt * this.opt.attack * 202);
      this.moveY(-dy);
      a.rise -= dy;
      p.vy = 0;
    }
    this.moveX(delta);
    a.root = pose;
    p.frame = c.start + frame;
    if (airborne && pose[1] !== last[1]) {
      this.moveY(last[1] - pose[1]);
      p.vy = 0;
    }
    if (a.idx === 2 && a.part === 1) a.high = pose[1];
    if (a.idx === 2 && a.part === 2 && frame >= 39 && !p.ground) p.vy = Math.max(530, p.vy);
    if (a.keys === 'Y' && frame < 9) {
      p.guard = true;
      p.parry = 0.025;
    } else p.guard = false;
    if (a.idx === 4 && frame >= 10 && !a.launched && a.part === 0 && a.queued[0] !== 'Y') {
      this.blade = {
        x: p.x + a.dir * 7,
        y: p.y - 16,
        v: a.dir * 435,
        dir: a.dir,
        t: 0,
        hit: new Set(),
        state: 'out',
        rot: 0,
      };
      a.launched = true;
      this.emit('throw');
    }
    if (a.keys === 'YXX' && frame >= 39 && this.blade) this.blade.state = 'in';
    const contact = c.hits[a.part];
    const isActive = frame >= contact - 1 && a.frame <= contact + 2;
    const strong = a.keys.at(-1) === 'Y' || a.part === 2;
    this.boxes = [];
    if (isActive) {
      const strike = this.poses[c.start + contact];
      let which = a.part === 0 ? 0 : a.part === 1 ? 1 : 2;
      if (a.idx === 4) which = a.part === 1 ? 0 : 1;
      if (a.idx === 1 && a.part === 2) which = 0;
      if (a.idx === 3 && a.part === 2) which = 2;
      const facing = strike[2] * a.dir;
      for (const b of which === 2 ? [0, 1] : [which]) {
        if (a.idx === 4 && b === 1 && ((a.part === 0 && a.launched) || a.part === 2)) continue;
        const box = daggerBox({ x: p.x, y: p.y, dir: a.dir }, strike, b);
        if (a.keys === 'Y' && !a.launched && a.idx === 4) {
          // The alternate heavy opener keeps the weapon in the hand.
          box.x = p.x + (a.dir < 0 ? -23 : 5);
          box.w = 18;
        }
        if (a.part === 2 && a.idx === 5) {
          box.x = p.x + (facing < 0 ? -(a.powered ? 53 : 37) : 0);
          box.w = a.powered ? 53 : 37;
        }
        this.boxes.push(box);
      }
      for (const d of this.targets) {
        if (a.hit.has(d) || d.respawn || !this.boxes.some((b) => overlaps(b, postBody(d)))) continue;
        a.hit.add(d);
        const fin = a.part === 2;
        this.hit(
          d,
          Math.round((fin ? 28 : strong ? 17 : 11) * (a.powered ? 1.5 : 1)),
          facing,
          strong,
          fin && a.idx === 1 ? 220 : a.keys === 'XY' ? 99 : 0
        );
        if (fin) this.freeze = 0.065 * this.opt.stop;
      }
    }
    if (frame >= contact && !a.impact) {
      a.impact = true;
      this.stat('strikes');
    }
    a.frame = frame;
    if (u >= 1) {
      if (a.queued.length && a.part < 2) this.start(a.keys + a.queued[0], a.part + 1, a.queued.slice(1));
      else this.stopAttack();
    }
  }
  projectile(dt) {
    let b = this.blade;
    if (!b) return;
    const p = this.p;
    dt *= this.opt.attack;
    b.t += dt;
    b.rot += dt * 22;
    const fromX = b.x,
      fromY = b.y;
    if (b.state === 'out') {
      b.x += b.v * dt;
      if (
        b.t > 0.15 ||
        this.platforms.some(
          (o) => o.type !== 'pass' && overlaps({ x: b.x - 2, y: b.y - 2, w: 4, h: 4 }, o)
        )
      )
        b.state = 'in';
    }
    const returning = b.state === 'in';
    if (returning) {
      if (!b.wasIn) {
        b.wasIn = true;
        this.emit('return');
      }
      b.hit = b.onReturn ??= new Set();
      const dx = p.x - b.x,
        dy = p.y - 16 - b.y,
        r = Math.hypot(dx, dy);
      if (r < 5 || b.t > 1.8) {
        this.blade = null;
        this.emit('catch');
        return;
      }
      const travel = Math.min(r, 540 * dt);
      b.x += (dx / r) * travel;
      b.y += (dy / r) * travel;
    }
    for (const d of this.targets)
      if (
        !b.harmless &&
        !d.respawn &&
        !b.hit.has(d) &&
        overlaps(postBody(d), {
          x: Math.min(fromX, b.x) - 5,
          y: Math.min(fromY, b.y) - 3,
          w: 10 + Math.abs(b.x - fromX),
          h: 6 + Math.abs(b.y - fromY),
        })
      ) {
        this.hit(d, returning ? 19 : 15, returning ? -b.dir : b.dir, true);
        b.hit.add(d);
        if (!returning) {
          b.state = 'stuck';
          b.target = d;
          break;
        }
      }
    if (b.state === 'stuck') {
      b.x = b.target.x - b.dir * 4;
      b.y = b.target.y - 16;
      const waiting = p.attack?.keys.startsWith('YX') || this.link?.keys === 'YX';
      if ((b.t > 0.63 && !waiting) || b.target.respawn || Math.abs(b.x - p.x) > 90) b.state = 'in';
    }
    if (b.state === 'in' && !b.wasIn) {
      b.wasIn = true;
      this.emit('return');
    }
  }
  damagePlayer(dir) {
    const p = this.p;
    if (p.dead || p.inv > 0) return;
    if (p.guard && p.parry > 0) {
      if (p.attack?.keys === 'Y') p.attack.powered = true;
      else p.power = 1.4;
      p.inv = 0.32;
      this.freeze = 0.06 * this.opt.stop;
      this.stat('parry');
      this.emit('parry');
      return;
    }
    if (p.guard) {
      p.vx = dir * 55;
      this.emit('block', p);
      return;
    }
    if (this.opt.god) return;
    this.link = null;
    this.boxes = [];
    p.hp--;
    p.stun = 0.29;
    p.roll = 0;
    p.inv = 0.9;
    p.vx = dir * 110;
    p.vy = -105;
    p.ground = null;
    p.attack = null;
    p.dash = 0;
    this.emit('hurt');
    if (!p.hp) {
      p.dead = 1.44;
      p.stun = 0;
      this.stat('death');
    }
  }
  tickTargets(dt) {
    const p = this.p;
    for (const d of this.targets) {
      if (d.respawn > 0) {
        d.respawn = decay(d.respawn, dt);
        if (!d.respawn) Object.assign(d, dummies()[d.i]);
        continue;
      }
      for (const k of ['hurt', 'flash', 'guard']) d[k] = decay(d[k], dt);
      d.recoil = approach(d.recoil, 0, dt * 21);
      if (d.i === 2) d.x = d.base + Math.sin(this.time * 2.3) * 30;
      if (d.i === 3) d.y = floor - 49 + Math.sin(this.time * 2.7) * 13;
      if (d.vy || d.air) {
        d.vy += dt * 520;
        d.air = Math.max(0, d.air - d.vy * dt);
        if (!d.air) d.vy = 0;
        d.y = floor - (d.i === 1 ? 36 : d.i === 3 ? 49 : 0) - d.air;
      }
      if (d.i === 5) {
        if (Math.abs(d.x - p.x) > 70) {
          d.clock = 0;
          d.warning = 0;
          continue;
        }
        d.clock += dt;
        d.warning = d.clock > 1.4 ? 2.15 - d.clock : 0;
        if (d.clock >= 2.15) {
          d.clock = 0;
          d.warning = 0;
          this.emit('strike', d);
          if (Math.abs(p.x - d.x) < 52 && p.y > floor - 30) this.damagePlayer(sign(p.x - d.x));
        }
      }
    }
  }
  tick(dt, I) {
    if (this.freeze > 0) {
      this.freeze = decay(this.freeze, dt);
      return false;
    }
    this.time += dt;
    const p = this.p,
      o = this.opt;
    this.chain = decay(this.chain || 0, dt);
    this.lastTime = decay(this.lastTime, dt);
    if (!this.chain) this.streak = 0;
    if (I.press('reset')) {
      if (this.practice != null) this.train(this.practice);
      else this.reset(this.check);
      return true;
    }
    advanceMap(this.platforms, this.time);
    if (p.ground) {
      const g = p.ground;
      p.y += g.stepY;
      this.moveX(g.stepX);
    }
    this.tickTargets(dt);
    if (p.dead) {
      p.dead = decay(p.dead, dt);
      p.frame = Math.min(214, 176 + Math.floor((1.44 - p.dead) * 32));
      p.state = 'death';
      if (!p.dead) this.reset(this.check);
      return true;
    }
    for (const k of [
      'dash',
      'dashCd',
      'inv',
      'wallCd',
      'roll',
      'jump',
      'land',
      'turn',
      'drop',
      'brake',
      'stun',
      'parry',
      'power',
    ])
      p[k] = decay(p[k], dt);
    if (I.press('aim')) {
      p.lock = !p.lock;
      this.emit('lock', p.lock);
    }
    const ax = I.down('walk') ? clamp(I.axis, -0.24, 0.24) : I.axis,
      was = p.ground;
    if (was) {
      p.coyote = 0.1;
      p.air = true;
      p.airDash = true;
    } else p.coyote = decay(p.coyote, dt);
    if (I.press('jump')) p.jump = 0.12;
    const down = I.down('down');
    p.wall = 0;
    if (!was)
      for (const q of this.platforms)
        if (q.type !== 'pass' && p.y > q.y + 1 && p.y - p.h < q.y + q.h) {
          if (Math.abs(p.x + 6 - q.x) < 0.8 && ax > 0.1) p.wall = 1;
          if (Math.abs(p.x - 6 - q.x - q.w) < 0.8 && ax < -0.1) p.wall = -1;
        }
    if (p.jump && down && was?.type === 'pass') {
      p.drop = 0.19;
      p.ground = null;
      p.jump = 0;
      p.y += 2;
      p.coyote = 0;
    }
    const canCancel =
      !p.attack ||
      (p.attack.impact &&
        p.attack.part !== 2 &&
        (p.attack.keys.at(-1) === 'X' || p.attack.e / p.attack.duration > 0.83));
    if (
      I.press('dash') &&
      !p.stun &&
      canCancel &&
      (!p.dashCd || o.infinite) &&
      (was || p.airDash || o.infinite)
    ) {
      if (!was) p.airDash = false;
      p.attack = null;
      this.boxes = [];
      p.dash = o.dashTime / 1000;
      p.dashCd = o.cooldown / 1000;
      p.inv = Math.max(p.inv, p.dash * 0.83);
      p.dir = Math.abs(ax) > 0.2 ? sign(ax) : p.dir;
      p.vy = 0;
      p.roll = 0;
      this.stat(was ? 'dash' : 'airDash');
      this.emit('dash');
    }
    if (p.jump && !p.dash && !p.stun && canCancel && (p.wall || p.coyote || p.air)) {
      p.attack = null;
      this.boxes = [];
      if (p.wall && !p.wallCd) {
        p.vx = -p.wall * 222;
        p.dir = -p.wall;
        p.wallCd = 0.15;
        p.roll = 0;
        p.vy = -o.jump * 1.03;
        p.air = true;
        p.airDash = true;
        this.stat('wallJump');
      } else if (p.coyote > 0) {
        p.vy = -o.jump;
        this.stat('jump');
      } else if (p.air) {
        p.vy = -o.jump * 0.91;
        p.air = false;
        p.roll = 0.4;
        p.rotation = 0;
        p.rollDir = Math.abs(ax) > 0.07 && !p.lock ? sign(ax) : p.dir;
        this.stat('double');
      }
      p.coyote = 0;
      p.jump = 0;
      p.land = 0;
      p.ground = null;
      this.emit('jump', p.roll > 0);
    }
    if (I.up('jump') && p.vy < -128) p.vy *= 0.49;
    if (p.lock && !p.attack && !p.dash && !p.stun) this.face();
    if (!p.attack) {
      p.guard = !p.stun && !p.dash && I.down('guard');
      if (I.press('guard') && p.guard) {
        p.parry = 0.145;
        this.emit('guard');
      }
    }
    let key = I.press('x') ? 'X' : I.press('y') ? 'Y' : '';
    const recovering = p.attack?.part === 2 && p.attack.duration - p.attack.e <= 0.105 * o.attack;
    if (key && (recovering || (p.dash && p.dash < 0.105) || (p.stun && p.stun < 0.105)))
      this.buffer = { key, t: 0.12 };
    if (this.buffer) {
      if ((this.buffer.t -= dt) <= 0) this.buffer = null;
      else if (!p.dash && !p.stun && !p.attack && !p.guard) {
        key = key || this.buffer.key;
        this.buffer = null;
      }
    }
    const crouch = down && p.ground && !p.attack && !p.guard;
    p.h = p.dash || crouch ? 16 : 26;
    if (
      this.link &&
      ((this.link.t -= dt) <= 0 ||
        p.stun ||
        p.guard ||
        p.dash ||
        p.dir !== this.link.dir ||
        I.press('jump'))
    )
      this.link = null;
    if (!p.dash && !p.stun && !p.guard && key && !p.attack) {
      const branch = this.link?.keys + key;
      if (!this.link || !this.start(branch, branch.length - 1)) this.start(key);
    } else if (!p.stun && !p.dash && p.attack) {
      this.tickAttack(dt, key);
    }
    if (p.dash) {
      p.vx = o.dash * p.dir;
      p.vy = 0;
    } else if (!p.stun && !p.attack && !p.wallCd) {
      if (Math.abs(ax) > 0.07 && !p.lock) {
        if (p.dir !== sign(ax) && p.ground) p.turn = 0.074;
        p.dir = sign(ax);
      }
      const target = Math.abs(ax) < 0.05 ? 0 : ax * (p.guard ? 48 : crouch ? 44 : o.run);
      if (target) p.brake = 0;
      else if (Math.abs(p.vx) > 130 && p.ground && !p.brake) p.brake = 0.133;
      p.vx = approach(p.vx, target, (was ? (target ? 1800 : 2200) : 1330) * dt);
    } else if (p.stun) p.vx = approach(p.vx, 0, 275 * dt);
    else if (p.attack) p.vx = approach(p.vx, 0, 1100 * dt);
    const lastX = p.x;
    this.moveX(p.vx * dt);
    const scripted = p.attack && this.poses[p.frame]?.[1] > 0 && [2, 3, 5].includes(p.attack.idx);
    if (!p.dash && !scripted) {
      const sustain = !p.ground && Math.abs(p.vy) < 46 && I.down('jump');
      p.vy = Math.min(
        p.attack?.idx === 2 && p.attack.part === 2 ? 570 : 420,
        p.vy + o.gravity * dt * (sustain ? 0.76 : 1)
      );
      if (p.wall && p.vy > 0 && !p.attack) p.vy = Math.min(p.vy, 65);
    }
    const speed = p.vy;
    this.moveY(p.vy * dt);
    if (p.ground || (p.wall && p.vy > 0) || p.guard) p.roll = 0;
    if (!was && p.ground && speed > 90) {
      p.landingTime = p.land = ax ? 0.083 : clamp(speed / 2000, 0.1, 0.175);
      p.roll = 0;
      this.emit('land', speed);
    }
    if (p.y > 550) {
      this.reset(this.check);
      return true;
    }
    if (p.ground) this.check = checkpoints.filter((x) => x <= p.x).at(-1) || 52;
    this.projectile(dt);
    this.pose(dt, crouch, Math.abs(p.x - lastX));
    return true;
  }
  pose(dt, crouch, distance = 0) {
    const p = this.p;
    const state = animationState(p, crouch);
    if (state !== p.state) {
      p.state = state;
      p.anim = 0;
      if (state !== 'run' && state !== 'walk') p.stride = 0;
    }
    p.anim += dt * this.opt.anim;
    const loop = (start, n, fps) => start + (Math.floor(p.anim * fps) % n);
    switch (state) {
      case 'attack':
        p.frame = combos[p.attack.idx].start + p.attack.frame;
        break;
      case 'run':
      case 'walk': {
        // Both cycles contact on 0 and 8. Track travel relative to the supporting deck.
        const running = state === 'run';
        const previous = Math.floor(p.stride / 8);
        p.stride += (distance * this.opt.anim) / (running ? 3 : 1);
        if (Math.floor(p.stride / 8) !== previous) this.emit('foot');
        p.stride %= 16;
        p.frame = (running ? 647 : 631) + Math.floor(p.stride);
        break;
      }
      case 'up':
        // Begin compressed on the input tick. No added input delay.
        p.frame = 663 + Math.min(7, Math.floor(p.anim * 32));
        break;
      case 'apex':
        p.frame = 671 + Math.floor(clamp((p.vy + 45) / 105, 0, 0.999) * 6);
        break;
      case 'fall':
        p.frame = 677 + Math.min(9, Math.floor((p.vy - 60) / 30));
        break;
      case 'dash':
        p.frame = 128 + Math.floor(clamp(1 - (p.dash * 1000) / this.opt.dashTime, 0, 1) * 13);
        break;
      case 'wall':
        p.frame = loop(735, 8, 14);
        break;
      case 'roll': {
        // Finish opening before a high platform. Don't reverse when leaving its edge.
        let phase = 1 - p.roll / 0.4;
        if (p.vy > 0) {
          for (const deck of this.platforms) {
            if (
              deck.y < p.y ||
              p.x + 6 <= deck.x ||
              p.x - 6 >= deck.x + deck.w ||
              (deck.type === 'pass' && p.drop)
            )
              continue;
            const seconds =
              (Math.sqrt(p.vy ** 2 + 2 * this.opt.gravity * (deck.y - p.y)) - p.vy) / this.opt.gravity;
            phase = Math.max(phase, 1 - seconds / 0.22);
          }
        }
        p.rotation = Math.max(p.rotation, phase);
        p.frame = 695 + Math.min(23, Math.floor(p.rotation * 24 + 1e-8));
        break;
      }
      case 'turn':
        p.frame = 727 + Math.min(7, Math.floor(p.anim * 100));
        break;
      case 'crouch':
        p.frame = loop(575, 12, 13);
        break;
      case 'brake':
        p.frame = 719 + Math.min(7, Math.floor(p.anim * 60));
        break;
      case 'land':
        p.frame = 687 + Math.min(7, Math.floor(8 * (1 - p.land / p.landingTime)));
        break;
      case 'guard':
        p.frame = 149 + Math.min(8, Math.floor(p.anim * 56));
        break;
      case 'hurt':
        p.frame = 161 + Math.min(14, Math.floor(p.anim * 50));
        break;
      default:
        p.frame = loop(615, 16, 9);
    }
  }
}
