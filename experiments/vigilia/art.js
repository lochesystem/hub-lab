import { stag } from './cervo.js';
import { mini } from './mini.js';
// Pixel rasterizer. Every contour is resolved at native resolution.
// Coordinates relative to the ground anchor. No canvas scaling or rotating limbs.
export const roster = ['Nara', 'Brina', 'Seli', 'Cervo', 'Pingo', 'Fagulha'];
export const clips = {
  guarda: 24,
  correr: 16,
  voltar: 24,
  golpe: 24,
  tecnica: 48,
  esquiva: 16,
  aparo: 16,
  dano: 16,
  especial: 64,
  queda: 24,
  contra: 24,
};
export function actions(i) {
  if (i !== 0 && i !== 3) return [];
  return i < 3
    ? Object.keys(clips).filter((k) => i === 0 || (k !== 'especial' && k !== 'voltar'))
    : ['guarda', 'correr', 'voltar', 'golpe', 'dano', 'queda', ...(i === 3 ? ['tecnica', 'especial'] : [])];
}
const { sin, cos, PI, round: rd, abs, min, max, hypot } = Math,
  tau = 2 * PI;
const ramp = (s) => s.split(' ').map((x) => '#' + x);
const [ink, dusk, leather, cherry, rose, ice, white, sky, mint] = ramp(
  '1d172e 39304c 633449 b6314c ff5960 a6dcff fff9e2 539bd3 62fff6',
);
const gold = ramp('703648 be5d29 f8a327 ffee91'),
  steel = ramp('413959 646187 9da7c4 f5fbff'),
  snow = ramp('67495e a78189 e7cab3 fff3d7'),
  boot = ramp('251c36 513045 8f4b48 d68451'),
  skin = [
    ramp('884256 ce715b ffbb86 ffe2ac'),
    ramp('75344c c35642 f5915c ffce81'),
    ramp('562640 8f4141 ca6b46 fba663'),
  ],
  hair = [
    ramp('171737 282554 443e80 8276be'),
    ramp('642038 aa2c35 e55129 ff9e3d'),
    ramp('574266 917598 e8c1b6 fff3dc'),
  ],
  cloth = [
    ramp('1c224b 293983 3665c1 65c8fa'),
    ramp('163045 24515f 378980 94e0c7'),
    ramp('491638 821947 bd3055 f97167'),
  ];
export const W = 192,
  H = 128;
