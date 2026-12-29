// Cervo das Comportas. Native pixel coordinates relative to the hoof line.
// A key describes pelvis, withers, brow, pitch, foreleg lift, drag in the mane.
const { cos, sin, PI, round: R, max, min } = Math;
const ink = '#1b142d',
  night = '#30203f',
  plum = '#503053',
  violet = '#754768',
  rim = '#ab6880',
  wine = '#793247',
  red = '#b74a46',
  ember = '#f17a44',
  gold = '#ffba68',
  cream = '#fff3cb',
  bone = '#e8c195',
  ochre = '#ac7460',
  dark = '#693f48',
  tide = '#16748a',
  jade = '#35dabb',
  ice = '#b9ffdf';
const keys = {
  // pelvis   withers  skull   pitch  lift  wind
  guarda: [
    [0, -15, -21, 5, -24, 19, -27, 0, 0, 0],
    [5, -15, -22, 5, -26, 18, -29, -0.06, 0, 1],
    [9, -15, -22, 5, -26, 18, -30, -0.1, 0, 0],
    [13, -15, -21, 6, -23, 20, -26, 0.04, 0, -1],
    [16, -15, -20, 6, -22, 21, -24, 0.12, 0, -2],
    [19, -15, -21, 6, -23, 20, -25, 0.08, 0, -1],
    [24, -15, -21, 5, -24, 19, -27, 0, 0, 0],
  ],
  golpe: [
    [0, -15, -21, 5, -24, 19, -27, 0, 0, 0],
    [3, -18, -22, 2, -27, 14, -31, -0.28, 3, -1],
    [6, -19, -20, 0, -22, 14, -23, 0.15, 6, -1],
    [9, -20, -18, -1, -17, 13, -12, 0.6, 2, -3],
    [10, -20, -18, 0, -17, 14, -12, 0.62, 1, -2],
    [11, -15, -21, 6, -20, 21, -15, 0.48, 0, 4],
    [12, -10, -23, 13, -24, 28, -23, -0.12, 3, 7],
    [13, -9, -21, 13, -28, 26, -32, -0.68, 8, 6],
    [14, -10, -20, 12, -30, 23, -36, -0.93, 11, 5],
    [16, -11, -19, 10, -29, 21, -35, -0.81, 10, 2],
    [19, -12, -22, 9, -21, 23, -22, 0.12, 0, -1],
    [21, -14, -20, 7, -21, 21, -23, 0.16, 0, -2],
    [23, -15, -21, 5, -24, 19, -27, 0, 0, 0],
  ],
  tecnica: [
    [0, -15, -21, 5, -24, 19, -27, 0, 0, 0],
    [7, -17, -20, 1, -21, 15, -22, 0.16, 0, -1],
    [14, -18, -20, -2, -26, 10, -30, -0.15, 3, -2],
    [19, -19, -19, -3, -29, 9, -35, -0.46, 8, -3],
    [21, -18, -20, 0, -27, 13, -30, 0.02, 6, 1],
    [23, -12, -23, 9, -23, 23, -22, 0.68, 2, 6],
    [24, -9, -23, 13, -20, 27, -18, 0.99, 0, 7],
    [26, -8, -22, 13, -18, 27, -15, 1.02, 0, 7],
    [30, -9, -21, 12, -17, 26, -13, 0.8, 0, 4],
    [35, -10, -20, 10, -19, 24, -18, 0.44, 0, 0],
    [41, -14, -22, 6, -26, 20, -29, -0.14, 2, -1],
    [47, -15, -21, 5, -24, 19, -27, 0, 0, 0],
  ],
  especial: [
    [0, -15, -21, 5, -24, 19, -27, 0, 0, 0],
    [9, -18, -19, 2, -18, 17, -17, 0.34, 0, -2],
    [15, -19, -19, -2, -25, 10, -29, -0.24, 4, 2],
    [23, -18, -21, -5, -33, 5, -37, -0.77, 19, 5],
    [26, -16, -22, -3, -34, 6, -38, -0.8, 21, 4],
    [29, -12, -24, 6, -31, 19, -34, -0.38, 16, 6],
    [31, -9, -25, 12, -26, 26, -26, 0.24, 7, 7],
    [32, -8, -24, 13, -20, 27, -18, 0.59, 0, 8],
    [34, -8, -21, 13, -15, 27, -12, 0.69, 0, 7],
    [38, -10, -18, 11, -15, 25, -11, 0.6, 0, 1],
    [44, -12, -19, 9, -18, 23, -15, 0.45, 0, -2],
    [52, -13, -21, 8, -24, 22, -26, 0.08, 1, -1],
    [58, -15, -22, 5, -26, 18, -30, -0.1, 0, 0],
    [63, -15, -21, 5, -24, 19, -27, 0, 0, 0],
  ],
  dano: [
    [0, -15, -21, 5, -24, 19, -27, 0, 0, 0],
    [2, -18, -19, -1, -25, 11, -32, -0.62, 5, -4],
    [4, -18, -18, -2, -24, 10, -32, -0.69, 6, -3],
    [7, -17, -19, 1, -20, 15, -21, 0.07, 0, 1],
    [10, -16, -21, 4, -22, 18, -22, 0.22, 0, 2],
    [15, -15, -21, 5, -24, 19, -27, 0, 0, 0],
  ],
  queda: [
    [0, -15, -21, 5, -24, 19, -27, 0, 0, 0],
    [4, -19, -19, -1, -27, 10, -34, -0.68, 7, -4],
    [9, -17, -18, 2, -19, 17, -19, 0.25, 0, 2],
    [13, -15, -17, 6, -10, 21, -9, 0.39, 0, 5],
    [16, -15, -10, 5, -10, 20, -10, 0.16, 0, -2],
    [20, -15, -8, 5, -8, 20, -8, -0.1, 0, 0],
    [23, -15, -8, 5, -8, 20, -8, -0.1, 0, 0],
  ],
};
function tween(rows, f) {
  let j = 1;
  while (j < rows.length - 1 && f > rows[j][0]) j++;
  const a = rows[j - 1],
    b = rows[j],
    p = (f - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((v, i) => v + (b[i + 1] - v) * p);
}
// A half-open scanline keeps the one-pixel edges opaque.
export function pen(ctx, X, Y) {
  function dot(c, x, y, w = 1, h = 1) {
    ctx.fillStyle = c;
    ctx.fillRect(X + R(x), Y + R(y), w, h);
  }
  function path(c, ...p) {
    let low = 0,
      high = -128;
    for (let i = 1; i < p.length; i += 2) {
      low = min(low, p[i]);
      high = max(high, p[i]);
    }
    ctx.fillStyle = c;
    for (let y = R(low); y < high; y++) {
      const cuts = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        let a = p[i + 1],
          b = p[j + 1];
        if (a > y !== b > y) cuts.push(R(p[i] + ((p[j] - p[i]) * (y - a)) / (b - a)));
      }
      cuts.sort((a, b) => a - b);
      for (let k = 0; k < cuts.length; k += 2)
        ctx.fillRect(X + cuts[k], Y + y, max(1, cuts[k + 1] - cuts[k]), 1);
    }
  }
  function line(c, ...p) {
    for (let i = 2; i < p.length; i += 2) {
      let x = p[i - 2],
        y = p[i - 1],
        a = p[i] - x,
        b = p[i + 1] - y,
        n = max(1, R(max(Math.abs(a), Math.abs(b))));
      for (let j = 0; j <= n; j++) dot(c, x + (a * j) / n, y + (b * j) / n);
    }
  }
  function local(x, y, a = 0) {
    const point = (u, v) => [R(x + cos(a) * u - sin(a) * v), R(y + sin(a) * u + cos(a) * v)];
    const brush =
      (fn) =>
      (c, ...p) => {
        const v = [];
        for (let i = 0; i < p.length; i += 2) v.push(...point(p[i], p[i + 1]));
        fn(c, ...v);
      };
    return [brush(path), brush(line), point];
  }
  return { dot, path, line, local };
}
export function stag(ctx, k, f, n, X, Y) {
  const { path: P, line: L, local, dot: D } = pen(ctx, X, Y);
  ctx.save();
  ctx.beginPath();
  ctx.rect(X - 95, Y - 115, 190, 115);
  ctx.clip();
  const run = k === 'correr' || k === 'voltar',
    ret = k === 'voltar',
    fall = k === 'queda',
    idle = k === 'guarda';
  const phase = (2 * PI * f) / n,
    beat = n / 2,
    age = f - beat;
  const rush = run ? sin(phase) : 0,
    hop = ret ? 0 : run ? max(0, sin(phase * 2 - 0.55)) * 3 : 0;
  let [hx, hy, sx, sy, x, y, a, lift, wind] = run
    ? [-15, -21 - hop, 5, -22 - hop + 2 * rush, 20, -23 - hop + 3 * rush, 0.12 + rush * 0.11, 0, ret ? -3 : 5]
    : tween(keys[k], f);
  [hx, hy, sx, sy, x, y] = [hx, hy, sx, sy, x, y].map(R);
  const fold = fall ? max(0, min(1, (f - 9) / 8)) : 0;
  // Keep the snout and the lowest lock above the snow in deep bows.
  y = min(y, -R(max(14 * cos(a * 0.55), 12 * sin(a) + 9 * cos(a))) + R(fold * 4));
  const hot = ['golpe', 'tecnica', 'especial'].includes(k) && age < 3 && age >= -max(4, n * 0.19);
  const flash = hot && age >= -3,
    glow = flash ? cream : hot ? gold : jade;
  // Brush tail with two staggered wisps.
  const wave = sin(phase - 0.4),
    tuft = R(4 * wave + min(2, wind * 0.3));
  const [tail, edge] = local(hx - 4, hy - 2, -0.12 + 0.25 * sin(phase + 1) - fold * 0.57);
  tail(
    ink,
    3,
    0,
    -4,
    -1,
    -10,
    -4,
    -14,
    -11 + tuft,
    -15,
    -5 + tuft,
    -13,
    -1,
    -19,
    -5 + tuft,
    -16,
    1,
    -9,
    4,
    -12,
    5,
    -6,
    6,
    2,
    4,
  );
  tail(plum, 0, 1, -8, 0, -13, -5 + tuft, -10, 0, -16, -2 + tuft, -11, 2, -5, 4);
  tail(tide, -5, 0, -12, -4 + tuft, -14, -10 + tuft, -14, -4 + tuft, -11, 0);
  edge(jade, -14, -10 + tuft, -13, -6 + tuft, -11, -4 + tuft);
  edge(violet, -17, -3 + tuft, -14, 0, -10, 2);
  // Separate the far legs in shadow. Elbows fold back, hocks point out.
  function limb(front, near) {
    const A = front ? sx : hx,
      B = front ? sy : hy;

    let fx = front ? (near ? 7 : 17) : near ? -23 : -9,
      fy = near ? 0 : -1;
    if (ret) {
      const u = f / (n - 1),
        air = sin(PI * u);
      fx += R(air * (front ? -6 : 4));
      fy -= R(air * (near ? 7 : 4));
    } else if (run) {
      const p = phase + (front ? 0 : 2.7) + (near ? 0 : PI);
      fx = A + R(-10 * cos(p)) + (front ? 3 : -3);
      fy -= R(max(0, sin(p)) * 9 + hop);
    } else if (front) {
      fy -= R(lift * (near ? 1 : 0.8));
      fx += R((sx - 5) * (lift ? 1 : 0.6) - lift * (near ? 0.57 : 0.24) + fold * 8);
      if (idle && near && f >= 12 && f < 20) {
        let paw = sin(((f - 12) * PI) / 8);
        fx += R(paw * 5);
        fy -= R(3 * paw);
      }
    } else {
      fx += R(max(0, hx + 14) * (near ? 0.35 : 0.8) + fold * (near ? -3 : 6));
      fy -= R(max(0, -hy - 22) * 0.8);
    }
    const knee = R((A + fx) / 2 + (front ? -3 : 4)),
      ky = R(B + (fy - B) * 0.43);
    const j = R((fx + knee) * 0.5 + (front ? 1 : -4)),
      jy = R(B + (fy - B) * 0.69);
    const base = near ? night : ink;
    P(
      ink,
      A - 6,
      B - 2,
      A + 6,
      B - 3,
      knee + 4,
      ky,
      j + 2,
      jy,
      fx + 2,
      fy - 2,
      fx + 4,
      fy,
      fx - 3,
      fy,
      fx - 2,
      fy - 3,
      j - 2,
      jy,
      knee - 4,
      ky,
    );
    P(
      near ? wine : night,
      A - 5,
      B,
      A + 4,
      B - 2,
      knee + 3,
      ky,
      j + 1,
      jy,
      fx + 1,
      fy - 3,
      fx - 1,
      fy - 3,
      j - 1,
      jy,
      knee - 3,
      ky,
    );
    if (!near) {
      L(plum, knee + 1, ky, j, jy, fx, fy - 4);
      L(violet, j - 1, jy, j + 1, jy);
    }
    if (near) {
      P(red, A - 4, B, A + 4, B - 3, knee + 3, ky, knee + 1, ky + 3, knee - 2, ky);
      P(ember, A + 1, B - 3, A + 4, B, knee + 2, ky + 1, knee - 1, ky - 2);
      L(gold, A + 3, B, knee + 2, ky - 1);
      P(
        night,
        knee - 3,
        ky - 1,
        knee + 1,
        ky + 2,
        j + 2,
        jy - 2,
        j + 1,
        jy + 1,
        fx + 1,
        fy - 2,
        fx - 2,
        fy - 2,
        j - 2,
        jy,
      );
      L(violet, j, jy, fx, fy - 3);
      L(plum, j - 1, jy, fx - 1, fy - 3);
      P(ink, j - 2, jy - 2, j - 4, jy - 3, j - 2, jy + 1, fx - 1, fy - 2, j + 2, jy - 1);
      L(plum, j - 2, jy - 1, j, jy + 1, fx, fy - 3);
      D(ochre, fx + 1, fy - 4);
      L(tide, j - 2, jy - 1, j + 1, jy + 1, j + 2, jy - 1);
      L(glow, j - 1, jy - 1, j, jy, j + 1, jy - 1);
    }
    P(ink, fx - 2, fy - 4, fx + 1, fy - 4, fx + 4, fy - 1, fx + 4, fy, fx - 3, fy);
    D(near ? ochre : plum, fx, fy - 3, 2, 1);
    D(near ? bone : violet, fx + 2, fy - 2, 1, 1);
    D(base, fx - 2, fy - 2, 2, 1);
    return [fx, fy];
  }
  limb(false, false);
  limb(true, false);
  // Hindquarters, belly and saddle.
  P(
    ink,
    hx - 8,
    hy - 2,
    hx - 5,
    hy - 7,
    hx,
    hy - 9,
    sx - 4,
    sy - 7,
    sx + 8,
    sy - 4,
    sx + 9,
    sy + 6,
    sx,
    sy + 11,
    sx - 5,
    sy + 10,
    sx - 4,
    sy + 12,
    hx + 7,
    hy + 6,
    hx - 4,
    hy + 6,
    hx - 9,
    hy + 3,
  );
  P(
    wine,
    hx - 7,
    hy - 2,
    hx - 4,
    hy - 6,
    hx + 1,
    hy - 8,
    sx,
    sy - 5,
    sx,
    sy + 7,
    hx + 6,
    hy + 4,
    hx - 7,
    hy + 4,
  );
  P(red, hx - 6, hy - 3, hx - 1, hy - 7, sx, sy - 5, sx - 2, sy + 1, hx + 7, hy - 1, hx, hy + 4);
  P(ember, hx - 5, hy - 4, hx - 1, hy - 7, sx - 4, sy - 5, hx + 6, hy - 4, hx, hy - 5);
  const rear = limb(false, true);
  const [rump, mark] = local(hx, hy);
  rump(wine, -7, -2, -4, -6, 1, -7, 7, -2, 5, 4, 1, 8, -4, 6, -7, 3);
  rump(red, -6, -2, -3, -6, 1, -6, 6, -2, 3, 4, 0, 6, -4, 4);
  rump(ember, -5, -2, -3, -5, 1, -6, 5, -2, 4, 1, 1, -2, -2, -2, -4, 1);
  mark(gold, -5, -3, -2, -6, 1, -6, 3, -4);
  mark(wine, -6, 0, -2, 3, 1, 2, 2, 0);
  mark(ember, -5, 2, -2, 5, 1, 4);
  mark(wine, 3, -3, 5, 0, 4, 3, 2, 6);
  mark(gold, -5, -1, -4, -3, -2, -4);
  mark(ember, 1, 1, 0, 2, -2, 2);
  mark(dark, -6, 3, -3, 6, -1, 6);
  // Luminous line flows across the ribs.
  L(night, hx + 1, hy - 7, hx + 6, hy - 3, hx + 8, hy + 2, sx - 5, sy + 7, sx + 2, sy + 8);
  L(tide, hx + 1, hy - 8, hx + 7, hy - 4, hx + 9, hy + 1, sx - 4, sy + 6, sx + 1, sy + 7);
  L(glow, hx + 2, hy - 8, hx + 7, hy - 5, hx + 9, hy, sx - 5, sy + 5);
  D(cream, hx + 7, hy - 5);
  const front = limb(true, true);
  const [shoulder, trace] = local(sx, sy);
  shoulder(wine, -7, 1, -4, -7, 3, -8, 7, 0, 4, 7, 0, 10, -5, 8, -8, 5);
  shoulder(red, -6, 1, -3, -5, 3, -5, 6, 2, 2, 8, -3, 7, -6, 4);
  shoulder(ember, -5, 1, 1, -5, 5, 0, 3, 5, 0, 7, -3, 5);
  shoulder(gold, -4, 0, 0, -4, 2, 0, -1, 4, -4, 3);
  trace(wine, -6, 4, -4, 7, 0, 8, 3, 7);
  trace(bone, -5, 0, -2, -3);

  // Ruff. The outer tufts lag behind the shoulder.
  const drag = R(wind * 0.6 + sin(phase - 0.9) * 1.5);
  P(
    ink,
    sx - 14,
    sy - 5,
    sx - 8,
    sy - 10,
    sx - 10 - drag,
    sy - 12,
    sx - 1,
    sy - 12,
    x - 5,
    y - 7,
    x + 3,
    y - 1,
    x + 1,
    y + 8,
    sx + 14,
    sy + 6,
    sx + 15,
    sy + 12,
    sx + 10,
    sy + 9,
    sx + 9,
    sy + 14,
    sx + 4,
    sy + 9,
    sx + 6,
    sy + 3,
    sx + 1,
    sy - 1,
    sx - 4,
    sy - 4,
    sx - 10,
    sy - 2,
    sx - 8,
    sy - 5,
  );
  P(
    night,
    sx - 11,
    sy - 6,
    sx - 3,
    sy - 11,
    x - 3,
    y - 6,
    x,
    y + 4,
    sx + 12,
    sy + 9,
    sx + 10,
    sy + 6,
    sx + 8,
    sy + 11,
    sx + 5,
    sy + 1,
    sx - 3,
    sy - 5,
  );
  for (let i = 0; i < 4; i++) {
    const u = i / 4,
      bx = R(sx + (x - sx) * u),
      by = R(sy + (y - sy) * u);
    const [lock, strand] = local(bx, by - 6 - (i % 2), a * 0.25);
    let len = 10 + drag + R(sin(phase - i * 0.6));
    lock(
      ink,
      5,
      1,
      0,
      -6,
      -4,
      -10,
      -4,
      -7,
      -len,
      -8,
      -len + 3,
      -5,
      -len - 3,
      -4,
      -len + 2,
      -1,
      -len,
      2,
      -3,
      1,
      3,
      4,
    );
    lock(night, 3, 1, -2, -5, -len + 1, -7, -len + 5, -4, -len, -4, -len + 5, -1, -len + 3, 1, -2, 0);
    lock(plum, 3, 2, -3, -4, -len + 2, -6, -len + 7, -3, -len + 4, -3, -4, -1);
    lock(violet, -len + 2, -6, -4, -5, 1, 0, -5, -3);
    strand(violet, -len + 3, -6, -5, -5, -2, -3);
    strand(plum, -len + 2, -4, -6, -2, -3, -1);
    if (i === 0 || i === 3) strand(rim, -len + 2, -6, -5, -5, -4, -4);
  }
  const [bib, fur] = local(x - 5, min(-14, y + 1), a * 0.55);
  bib(ink, -5, -2, 5, 0, 4, 7, 6, 10, 1, 9, 1, 15, -3, 11, -5, 13, -5, 8, -10, 4, -7, 4, -10, -1);
  bib(night, -7, 0, 4, 2, 2, 6, 4, 9, 0, 7, 0, 12, -4, 8, -4, 10, -6, 4);
  bib(plum, -7, 0, 2, 2, 0, 5, 2, 8, -3, 5, -2, 9, -5, 5);
  fur(violet, -7, 0, -4, 3, -2, 4);
  fur(tide, 1, 5, 0, 8, -2, 6);
  // Distal crown in violet. The near beam has a warm underside and split ivory tines.
  const [sk, st, pt] = local(x, y, a);
  sk(
    ink,
    0,
    -1,
    3,
    -11,
    1,
    -15,
    4,
    -14,
    5,
    -18,
    4,
    -23,
    7,
    -19,
    7,
    -15,
    12,
    -19,
    10,
    -14,
    7,
    -12,
    5,
    -6,
    9,
    -8,
    7,
    -4,
    4,
    -3,
    2,
    0,
  );
  st(ink, 4, -11, 5, -16, 4, -22);
  st(ink, 6, -12, 11, -18);
  st(ink, 5, -7, 8, -8);
  st(ink, 3, -10, 1, -14);
  sk(plum, 1, -2, 4, -10, 5, -15, 6, -19, 6, -14, 10, -17, 6, -12, 4, -5, 7, -6);
  st(plum, 5, -9, 6, -13, 10, -17);
  st(flash ? ice : violet, 3, -6, 5, -11, 6, -17, 5, -20);
  st(rim, 8, -15, 11, -18);
  // Ear and elongated bone mask.
  sk(ink, -3, -2, -10, -5, -12, -2, -9, 2, -4, 3);
  sk(red, -5, -1, -11, -4, -8, 1, -4, 1);
  st(gold, -9, -3, -6, -2);
  sk(ink, -6, -3, -1, -7, 4, -5, 7, 0, 13, 5, 12, 10, 10, 8, 7, 9, 7, 11, 4, 8, -2, 6, -6, 8, -4, 4, -8, 2);
  sk(dark, -5, -2, 0, -6, 4, -4, 6, 1, 12, 5, 11, 8, 9, 7, 6, 8, 3, 6, -3, 4, -6, 2);
  sk(ochre, -4, -2, 0, -5, 4, -3, 6, 1, 11, 5, 9, 7, 6, 7, 2, 5, -2, 4, -5, 2);
  sk(bone, -4, -2, 0, -5, 4, -3, 6, 1, 12, 5, 8, 6, 4, 4, 0, 4, -2, 3);
  sk(cream, -2, -3, 2, -5, 6, 1, 11, 5, 8, 5, 4, 2, 1, 0, -3, 1);
  sk(ink, -2, -1, 2, 0, 6, 3, 2, 4, -1, 3);
  if (!fall && !(idle && f === 15)) {
    sk(tide, 0, 0, 5, 3, 1, 3);
    st(glow, 1, 1, 2, 2, 4, 2);
    st(glow, 1, 2, 3, 3);
    st(cream, 2, 1, 2, 2);
  }
  st(ink, 11, 5, 10, 6, 11, 6);
  st(dark, 3, 5, 7, 6, 9, 6);
  st(bone, 6, 7, 7, 9);
  st(cream, 11, 7, 11, 8);
  st(ochre, 0, -4, 1, -2, 3, -2);
  sk(
    ink,
    0,
    -3,
    -6,
    -4,
    -9,
    -7,
    -15,
    -8,
    -19,
    -12,
    -24,
    -14,
    -28,
    -19,
    -29,
    -24,
    -26,
    -20,
    -21,
    -17,
    -21,
    -22,
    -19,
    -20,
    -18,
    -16,
    -14,
    -14,
    -13,
    -18,
    -17,
    -22,
    -12,
    -20,
    -11,
    -25,
    -9,
    -22,
    -10,
    -15,
    -9,
    -12,
    -5,
    -9,
    -6,
    -15,
    -3,
    -12,
    -2,
    -8,
    1,
    -6,
  );
  st(ink, -3, -3, -9, -6, -15, -7, -19, -11, -24, -13, -28, -18, -29, -23);
  st(ink, -1, -3, -7, -5, -10, -7, -15, -8, -19, -12, -24, -14, -28, -19, -29, -23);
  st(ink, -14, -11, -13, -17, -16, -21);
  st(ink, -9, -11, -10, -15, -9, -23);
  st(ink, -18, -14, -20, -21);
  st(ink, -4, -8, -6, -14);
  sk(
    dark,
    -1,
    -4,
    -7,
    -6,
    -10,
    -8,
    -15,
    -9,
    -19,
    -13,
    -24,
    -15,
    -27,
    -20,
    -21,
    -16,
    -20,
    -19,
    -19,
    -15,
    -13,
    -12,
    -12,
    -18,
    -15,
    -21,
    -11,
    -19,
    -10,
    -22,
    -11,
    -14,
    -10,
    -11,
    -4,
    -8,
    -5,
    -13,
    -3,
    -8,
    0,
    -6,
  );
  sk(
    ochre,
    -1,
    -5,
    -8,
    -7,
    -14,
    -10,
    -18,
    -13,
    -24,
    -16,
    -27,
    -20,
    -20,
    -15,
    -13,
    -12,
    -12,
    -18,
    -10,
    -19,
    -11,
    -12,
    -5,
    -8,
    -4,
    -10,
    -3,
    -7,
  );
  st(dark, -27, -18, -22, -14, -18, -12, -14, -10, -10, -9, -6, -6, -2, -4);
  st(ochre, -27, -19, -22, -15, -18, -13, -14, -11, -10, -10, -6, -7, -2, -5);
  st(bone, -27, -20, -23, -16, -18, -14, -14, -12, -10, -11, -6, -8, -2, -6);
  st(cream, -23, -17, -20, -15, -14, -13, -10, -11, -7, -9, -4, -8);
  st(cream, -12, -13, -12, -18, -15, -21);
  st(bone, -12, -18, -10, -22);
  st(bone, -5, -9, -5, -13);
  st(ochre, -20, -15, -20, -20);
  st(cream, -26, -19, -28, -23);
  if (hot) {
    st(glow, -27, -21, -24, -17, -15, -12, -11, -11, -6, -8, -2, -6);
    st(glow, -12, -13, -12, -18, -10, -22);
    st(glow, 5, -9, 6, -14, 10, -17);
  }
  if (age >= -2 && age < 14 && ['golpe', 'tecnica', 'especial'].includes(k)) sweep(k, age, P, L, D);
  const nose = pt(12, 6);
  if (idle && f >= 12 && f <= 22) {
    const z = f - 12;
    for (let i = 0; i < 3; i++) {
      const d = z - i * 2;
      if (d < 0 || d > 7) continue;
      const m = nose[0] + 2 + d * 2,
        b = nose[1] + 3 + i + R(sin(d * 0.65) * 2);
      L(d < 5 ? '#6e90b1' : '#a2bfd4', m - 3, b, m, b + 2, m + 3, b);
      if (d < 5) L('#eafff9', m - 4, b - 1, m, b + 1, m + 2, b - 1);
    }
  }
  ctx.restore();
  return { tip: pt(10, -17), eye: pt(2, 2), nose, front, rear };
}

