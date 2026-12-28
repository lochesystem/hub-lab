// World units are native pixels. Integrate at the Hub's 120 Hz, sample art at 60 Hz.
export const width = 1080,
  ground = 144;
export const decks = [
  [214, 118, 76],
  [334, 89, 76],
  [512, 83, 80],
  [654, 116, 74],
  [788, 87, 76],
  [912, 58, 78],
];
export const bells = [
  [160, 117],
  [371, 66],
  [551, 60],
  [692, 93],
  [950, 35],
];
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export function initial() {
  return {
    x: 86,
    y: ground,
    vx: 0,
    vy: 0,
    dir: 1,
    phase: 'ground',
    action: 'Idle',
    timer: 0,
    time: 0,
    base: ground,
    dist: 0,

    boost: false,
    request: null,
    grace: 0,
    mask: 0,
    trace: [],
    rollTick: 0,
    ring: null,
  };
}
const gravity = 936;
const standardDecks = decks,
  standardBells = bells;
function moveToward(v, target, amount) {
  return v + clamp(target - v, -amount, amount);
}
export function advance(p, dt, i, emit = () => {}, terrain = null) {
  const decks = terrain?.platforms ?? standardDecks,
    bells = terrain?.targets ?? standardBells;
  p.time += dt;
  p.timer += dt;
  const axis = Math.abs(i.axis) > 0.12 ? i.axis : 0;
  const walking = i.down('guard') || Math.abs(axis) < 0.64;
  const speed = walking ? 30 : 150;
  const want = i.press('dash') ? 'Mortal' : i.press('jump') ? 'Salto' : null;
  if (want) p.request = { kind: want, until: p.time + 0.13 };
  if (p.request?.until < p.time) p.request = null;
  if (p.phase === 'ground' || p.phase === 'land') {
    if (p.phase === 'land' && p.timer >= (axis ? 0.085 : 0.35)) {
      p.phase = 'ground';
      p.timer = 0;
      p.action = 'Idle';
    }
    if (p.request && (p.phase === 'ground' || p.timer >= 0.065)) {
      if (i.down('down') && p.base < ground && p.request.kind === 'Salto') {
        p.y += 1;
        p.phase = 'air';
        p.action = 'Salto';
        p.timer = 0.32;
        p.grace = 0;
        p.vy = 40;
      } else {
        p.phase = 'prep';
        p.rollTick = 0;
        p.action = p.request.kind;
        p.timer = 0;
        p.boost = false;
        p.trace = [];
        if (axis) p.dir = Math.sign(axis);
      }
      p.request = null;
    }
  }
  if (p.phase === 'air' && p.request && p.grace > 0) {
    p.rollTick = 0;
    p.action = p.request.kind;
    p.vy = p.action === 'Mortal' ? -312 : -281;
    p.timer = 0;
    p.request = null;
    p.grace = 0;
    emit('jump');
  }
  if (p.phase === 'prep' && p.timer >= 0.083) {
    p.phase = 'air';
    p.timer = 0;
    p.vy = p.action === 'Mortal' ? -312 : -281;
    p.grace = 0;
    emit('jump');
  }
  if (
    p.phase === 'air' &&
    p.request?.kind === 'Salto' &&
    p.action === 'Salto' &&
    p.timer >= 0.08 &&
    !p.boost
  ) {
    p.action = 'Duplo';
    p.boost = true;
    p.grace = 0;
    p.request = null;
    p.timer = 0;
    p.vy = -274;
    p.ring = { x: p.x, y: p.y, time: p.time };
    emit('double');
  }
  const grounded = p.phase !== 'air';
  if (grounded && axis && p.phase === 'ground') p.dir = Math.sign(axis);
  const v = axis ? Math.sign(axis) * speed : 0;
  p.vx = moveToward(p.vx, v, dt * (grounded ? 1420 : 840));
  const old = p.x;
  p.x = clamp(p.x + p.vx * dt, 19, width - 19);
  if (old === p.x) p.vx = 0;
  if (p.phase === 'ground') {
    const mode = Math.abs(p.vx) > 58 ? 'Correr' : Math.abs(p.vx) > 1 ? 'Andar' : 'Idle';
    if (mode !== p.action) {
      p.action = mode;
      p.dist = 0;
      p.timer = 0;
    }
    if (mode !== 'Idle') {
      let period = mode === 'Andar' ? 16 : 40;
      let prev = Math.floor(p.dist / period);
      p.dist += Math.abs(p.x - old);
      if (Math.floor(p.dist / period) !== prev) emit('step');
    }
  }
  if (
    grounded &&
    p.base < ground &&
    !decks.some(([x, y, w]) => y === p.base && p.x >= x - 2 && p.x <= x + w + 2)
  ) {
    if (p.phase !== 'prep') {
      p.phase = 'air';
      p.grace = 0.09;
      p.timer = 0.32;
      p.action = 'Salto';
      p.boost = false;
      p.vy = 0;
    }
  }
  if (p.phase === 'air') {
    p.grace -= dt;
    let before = p.y;
    p.y += p.vy * dt + (gravity * dt * dt) / 2;
    p.vy += gravity * dt;
    if (p.vy > 0) {
      let floor = ground;
      for (const [x, y, w] of decks)
        if (p.x >= x - 2 && p.x <= x + w + 2 && before <= y && p.y >= y) floor = Math.min(floor, y);
      if (p.y >= floor) {
        p.base = p.y = floor;
        p.vy = 0;
        p.phase = 'land';
        p.timer = 0;
        p.boost = false;
        emit('land');
      }
    }
  }
  if (p.phase === 'air' && (!p.trace.length || p.time - p.trace.at(-1).t >= 0.024))
    p.trace.push({ x: p.x, y: p.y - 24, t: p.time });
  p.trace = p.trace.filter((a) => p.time - a.t < 1.3);
  // Keep the last rotation readable even on a high landing.
  if (p.action === 'Mortal' && p.phase === 'air' && p.vy > 0) {
    let tick = p.rollTick;
    const top = p.base - 52;
    for (const [x, y, w] of decks) {
      if (y <= top || y >= p.base || p.y > y || p.x < x - 2 || p.x > x + w + 2) continue;
      const fraction = clamp((p.y - top) / (y - top), 0, 1);
      tick = Math.max(tick, 32 + 19 * Math.sqrt(fraction));
    }
    p.rollTick = tick;
  }
  bells.forEach(([x, y], n) => {
    if (!(p.mask & (1 << n)) && Math.abs(x - p.x) < 13 && y >= p.y - 46 && y <= p.y + 2) {
      p.mask |= 1 << n;
      emit(p.mask === 31 ? 'complete' : 'bell');
    }
  });
}
export function sample(p, art) {
  if (p.action === 'Andar' || p.action === 'Correr') {
    const run = p.action === 'Correr',
      f = Math.floor(p.dist / (run ? 5 : 2)) % 16;
    return {
      sheet: 'Passada',
      id: f + (run ? 16 : 0),
      frame: f + 1,
      h: 64,
      ax: 39,
      ay: 56,
      dx: 0,
      center: [39, 32],
    };
  }
  const list = art.groups[p.action],
    end = list.at(-1).tick + list.at(-1).duration,
    land = end - 21;
  let tick = p.timer * 60;
  if (p.action === 'Idle') tick %= end;
  else if (p.phase === 'prep') tick = Math.min(11, p.timer * 144);
  else if (p.phase === 'land') tick = land + Math.min(20, tick);
  else if (p.action === 'Duplo') tick = 37 + clamp(tick, 0, 31);
  else tick = 12 + clamp(tick, 0, land - 13);
  if (p.phase === 'air' && p.action === 'Mortal') tick = Math.max(tick, p.rollTick);
  const q = list.findLast((a) => a.tick <= tick) || list[0];
  return {
    sheet: 'Iara',
    id: q.index,
    frame: q.frame + 1,
    h: 80,
    ax: 40,
    ay: 64,
    dx: q.air ? 3 : 0,
    center: q.center,
  };
}
