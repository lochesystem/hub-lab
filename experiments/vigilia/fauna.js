import { pen } from './cervo.js';
const { sin, cos, PI, round: R, max, min } = Math;
const I = '#21172f',
  S = '#39305a',
  B = '#53649c',
  C = '#88b9db',
  A = '#c9edf1',
  W = '#fffce7',
  V = '#742342',
  RUBY = '#be3041',
  F = '#ff6245',
  G = '#ffb84c',
  Y = '#ffe899',
  O = '#773846',
  T = '#af5033',
  H = '#f48737',
  K = '#244570',
  D = '#167989',
  J = '#39d6bc',
  M = '#b9ffe0';
const palette = {
  i: I,
  s: S,
  b: B,
  c: C,
  a: A,
  w: W,
  v: V,
  r: RUBY,
  f: F,
  g: G,
  y: Y,
  o: O,
  t: T,
  h: H,
  k: K,
  d: D,
  j: J,
  m: M,
};
function stamp(dot, x, y, rows) {
  rows.forEach((row, j) => {
    for (let u = 0; u < row.length; u++) if (palette[row[u]]) dot(palette[row[u]], x + u, y + j);
  });
}
function at(keys, t) {
  let k = 1;
  while (k < keys.length - 1 && keys[k][0] < t) k++;
  const a = keys[k - 1],
    b = keys[k],
    p = (t - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((x, i) => x + (b[i + 1] - x) * p);
}
function stroke(D, c, r, ...coords) {
  for (let j = 2; j < coords.length; j += 2) {
    const x = coords[j - 2],
      y = coords[j - 1],
      dx = coords[j] - x,
      dy = coords[j + 1] - y;
    const n = max(1, R(max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= n; i++)
      for (let l = -r; l <= r; l++) {
        const w = r > 1 && Math.abs(l) === r ? r - 1 : r;
        D(c, x + (dx * i) / n - w, y + (dy * i) / n + l, 1 + 2 * w);
      }
  }
}
const rabbitHead = [
  '.....iiiiii....',
  '...iiwwwwwwii..',
  '..iwwwwwwwwawi.',
  '.icawwwwwwwwwi.',
  '.iawwwcaawwwwi.',
  'icawwwwwsiiwwi.',
  'iaawwawwwiriai.',
  'icawwaawwirwwii',
  '.iccwaawwviwwvi',
  'ibcaaawwffwwwi.',
  '.ibccaaawwwwii.',
  '..iibccaaaai...',
  '.....iiiii.....',
];
const macaqueHead = [
  '....ii....ii......',
  '....igi.iihti.....',
  '...ighighhhti.....',
  '..ighhggggghhii...',
  '.ighghhhhhhhhtii..',
  '.ihhtoggyyggyygi..',
  'ihttogywwygywygyi.',
  'iotogywwwywwwwwyi.',
  'iotoywvriivwrriyi.',
  'iotgywfrwiirwiiri.',
  '.iooywfrwiirwiiri.',
  '.itoywgfrrooyyyyi.',
  '..ioygwyggyiiyygyi',
  '..ioyygyyggggggyi.',
  '...iogygyyoiiioi..',
  '....ioogyygggyi...',
  '......iiioooii....',
  '.........iii......',
];
// A narrow, angular wake follows the paw or the staff tip.
function wake({ line: L, dot: dot }, age, down, warm, reach) {
  if (age < -0.8 || age > 5.8) return;
  const lead = min(1, 0.7 + age * 0.25),
    trail = max(0, (age - 0.2) / 5.8);
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i <= 120; i++) {
      const p = i / 120,
        t = trail + (lead - trail) * p;
      const a = (down ? 1 : -1) * (t * 2.55 - 1.45);
      const w = (j ? 1.8 : 4.5) * sin(p * PI) * max(0, 1 - age / 6);
      if (w < 0.35) continue;
      const x = reach - 18 + (18 - j * 6) * cos(a),
        y = -21 + (18 - j * 4) * sin(a);
      const band = (col, d) => L(col, x, y, x - cos(a) * w * d, y - sin(a) * w * d);
      band(warm ? V : K, 1);
      band(warm ? F : D, 0.8);
      if (w > 1) band(warm ? Y : J, 0.57);
      if (w > 2) band(W, 0.28);
    }
  }
  for (let i = 0; i < 7; i++) {
    const e = age - 0.27 * i;
    if (e < 0 || e >= 4) continue;
    let x = reach - 6 + i * 2 + e * (i % 3),
      y = -17 + (((i * 7) % 15) - 8) * (1 + e * 0.39);
    if (y < -2) {
      dot(warm ? H : J, x, y, 2, 1);
      dot(W, x + 1, y - 1);
    }
  }
}
// Position of rump, ear roots, ear sweep and hind-foot extension.
const rest = [-5, -9, 5, -17, -0.35, 0];
const hare = {
  guarda: [
    [0, ...rest],
    [5, -5, -10, 5, -19, -0.16, 0],
    [9, -5, -10, 6, -20, -0.27, 0],
    [12, -5, -9, 7, -17, -0.68, 0],
    [15, -5, -8, 7, -16, -0.48, 0],
    [18, -5, -9, 6, -18, -0.22, 0],
    [21, -5, -9, 6, -18, -0.43, 0],
    [24, ...rest],
  ],
  correr: [
    [0, ...rest],
    [2, -5, -7, 6, -13, -0.75, 0],
    [5, -7, -13, 7, -18, -1.16, 0],
    [9, -6, -14, 9, -17, -1.33, 0],
    [12, -4, -10, 7, -12, -1.03, 0],
    [14, -3, -7, 6, -12, -0.4, 0],
    [16, ...rest],
  ],
  voltar: [
    [0, ...rest],
    [4, -4, -7, 5, -13, -0.6, 0],
    [9, -6, -13, 3, -22, 0.22, 0],
    [15, -5, -13, 5, -20, 0.4, 0],
    [20, -5, -7, 6, -13, 0.18, 0],
    [23, ...rest],
  ],
  golpe: [
    [0, ...rest],
    [4, -7, -7, 4, -13, -0.75, 0],
    [8, -9, -6, 1, -11, -1.24, 0],
    [10, -6, -11, 6, -16, -1.25, 0],
    [11, 0, -16, 11, -19, -1.28, 0],
    [12, 8, -18, 20, -20, -1.48, 0],
    [14, 9, -16, 21, -18, -1.36, 0],
    [17, 3, -9, 14, -12, -1, 0],
    [19, 1, -6, 10, -11, -0.57, 0],
    [23, ...rest],
  ],
  tecnica: [
    [0, ...rest],
    [8, -6, -8, 3, -15, -0.74, 0],
    [14, -9, -6, 0, -11, -1.12, 0],
    [18, -7, -11, 1, -21, -0.46, 0],
    [21, -1, -19, 3, -31, -0.1, 0.2],
    [23, 7, -22, 5, -34, -0.75, 0.6],
    [24, 12, -20, 7, -32, -1.1, 1],
    [27, 12, -19, 7, -31, -1.27, 1],
    [32, 8, -13, 9, -26, -1, 0.48],
    [36, 4, -7, 11, -14, -0.3, 0],
    [40, 0, -7, 9, -12, -0.7, 0],
    [47, ...rest],
  ],
  especial: [
    [0, ...rest],
    [13, -8, -7, 1, -12, -1.06, 0],
    [21, -5, -7, 4, -12, -1.22, 0],
    [27, 0, -11, 9, -19, -0.6, 0],
    [31, 4, -19, 12, -28, -0.8, 0],
    [32, 7, -22, 14, -31, -1, 0],
    [37, 7, -22, 13, -31, -1.15, 0],
    [44, 5, -14, 13, -20, -0.56, 0],
    [49, 2, -6, 11, -11, 0.08, 0],
    [55, -4, -8, 6, -14, -0.52, 0],
    [63, ...rest],
  ],
  dano: [
    [0, ...rest],
    [2, -10, -10, -1, -20, -0.1, 0],
    [5, -11, -12, -2, -22, 0.19, 0],
    [10, -7, -7, 4, -12, -0.5, 0],
    [15, ...rest],
  ],
  queda: [
    [0, ...rest],
    [4, -10, -11, -3, -20, -0.04, 0],
    [10, -9, -7, 1, -12, -0.64, 0],
    [14, -7, -6, 4, -6, -1.44, 0],
    [19, -6, -6, 5, -7, -1.27, 0],
    [23, -6, -6, 5, -6, -1.48, 0],
  ],
};
export function rabbit(ctx, k, f, n, X, baseY) {
  const g = pen(ctx, X, baseY),
    { local, dot, path: P, line: L } = g;
  const [rx, ry, hx, hy, angle, kick] = at(hare[k], f);
  const x = R(rx),
    y = R(ry),
    h = R(hx),
    v = R(hy),
    p = (2 * PI * f) / n;
  const land = k === 'queda',
    run = k === 'correr',
    idle = k === 'guarda',
    lower = max(0, -y - 10);
  const air = R(lower),
    sweep = R(3 * sin(p - 0.65)),
    charge = ['golpe', 'especial', 'tecnica'].includes(k) && f >= n * 0.29 && f <= n * 0.55;
  const [tail] = local(x - 7, y - 2 + R(1.2 * sin(p + 0.4)));
  tail(I, 3, -3, 0, -5, -6, -5, -4, -3, -7, -2, -6, 2, -3, 4, 1, 3);
  tail(C, 2, -2, -5, -4, -3, -2, -6, -1, -4, 2, 0, 3);
  tail(W, -1, -3, -5, -4, -3, -2, -6, -1, -3, 1, 0, 0);
  // Hind paws fold under the belly before the jump.
  function foot(front, near) {
    let u = near ? 0 : 2,
      fx = front ? h - u + 2 : x - u - 2,
      fy = near ? 0 : -1;
    if (idle) fx = front ? (near ? 6 : 10) : near ? -7 : -11;
    if (land && f > 11) fx += front ? 4 : -3;
    fy -= R(air * (front ? 1.15 : 1));
    if (run || k === 'golpe' || k === 'especial') {
      fx += R((front ? 1 : -1) * min(air, 8) * (near ? 1 : 0.53));
      fy -= R(air * 0.41);
    }
    if (k === 'voltar') fx += R((front ? -1 : 1) * air);
    if (k === 'tecnica') {
      if (front) {
        fx = h + 5 + u;
        fy = min(fy, v + 10 + u);
      } else {
        fx += R(kick * (near ? 19 : 15));
        fy -= R(kick * (near ? 7 : 3));
      }
    }
    const ax = front ? h - 2 : x,
      ay = front ? min(-3, v + 5) : y;
    let knees = front ? [fx - 1, fy - 4] : [x + 5 + R(kick * 2), y + 3];
    const pts = [ax, ay, ...knees, fx, fy - 2];
    stroke(dot, I, 2, ...pts);
    stroke(dot, near ? C : B, 1, ...pts);
    if (near) L(W, ...pts);
    const [paw, claw] = local(fx, fy);
    paw(I, -3, -3, 0, -5, 4, -3, 6, -1, 6, 0, -3, 0);
    paw(near ? A : B, -2, -3, 1, -4, 5, -1, -2, -1);
    claw(near ? W : C, 0, -3, 2, -3, 3, -2);
    claw(near ? B : S, 0, -1, 4, -1);
    if (front && near) {
      claw(K, -2, -5, 0, -4, 2, -5);
      claw(J, -1, -5, 1, -5);
    }
    return [fx, fy];
  }
  foot(false, false);
  foot(true, false);
  P(I, x - 8, y + 1, x - 7, y - 6, x - 2, y - 9, h, v - 2, h + 3, v + 8, h + 1, v + 12, x, y + 6);
  P(B, x - 6, y + 2, x - 6, y - 5, x - 2, y - 8, h, v - 1, h + 2, v + 7, h - 1, v + 10, x, y + 4);
  P(A, x - 5, y, x - 4, y - 6, x, y - 8, h - 1, v, h + 2, v + 7, h - 2, v + 8);
  const front = foot(true, true);
  const [chest] = local(h - 2, min(-6, v + 6));
  chest(I, -6, -3, 4, -4, 7, 0, 5, 0, 6, 4, 3, 3, 0, 6, -5, 2);
  chest(C, -5, -3, 4, -3, 5, -1, 3, 0, 5, 3, 2, 2, 0, 5, -5, 0);
  chest(W, -4, -3, 3, -3, 5, -1, 3, 0, 4, 2, 2, 1, 0, 3, -2, 0);
  const rear = foot(false, true);
  const [rump, fur] = local(x, y);
  rump(I, -8, 2, -7, -5, -3, -8, 2, -8, 6, -4, 6, 1, 3, 6, -3, 6, -6, 5, -5, 3);
  rump(B, -7, 1, -6, -5, -2, -7, 2, -7, 5, -4, 5, 1, 2, 5, -4, 5, -3, 3);
  rump(C, -6, -1, -4, -6, 2, -7, 5, -3, 4, 2, 0, 4, -3, 4, -1, 1, -5, 2);
  rump(A, -6, -2, -3, -7, 2, -7, 5, -3, 4, 0, 1, 2, 2, -1, -2, 0, -1, -2);
  rump(W, -5, -3, -2, -7, 2, -7, 4, -4, 0, -4, -2, -2, -2, -4);
  fur(B, -6, -1, -4, 0, -2, -1);
  fur(K, -5, 1, -3, 2, 0, 1);
  fur(charge ? Y : J, -4, 1, -3, 1, -1, 0);
  // Split vermilion scarf.
  const [scarf, thread] = local(h - 2, v + 4);
  scarf(V, 4, -2, 1, 3, -5, 2, -12, -2, -18, -3 + sweep, -22, -7 + sweep, -16, -6 + sweep, -10, -5);
  scarf(RUBY, -3, 1, -12, -3, -18, -4 + sweep, -21, -6 + sweep, -11, -4);
  thread(F, -6, -2, -11, -4, -17, -5 + sweep);
  scarf(RUBY, -3, -1, -9, 1, -16, 0 - sweep, -13, 3 - sweep, -8, 4, -2, 2);
  thread(G, -8, 0, -4, 1, 1, 1);
  thread(Y, 1, 2, 2, 3, 1, 4);
  for (const far of [true, false]) {
    const [ear, l] = local(
      h + (far ? 2 : -3),
      v - 4,
      angle + (far ? 0.36 : -0.28) + sin(p * (far ? 2 : 1) + 0.4) * 0.13,
    );
    ear(I, -2, 2, -4, -10, -3, -16, -1, -19, 2, -16, 3, -11, 2, 0);
    l(I, -2, 1, -4, -10, -3, -16, -1, -19, 2, -16, 3, -11, 2, 0);
    ear(far ? B : C, -1, 1, -3, -11, -2, -16, -1, -18, 1, -16, 2, -11, 1, 0);
    ear(far ? C : W, -2, -7, -2, -15, -1, -18, 1, -15, 2, -10, 1, -4);
    ear(far ? S : V, -1, 0, -2, -9, -1, -14, 1, -11, 1, -5);
    l(far ? B : F, 0, -5, -1, -11);
    l(charge ? Y : J, -3, -12, -1, -14, 1, -13);
    l(far ? K : S, -3, -13, -1, -15, 1, -14);
  }
  stamp(dot, h - 7, v - 6, rabbitHead);
  if ((idle && f === 14) || land || (k === 'dano' && f < 6)) {
    dot(A, h + 2, v, 3, 3);
    L(I, h + 1, v + 1, h + 4, v + 1);
  } else {
    dot(charge ? G : F, h + 3, v + 1);
    dot(W, h + 3, v);
  }
  const age = ((f - n * 0.5) * 24) / n;
  if (k === 'especial' && age >= 0 && age < 5) {
    for (const off of [-1, 0, 1]) {
      const px = 28 + R(age * 2) + off * 5,
        dy = R(12 * max(0, 1 - age / 5)) + (off ? 0 : 7);
      P(K, px - 4, 0, px, -dy, px + 3, -dy - 5, px + 4, -5, px + 2, 0);
      P(D, px - 3, 0, px, -dy, px + 3, -dy - 5, px + 1, -2);
      L(M, px - 2, -2, px, -dy, px + 3, -dy - 5);
      L(J, px + 2, -3, px + 3, -dy - 3);
    }
  }
  if (k === 'golpe' || k === 'tecnica' || k === 'especial') wake(g, age, k !== 'especial', false, 33);
  return { front, rear, eye: [h + 3, v], nose: [h + 7, v + 2], tip: [h + 7, v + 2] };
}

