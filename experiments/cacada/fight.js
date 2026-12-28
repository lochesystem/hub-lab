import { initial, advance, clamp, ground } from '../iara/motion.js';

const flat = { platforms: [], targets: [] };
const actions = {
  ponta: [16, 16],
  volta: [32, 16],
  baixa: [48, 16],
  giro: [64, 24],
  queda: [88, 32],
  arco: [120, 32],
  raio: [152, 32],
};
const chain = ['ponta', 'volta', 'giro'];
const towards = (x, dest, speed) => x + clamp(dest - x, -speed, speed);
const near = (a, b) => Math.abs(a - b);
const phase = (e, state) => {
  e.state = state;
  e.clock = 0;
};
export function foe(fly, x, delay) {
  return {
    fly,
    x,
    y: fly ? 73 : 130,
    hp: fly ? 5 : 7,
    max: fly ? 5 : 7,
    dir: -1,
    state: 'hunt',
    stride: 0,
    moving: false,
    clock: 0,
    delay,
    flash: 0,
    serial: -1,
  };
}
function wave(s) {
  const far = s.p.x < s.width / 2 ? s.width - 31 : 31;
  s.foes =
    s.wave === 1
      ? [foe(false, far, 0)]
      : s.wave === 2
        ? [foe(true, far, 0.7)]
        : [foe(false, far, 0.2), foe(true, s.width - far, 1.6)];
}
export function arena(width = 320) {
  const s = {
    width,
    p: initial(),
    wave: 1,
    time: 0,
    life: 6,
    immune: 0,
    stun: 0,
    dash: 0,
    serial: 0,
    chain: 0,
    wait: 0,
    shots: [],
    fx: [],
    kills: 0,
    result: '',
    pause: 0,
  };
  s.p.x = width * 0.24;
  wave(s);
  return s;
}
function enemy(e, s, dt) {
  e.clock += dt;
  e.flash = Math.max(0, e.flash - dt);
  const p = s.p,
    t = e.clock,
    f = e.fly;
  if (e.state === 'hurt') {
    if (t > 0.16) phase(e, 'hunt');
    return;
  }
  if (e.state === 'hunt') {
    e.dir = Math.sign(p.x - e.x) || e.dir;
    e.delay -= dt;
    const dx = near(e.x, p.x),
      old = Math.round(e.x);
    if (f) {
      e.y = towards(e.y, 75 + 7 * Math.sin(s.time * 3.4), dt * 95);
      if (dx < 75 || dx > 110) e.x += e.dir * (dx < 75 ? -1 : 1) * dt * 51;
    } else if (dx > 39) e.x += e.dir * dt * (s.wave === 3 ? 64 : 54);
    e.x = clamp(e.x, 22, s.width - 22);
    if (!f) {
      e.moving = dx > 39;
      e.stride = (e.stride + Math.abs(Math.round(e.x) - old)) % 32;
    }
    if (e.delay <= 0 && dx < (f ? 146 : 87) && (!f || e.y < 86)) {
      phase(e, 'aim');
      e.sx = e.x;
      e.sy = e.y;
      e.tx = clamp(p.x + e.dir * (f ? 17 : 24), 20, s.width - 20);
      e.ty = f ? clamp(p.y - 16, 51, 130) : 130;
    }
  } else if (e.state === 'aim') {
    const duration = f ? 0.66 : 0.48;
    if (f) e.y = e.sy - 9 * Math.min(t / 0.29, 1);
    if (t >= duration) {
      phase(e, 'strike');
      e.sy = e.y;
    }
  } else if (e.state === 'strike') {
    const u = Math.min(1, t / (f ? 0.34 : 0.31));
    e.x = e.sx + (e.tx - e.sx) * u;
    e.y = e.sy + (e.ty - e.sy) * u - (f ? 0 : Math.sin(Math.PI * u) * 14);
    if (u === 1) phase(e, 'rest');
  } else if (t > (f ? 0.53 : 0.44)) {
    e.delay = f ? 0.86 : 0.24;
    phase(e, 'hunt');
  }
}
export function frameFoe(e) {
  const pose = (start, count, duration) =>
    start + Math.min(count - 1, Math.floor((e.clock * count) / duration));
  if (!e.fly) {
    if (e.state === 'aim') return pose(32, 12, 0.48);
    if (e.state === 'strike') return pose(44, 16, 0.31);
    if (e.state === 'rest') return pose(60, 8, 0.44);
    if (e.state === 'hurt') return pose(68, 4, 0.16);
    return e.moving ? e.stride : 72 + (Math.floor(e.clock * 10) % 8);
  }
  if (e.state === 'hurt') return pose(60, 4, 4 / 24);
  if (e.state === 'aim') return pose(44, 8, 0.66);
  if (e.state === 'strike') return pose(52, 8, 0.34);
  return 32 + (Math.floor(e.clock * 26) % 12);
}
// The last drawn nock is the origin of the shot. Quantize only the atlas row.
export function sight(p, target, root) {
  const dir = target ? Math.sign(target.x - p.x) || p.dir : p.dir;
  let angle = 0,
    x,
    y;
  for (let i = 0; i < 4; i++) {
    const inclination = Math.abs(Math.sin(angle));
    x = p.x + dir * (root - 2 + Math.round(6 * inclination));
    y = p.y - 34 + Math.round(3 * inclination);
    angle = target ? Math.atan2(target.y - y, Math.max(0, (target.x - x) * dir)) : 0;
  }
  return { x, y, angle, dir, row: 18 + Math.round((angle * 36) / Math.PI) };
}
function start(s, key) {
  const p = s.p;
  if (key === 'x') {
    key = chain[s.chain];
    s.chain = (s.chain + 1) % 3;
  } else s.chain = 0;
  s.wait = 0;
  if (key === 'raio') s.dash = 1.65;
  s.move = { key, f: 0, age: 0, id: ++s.serial, cell: actions[key][0], travel: 0, dir: p.dir };
  p.vx = 0;
  p.request = null;
}
function hurt(s, e, id, damage, dir, emit) {
  if (e.serial === id || !e.hp) return;
  e.serial = id;
  e.hp = Math.max(0, e.hp - damage);
  e.flash = 0.1;
  e.delay = 0.36;
  e.x = clamp(e.x + dir * 7, 21, s.width - 21);
  phase(e, 'hurt');
  if (!e.fly) e.y = 130;
  s.fx.push({ x: e.x, y: e.y, t: 0, burst: !e.hp, fly: e.fly });
  s.pause = e.hp ? 0.035 : 0.06;
  if (!e.hp) s.kills++;
  emit(e.hp ? 'hit' : 'break');
}
function swing(s, dt, times, emit) {
  const m = s.move,
    p = s.p,
    [base, n] = actions[m.key];
  m.age += dt;
  while (m.age + 1e-10 >= times[base + m.f][0] / 60) {
    m.age -= times[base + m.f][0] / 60;
    if (++m.f === n) {
      s.move = null;
      s.wait = 0.48;
      return;
    }
    m.cell = base + m.f;
  }
  const [_, root, alt, shift] = times[m.cell];
  p.x = clamp(p.x + (shift - m.travel) * m.dir, 20, s.width - 20);
  m.travel = shift;
  m.alt = alt;
  m.root = root;
  const f = m.f,
    k = m.key;
  if (k === 'arco' && (f < 22 || (f === 22 && m.last !== 22))) {
    if (!m.target?.hp) m.target = s.foes.find((e) => e.hp && e.fly) || s.foes.find((e) => e.hp);
    m.sight = sight(p, m.target, f === 22 ? times[base + 21][1] : root);
    p.dir = m.dir = m.sight.dir;
  }
  if (m.last !== f) {
    m.last = f;
    if (k === 'arco' && f === 22) {
      const { x, y, angle } = m.sight;
      const offset = Math.min(26, m.target ? Math.hypot(m.target.x - x, m.target.y - y) : 26);
      const vx = m.dir * Math.cos(angle),
        vy = Math.sin(angle);
      s.shots.push({ x: x + offset * vx, y: y + offset * vy, dx: 420 * vx, dy: 420 * vy, id: m.id });
      emit('swing');
    }
    if (k === 'raio' && f === 9) emit('dash');
    if (k !== 'arco' && k !== 'raio' && f === 6) emit('swing');
    if (k === 'queda' && f === 22) emit('heavy');
  }
  for (const e of s.foes) {
    const dx = (e.x - p.x) * m.dir - root,
      dy = p.y - alt - e.y;
    let hit = false,
      dmg = 2;
    if (k === 'ponta') hit = f >= 7 && f <= 10 && dx >= -7 && dx <= 48 && near(dy, 20) < 18;
    if (k === 'volta') hit = f >= 6 && f <= 10 && dx >= -13 && dx <= 47 && near(dy, 25) < 27;
    if (k === 'baixa') {
      hit = f >= 6 && f <= 11 && Math.abs(dx) < 47 && near(dy, 9) < 16;
      dmg = 3;
    }
    if (k === 'giro') {
      hit = f >= 6 && f <= 19 && Math.abs(dx) < 51 && near(dy, 20) < 25;
      dmg = 3;
    }
    if (k === 'queda') {
      hit = ((f >= 6 && f <= 12) || (f >= 19 && f <= 24)) && dx >= -13 && dx <= 48 && near(dy, 24) < 33;
      dmg = 4;
    }
    if (k === 'raio') {
      hit = f >= 10 && f <= 17 && dx >= -22 && dx <= 34 && near(dy, 18) < 23;
      dmg = 4;
    }
    if (hit) hurt(s, e, m.id, dmg, Math.sign(e.x - p.x) || m.dir, emit);
  }
}
const idle = { press: () => false, down: () => false, axis: 0 };
export function tick(s, dt, i, times, emit = () => {}) {
  s.time += dt;
  if (s.result) return;
  if (s.pause > 0) {
    s.pause -= dt;
    return;
  }
  const p = s.p;
  for (const k of ['stun', 'immune', 'dash', 'wait']) s[k] = Math.max(0, s[k] - dt);
  if (!s.wait && !s.move) s.chain = 0;
  for (const a of s.fx) a.t += dt;
  s.fx = s.fx.filter((a) => a.t < (a.burst ? 0.42 : 0.19));
  const roll = i.down('guard') && i.press('dash');
  const request = i.press('x')
    ? i.down('down')
      ? 'baixa'
      : i.down('up')
        ? 'queda'
        : 'x'
    : i.press('y')
      ? 'arco'
      : i.press('aim')
        ? 'giro'
        : i.press('dash') && !roll && !s.dash
          ? 'raio'
          : null;
  if (request) s.buffer = { key: request, until: s.time + 0.32 };
  if (s.buffer?.until < s.time) s.buffer = null;
  if (!s.move && !s.stun && s.buffer && ['ground', 'land'].includes(p.phase)) {
    if (Math.abs(i.axis) > 0.2) p.dir = Math.sign(i.axis);
    if (s.buffer.key === 'arco') {
      const target = s.foes.find((e) => e.hp && e.fly) || s.foes.find((e) => e.hp);
      if (target) p.dir = Math.sign(target.x - p.x) || p.dir;
    }
    start(s, s.buffer.key);
    s.buffer = null;
  }
  if (s.move) swing(s, dt, times, emit);
  else
    advance(
      p,
      dt,
      s.stun ? idle : { axis: i.axis, down: i.down, press: (k) => (k === 'dash' ? roll : i.press(k)) },
      emit,
      flat
    );
  p.x = clamp(p.x, 20, s.width - 20);
  for (const e of s.foes) if (e.hp) enemy(e, s, dt);
  s.shots = s.shots.filter((a) => {
    a.x += a.dx * dt;
    a.y += a.dy * dt;
    const victim = s.foes.find((e) => e.hp && near(a.x, e.x) < 15 && near(a.y, e.y) < 16);
    if (victim) hurt(s, victim, a.id, 3, Math.sign(a.dx), emit);
    return !victim && a.x >= 0 && a.x <= s.width && a.y > 0 && a.y <= ground;
  });
  const m = s.move;
  const evade =
    (m?.key === 'raio' && m.f >= 9 && m.f <= 18) || (p.action === 'Mortal' && p.phase === 'air');
  for (const e of s.foes) {
    if (!e.hp || e.state !== 'strike' || evade || s.immune) continue;
    if (near(e.x, p.x) < 23 && near(e.y, p.y - 18 - (m?.alt || 0)) < 24) {
      s.life--;
      s.immune = 1.05;
      s.stun = 0.15;
      s.move = null;
      s.buffer = null;
      s.chain = 0;
      p.x = clamp(p.x + e.dir * 11, 20, s.width - 20);
      s.fx.push({ x: p.x, y: p.y - 20, t: 0 });
      emit('damage');
      if (!s.life) s.result = 'Derrota';
    }
  }
  if (!s.result && s.foes.every((e) => !e.hp)) {
    s.clear = (s.clear || 0) + dt;
    if (s.clear > 0.85) {
      if (s.wave === 3) s.result = 'Cais protegido';
      else {
        s.wave++;
        wave(s);
        s.clear = 0;
      }
      emit('ok');
    }
  }
}