// Cusp and wake share the same contact frame. Only the outer edge survives the follow-through.
function sweep(k, age, P, L, D) {
  const upper = k === 'golpe',
    slam = k === 'especial',
    speed = upper ? 1 : slam ? 0.52 : 0.64;
  const t = age * speed;
  if (t < -0.99 || t > 6) return;
  const glint = '#f9ffed',
    deep = slam ? '#9e314f' : '#2477a0',
    mid = slam ? '#ff8b50' : '#35d8d1',
    light = slam ? '#ffdf8c' : '#bdffea';
  if (t < 0) {
    L(mid, -14, -9, 20, -8, 33, -12);
    L(glint, -6, -6, 29, -6, 38, -11);
    return;
  }
  for (let i = 0; i < 3; i++) {
    const scale = 1 - i * 0.146,
      head = min(1, (upper ? 0.63 : slam ? 0.8 : 0.98) + t * 0.34 - i * 0.045),
      tail = min(1, max(0, (t - 0.65) * 0.19 + i * 0.04));
    for (let j = 0; j <= 105; j++) {
      const p = j / 105,
        u = tail + (head - tail) * p;
      let angle = (upper ? 1.72 : -1.62) + (upper ? -1 : 1) * u * 2.95;
      let w = (i ? 3 : 6.5) * sin(PI * p) ** 0.72 * max(0, 1 - t / 5.2);
      if (w < 0.36) continue;
      let xx = cos(angle),
        yy = sin(angle);
      let x = 15 + xx * 34 * scale,
        y = -29 + yy * 28 * scale;
      if (!upper && !slam) {
        x = 12 + u * 40;
        y = -31 + u * 20 + (i - 1) * 6 + sin(u * PI) * 3;
        xx = -0.34;
        yy = 1;
      }
      const stripe = (c, d, e) => L(c, x - xx * d, y - yy * d, x - xx * e, y - yy * e);
      stripe(deep, -0.6, w);
      if (w > 0.6) stripe(mid, 0, w * 0.8);
      if (w > 1) stripe(light, 0.4, w * 0.58);
      if (w > 1.3) stripe(glint, 0.7, w * 0.48);
    }
  }
  if (t < 2) {
    let end = upper ? 17 : 34;
    P(mid, end - 27, -3, end, -4, end + 15, -9, end + 7, -3, end + 19, -1, end + 1, -1, end - 4, 1);
    P(glint, end - 20, -3, end + 10, -5, end + 3, -2);
  }
  for (let i = 0; i < 11; i++) {
    let d = t - (i % 3) * 0.39;
    if (d < 0 || d > 4.8) continue;
    let x = R((slam ? 32 : 19) + (i % 2 ? 1 : -1) * (4 + ((i * 7) % 13) + d * ((i % 4) + 1))),
      y = R(-2 - ((i % 6) + 3) * d + 1.6 * d * d);
    if (y > 0) continue;
    D(i % 3 ? mid : deep, x, y, 1, d < 2 ? 2 : 1);
    if (d < 2.8) D(glint, x + 1, y - 1);
  }
}
