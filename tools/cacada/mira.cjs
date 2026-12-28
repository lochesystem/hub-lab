const { execFileSync: exec } = require('child_process');
const colors = {
  k: '21172f',
  v: '3e2852',
  p: '674476',
  b: '763448',
  r: 'bc412d',
  o: 'f76b29',
  y: 'ffbb49',
  s: 'de7555',
  a: 'ffb879',
  w: 'fff0be',
  d: '18435d',
  t: '087980',
  j: '12b9a6',
  m: '82f4ce',
  h: '9fb2cd',
  l: 'fafff2',
};
const W = 192,
  H = 160;
let cells = [],
  a;
function start() {
  a = Array.from({ length: H }, () => Array(W).fill('.'));
  cells.push(a);
}
function dot(c, x, y) {
  if (!Number.isInteger(x + y) || x < 0 || y < 0 || x >= W || y >= H) throw Error([x, y]);
  a[y][x] = c;
}
function stamp(x, y, t) {
  t.split('/').forEach((row, j) =>
    [...row].forEach((c, i) => {
      if (c != '.') dot(c, x + i, y + j);
    })
  );
}
function line(c, x, y, u, v) {
  let n = Math.max(Math.abs(x - u), Math.abs(y - v));
  for (let i = 0; i <= n; i++)
    dot(c, Math.round(x + ((u - x) * i) / (n || 1)), Math.round(y + ((v - y) * i) / (n || 1)));
}
function shape(c, ...q) {
  let ps = [];
  for (let i = 0; i < q.length; i += 2) ps.push(q.slice(i, i + 2));
  for (let j = 0; j < H; j++) {
    let hits = [];
    ps.forEach(([x, y], i) => {
      let [u, v] = ps[(i + 1) % ps.length];
      if ((y <= j && v > j) || (v <= j && y > j)) hits.push(x + ((j - y) * (u - x)) / (v - y));
    });
    hits.sort((x, y) => x - y);
    for (let i = 0; i < hits.length; i += 2) line(c, Math.round(hits[i]), j, Math.round(hits[i + 1]), j);
  }
  ps.forEach((p, i) => line(c, ...p, ...ps[(i + 1) % ps.length]));
}
Object.assign(colors, {
  n: '130f26',
  i: '334065',
  e: 'a45a51',
  q: 'f98d39',
  c: 'dd9360',
  g: 'ffdd78',
  z: '24607a',
  f: '89a3bf',
});
const boots = [
  ['.kbbbk/.kbrbk/.kbrrbk/.kbrecck/..kkkkkkk', -3, -1],
  ['.kbbbk/.kbrbk/.kbbrrecck/.kkkbbkkk/...kkk', -3, -1],
  ['kbbbk/kbrbk/.kbrbk/..kbrbk/...kbek/....kk', -2, -1],
  ['kbbk/kbrbk/.kbrk/.kbrk/..kbek/...kk', -2, -1],
  ['.kkbk/kbrbk/kbrk/kbbk/kbek/.kk', -2, -2],
  ['...kk/..kbbk/.krrbk/kbrkk/kbek/kk', -3, -2],
];
const face =
  '....kkkkk/..kroqqoork/.krooyyooork/kbroooorrrok/krrrorraaaak/kbrrrasbwsk/.kbrsasakwak/.kbbsssakak/..kbbsaawwk/...kbbsaaak/....ksbbkk/....kask';
const shadow = {
  a: 's',
  w: 'a',
  s: 'e',
  b: 'v',
  e: 'b',
  r: 'b',
  c: 'r',
  y: 'e',
  p: 'i',
  v: 'k',
  g: 'c',
  k: 'n',
  q: 'b',
  o: 'r',
  m: 'j',
};
const X = 96,
  round = Math.round,
  G = 122;
