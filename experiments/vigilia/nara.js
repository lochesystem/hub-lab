import { katana, somersault } from './iai.js';
import { cutFrame, paintArc } from './cortes.js';
// Atlas nativo da duelista. Linhas de cabelo e tecido são desenhadas atrás dos apoios.
// Um espaço é transparente. As três vistas da cabeça compartilham a altura dos olhos.
const side = [
  '    zzzzzzz',
  '  zzuuuuuuuzz',
  ' zuuqqquuuuuuz',
  'zuqquuuuuuuuuuz',
  'zuuuuuuuuuuuuzz',
  'zuuzzuuuuzuuuzz',
  'zzfkksffkkzzuzd',
  'dzfkffffkffzzsd',
  ' dzkffffkffssdd',
  '  fffwfffaazdd',
  '  affffffszdd',
  '    assssd',
];
const front = [
  '    zzzzzzz',
  '  zzuuuuuuuzz',
  ' zuuqqquuuuuuz',
  'zuqquuuuuuuuuuz',
  'zuuuuuuuuuuuuzz',
  'zuuuzuuuuuzuuuz',
  'zzfkkkfffkkkfzz',
  'dzffkfffffkffzd',
  'dsffkfffffkffsd',
  ' daafffffffaad',
  '  dsfffffffad',
  '    asssss',
];
const profile = [
  '    zzzzzzz',
  '  zzuuuuuuuzz',
  ' zuuqqquuuuuuz',
  'zuquuuuuuuuuuz',
  'zuuuuuuuzuuuuuz',
  'zzzuuuzzzzuuuzz',
  ' zfkkkzzzzzzzzd',
  ' ffkfffzzsszddd',
  ' ffkfffzaasddd',
  ' affffffzddddd',
  '  fffffsddd',
  '   asssd',
];
const jacket = [
  '  kkddddkk',
  ' kgggoooggk',
  ' gooooookoo',
  ' goookkkoor',
  ' roooovooor',
  ' rokkkkoorv',
  ' vroovooorv',
  ' krookkkorr',
  ' kroooooork',
  ' kkddkddkkk',
  '  vvvggvvv',
];
const shorts = ['  kkkkkkkkk', ' kddddddvvvk', ' vddvvkvvddk', ' vvvkk kvvvk', '  hhh   hhh'];
const shoe = [
  ['  kkdd', '  hhdd', '  vvvk', ' kwwdk', 'kddddkk', 'kkkkkkk'],
  ['   vvk', '   hhdk', '  kddk', ' kwdk', 'kkdk', 'kk'],
  ['    kk', '   hhd', '  vvvk', ' wwkk', 'kdkk', 'kk'],
  ['  hhd', '  vvk', ' kwwk', 'kddk', ' kk'],
  [' hhd', ' kvvk', ' kwwk', ' kddk', '  kk'],
];
const { sin, cos, round: R, min, max, PI, abs } = Math;
export function drawNara({ k, f, count, pos, rise, backRise, legs, dot, line, stamp, fill }) {
  const back = k === 'voltar',
    stage = back ? f : -1;
  const sprint = k === 'correr' || (back && f >= 4 && f < 20),
    idle = k === 'guarda';
  const pivot = back && !sprint,
    brake = f >= 20;
  const stride = back ? f - 4 : f,
    phase = 2 * PI * (sprint ? stride / 16 : f / count);
  const sway = sin(phase),
    trail = sin(phase * 2 - 0.65);
  const flip = back && f >= 3 && f < 21;
  // Turn in three views. The blade turns edge-on before the leading foot takes weight.
  if (back) {
    if (sprint) {
      const h = [-17, -16, -15, -16, -17, -18, -19, -18][stride % 8];
      const lean = [-5, -6, -7, -7, -6, -5, -4, -4][stride % 8];
      pos = [
        0,
        h,
        lean,
        h - 9,
        lean - 5 + sway * 2,
        h - 4 + 3 * cos(phase),
        -0.19 + 0.12 * sway,
        0,
        0,
        7 - 4 * sway,
        h - 3 - 3 * cos(phase),
      ];
    } else
      pos = {
        0: [0, -14, -3, -24, -11, -20, -0.32, -8, 9, 10, -19],
        1: [1, -13, 0, -23, -8, -17, -0.27, -6, 8, 10, -18],
        2: [2, -14, 3, -24, -4, -16, -0.24, -4, 8, 11, -19],
        3: [-2, -15, -5, -24, -9, -18, -0.26, -7, 5, 8, -19],
        20: [0, -13, -2, -22, -10, -17, -0.32, -10, 6, 7, -19],
        21: [2, -13, 1, -23, -5, -16, -0.22, -6, 9, 9, -17],
        22: [1, -15, -2, -25, -9, -19, -0.34, -7, 8, 10, -19],
        23: [0, -16, -2, -26, -11, -21, -0.42, -7, 7, 9, -19],
      }[f];
  }
  const iai = k === 'especial';
  if (iai && f >= 28 && f <= 40) return somersault(f, profile, line, dot, stamp);
  const cut = cutFrame(k, f);
  if (cut) {
    pos = cut.pos;
    rise = cut.rise;
    backRise = cut.backRise;
    if (!iai && (k !== 'tecnica' || f < 27 || f > 34)) paintArc(k, f, line, dot);
  }
  let [x, y, X, Y, U, V, A, L, T, J, K] = pos.map((a, i) => (i === 6 ? a : R(a)));
  if (idle) {
    y -= 2;
    Y -= 3;
    U += 1;
    V -= 1;
    L += 2;
    T -= 2;
    J += 1;
    K += 1;
  } else if (!back && !cut) {
    Y -= 2;
    y -= 1;
    V -= 1;
  }
  const hx = X - 8,
    hy = Y - 12;
  let fan = sprint ? 1 : min(1, abs(X - x) / 10);
  if (pivot) fan = [0.18, 0.05, -0.25, 0.5][brake ? 23 - f : f];
  // Long blue locks, with separate tips that lag the head.
  const turnHair = { 1: 0.53, 2: -0.15, 3: 0.26, 20: 0.72, 21: -0.42, 22: 0.12, 23: 0.72 }[f];
  const curl = back && pivot && turnHair != null ? turnHair : 1;
  for (let part = 1; part >= 0; part--) {
    let prev = [X + 4, Y - 6];
    for (let layer = 0; layer < 3; layer++) {
      prev = [X + 4, Y - 6];
      for (let j = 0; j <= 23; j++) {
        const r = j / 23;
        let a = X + 4 + R((r * (11 + 11 * fan) + sin(phase - j * 0.24 + part) * r * 3) * curl) - part * 3;
        let h =
          Y -
          6 +
          R(
            r * (17 - 16 * fan) +
              r * r * (3 + trail * 2 - 3 * fan) +
              part * r * 5 +
              sin(phase * 2 - j * 0.29 + part) * r * 2,
          );
        h = min(-5 + R(r * 4), h);
        let width = max(1, R((part ? 5 : 9) * (1 - r * r)));
        if (layer === 0) line('d', ...prev, a, h, width);
        if (layer === 1 && width > 1) line('z', prev[0], prev[1] - 1, a, h - 1, width - 1);
        if (layer === 2 && width > 4 && !part) line('u', prev[0], prev[1] - 2, a, h - 2, width - 4);
        prev = [a, h];
      }
    }
  }
  function leg(far) {
    let foot = far ? T : L,
      fy = -R(far ? backRise : rise),
      knee = far ? R((foot + x) / 2) : foot,
      ky = R((y + fy) / 2),
      boot = 0;
    if (sprint) [knee, ky, foot, fy, boot] = legs[(stride + (far ? 8 : 0)) % 16];
    if (pivot && ((stage === 2 && !far) || (stage === 21 && far))) fy = -3;
    const hip = x + (far ? 3 : -3);
    line(far ? 'v' : 'e', hip, y + 1, knee, ky, 5);
    line(far ? 'S' : 'a', hip, y + 1, knee, ky, 4);
    line(far ? 's' : 'a', hip - 1, y + 2, knee - 1, ky, 3);
    if (!far) line('f', hip - 1, y + 2, knee - 1, ky, 2);
    line('k', knee, ky, foot, fy - 3, 4);
    line('d', knee - 1, ky, foot - 1, fy - 3, 2);
    dot('h', knee - 1, ky, 3);
    stamp(foot - 3, fy - shoe[boot].length + 1, shoe[boot], far);
    return [foot, fy];
  }
  const rear = leg(true),
    fore = leg(false);
  function sleeve(a, d, u, v, far) {
    const ex = R((a + u) / 2) + (u < a ? 1 : -1),
      ey = R((v + d) / 2) + 3;
    for (const [ink, width] of [
      ['v', 6],
      [far ? 'r' : 'o', 5],
    ]) {
      line(ink, a, d, ex, ey, width);
      line(ink, ex, ey, u, v, width - 1);
    }
    line(far ? 'o' : 'g', a - 1, d - 1, ex - 1, ey - 1, 2);
    dot('v', ex - 2, ey - 1, 5, 2);
    dot('v', u - 2, v - 2, 5, 4);
    stamp(u - 2, v - 1, [' affa', 'affff', ' sas ']);
  }
  sleeve(X + 3, Y + 3, J, K, true);
  fill('v', X - 4, Y, X + 5, Y, x + 5, y + 2, x - 5, y + 2);
  fill('o', X - 4, Y + 1, X + 4, Y + 1, x + 4, y, x - 4, y);
  stamp(x - 6, y, shorts);
  if (k === 'tecnica' && f >= 24 && f <= 27) {
    stamp(X - 5, Y, [
      ' kdddddddk',
      'goooooooog',
      'goovvvvooo',
      'oovvggvvoo',
      'oovgoogvoo',
      'rovvggvvor',
      'rroovvoorr',
      'vrrroorrrv',
      ' kvvvvvvk',
    ]);
  } else stamp(X - 5, Y, jacket);
  line('k', x - 5, y, x + 5, y, 2);
  dot('g', x - 1, y, 3, 2);
  sleeve(X + (cut && U > X ? 3 : -3), Y + 3, U, V, false);
  const face = pivot && [1, 2, 21].includes(stage) ? front : sprint || (cut && X < x - 3) ? profile : side;
  stamp(hx, hy, face);
  if (k === 'tecnica' && f >= 24 && f <= 26)
    stamp(hx, hy + 5, [
      'zuuuuuuuuuzzzu',
      'zzuuuuuuuuzzzz',
      ' zzzzuuuzzzzzd',
      ' dzzzzzzzzzdd',
      '  ddzzzzzzdd',
      '   ddddddd',
    ]);
  if ((idle && [16, 17].includes(f)) || k === 'dano' || k === 'queda') {
    dot('f', hx + 3, hy + 6, 7, 3);
    dot('k', hx + 3, hy + 7, 2);
    dot('k', hx + 7, hy + 7, 3);
  }
  if (k === 'dano' || k === 'queda') A = min(A, 0.13);
  let len = pivot ? [23, 14, 5, 14, 17, 6, 17, 23][f < 4 ? f : f - 16] : 24;
  if (cut) len = cut.length;
  if (k === 'tecnica' && f >= 27 && f <= 34) paintArc(k, f, line, dot);
  if (iai && f >= 4 && f <= 19) {
    const sy = K + 1;
    line('k', J - 1, sy, J + 23, sy + 3, 4);
    line('d', J, sy, J + 22, sy + 3, 2);
    line('y', J - 1, sy - 1, J - 1, sy + 2, 2);
    dot('y', J + 22, sy + 2, 2, 3);
    stamp(J - 2, sy - 2, ['.kkk', 'afww', 'assk']);
  }
  const draw = iai && f >= 4 && f <= 13 ? { 4: 0.28, 5: 0.12, 12: 0.26, 13: 0.54 }[f] || 0 : 1;
  const tip = katana(line, dot, stamp, U, V, A, len, draw);
  return { hand: [U, V], tip, front: fore, rear, face: [hx, hy] };
}
