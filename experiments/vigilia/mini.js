import { drawNara } from './nara.js';
// Native pixel drawings. Facing left. Coordinates in pixels relative to each heel line.
// Foot contacts adapted from tools/iara/passos/sprite.cjs, reflected for the party.
const { round: R, cos, sin, PI, abs, min, max } = Math;
const paint = {
  q: '77dffa',
  f: 'fff0e7',
  k: '20172d',
  n: '100f23',
  v: '3c2950',
  p: '77527b',
  b: '7a3141',
  r: 'bf3c34',
  o: 'f27330',
  y: 'fcb42c',
  g: 'ffe089',
  w: 'ffffff',
  l: 'fffdf5',
  d: '294472',
  t: '166771',
  j: '25b797',
  m: '8dfade',
  h: '94a8b8',
  i: '565681',
  z: '228ace',
  u: '36b6f1',
  a: 'ffb6a2',
  s: 'e88577',
  e: '9a4746',
  C: 'd8c1ad',
  B: '913050',
  D: '4c1e40',
  F: 'f05868',
  S: 'aa5650',
  A: 'ce8053',
  W: 'ffbc71',
  T: '907498',
};
for (let c in paint) paint[c] = '#' + paint[c];
// Three different profiles, jawlines and brows. The same drawings supply the HUD.
export const faces = [
  [
    '     kkkkk',
    '   kkizzuvkk',
    '  kizuuuvvuvk',
    ' kiuuuvvvvvgk',
    'kuuvvaaavvyyk',
    'kvvakkeaskvvk',
    'kvankwasaekk',
    ' kannwaasmk',
    ' ksaawasskk',
    '  kasassvkk',
    '   kkkbk',
  ],
  [
    '     kk  kk',
    '  kkkorkkokk',
    ' koryyoooorrk',
    'krooorrorrbyyk',
    'krorassaarrgk',
    'kbaekkassobyk',
    ' ksankwaasrbk',
    ' kankwaasbbbk',
    ' kaaawasberk',
    '  keaasbbkk',
    '   kbbek',
  ],
  [
    '   kkkkkkk',
    '  kCwwwwCCkk',
    ' kCwCCTTCCCCk',
    'kCCBBBBBygBCk',
    'kCBkSSWACgyCk',
    'kCkAkkAASCTCk',
    'kTkAnlAWAgyTk',
    ' kSAnWAASkCTk',
    '  kAWAASTkTCk',
    '   kASSSkTCCk',
    '    kkkk',
  ],
];
const bodies = [
  [
    '..kkkkkkk',
    '.kyggyyyok',
    'koyyoookukk',
    'kuwwCykuuzk',
    'kzCwCykuuuk',
    '.kuCCykuuvk',
    '.kuCCykuvk',
    '..kebbyebk',
    '..kkgyykk',
  ],
  [
    '..kwwwwCkk',
    '.kwlwwwwCCk',
    'kwwCwCCCTCkk',
    'kChlhhhhiThk',
    'khhhiiihhiik',
    'kiihhhiivvvk',
    '.kttyttttdk',
    '.kebbyyybbk',
    '..kgygbbkk',
  ],
  [
    '...kkkykk',
    '..krBggBbk',
    '.kFBgBBBrk',
    '.kBgBggBDk',
    '.krgywCDbk',
    '..kggCDBk',
    '..kCyyCCk',
    '..kbbbbyk',
    '..kygoykk',
  ],
];
const legs = [
  // knee x/y, boot x/y, toe index. Body faces left.
  [-6, -10, -8, 0, 0],
  [-7, -9, -4, 0, 0],
  [-6, -8, 0, 0, 0],
  [-5, -9, 4, 0, 0],
  [-2, -11, 8, -1, 1],
  [2, -12, 11, -3, 2],
  [4, -14, 13, -6, 3],
  [6, -15, 14, -9, 4],
  [5, -13, 13, -10, 4],
  [2, -11, 11, -10, 4],
  [-2, -10, 8, -8, 3],
  [-6, -11, 3, -8, 3],
  [-8, -15, -1, -6, 2],
  [-9, -16, -7, -5, 1],
  [-9, -15, -10, -4, 1],
  [-8, -12, -11, -2, 1],
];
const boot = [
  ['...kbbk', '..keebk', 'kyoebbk', 'kkkkkkk'],
  ['..kbbk', '..kebk', '.keebk', 'kykkk'],
  ['.kbbk', 'kebbk', 'kykk', 'kk'],
  ['.kkbk', 'keebk', 'kbkk', 'kk'],
  ['.kkk', 'kbbbk', 'keekk', 'kyk'],
];
const ponies = [
  [
    '....kkkkk',
    '..kkizzuuk',
    '.kizuuvvuvk',
    'kuuvvkkkvuuk',
    'kvkkk..kkvvk',
    'kk......kvvk',
    '.........kvk',
    '.........kk',
  ],
  [
    '...kkkkk',
    '..kizzuukk',
    '.kzuuvvvuuk',
    'kuuvkkkvuuvkk',
    'kvkk...kkvuvuk',
    'kk.......kkvvk',
    '...........kk',
  ],
  ['...kkkk', '..kizzukk...kk', '.kzuuvuukkkkuk', 'kuuvkkvuuzuvk', 'vvkk..kkvvvk', 'kk......kkk'],
  [
    '.....kkk',
    '...kkizuk',
    '..kizuuuvk...k',
    '.kzuuvvvukkkuk',
    'kuuvkkkvuuuvk',
    'kvkk...kkvvk',
    'kk.......kk',
  ],
];
function channels(keys, t) {
  let n = 1;
  while (n < keys.length - 1 && t > keys[n][0]) n++;
  let a = keys[n - 1],
    b = keys[n],
    s = max(0, min(1, (t - a[0]) / (b[0] - a[0])));
  return a.slice(1).map((q, j) => q + (b[j + 1] - q) * s);
}
// x y of pelvis, x of shoulder, height of neck, wrist, blade angle,
// left and right ankle, counterbalancing hand.
const stances = [
  [1, -14, -2, -23, -12, -21, -0.43, -9, 9, 9, -18],
  [0, -15, 0, -24, -7, -19, -2.52, -8, 8, -5, -18],
  [1, -15, 0, -24, 7, -18, -1.48, -6, 4, -11, -24],
];
export function mini(ctx, i, k, f, count, OX, OY) {
  const t = f / (count - 1),
    loop = f / count,
    B = loop * 2 * PI,
    s = sin(B),
    c = cos(B),
    n = i === 0,
    b = i === 1,
    m = i === 2;
  const run = k === 'correr',
    idle = k === 'guarda',
    down = k === 'queda',
    heavy = k === 'especial',
    strike = k === 'contra';
  const base = stances[i],
    first = [0, ...base],
    last = [1, ...base];
  let pos = base.slice(),
    rise = 0,
    backRise = 0,
    fling = 0;
  if (idle) {
    // Different accents. The duelist checks range, the knight sinks into her stance,
    // the caster raises her casting palm as the staff touches the ground.
    const u = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23][f];
    const sway = [
      0, 0, 0, 0.1, 0.28, 0.52, 0.74, 0.92, 1, 1, 0.96, 0.86, 0.75, 0.66, 0.61, 0.55, 0.5, 0.43, 0.31, 0.23,
      0.14, 0.08, 0.03, 0,
    ][u];
    pos = base.map(
      (v, h) =>
        v +
        [
          [-2, 2, -3, 2, -3, 1, 0.22, 0, 0, 2, -3],
          [1, 2, 2, 2, 1, 2, -0.2, 0, 0, 1, 2],
          [-1, 1, -2, 1, 0, 1, -0.09, 0, 0, -2, -3],
        ][i][h] *
          sway,
    );
    pos[6] += sin(B - 0.45) * 0.09;
    pos[5] += cos(B * 2 - 0.35) * 0.72;
    if (m) pos[10] += s * 1.4;
  } else if (run) {
    let h = [-16, -15, -14, -15, -16, -17, -18, -17][f % 8];
    let X = [-5, -6, -7, -7, -6, -5, -4, -4][f % 8];
    pos = [
      0,
      h,
      X,
      h - 7,
      n ? X - 5 : b ? X - 6 : 2,
      h - 3,
      n ? -0.26 + c * 0.15 : b ? -2.75 + c * 0.14 : -1.08,
      0,
      0,
      5 + 5 * s,
      h - 4 + 4 * c,
    ];
  } else if (k === 'dano' || down) {
    pos = channels(
      [
        first,
        [0.17, 3, -14, 8, -22, 1, -15, n ? 0.35 : b ? -2.9 : -1.9, -5, 10, 10, -16],
        [0.49, 5, -11, 8, -20, 1, -13, n ? 0.44 : b ? -2.86 : -2.1, -4, 12, 12, -13],
        down ? [1, 1, -6, -4, -13, -10, -6, m ? -0.27 : 0.11, -6, 10, 3, -5] : last,
      ],
      t,
    );
    backRise = down ? 1 : 0;
  } else if (k === 'esquiva') {
    pos = channels(
      [
        first,
        [0.14, 2, -10, -3, -18, -11, -14, -0.17, -6, 10, 9, -12],
        [0.36, 7, -14, 4, -21, -7, -21, -1.2, 0, 13, 16, -20],
        [0.54, 8, -11, 2, -16, -10, -13, -0.11, 0, 16, 14, -9],
        [0.73, 6, -7, -1, -13, -12, -10, -0.26, -4, 17, 11, -5],
        last,
      ],
      t,
    );
    rise = 5 * max(0, sin((t - 0.27) * PI * 3));
    backRise = 4 * max(0, sin((t - 0.13) * PI * 3));
  } else if (k === 'aparo') {
    pos = channels(
      [
        first,
        [0.15, -2, -13, -5, -22, -13, -18, -1.14, -11, 8, 4, -19],
        [0.3, -1, -11, -3, -20, -11, -17, -1.3, -11, 10, 6, -18],
        [0.62, -3, -13, -6, -22, -15, -19, -1.15, -12, 9, 6, -21],
        last,
      ],
      t,
    );
  } else if (m) {
    const heal = k === 'tecnica';
    pos = channels(
      [
        first,
        [0.22, 3, -13, 3, -22, 8, -18, -1.86, -6, 6, -5, -19],
        [0.37, 2, -14, 0, -24, 4, -26, -1.2, -6, 7, -11, -23],
        heal
          ? [0.51, -2, -16, -3, -25, -9, -29, -1.16, -8, 7, -13, -28]
          : [0.5, -4, -11, -8, -18, -18, -19, -0.23, -11, 8, 3, -20],
        [0.69, -3, -12, -6, -21, -12, -18, -0.96, -10, 7, 1, -18],
        last,
      ],
      t,
    );
  } else if (b) {
    const block = k === 'tecnica';
    pos = channels(
      [
        first,
        [0.18, 2, -12, 3, -21, -2, -18, -2.72, -7, 9, 1, -19],
        [0.33, 4, -16, 5, -25, 0, -30, -2.89, -6, 10, 1, -28],
        [0.425, 1, -16, -1, -26, -10, -30, -1.72, -9, 10, -9, -27],
        block
          ? [0.5, -2, -12, -4, -21, -12, -17, -1.36, -12, 11, -8, -15]
          : [0.5, -6, -10, -10, -17, -20, -17, strike ? -0.24 : 0.13, -15, 10, -16, -16],
        block
          ? [0.68, -3, -11, -4, -21, -13, -17, -1.28, -12, 11, -8, -15]
          : [0.62, -6, -9, -10, -15, -19, -11, 0.4, -15, 10, -15, -12],
        [0.81, -3, -11, -5, -19, -13, -16, -0.52, -12, 10, -10, -16],
        last,
      ],
      t,
    );
  } else {
    pos = channels(
      [
        first,
        [0.12, 2, -13, 0, -22, -8, -21, heavy ? -1.46 : -0.38, -8, 9, 9, -16],
        [0.29, 5, -11, 4, -19, -3, -15, heavy ? -1.25 : 0.04, -6, 11, 12, -21],
        [0.39, 4, -10, 0, -18, -6, -16, 0, -7, 10, 10, -22],
        [0.45, 0, -12, -5, -20, -14, -20, -0.05, -11, 10, 7, -21],
        [0.5, -6, -10, -12, -17, -25, -18, strike ? -0.4 : -0.04, -17, 11, 1, -22],
        [0.58, -7, -9, -13, -16, -25, -17, strike ? 0.17 : -0.03, -18, 11, 0, -20],
        [0.72, -4, -11, -8, -18, -17, -19, heavy ? -1.1 : -0.12, -15, 10, 4, -16],
        [0.88, 0, -13, -3, -22, -10, -18, -0.45, -9, 9, 8, -17],
        last,
      ],
      t,
    );
    rise = max(0, 1 - abs(t - 0.426) * 15) * 3;
  }
  if (n && k === 'tecnica') {
    // Two preparatory cuts for the rhythm hits, then the long thrust.
    for (const beat of [0.035, 0.43]) {
      const reach = max(0, 1 - abs(t - beat) / 0.06);
      pos[2] -= 6 * reach;
      pos[4] -= 12 * reach;
      pos[5] -= 4 * reach;
      pos[6] += (beat < 0.25 ? -0.64 : 0.32) * reach;
    }
  }
  if (m && strike) {
    pos[6] -= 0.4 * sin(t * PI);
    pos[5] -= 4 * sin(t * PI);
  }
  let [x, y, X, Y, U, V, angle, L, Rt, J, K] = pos.map((v, j) => (j === 6 ? v : R(v)));
  let flow = run ? 1 : min(1, abs(X - x) / 8),
    wave = sin(B - 0.64),
    drift = sin(B * 2 - 0.9);
  function dot(q, a, d, w = 1, h = 1) {
    ctx.fillStyle = paint[q];
    ctx.fillRect(
      OX +
        ((k === 'voltar' && f >= 3 && f < 21) || (k === 'especial' && f >= 49 && f <= 56)
          ? -R(a) - w + 1
          : R(a)),
      OY + R(d),
      w,
      h,
    );
  }
  function stamp(a, d, icon, shade = false) {
    for (let j = 0; j < icon.length; j++)
      for (let h = 0; h < icon[j].length; h++) {
        let q = icon[j][h];
        if (paint[q])
          dot(
            shade
              ? { y: 'o', o: 'r', b: 'v', s: 'e', p: 'i', w: 'C', C: 'T', a: 's', h: 'i', i: 'v', l: 'h' }[
                  q
                ] || q
              : q,
            a + h,
            d + j,
          );
      }
  }
  function line(q, a, d, A, D, w = 1) {
    let length = max(1, abs(R(A) - R(a)), abs(R(D) - R(d)));
    for (let j = 0; j <= length; j++)
      dot(q, a + ((A - a) * j) / length - ((w - 1) >> 1), d + ((D - d) * j) / length - ((w - 1) >> 1), w, w);
  }
  function fill(q, ...v) {
    let pairs = [];
    for (let j = 0; j < v.length; j += 2) pairs.push([R(v[j]), R(v[j + 1])]);
    for (let k = 0; k < pairs.length; k++) line(q, ...pairs[k], ...pairs[(k + 1) % pairs.length]);
    let ys = pairs.map((r) => r[1]);
    for (let z = min(...ys); z <= max(...ys); z++) {
      let xs = [];
      pairs.forEach(([a, h], j) => {
        let [A, H] = pairs[(j + 1) % pairs.length];
        if (h > z != H > z) xs.push(R(a + ((A - a) * (z - h)) / (H - h)));
      });
      xs.sort((a, b) => a - b);
      for (let j = 0; j < xs.length; j += 2) dot(q, xs[j], z, xs[j + 1] - xs[j] + 1);
    }
  }
  if (n) {
    const flip = (k === 'voltar' && f >= 3 && f < 21) || (k === 'especial' && f >= 49 && f <= 56);
    const marks = drawNara({ k, f, count, pos, rise, backRise, legs, dot, line, stamp, fill });
    if (flip) for (let p of Object.values(marks)) p[0] = -p[0];
    return marks;
  }
  function leg(far) {
    let foot = far ? Rt : L,
      fy = -R(far ? backRise : rise),
      knee = far ? R((foot + x) * 0.5) - 1 : L - 1,
      ky = R((y + fy) / 2) - 1,
      idx = 0;
    if (run) {
      [knee, ky, foot, fy, idx] = legs[(f + (far ? 8 : 0)) % 16];
    }
    if (down && far) {
      ky = min(-3, ky + R(t * 3));
      knee -= R(6 * t);
    }
    let hip = x + (far ? 2 : -2);
    let p = b ? 'i' : m ? 'B' : 'p';
    line('k', hip, y, knee, ky, 6);
    line(far ? 'v' : p, hip, y, knee, ky, 4);
    line(far ? 'k' : 'v', hip + 1, y, knee + 1, ky, 2);
    if (!far) line(b ? 'h' : m ? 'F' : 'T', hip - 1, y - 1, knee - 1, ky - 1);
    let end = fy - 2;
    line('k', knee, ky, foot, end, 5);
    line(far ? 'v' : b ? 'i' : 'b', knee, ky, foot, end, 3);
    line(far ? 'b' : b ? 'h' : 'e', knee - 1, ky, foot - 1, end);
    stamp(knee - 2, ky - 2, b ? ['.kkk.', 'khwhk', 'khhik', '.kvk.'] : ['kppvk', 'kyobk', '.bbk.'], far);
    let bootInk = boot[idx];
    if (b) bootInk = bootInk.map((row) => row.replaceAll('b', 'i').replaceAll('e', 'h'));
    stamp(foot - 4, fy - bootInk.length + 1, bootInk, far);
    return [foot, fy];
  }
  const nearHair = X + 3,
    headY = Y - 11 + (down ? R(3 * t) : 0);
  if (b || m) {
    let tail = R(x + (m ? 11 : 16) + wave * 2 + flow * 6),
      hem = R((m ? -2 : -5) - flow * 9 + sin(B + 0.5));
    fill('k', X + 2, Y - 1, X + 7, Y + 1, tail, hem - 3, tail - 2, hem + 1, x - 3, y + 4);
    fill(m ? 'D' : 'd', X + 3, Y, X + 6, Y + 2, tail - 1, hem - 3, tail - 3, hem, x - 1, y + 4);
    fill(m ? 'B' : 't', X + 4, Y + 1, X + 6, Y + 3, tail - 2, hem - 3, tail - 6, hem - 4);
    if (b) {
      const tx = tail + R(2.4 * sin(B * 2 - 1)),
        ty = hem - 3 + R(2 * sin(B * 2 - 0.4));
      fill('k', tail - 9, hem - 11, tx, ty - 5, tx + 1, ty, tail - 5, hem - 1, tail - 7, hem - 6);
      fill('t', tail - 8, hem - 10, tx - 1, ty - 5, tx, ty - 1, tail - 5, hem - 2);
      line('j', tail - 8, hem - 10, tx - 1, ty - 5);
      line('y', tail - 5, hem - 2, tx, ty - 1);
    } else line('y', tail - 4, hem - 2, tail - 2, hem - 3);
  }
  if (n) {
    let start = X + 2,
      up = Y + 1;
    for (let j = 0; j < 18; j++) {
      let h = up + R(j * (0.28 - flow * 0.55) + sin(B * 2 - j * 0.29) * j * 0.2);
      dot('k', start + j, h, 1, j < 14 ? 4 : 3);
      dot(j < 9 ? 'y' : 'o', start + j, h + 1, 1, j < 14 ? 2 : 1);
      if (j < 7) dot('g', start + j, h + 1);
    }
  }
  const rear = leg(true),
    front = leg(false);
  if (m || n) {
    let hem = m && !run ? -2 - R(max(rise, backRise)) : min(-1, y + 6),
      len = R(x + 9 + flow * 4 + wave);
    fill(
      'k',
      x - 4,
      y - 3,
      x + 4,
      y - 4,
      len,
      hem - 2,
      x + 3,
      hem + 1,
      x - 1,
      y + 3,
      x - 7,
      hem,
      x - 8,
      hem - 2,
    );
    fill(
      m ? 'B' : 'u',
      x - 3,
      y - 2,
      x + 3,
      y - 2,
      len - 1,
      hem - 3,
      x + 3,
      hem,
      x - 1,
      y + 2,
      x - 6,
      hem - 1,
      x - 7,
      hem - 2,
    );
    line('g', x + 3, hem - 1, len - 2, hem - 3);
    if (m) {
      fill('C', x - 2, y - 1, x + 1, y, x + 4, hem - 1, x, hem - 2);
      line('w', x - 2, y, x, hem - 3);
      line('y', x - 4, y + 2, x - 6, hem - 2);
    } else line('z', x + 3, y, x + 6, hem - 3);
  }
  function arm(a, d, endX, endY, near, grip) {
    let dx = endX - a,
      dy = endY - d,
      D = max(1, Math.hypot(dx, dy)),
      bend = R(min(4, Math.sqrt(max(0, 38 - (D * D) / 4))));
    let elbowX = R((a + endX) / 2 + ((dx < 0 ? 1 : -1) * dy * bend) / D),
      elbowY = R((d + endY) / 2 + (abs(dx) * bend) / D);
    for (let [q, width] of [
      ['k', 5],
      [b ? 'i' : m ? 'D' : 'u', 3],
    ]) {
      line(q, a, d, elbowX, elbowY, width);
      line(width === 5 ? 'k' : b ? 'h' : m ? 'S' : 'v', elbowX, elbowY, endX, endY, width - 1);
    }
    line(b ? 'h' : m ? 'F' : 'z', a - 1, d - 1, elbowX - 1, elbowY - 1);
    if (m && !grip) {
      elbowY = min(elbowY, -9);
      fill('k', elbowX - 2, elbowY, elbowX + 3, elbowY - 1, elbowX + 4, elbowY + 7, elbowX, elbowY + 9);
      fill('B', elbowX - 1, elbowY, elbowX + 2, elbowY, elbowX + 3, elbowY + 6, elbowX, elbowY + 8);
      line('y', elbowX, elbowY + 7, elbowX + 3, elbowY + 5);
    }
    if (!grip)
      stamp(endX - 2, endY - 2, m ? ['.A.A', 'kWWA', 'kAAAS', '.kkk'] : ['..k..', '.kwak', 'kasak', '.ksk.']);
  }
  if (b) {
    J = U + R(4 * cos(angle));
    K = V - R(4 * sin(angle));
  }
  arm(X + (m ? -2 : 2), Y + 2, J, K, false, b);
  fill('k', X - 4, Y, X + 4, Y, x + 4, y + 1, x - 4, y);
  fill(b ? 'i' : m ? 'D' : 'u', X - 3, Y + 1, X + 3, Y + 1, x + 3, y, x - 3, y);
  stamp(X - 5, Y, bodies[i]);
  line('k', x - 4, y, x + 4, y);
  line('e', x - 4, y - 1, x + 4, y - 1);
  dot('g', x - 1, y - 1, 2);
  if (b) stamp(x - 3, y, ['kyyyk', 'kidiik', '.ktyk', '..kk']);
  if (n) stamp(X - 5, Y - 1, ['.kyggyyykk', '..kooyyyok', '...kbrrbk']);
  if (n) {
    let p = ponies[[0, 1, 2, 3, 2, 1, 0, 3][(R((1 + sin(B - 0.6)) * 2.5) + 2) % 8]];
    stamp(nearHair, headY - 1 + R(wave * 1.45), p);
    stamp(nearHair - 1, headY, ['.kkk', 'kygyk', 'kook']);
  }
  if (m) {
    for (let l = 0; l < 3; l++) {
      let end = X + R(12 + 3 * flow + 2 * sin(B - l)),
        ey = R(Y - 1 + 4 * l - 5 * flow + 2 * cos(B - l));
      fill(
        'k',
        X + 1,
        headY + 5 + l * 3,
        X + 6,
        headY + 4 + l * 3,
        end,
        ey - 3,
        end + 1,
        ey - 5,
        end + 1,
        ey - 1,
        end - 3,
        ey + 1,
        X + 3,
        ey,
      );
      fill('C', X + 3, headY + 6 + l * 3, X + 5, headY + 5 + l * 3, end, ey - 2, end - 3, ey, X + 4, ey - 2);
      line('w', X + 5, headY + 5 + l * 3, end - 2, ey - 3);
    }
  }
  let hx = X - 7 + (down ? -R(t * 2) : 0);
  stamp(hx, headY, faces[i]);
  if (k === 'dano' || down || (idle && f === 17)) line('k', hx + 3, headY + 6, hx + 5, headY + 6);
  if (b) stamp(X + 1, Y, ['..kkk', '.kwwCk', 'kwlwwCk', 'kCwhhTk', '.khiik', '..kkk']);
  arm(X + (m ? 3 : -2), Y + 2, U, V, true, true);
  let pt = (d, w = 0) => [U - R(d * cos(angle) - w * sin(angle)), V + R(d * sin(angle) + w * cos(angle))];
  let blade = (q, a, h, w = 1, v = 0) => line(q, ...pt(a, v), ...pt(h, v), w);
  let length = n ? 24 : b ? 27 : 18;
  if (m) {
    let tail = idle
      ? min(20, R((-V - 1) / -sin(angle)))
      : min(13, Math.floor((-V - 1) / max(0.05, -sin(angle))));
    blade('k', -tail, 17, 3);
    blade('y', -tail, 17);
    stamp(...pt(17).map((z) => z - 3), [
      '..kkk',
      '.kygyk',
      'kyk.kyk',
      'kgmmmyk',
      'kyjtjyk',
      '.koyok',
      '..kyk',
    ]);
  } else {
    blade('k', -6, 4, 3);
    blade('b', -5, 4);
    if (b) {
      fill('k', ...pt(4, -3), ...pt(23, -3), ...pt(length), ...pt(23, 3), ...pt(4, 3));
      fill('i', ...pt(5, -2), ...pt(23, -2), ...pt(26), ...pt(23, 2), ...pt(5, 2));
      blade('h', 5, 23, 2, -1);
      blade('l', 6, 23, 1, -2);
      blade('d', 6, 19, 1, 1);
      if (k === 'tecnica') {
        let flash = 5 + (f % 19);
        blade('m', flash - 1, flash + 1, 1, -1);
        blade('l', flash, flash + 1, 1, 0);
      }
    } else {
      blade('k', 3, length, 3);
      blade('h', 4, length);
      blade('l', 5, length - 4);
    }
    line('k', ...pt(3, -3), ...pt(3, 3), 3);
    line('y', ...pt(3, -3), ...pt(3, 3));
    dot('g', ...pt(3, -3));
  }
  if ((b && angle < -1.62) || (m && U > X + 1)) {
    stamp(hx, headY, faces[i]);
    if (k === 'dano' || down || (idle && f === 17)) line('k', hx + 3, headY + 6, hx + 5, headY + 6);
  }
  if (b) stamp(J - 2, K - 2, ['.kkk', 'kwhik', 'khiik', '.kvk']);
  stamp(
    U - 2,
    V - 2,
    b
      ? ['.kkk', 'klhik', 'khivk', '.kkk']
      : m
        ? ['.kkk', 'kWAAk', 'kASk', '.kkk']
        : ['.kkk', 'kwayk', 'kask', '.kkk'],
  );
  return { hand: [U, V], tip: pt(length), front, rear, face: [hx, headY] };
}