function tint(t, far) {
  return far ? [...t].map((c) => shadow[c] || c).join('') : t;
}
function strip(c, x, y, u, v, r, s) {
  let dx = u - x,
    dy = v - y,
    len = Math.hypot(dx, dy) || 1;
  const off = (n, b) => Math.round((n * b) / len);
  let m = off(dy, r),
    n = off(-dx, r),
    i = off(dy, s),
    j = off(-dx, s);
  shape(c, x - m, y - n, x + m, y + n, u + i, v + j, u - i, v - j);
}

function pose({ lean, depth, near, rear, left, right, fall, length, blink = false, fast = true }) {
  let hip = G - 3 - height - alt,
    sy = hip - depth,
    sx = X + lean;
  function leg(far) {
    let [k, ky, b, bz, t] = far ? rear : near,
      y = hip + ky,
      z = hip + bz,
      x = X + k,
      u = X + b;
    let [p, q, d, m, l] = ['k', 'v', 'p', 'b', 'r'].map((c) => tint(c, far));
    strip(p, X, hip, x, y, 4, 3);
    strip(q, X, hip, x, y, 3, 2);
    strip(d, X + 1, hip - 1, x + 1, y - 1, 1, 1);
    if (!far) line('p', X, hip - 1, x, y - 1);
    strip(p, x, y, u, z, 3, 2);
    strip(m, x, y + 1, u, z, 2, 1);
    line(l, x + 1, y + 1, u, z - 1);
    if (!far) line('e', x + 1, y + 2, Math.round((x + u) / 2) + 1, Math.round((y + z) / 2));
    stamp(x - 2, y - 2, tint('.pppv/vvvpk/vbbbk/.yrb', far));
    let [s, dx, dy] = boots[t];
    stamp(u + dx, z + dy, tint(s, far));
    if (yaw < 0) flip(u, 6, z - 2, z + 4);
  }
  function arm(far) {
    let [a, b, c, d] = far ? right : left;
    let x = sx + round((far ? 2 : -2) * yaw),
      y = sy + 1;
    let e = x + a,
      v = y + b,
      h = x + c,
      w = y + d;
    for (let [col, r] of [
      ['k', 2],
      ['s', 1],
    ]) {
      strip(tint(col, far), x, y, e, v, r, r);
      strip(tint(col == 's' ? 'v' : 'k', far), e, v, h, w, r, r);
    }
    line(tint('a', far), x, y - 1, e, v - 1);
    line(tint('p', far), e, v - 1, h, w - 1);
    weapon(far, h, w, x, y, e, v);
    stamp(x - 2, y - 2, tint('.ggyk/ywaak/baask/.ssb', far));
  }
  start();
  leg(true);
  start();
  arm(true);
  start();
  leg(false);
  start();
  start();
  let tail = hip + Math.round(fall * 0.78);
  let endx = X - fabric;
  shape('d', X - 3, hip - 4, X + 4, hip - 1, X - 3, hip + 4, endx - 2, tail + 3, endx + 4, tail - 2);
  shape('t', X - 3, hip - 3, X + 2, hip, X - 6, hip + 2, endx - 2, tail + 2, endx + 3, tail - 2);
  line('j', X - 4, hip - 3, endx + 1, tail - 1);
  line('m', endx - 2, tail + 2, endx + 2, tail + 1);
  if (cloth < 0) flip(X, 28, hip - 24, hip + 24);
  start();
  shape('k', sx - 5, sy - 1, sx + 3, sy - 1, sx + 5, sy + 3, X + 4, hip - 1, X - 5, hip - 1);
  shape('d', sx - 4, sy, sx + 3, sy, X + 3, hip - 2, X - 4, hip - 2);
  shape('t', sx - 2, sy, sx + 3, sy, sx + 4, sy + 3, X + 2, hip - 3, X - 2, hip - 3);
  line('j', sx + 3, sy + 2, X + 1, hip - 4);
  line('m', sx + 2, sy + 2, sx + 3, sy + 3);
  stamp(X - 5, hip - 3, 'kbbbbbyygk/krbbbbbybk/.kkyykkk');
  start();
  let x = sx - 4 + Math.round(lean * 0.32),
    y = sy - 11;
  let tip = x - length;

  // Hand-shaped sections keep thickness as the ponytail changes direction.
  let m = round(fall * 0.35),
    q = round(fall * 0.82),
    u = x - round(length * 0.62);
  shape(
    'k',
    x,
    y + 1,
    x - 5,
    y - 2,
    u,
    y + m - 3,
    tip + 3,
    y + q - 1,
    tip - 1,
    y + fall - 1,
    tip + 3,
    y + q + 4,
    u,
    y + m + 5,
    x - 5,
    y + 5,
    x,
    y + 4
  );
  shape(
    'b',
    x - 1,
    y + 2,
    x - 5,
    y - 1,
    u,
    y + m - 2,
    tip + 3,
    y + q,
    tip + 1,
    y + fall,
    tip + 4,
    y + q + 3,
    u,
    y + m + 4,
    x - 5,
    y + 4
  );
  shape('r', x - 2, y + 2, x - 5, y - 1, u, y + m - 1, tip + 3, y + q + 1, u, y + m + 2, x - 6, y + 2);
  line('o', x - 5, y, u, y + m);
  line('q', u, y + m, tip + 5, y + q);
  line('o', x - 6, y + 1, u, y + m + 1);
  dot('y', x - 7, y + m);
  if (hair < 0) flip(x + 5, 39, y - 14, y + 24);
  start();
  stamp(
    x,
    y,
    back
      ? '....kkkkk/..kroqqoork/.kroyyyooork/kbroooooorok/krrroororrk/kbrrorrrorbk/.kbrrrorrrk/.kbbrbrrrbk/..kbbbbbbk/...kbbvbk/....ksbbkk/....kask'
      : blink
        ? face.replace('sasakwak', 'sasaaaak').replace('sssakak', 'ssskkkk')
        : face
  );
  if (yaw < 0) flip(x + 5, 8, y, y + 11);
  stamp(yaw < 0 ? x + 10 : x - 2, y, '.yg/gyk/byk');
  stamp(sx - 4, sy - 2, '..dttjjjmj/dtmmjjttdd/.ttttddd');
  start();
  arm(false);
  return { hip, sy, sx, x, y };
}
const fs = require('fs'),
  cos = (x) => Math.cos((x * Math.PI) / 180),
  sin = (x) => Math.sin((x * Math.PI) / 180),
  V = (x, y, r, t) => [round(x + r * cos(t)), round(y + r * sin(t))];
