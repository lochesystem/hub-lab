const { execFileSync } = require('child_process');
const palette = {
  k: '110f23',
  a: '231a39',
  b: '3b2752',
  c: '583974',
  d: '926098',
  e: '28406a',
  f: '31cec6',
  w: 'dbfff2',
  r: '8e243e',
  o: 'e34332',
  y: 'ff903c',
  l: 'ffe787',
};
const W = 80,
  H = 64,
  buf = Buffer.alloc(W * H * 80 * 4);
const R = Math.round;
for (let i = 0; i < 80; i++) {
  const step = i < 32,
    prep = i >= 32 && i < 44,
    bite = i >= 44 && i < 60,
    land = i >= 60 && i < 68,
    hit = i >= 68 && i < 72;
  let t = i - 44,
    wave = Math.cos((i * Math.PI) / 8),
    reach = bite ? Math.sin((t * Math.PI) / 15) : 0;
  let bend = prep
    ? [0, 1, 1, 2, 3, 4, 4, 5, 5, 5, 4, 3][i - 32]
    : land
      ? [2, 4, 5, 4, 3, 2, 1, 0][i - 60]
      : hit
        ? [-2, -3, -1, 1][i - 68]
        : 0;
  let x = 28 + R(bend * 0.6 - 3 * reach),
    y = 28 + bend + R(step ? wave : reach * -2 + Math.sin((i * Math.PI) / 4) * 0.6),
    u = 48 + R(reach * 2),
    v = 28 + R(step ? -wave : bend * 0.35 + 2 * reach);
  let a = Array.from({ length: H }, () => Array(W).fill('.'));
  function put(c, X, Y) {
    if (X < 1 || X >= W - 1 || Y < 1 || Y >= H - 1) throw Error([i, X, Y]);
    a[Y][X] = c;
  }
  function line(c, x, y, u, v) {
    let n = Math.max(Math.abs(x - u), Math.abs(y - v));
    for (let j = 0; j <= n; j++)
      put(c, R(x + ((u - x) * j) / (n || 1)), R(y + ((v - y) * j) / (n || 1)));
  }
  function poly(c, ...q) {
    let edges = [];
    for (let j = 0; j < q.length; j += 2) {
      let [x, y, u, v] = [...q, ...q].slice(j, j + 4);
      line(c, x, y, u, v);
      edges.push([x, y, u, v]);
    }
    for (let j = 10; j < 49; j++) {
      let pts = [];
      for (let [x, y, u, v] of edges)
        if ((y <= j && v > j) || (v <= j && y > j)) pts.push(R(x + ((j - y) * (u - x)) / (v - y)));
      pts.sort((a, b) => a - b);
      for (let z = 0; z < pts.length; z += 2) line(c, pts[z], j, pts[z + 1], j);
    }
  }
  function local(X, Y) {
    return (c, ...q) => poly(c, ...q.map((n, j) => n + (j % 2 ? Y : X)));
  }
  // Footprint travels one local pixel per world pixel until lift-off.
  function leg(rear, far) {
    let h = rear ? u : x,
      s = rear ? v : y,
      base = rear ? 48 : 27;
    let phase = (i + (far ? 16 : 0) + (rear ? 13 : 0)) % 32;
    let lift = [1, 2, 4, 5, 6, 7, 7, 6, 6, 5, 4, 3, 2, 1],
      swing = [10, 10, 9, 8, 7, 5, 2, -1, -4, -7, -9, -10, -11, -10];
    let dx = step ? (phase < 18 ? phase - 9 : swing[phase - 18]) : (far ? 4 : -4) + (rear ? 3 : -1);
    let dy = step ? lift[phase - 18] || 0 : 0;
    if (bite) {
      dx = R(
        (rear ? 3 : -1) +
          (rear ? 1 : -1) * reach * (far ? 9 : 16) +
          (far ? 3 : -3) +
          Math.sin((t * Math.PI * 2) / 15) * (rear ? 4 : 3)
      );
      dy = R(reach * (far ? 12 : 8));
    }
    let p = base + dx,
      q = 47 - dy;
    let c = far ? 'k' : 'a',
      b = far ? 'a' : rear ? 'r' : 'b',
      d = far ? 'b' : rear ? 'o' : 'c';
    if (rear) {
      let knee = h - 4 + R(dx * 0.57),
        ky = s + 6 - R(dy * 0.47),
        ank = p + 2,
        ay = q - 5;
      poly(
        c,
        h - 5,
        s - 3,
        h + 3,
        s - 3,
        h + 4,
        s + 2,
        knee + 3,
        ky,
        ank + 1,
        ay - 1,
        p + 1,
        q - 1,
        p - 2,
        q - 1,
        ank - 2,
        ay + 1,
        knee - 2,
        ky + 2,
        knee - 2,
        ky - 1
      );
      poly(b, h - 4, s, h + 3, s - 2, h + 1, s + 2, knee + 1, ky, knee - 1, ky + 1);
      poly(b, knee, ky, ank, ay, ank - 1, ay + 1, knee, ky + 1);
      line(d, ank, ay, p, q - 2);
      line(b, ank - 1, ay, p - 1, q - 2);
      if (!far) line('y', knee, ky, knee + 2, ky - 2);
    } else {
      let elbow = h + 2 + R(dx * 0.35),
        ey = s + 8 - R(dy * 0.65),
        wrist = p + 1,
        wy = q - 3;
      poly(
        c,
        h - 4,
        s - 3,
        h + 4,
        s - 1,
        elbow + 2,
        ey,
        wrist + 1,
        wy,
        p + 1,
        q - 1,
        p - 2,
        q - 1,
        wrist - 1,
        wy - 1,
        elbow - 2,
        ey,
        h - 5,
        s + 4
      );
      poly(b, h - 3, s, h + 2, s, elbow, ey, elbow - 2, ey - 1);
      line(b, elbow - 1, ey, wrist - 1, wy);
      if (!far) line('c', h - 3, s + 3, elbow - 2, ey);
      line(d, wrist - 1, wy, wrist, wy - 1);
    }
    poly(c, p - 4, q, p - 2, q - 2, p + 1, q - 2, p + 1, q);
    line(b, p - 2, q - 2, p, q - 2);
    put(far ? 'b' : 'd', p - 3, q);
    put(far ? 'a' : 'c', p - 1, q);
  }
  leg(true, true);
  leg(false, true);
  // Tail has a travelling crest and a split ember tip.
  let prev = v - 3;
  for (let j = 0; j < 23; j++) {
    let z =
      v -
      3 +
      R(
        j * 0.19 +
          Math.sin(
            (step
              ? (i * Math.PI) / 16
              : hit
                ? 0
                : i >= 72
                  ? ((i - 72) * Math.PI) / 4
                  : ((i - 32) * Math.PI) / 12) -
              j * 0.22
          ) *
            j *
            0.13 -
          reach * j * 0.49 -
          bend * j * 0.08
      );
    let r = j < 6 ? 2 : j < 14 ? 3 : j < 19 ? 2 : 1;
    let X = u + 3 + j;
    line('a', X, z - r, X, z + r);
    line(j > 13 ? 'o' : 'r', X, z - r, X, z + 1);
    if (j > 6 && j < 19) line('o', X, z - r, X, z - r + 1);
    if (j > 15) put('y', X, z - r);
    if (j > 9 && j < 16) line('r', X, z + 2, X, z + 4);
    prev = z;
  }
  line('l', u + 25, prev, u + 27, prev - 1);
  poly(
    'a',
    x - 8,
    y - 6,
    x + 3,
    y - 8,
    38,
    23,
    u,
    v - 6,
    u + 4,
    v - 4,
    u + 5,
    v + 1,
    u - 2,
    v + 4,
    40,
    31,
    x + 4,
    y + 8,
    x - 5,
    y + 6
  );
  poly('b', x - 4, y - 6, x + 4, y - 7, 39, 24, u, v - 5, u + 3, v - 3, u - 1, v, 38, 27, x, y + 2);
  poly('c', x + 1, y - 7, x + 9, y - 5, 38, 24, u, v - 6, u + 2, v - 4, 39, 26);
  leg(true, false);
  leg(false, false);
  let rump = local(u, v);
  rump('r', -8, 0, -4, -5, 1, -5, 4, -2, 0, -2, -4, 2, -3, -1);
  rump('o', -5, -4, 0, -6, 3, -4, 0, -4, -3, -1);
  rump('y', -2, -4, 0, -5, 1, -5, -1, -3);
  let mane = local(x, y);
  mane(
    'a',
    -12,
    -5,
    -7,
    -10,
    0,
    -10,
    6,
    -8,
    3,
    -8,
    9,
    -4,
    6,
    -4,
    10,
    0,
    5,
    -1,
    6,
    3,
    1,
    1,
    -2,
    4,
    -4,
    3,
    -6,
    6,
    -7,
    4,
    -10,
    3,
    -9,
    1
  );
  mane('b', -10, -6, -6, -10, 3, -9, 0, -8, 7, -5, 0, -6, 4, -2, -3, -4, -6, 1);
  mane('c', -9, -7, -3, -11, 2, -10, -2, -9, 5, -7, -3, -8, -7, -5);
  mane('d', -5, -10, -2, -11, 0, -11);
  mane('r', -4, -4, 0, -2, -4, 3, -3, 0, -7, 3);
  mane('o', -4, -3, -2, -2, -5, 0);
  mane('y', -4, -2, -6, -1);
  mane('b', 0, -2, 4, 0, 2, 4, 2, 1, -1, 2);
  mane('c', 0, -2, 3, -1, 1, 0);
  mane('r', 6, 0, 7, 0, 6, 4);
  let jaw = bite ? R(4 * reach) : prep ? 1 : 0;
  let X = x - 18,
    Y = y - 5 + R(step ? Math.sin((i * Math.PI) / 8) : 0) - R(3 * reach);
  let head = local(X, Y);
  head(
    'a',
    4,
    -3,
    6,
    -10,
    9,
    -5,
    12,
    -5,
    16,
    -11,
    15,
    -3,
    18,
    0,
    14,
    0,
    11,
    3,
    6,
    4,
    1,
    2,
    0,
    -1,
    4,
    -1
  );
  head('b', 1, -1, 5, -2, 7, -5, 10, -5, 14, -8, 12, -3, 7, -3, 4, 0);
  head('c', 10, -4, 16, -11, 15, -6, 14, -7);
  head('r', 12, -3, 15, -7, 14, -4);
  head('a', 4, 3 + jaw, 11, 1, 13, 3, 8, 5 + jaw);
  line('c', X + 4, Y + 3 + jaw, X + 8, Y + 4 + jaw);
  line('k', X + 2, Y + 1, X + 9, Y + 1);
  line('k', X, Y - 1, X + 1, Y);
  put('d', X, Y - 1);
  line('w', X + 4, Y + 2, X + 4, Y + 3);
  put('w', X + 7, Y + 2);
  line('e', X + 5, Y - 1, X + 10, Y - 2);
  line(hit ? 'o' : 'f', X + 6, Y - 2, X + 10, Y - 3);
  put('w', X + 6, Y - 2);
  put('w', X + 7, Y - 2);
  for (let j = 1; j < H - 1; j++)
    for (let k = 1; k < W - 1; k++) {
      let c = a[j][k];
      if (c == '.' && [a[j][k + 1], a[j][k - 1], a[j - 1][k], a[j + 1][k]].some((q) => q != '.'))
        c = 'k';
      if (c != '.')
        buf.writeUInt32BE(
          parseInt(palette[c] + 'ff', 16),
          4 * ((Math.floor(i / 8) * H + j) * 8 * W + (i % 8) * W + k)
        );
    }
}
execFileSync(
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
    '640x640',
    '-i',
    '-',
    '-frames:v',
    '1',
    'experiments/cacada/cao.png',
  ],
  { input: buf }
);
