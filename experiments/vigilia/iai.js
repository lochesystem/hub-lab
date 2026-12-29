// Linha de Maré. The hand closes around the hilt while the other hand pulls the saya back.
export const iaiKeys = [
  [0, [0, -16, -2, -26, -11, -21, -0.42, -7, 7, 9, -19, 0, 0]],
  [2, [1, -15, -2, -25, -10, -22, -1.82, -7, 7, 4, -16, 0, 0]],
  [4, [2, -14, 1, -24, -10, -18, -3.23, -9, 8, 0, -16, 1, 0]],
  [6, [2, -13, 0, -23, -7, -16, -3.28, -11, 9, -1, -15, 0, 0]],
  [9, [1, -11, -4, -20, -7, -14, -3.29, -12, 10, -2, -14, 0, 0]],
  [11, [0, -10, -6, -19, -8, -14, -3.28, -12, 10, -3, -14, 0, 0]],
  [12, [-2, -10, -9, -18, -12, -15, -3.28, -12, 11, 0, -14, 0, 0]],
  [13, [-6, -11, -12, -19, -17, -16, -3.08, -14, 12, 1, -15, 0, 3]],
  [14, [-9, -10, -16, -18, -25, -18, -0.03, -17, 12, -2, -14, 0, 5]],
  [16, [-8, -10, -15, -17, -23, -20, -0.49, -17, 11, -2, -14, 0, 3]],
  [19, [-6, -12, -9, -21, -16, -16, 0.26, -13, 9, 2, -16, 0, 0]],
  [21, [0, -10, -4, -18, 3, -12, -3.25, -10, 10, 5, -19, 0, 0]],
  [23, [-6, -10, -12, -17, -19, -11, 0.34, -16, 10, 1, -21, 0, 1]],
  [24, [-6, -13, -12, -21, -22, -21, -0.52, -16, 9, 0, -17, 1, 3]],
  [26, [-2, -16, -6, -26, -15, -34, -1.32, -11, 8, 1, -18, 5, 8]],
  [28, [0, -17, -4, -27, -12, -34, -1.94, -7, 6, 5, -20, 8, 6]],
  [40, [1, -16, 0, -26, 7, -28, -2.58, -10, 6, -9, -19, 5, 9]],
  [42, [-1, -15, -6, -25, -15, -30, -1.22, -12, 8, 5, -21, 4, 7]],
  [43, [-7, -12, -13, -21, -24, -19, -0.12, -16, 9, 0, -22, 1, 4]],
  [45, [-9, -10, -14, -17, -23, -12, 0.37, -17, 10, -1, -22, 0, 1]],
  [47, [-4, -11, -7, -19, -15, -14, 0.18, -12, 8, 4, -18, 0, 0]],
  [49, [0, -16, -3, -25, 6, -29, -2.8, -8, 6, -10, -22, 6, 4]],
  [51, [-1, -17, -5, -27, -12, -34, -1.84, -12, 8, 4, -21, 5, 9]],
  [53, [-5, -11, -11, -20, -18, -17, 0.3, -13, 11, 0, -23, 1, 3]],
  [55, [-6, -10, -11, -17, -17, -10, 0.38, -14, 12, 0, -20, 0, 0]],
  [57, [-5, -10, -10, -18, -16, -11, 0.22, -14, 11, 2, -18, 0, 0]],
  [60, [-3, -12, -6, -22, -15, -17, -0.17, -12, 10, 4, -19, 0, 0]],
  [63, [0, -15, -2, -25, -11, -21, -0.42, -8, 8, 9, -19, 0, 0]],
];
export function katana(line, dot, stamp, u, v, A, len, draw = 1) {
  const at = (d, h = 0) => [
    u - Math.round(d * Math.cos(A) - h * Math.sin(A)),
    v + Math.round(d * Math.sin(A) + h * Math.cos(A)),
  ];
  const curve = (d) => -Math.floor(2.25 * (d / 25) ** 2);
  line('k', ...at(-7), ...at(3), 3);
  line('d', ...at(-6), ...at(2));
  for (let n = -6; n < 0; n += 2) dot('g', ...at(n));
  if (draw > 0) {
    const reach = 3 + Math.max(0, len - 3) * draw;
    for (let [q, w, h] of [
      ['d', 3, 0],
      ['h', 1, 1],
      ['w', 1, 0],
    ]) {
      let p = at(3);
      for (let d = 4; d <= reach; d++) {
        const b = at(d, curve(d) + h);
        line(q, ...p, ...b, w);
        p = b;
      }
    }
  }
  line('k', ...at(3, -2), ...at(3, 2), 3);
  line('y', ...at(3, -2), ...at(3, 2));
  dot('w', ...at(3, -2));
  stamp(u - 2, v - 2, [' kk ', 'fwwwk', 'asffk', ' vvk']);
  return at(len, curve(len));
}
// The body folds about the pelvis. Leg and wrist arcs are independent of the head.
export function somersault(f, face, line, dot, stamp) {
  const { sin, cos, PI, round: R } = Math;
  const n = f - 28,
    B = 2 * PI * [0, 0.048, 0.12, 0.21, 0.31, 0.42, 0.54, 0.65, 0.75, 0.83, 0.91, 0.967, 1.035][n];
  const tuck = sin(B / 2) ** 2,
    origin = -23;
  const at = (x, y, b = B) => [R(x * cos(b) - y * sin(b)), R(origin + x * sin(b) + y * cos(b))];
  const limb = (a, b, q, w) => {
    line('k', ...a, ...b, w + 2);
    line(q, ...a, ...b, w);
  };
  const head = at(-3, -15 + tuck * 3);
  let prev = head;
  for (let i = 1; i < 17; i++) {
    const a = B - i * 0.075;
    const end = [R(head[0] - i * 0.84 + sin(a) * i * 0.41), R(head[1] + i * 0.47 * cos(a))];
    line('d', ...prev, ...end, Math.max(1, 9 - (i >> 1)));
    line('z', prev[0], prev[1] - 1, end[0], end[1] - 1, Math.max(1, 7 - (i >> 1)));
    prev = end;
  }
  const feet = [];
  for (let side of [1, -1]) {
    const hip = at(side * 2, 0),
      knee = at(side * 5 - 4, 6 - 6 * tuck),
      boot = at(side * 6 + 3, 12 - tuck * 5, B - side * 0.22);
    limb(hip, knee, 'a', 3);
    limb(knee, boot, 'd', 3);
    line('h', ...boot, ...at(side * 6 + 1, 13 - tuck * 5, B - side * 0.22), 2);
    feet.push(boot);
  }
  limb(at(0, 0), at(-1, -8), 'o', 8);
  line('g', ...at(-4, -6), ...at(1, -8), 2);
  line('k', ...at(-5, 0), ...at(5, 0), 3);
  const fist = at(-11, -10 + 5 * tuck);
  limb(at(-3, -8), fist, 'o', 3);
  limb(at(3, -7), at(7, 1), 'r', 3);
  for (let y = -7; y <= 7; y++)
    for (let x = -8; x <= 8; x++) {
      const q = face[R(y * cos(B) - x * sin(B)) + 6]?.[R(x * cos(B) + y * sin(B)) + 7];
      if (q && q !== ' ') dot(q, head[0] + x, head[1] + y);
    }
  const a = -B - 2.58;
  const len = Math.min(
    24,
    Math.floor((0 - fist[1] - 3) / Math.max(0.01, sin(a))),
    Math.floor((fist[1] + 58) / Math.max(0.01, -sin(a))),
  );
  const tip = katana(line, dot, stamp, ...fist, a, len);
  return { hand: fist, tip, front: feet[1], rear: feet[0], face: [head[0] - 7, head[1] - 6] };
}