let yaw, back, height, alt, hair, cloth, fabric, A, B, arms, name, f, root, bow;
function flip(x, r, b, e) {
  for (let j = b; j <= e; j++) a[j].splice(x - r, 2 * r + 1, ...a[j].slice(x - r, x + r + 1).reverse());
}
function weapon(far, h, w, x, y, e, v) {
  let [ang, len] = far ? B : A,
    tip = V(h, w, len, ang),
    p = (r, k) => V(...V(h, w, r, ang), k, ang + 90);
  arms[+far] = { shoulder: [x, y], elbow: [e, v], hand: [h, w], tip, ang, len };
  if (len > 0) {
    let c = far ? 'y' : 'm',
      d = far ? 'r' : 'z';
    line('k', ...p(-5, 0), ...p(4, 0));
    stamp(...p(-5, 0), 'yg/bk');
    shape('k', ...p(3, -2), ...tip, ...p(3, 2));
    shape(d, ...p(3, -1), ...p(len - 1, 0), ...p(4, 1));
    line(c, ...p(4, -1), ...tip);
    line('l', ...p(5, 0), ...p(len - 2, 0));
    line('b', ...p(3, -3), ...p(3, 3));
    line('g', ...p(3, -2), ...p(3, 2));
  }
  let fist = cos(ang) < 0 ? '.kkk./kaawk/ksyak/kbssk/.kkk.' : '.kkk./kwaak/kaysk/kssbk/.kkk.';
  if (len) {
    fist = '.kkk./kwwak/kasak/kbbvk/.kkk.';
    stamp(h - 2, w - 2, tint(fist, far));
    let [px, py] = p(-1, 0);
    dot(far ? 'w' : 'w', px, py);
    dot('s', ...p(-2, 0));
  } else stamp(h - 2, w - 2, tint(fist, far));
}
// index, pelvis offset, stance, lean, near upper/forearm/blade, far upper/forearm/blade, cloth drop, hair length
let g = [0, 16, 3, 134, 62, 159, 23, -51, 119, 7, 17];
let seq = {
  arco: [
    [0, ...g],
    [3, -1, 15, 2, 123, 55, 106, 68, -12, 45, 8, 16],
    [5, -2, 14, 0, 131, 24, 71, 97, 26, 103, 10, 14],
    [7, -2, 14, 1, 135, 16, 71, 81, 15, 85, 9, 15],
    [10, 0, 16, 3, 81, -17, 12, 47, 16, 37, 5, 17],
    [12, 1, 17, 2, 46, -58, -12, 14, -14, 0, 4, 19],
    [15, 0, 17, 0, 94, -95, -37, 1, -23, -11, 6, 18],
    [18, -1, 17, -1, 153, -50, -19, 3, -7, -2, 8, 16],
    [21, -1, 17, -1, 187, -29, -19, 3, -7, -2, 3, 21],
    [22, -2, 17, -2, 209, -73, -96, -7, -10, -6, -1, 23],
    [24, -2, 16, -2, 193, -91, -115, 6, -9, 0, 0, 23],
    [27, 0, 15, 2, 149, 2, 72, 46, 5, 29, 5, 19],
    [29, 0, 15, 3, 122, 38, 101, 63, -18, 17, 10, 16],
    [31, ...g],
  ],
};
const guard = [0, 159, 119];
const grips = {
  arco: [guard, [5, 122, 114], [29, 132, 96], [31, 159, 119]],
};
function at(keys) {
  let i = keys.findIndex((x) => x[0] >= f),
    b = keys[i],
    a = keys[i - 1] || b;
  return b.slice(1).map((v, k) => round(a[k + 1] + ((v - a[k + 1]) * (f - a[0])) / (b[0] - a[0] || 1)));
}
function draw(angle) {
  let [dx, h, lean, u, v, r, j, k, l, fall, length] = at(seq[name]);
  root = dx;
  height = h;
  alt = 0;
  hair = cloth = 1;
  fabric = 14;
  yaw = 1;
  back = false;
  let xa = -11 - dx,
    xb = 11 - dx,
    ya = h,
    yb = h,
    sign = 1;
  let len = 14,
    len2 = 13;
  bow = name == 'arco' && f >= 6 && f <= 29;
  if (name == 'arco')
    len = len2 = at([
      [0, 14],
      [4, 12],
      [6, 0],
      [29, 0],
      [31, 14],
    ])[0];
  [r, l] = at(grips[name]);
  A = [r, len];
  B = [l, len2];
  arms = [];
  function limb(a, b) {
    let [x, y] = V(0, 0, 8, a);
    return [x, y, ...V(x, y, 8, b)];
  }
  function knee(x, y) {
    let d = Math.hypot(x, y),
      t = (sign * Math.sqrt(Math.max(2, 113 - (d * d) / 4))) / d;
    return [round(x / 2 + t * y), Math.min(height + alt - 1, round(y / 2 - t * x)), x, y, 0];
  }
  let left = limb(u, v),
    right = limb(j, k);

  const mix = Math.min(1, (f - 6) / 6, (29 - f) / 5);
  const theta = angle * mix,
    cx = cos(theta),
    dy = sin(theta);
  const along = (x, y, t, r = 0) => [round(x + t * cx - r * dy), round(y + t * dy + r * cx)];
  const blend = (a, b) => a.map((v, i) => round(v * (1 - mix) + b[i] * mix));
  // Pull the head clear of the string at steep angles.
  lean -= round(3 * Math.pow(Math.abs(dy), 4) * mix);
  const depth = round(Math.sqrt(135 - lean * lean));
  const nx = -2 + round(Math.abs(dy) * 6),
    ny = -34 + round(Math.abs(dy) * 3);
  const baseY = -2 - height - depth;
  const reach = round(19 - 6 * Math.abs(dy));
  const [bx, by] = along(nx, ny, reach);
  const ex = bx - lean - 2,
    ey = by - baseY;
  right = blend(right, [round(ex * 0.5 - dy), round(ey * 0.5 + cx), ex, ey]);
  const pull = at([
    [6, 9],
    [12, 9],
    [14, 7],
    [17, 3],
    [20, 0],
    [21, 0],
    [22, -4],
    [24, -3],
    [29, 0],
  ])[0];
  const [ax, ay] = along(nx - lean + 2, ny - baseY, pull);
  let [el, ev] = along(
    ax,
    ay,
    -8,
    at([
      [6, 6],
      [14, 5],
      [18, 2],
      [21, 0],
      [22, 2],
      [29, 6],
    ])[0]
  );
  const distance = Math.hypot(el, ev);
  if (distance > 9) {
    el = round((el * 9) / distance);
    ev = round((ev * 9) / distance);
  }
  left = blend(left, [el, ev, ax, ay]);
  pose({ lean, depth, near: knee(xa, ya), rear: knee(xb, yb), left, right, fall, length });
  const [x, y] = arms[1].hand;
  let R = Math.min(19, (f - 5) * 4, (30 - f) * 5);
  const n = f < 12 || f > 21 ? along(x, y, f == 22 ? -3 : -6) : arms[0].hand;
  a = cells[1];
  for (let sign of [-1, 1]) {
    const q = along(x, y, -6, sign * R);
    line('h', ...q, ...n);
    let prev = [x, y];
    for (let [rx, ry] of [
      [2, 0.27],
      [1, 0.54],
      [-5, 0.88],
      [-6, 1],
    ]) {
      let point = along(x, y, rx, sign * ry * R);
      for (let o of [-1, 1, 0]) line(o ? 'k' : 'y', ...along(...prev, o), ...along(...point, o));
      prev = point;
    }
    stamp(q[0] - 1, q[1] - 1, 'yg/wy');
  }
  stamp(x - 2, y - 2, '.kkk./kaask/ksybk/kbbbk/.kkk.');
  start();
  const [tx, ty] = along(x, y, 8);
  if (f >= 12 && f <= 21) {
    line('w', ...n, tx, ty);
    shape('g', ...along(tx, ty, -3, 2), ...along(tx, ty, 1), ...along(tx, ty, -3, -2));
    line('l', ...along(tx, ty, -2), tx, ty);
  }
  if (f >= 17 && f <= 21) {
    let r = f - 16;
    line('y', tx - r, ty, tx + r, ty);
    line('g', tx, ty - r, tx, ty + r);
    line('l', tx - 1, ty, tx + 1, ty);
  }
  if (f >= 22 && f <= 26) {
    const t = f - 22;
    for (let s of [-1, 1]) {
      line('o', ...along(x, y, 6 + t * 4, s * (2 + t * 2)), ...along(x, y, 2 + t * 4, s * (7 + t * 2)));
      line('y', ...along(x, y, 6 + t * 4, s * (2 + t * 2)), ...along(x, y, 5 + t * 4, s * (4 + t * 2)));
      for (let j = 0; j < 4; j++)
        line(
          j % 2 ? 'g' : 'w',
          ...along(tx, ty, t * (j + 1), s * (4 + j * 3 + t)),
          ...along(tx, ty, t * (j + 1) + 4 - t, s * (5 + j * 3 + t))
        );
    }
  }
  return [0, 1, 2, 4, 5, 6, 7, 8, 9];
}
name = 'arco';
const buf = Buffer.alloc(96 * 96 * 4 * 24 * 37);
for (let slot = 0; slot < 37; slot++)
  for (f = 6; f <= 29; f++) {
    cells = [];
    const order = draw(slot * 5 - 90),
      id = slot * 24 + f - 6;
    for (const i of order)
      cells[i].forEach((row, y) =>
        row.forEach((v, x) => {
          if (v == '.') return;
          const u = x - X + 44,
            b = y - G + 76;
          if (u < 1 || u >= 95 || b < 1 || b >= 95) throw Error([slot, f, u, b]);
          buf.writeUInt32BE(
            parseInt(colors[v] + 'ff', 16),
            4 * ((Math.floor(id / 24) * 96 + b) * 2304 + (id % 24) * 96 + u)
          );
        })
      );
  }