// Pelvis, head, leading hand, angle of the ironwood staff, jump height.
const ready = [-3, -10, 3, -23, 11, -12, -0.93, 0];
const monkeyKeys = {
  guarda: [
    [0, ...ready],
    [5, -3, -11, 2, -25, 10, -13, -1.02, 0],
    [9, -4, -11, 1, -25, 9, -13, -1.08, 0],
    [14, -3, -9, 4, -22, 12, -11, -0.81, 0],
    [19, -3, -10, 5, -23, 13, -12, -0.86, 0],
    [24, ...ready],
  ],
  correr: [
    [0, ...ready],
    [4, -3, -9, 6, -20, 13, -10, -0.72, 1],
    [8, -3, -10, 8, -23, 15, -14, -0.32, 4],
    [12, -3, -8, 7, -19, 11, -9, -0.55, 0],
    [16, ...ready],
  ],
  voltar: [
    [0, ...ready],
    [5, -3, -8, 6, -20, 11, -10, -0.61, 0],
    [11, -4, -11, 1, -24, 9, -13, -1.27, 2],
    [17, -4, -11, 0, -24, 9, -12, -1.17, 0],
    [21, -3, -8, 4, -19, 11, -10, -0.7, 0],
    [23, ...ready],
  ],
  golpe: [
    [0, ...ready],
    [4, -5, -10, 0, -23, 7, -13, -1.11, 0],
    [8, -7, -8, -2, -19, 2, -10, -1.78, 0],
    [10, -7, -8, -2, -20, 1, -12, -1.99, 0],
    [11, -3, -9, 5, -23, 11, -12, -0.69, 0],
    [12, 4, -10, 12, -22, 20, -15, -0.13, 1],
    [14, 5, -9, 13, -22, 21, -15, -0.06, 0],
    [17, 3, -8, 10, -20, 16, -11, -0.36, 0],
    [20, -1, -9, 5, -22, 13, -11, -0.78, 0],
    [23, ...ready],
  ],
  tecnica: [
    [0, ...ready],
    [6, -6, -10, 1, -23, 7, -14, -1.22, 0],
    [12, -6, -8, -3, -20, 1, -10, -1.72, 0],
    [18, -6, -7, 1, -18, 4, -8, -2.52, 0],
    [21, -5, -7, 4, -17, 7, -6, -3, 0],
    [23, 1, -8, 8, -20, 12, -5, -3.6, 0],
    [24, 5, -10, 11, -23, 18, -12, -3.56, 3],
    [26, 6, -11, 10, -25, 18, -16, -2.87, 4],
    [30, 4, -12, 5, -26, 12, -19, -2.01, 5],
    [35, 1, -10, 4, -24, 10, -19, -1.65, 1],
    [39, 0, -8, 7, -20, 12, -12, -1.38, 0],
    [47, ...ready],
  ],
  especial: [
    [0, ...ready],
    [9, -6, -8, 2, -20, 8, -10, -1.36, 0],
    [15, -6, -6, 4, -17, 7, -8, -1.54, 0],
    [21, -3, -10, 0, -23, 4, -19, -2.11, 10],
    [26, 0, -12, 2, -25, 8, -25, -2.94, 19],
    [28, 2, -12, 5, -24, 10, -25, -2.49, 20],
    [30, 4, -11, 9, -23, 16, -23, -1.46, 13],
    [31, 5, -10, 12, -22, 18, -19, -0.71, 8],
    [32, 6, -9, 13, -21, 21, -12, 0.14, 2],
    [35, 5, -6, 15, -16, 20, -6, 0.25, 0],
    [40, 5, -6, 14, -15, 20, -6, 0.24, 0],
    [47, 4, -7, 12, -18, 17, -9, 0.12, 0],
    [54, 1, -10, 8, -23, 15, -13, -0.4, 0],
    [63, ...ready],
  ],
  dano: [
    [0, ...ready],
    [2, -6, -11, -5, -25, 4, -14, -1.45, 3],
    [5, -7, -10, -6, -26, 5, -14, -1.56, 3],
    [9, -5, -7, 0, -17, 8, -9, -1.04, 0],
    [15, ...ready],
  ],
  queda: [
    [0, ...ready],
    [5, -7, -9, -6, -23, 3, -12, -1.35, 4],
    [11, -4, -7, 2, -16, 10, -7, -0.41, 0],
    [16, -3, -5, 8, -9, 15, -3, -0.05, 0],
    [20, -3, -5, 9, -10, 15, -3, 0, 0],
    [23, -3, -5, 9, -9, 15, -3, 0, 0],
  ],
};
export function monkey(ctx, k, f, n, X, baseY) {
  const g = pen(ctx, X, baseY),
    { local, dot, path: P, line: L } = g;
  let [x, y, h, v, ux, uy, a, jump] = at(monkeyKeys[k], f);
  [x, y, h, v, ux, uy, jump] = [x, y, h, v, ux, uy, jump].map(R);
  y -= jump;
  v -= jump;
  uy -= jump;
  const p = (2 * PI * f) / n,
    age = ((f - n * 0.5) * 24) / n,
    hot = ['golpe', 'tecnica', 'especial'].includes(k) && age > -4 && age < 2;
  uy = min(uy, -3 - R(max(18 * sin(a), -11 * sin(a))));
  const fall = k === 'queda',
    run = k === 'correr',
    turn = k === 'voltar',
    idle = k === 'guarda';
  // A curved tail counterbalances the hips; a brass loop travels with the tip.
  const tail = [];
  for (let j = 0; j <= 29; j++) {
    const q = j / 29,
      arc = PI * (0.12 + 1.91 * q),
      r = 10 - 6 * q;
    const tx = x - 16 + r * cos(arc) - 3 * sin(p - 3 * q) * q;
    const ty = y - 8 + r * sin(arc) + q * (3 * sin(p - 4 * q) - 3) + (fall ? f * 0.28 : 0);
    tail.push(R(tx), R(min(-4, ty)));
  }
  const spine = [x - 2, y, x - 7, y + 1, ...tail];
  stroke(dot, I, 2, ...spine);
  stroke(dot, T, 1, ...spine);
  L(H, ...spine);
  const tx = tail.at(-2),
    ty = tail.at(-1);
  dot(O, tx - 2, ty - 2, 5, 4);
  dot(G, tx - 2, ty - 2, 4, 3);
  dot(Y, tx - 2, ty - 2, 3);
  dot(T, tx - 1, ty, 2);
  function leg(near) {
    const dir = near ? -1 : 1;
    let fx = (near ? -11 : 10) + R(max(0, x + 3) * (near ? 0.35 : 0.8)),
      fy = near ? 0 : -1;
    if (run) {
      fx = x + R(10 * dir * cos(p));
      fy -= R(max(0, dir * sin(p)) * 7);
    }
    if (turn) {
      fx += R(-dir * 6 * sin(p / 2));
      fy -= R(6 * sin(p / 2));
    }
    if (fall) fx -= R(f * 0.25);
    fx += R(jump * 0.32);
    fy -= jump;
    const kneeX = R((fx + x) / 2 + dir * (jump > 6 ? 6 : 3)),
      kneeY = R((fy + y) / 2) - 1 - R(jump * 0.19);
    const leg = [x, y, kneeX, kneeY, fx, fy - 3];
    stroke(dot, I, 3, ...leg);
    stroke(dot, near ? S : K, 2, ...leg);
    L(near ? B : D, x, y - 1, kneeX, kneeY - 2, kneeX + 1, kneeY);
    L(T, fx - 2, fy - 4, fx + 2, fy - 4);
    L(G, fx - 1, fy - 4, fx + 1, fy - 4);
    const [paw, line] = local(fx, fy);
    paw(I, -3, -4, 2, -3, 6, -2, 6, 0, -3, 0);
    line(near ? H : T, -1, -3, 3, -2);
    line(near ? G : O, 0, -2, 2, -2);
    line(O, 3, -1, 4, -1);
    return [fx, fy];
  }
  const front = leg(false),
    rear = leg(true);
  P(I, x - 5, y - 5, h - 6, v + 2, h + 6, v + 5, x + 6, y + 4, x - 5, y + 4);
  P(V, x - 4, y - 4, h - 5, v + 3, h + 5, v + 6, x + 5, y + 2, x - 4, y + 2);
  P(H, x - 3, y - 4, h - 4, v + 3, h + 5, v + 6, x + 4, y);
  P(G, x, y - 3, h - 1, v + 5, h + 4, v + 6, x + 3, y);
  L(D, x - 6, y - 2, x + 2, y - 1, x + 5, y - 2);
  L(J, x - 5, y - 3, x + 1, y - 2, x + 4, y - 3);
  dot(Y, x - 1, y - 3, 3, 2);
  dot(H, x, y - 2);
  const [sash, sl] = local(h - 4, v + 6);
  const d = R(3 * sin(p + 0.7));
  sash(K, 3, 2, 0, 5, -7, 2, -16, 3 + d, -20, -2 + d, -14, 0 + d, -6, -2);
  sash(D, 0, 3, -6, 0, -15, 2 + d, -19, -1 + d, -15, 0 + d, -6, -2);
  sl(J, -18, -1 + d, -13, 1 + d, -5, -1, 0, 0);
  sash(K, 0, 1, -5, 5, -13, 7 - d, -10, 4 - d, -7, 2);
  sl(J, -4, 3, -10, 5 - d, -12, 6 - d);
  // Off hand braces the staff during the overhead strike.
  const grip = k === 'especial' && f > 15 && f < 46;
  const freeX = grip ? ux - R(6 * cos(a)) : x - 6 - R(3 * sin(p));
  const freeY = grip ? uy - R(6 * sin(a)) : y - 2 + R(1.7 * cos(p));
  function arm(ax, ay, mx, my, bx, by) {
    const pts = [ax, ay, mx, my, bx, by];
    stroke(dot, I, 3, ...pts);
    stroke(dot, T, 2, ...pts);
    L(H, ax, ay - 2, mx, my - 2, bx, by - 1);
    L(G, ax - 1, ay - 2, mx, my - 2);
  }
  function fist(bx, by) {
    stamp(dot, bx - 3, by - 3, ['..iiii.', '.iygggi', 'iygghhi', 'ighhoti', 'iohotti', '.ioooi.', '..iii..']);
  }
  arm(h - 3, v + 6, R((x + freeX) / 2) - 4, y - 5, freeX, freeY);
  fist(freeX, freeY);
  stamp(dot, h - 9, v - 10, macaqueHead);
  stamp(dot, h - 11, v - 4, ['.iiii.', 'igghhi', 'ihovoi', 'ihvrii', 'itooi.', '.iii..']);
  if (fall || (k === 'dano' && f < 6) || (idle && f === 17)) {
    dot(RUBY, h - 2, v - 1, 7, 2);
    L(I, h - 2, v, h, v);
    L(I, h + 3, v, h + 5, v);
  } else {
    dot(W, h - 1, v - 1);
    dot(W, h + 4, v - 1);
  }
  L(K, h - 5, v + 6, h - 2, v + 8, h + 3, v + 8);
  L(J, h - 4, v + 6, h - 2, v + 7, h + 3, v + 7);
  // Brass-capped staff. Keep the grip on the same pixel as the palm.
  const [shaft, bar, tip] = local(ux, uy, a);
  const len = k === 'tecnica' ? 17 : 18;
  stroke(dot, I, 2, ...tip(-11, 0), ...tip(len, 0));
  bar(V, -11, 0, len, 0);
  bar(F, -11, -1, len, -1);
  for (const t of [-11, len - 4]) {
    shaft(I, t - 1, -3, t + 5, -3, t + 5, 3, t - 1, 3);
    shaft(H, t, -2, t + 4, -2, t + 4, 2, t, 2);
    bar(Y, t, -2, t + 3, -2);
    bar(G, t, -1, t + 3, -1);
    bar(O, t + 1, 1, t + 3, 1);
    bar(hot ? W : K, t + 2, -2, t + 2, 1);
  }
  arm(h - 3, v + 5, R((h + ux) / 2) - 3, max(v + 4, uy + 1), ux, uy);
  fist(ux, uy);
  if (grip) fist(freeX, freeY);
  if (k === 'golpe' && age >= 0 && age < 3) {
    const e = R(3 * age);
    L(V, 9 + e, -19, 33, -22, 41, -17, 34, -12, 15 + e, -12);
    L(H, 12 + e, -19, 33, -21, 40, -17, 34, -13, 18 + e, -12);
    L(Y, 20 + e, -20, 34, -20, 39, -17);
    L(W, 31, -20, 35, -19);
  } else if (k === 'tecnica' || k === 'especial') wake(g, age, k === 'especial', true, 36);
  return { front, rear, eye: [h + 4, v - 1], nose: [h + 7, v + 2], tip: tip(len, 0) };
}