let g, ox, oy;
function px(c, x, y, w = 1, h = 1) {
  g.fillStyle = c;
  g.fillRect(ox + rd(x), oy + rd(y), w, h);
}
function line(c, x, y, X, Y, r = 1) {
  const l = max(1, rd(max(abs(x - X), abs(y - Y))));
  for (let i = 0; i <= l; i++)
    px(c, x + ((X - x) * i) / l - (r - 1) / 2, y + ((Y - y) * i) / l - (r - 1) / 2, r, r);
}
function poly(c, ...a) {
  let lo = 200,
    hi = -200;
  for (let i = 1; i < a.length; i += 2) {
    lo = min(lo, a[i]);
    hi = max(hi, a[i]);
  }
  for (let y = Math.ceil(lo); y <= hi; y++) {
    let xs = [];
    for (let i = 0, j = a.length - 2; i < a.length; j = i, i += 2) {
      let A = a[j + 1],
        B = a[i + 1];
      if (A > y != B > y) xs.push(a[j] + ((y - A) * (a[i] - a[j])) / (B - A));
    }
    xs.sort((a, b) => a - b);
    for (let j = 0; j < xs.length; j += 2) px(c, rd(xs[j]), y, rd(xs[j + 1]) - rd(xs[j]) + 1);
  }
}
function oval(c, x, y, w, h) {
  for (let j = -h; j <= h; j++) {
    let dx = rd(w * Math.sqrt(1 - (j * j) / (h + 0.28) ** 2));
    px(c, rd(x) - dx, y + j, dx * 2 + 1);
  }
}
function gem(x, y, c = mint) {
  oval(ink, x, y, 2, 2);
  px(gold[2], x - 1, y - 1, 3, 3);
  px(c, x, y - 1, 1, 3);
  px(white, x, y - 1);
}
function ribbon(p, x, y, L, b, amp, h, w = 0) {
  for (let j = 0; j < L; j++) {
    let u = j / L,
      q = y + u * h + sin(b - u * 5) * amp * u,
      r = rd((1 - u ** 3) * (3 + w));
    px(p[0], x + j, q - r, 1, r * 2 + 2);
    px(p[1], x + j, q - r, 1, r + 1);
    if (r) px(p[2], x + j, q - r, 1, r);
    if (r > 1 && j < L * 0.74) px(p[3], x + j, q - r);
  }
}
function limb(p, x, y, X, Y, w) {
  line(ink, x, y, X, Y, w + 2);
  line(p[0], x, y, X, Y, w);
  line(p[1], x - 0.5, y - 0.5, X - 0.5, Y - 0.5, w - 1);
  line(p[2], x - 1, y - 1, X - 1, Y - 1, max(1, w - 3));
}
function between(keys, t) {
  let n = 1;
  while (n < keys.length - 1 && t > keys[n][0]) n++;
  const a = keys[n - 1],
    b = keys[n],
    u = (t - a[0]) / (b[0] - a[0]);
  return b.slice(1).map((v, i) => a[i + 1] + (v - a[i + 1]) * u);
}
export function paint(ctx, i, k, f, X = 0, Y = 0) {
  g = ctx;
  ox = X + 96;
  oy = Y + 116;
  if (i === 3) return stag(ctx, k, f, clips[k], ox, oy);
  const t = f / (clips[k] - (k === 'guarda' || k === 'correr' ? 0 : 0.5));
  return i < 3 ? mini(g, i, k, f, clips[k], ox, oy) : beast(i, k, t);
}
// Stag and salt spirits. Branches grow from the brow, including during the feint.
function beast(i, k, t) {
  const b = t * tau,
    S = sin(b),
    C = cos(b),
    running = k === 'correr',
    fall = k === 'queda',
    hurt = k === 'dano';
  let q = k === 'guarda' ? 0 : fall ? 0.58 * t : hurt ? -sin(PI * t) : running ? 0.35 : sin(PI * t) ** 2;
  let thrust = running
    ? 0
    : fall
      ? 0.58 * t
      : hurt
        ? -sin(PI * t)
        : k === 'guarda'
          ? 0
          : between(
              [
                [0, 0],
                [0.3, -0.45],
                [0.41, -0.28],
                [0.5, 1],
                [0.59, 0.87],
                [0.83, 0.13],
                [1, 0],
              ],
              t,
            )[0];
  if (k === 'especial') {
    thrust += 0.21 * sin(b * 2);
    q += 0.32 * sin(b);
  }
  if (i !== 3) {
    const coral = i === 5,
      p = coral ? hair[1] : cloth[1],
      a = sin(b - 0.86),
      y =
        -18 +
        rd(
          2.35 * C -
            (running ? abs(S) * 9 : 0) -
            q * 4 -
            (k === 'golpe' && i === 4 ? sin(t * PI * 1.35) * 8 : 0) +
            (fall ? 6 * t : 0),
        ),
      x = rd(thrust * 9);
    for (let j of [-1, 1]) {
      let f = 7 * j + (running ? S * 6 * j : S * 1.6);
      oval(ink, f, y + 13, 5, 3);
      oval(p[1], f, y + 12, 4, 3);
      px(p[3], f, y + 12, 3, 1);
    }
    for (let j = 0; j < 3; j++) {
      let X = x - 15 - j * 3 + sin(b + j) * 2,
        Y = y + 6 - j * 5 + sin(b - j * 0.9) * 4;
      poly(ink, x - 5, y, X, Y - 8, X + 3, Y + 4, x - 5, y + 9);
      poly(p[2], x - 9, y, X + 1, Y - 6, X + 4, Y + 3, x - 9, y + 8);
      line(p[3], X + 2, Y - 4, x - 10, y, 2);
    }
    oval(ink, x, y + 1, 16, 14);
    oval(p[1], x, y + 1, 15, 13);
    oval(p[2], x + 1, y - 2, 14, 11);
    oval(snow[2], x + 4, y + 3, 10, 10);
    oval(white, x + 5, y, 9, 9);
    for (let j of [-1, 1]) {
      let X = x + j * 8 - 3 + a * 4 + sin(b + j) * 1.5 - 5 * thrust,
        Y = y - 16 + cos(b + j) * 3 - (coral ? 4 : 1) + thrust * 6;
      line(ink, x + j * 6, y - 10, X, Y, 5);
      line(gold[2], x + j * 6, y - 10, X, Y, 3);
      if (coral) {
        poly(ink, X - 4, Y + 4, X - 2, Y - 8, X + 5, Y + 2);
        poly(rose, X - 3, Y + 3, X - 2, Y - 6, X + 3, Y + 2);
      } else {
        oval(ink, X, Y, 5, 5);
        oval(p[2], X, Y, 4, 4);
        oval(p[3], X - 1, Y - 1, 3, 3);
      }
      px(white, X - 2, Y - 3, 2, 2);
    }
    for (let j of [2, 12]) {
      oval(ink, x + j, y, 1, hurt || fall ? 0 : 2);
      if (!hurt && !fall) px(white, x + j, y - 1);
    }
    px('#f08c78', x - 3, y + 3, 4, 2);
    px(ink, x + 6, y + 3, 3);
    px(ink, x + 7, y + 4);
    gem(x - 3, y + 9);
    return { tip: [x + 15, y] };
  }
}
export function sheet(i, k) {
  const c = document.createElement('canvas');
  c.width = W * 8;
  c.height = H * Math.ceil(clips[k] / 8);
  let g = c.getContext('2d', { willReadFrequently: true }),
    marks = [];
  for (let j = 0; j < clips[k]; j++) marks.push(paint(g, i, k, j, (j % 8) * W, (j >> 3) * H));
  return { c, marks };
}
export function atlas() {
  return roster.map((_, i) => Object.fromEntries(actions(i).map((k) => [k, sheet(i, k)])));
}
export function sprite(g, bank, i, k, t, x, y) {
  let f = min(clips[k] - 1, max(0, Math.floor(t * clips[k])));
  if (bank[1] instanceof Array) {
    const [sx, sy, w, h, dx, dy] = bank[1][i][k][f];
    g.drawImage(bank[0], sx, sy, w, h, rd(x) + dx, rd(y) + dy, w, h);
    return;
  }
  let data = bank[i][k];
  g.drawImage(data.c, W * (f % 8), H * (f >> 3), W, H, rd(x) - 96, rd(y) - 116, W, H);
  return data.marks[f];
}