exec(
  'ffmpeg',
  [
    '-y',
    '-loglevel',
    'error',
    '-f',
    'rawvideo',
    '-pix_fmt',
    'rgba',
    '-s',
    '2304x3552',
    '-i',
    '-',
    '-frames:v',
    '1',
    'experiments/cacada/mira.png',
  ],
  { input: buf }
);

// Pares de adagas • recolher, cruzar e abrir depois do contato.
const defense = Buffer.alloc(96 * 96 * 4 * 12);
const poses = [
  [16, 3, 134, 62, 159, 23, -51, 119, 7, 17],
  [15, 3, 116, 30, 177, 28, -62, 126, 6, 17],
  [14, 2, 88, -12, 214, 32, -68, 156, 5, 18],
  [14, 2, 62, -37, 251, 37, -70, 207, 4, 19],
  [14, 3, 45, -56, 287, 18, -33, 223, 3, 20],
  [14, 3, 40, -59, 298, 16, -28, 227, 2, 21],
  [13, 2, 44, -61, 302, 17, -26, 228, 1, 21],
  [13, 1, 49, -63, 305, 19, -28, 230, 0, 22],
  [14, 3, 35, -55, 311, 17, -30, 222, 2, 22],
  [15, 4, 54, -31, 272, 14, -59, 194, 4, 21],
  [15, 4, 85, 8, 218, 17, -55, 156, 6, 19],
  [16, 3, 118, 46, 182, 20, -52, 128, 7, 18],
];
for (let id = 0; id < 12; id++) {
  cells = [];
  arms = [];
  let [h, lean, u, v, r, j, k, l, fall, length] = poses[id];
  height = h;
  alt = 0;
  yaw = hair = cloth = 1;
  fabric = 15;
  back = false;
  A = [r, 15];
  B = [l, 15];
  const limb = (a, b) => {
    const [x, y] = V(0, 0, 8, a);
    return [x, y, ...V(x, y, 8, b)];
  };
  const knee = (x) => {
    let d = Math.hypot(x, h),
      t = Math.sqrt(113 - (d * d) / 4) / d;
    return [round(x / 2 + t * h), round(h / 2 - t * x), x, h, 0];
  };
  pose({
    lean,
    depth: round(Math.sqrt(135 - lean * lean)),
    near: knee(-11),
    rear: knee(11),
    left: limb(u, v),
    right: limb(j, k),
    fall,
    length,
  });
  for (const i of [0, 1, 2, 4, 5, 6, 7, 8])
    cells[i].forEach((row, y) =>
      row.forEach((v, x) => {
        if (v !== '.')
          defense.writeUInt32BE(
            parseInt(colors[v] + 'ff', 16),
            4 * ((y - G + 76) * 1152 + id * 96 + x - X + 44)
          );
      })
    );
}
exec(
  'ffmpeg',
  [
    '-y',
    '-loglevel',
    'error',
    '-f',
    'rawvideo',
    '-pix_fmt',
    'rgba',
    '-s',
    '1152x96',
    '-i',
    '-',
    '-frames:v',
    '1',
    'experiments/cacada/aparo.png',
  ],
  { input: defense }
);
