import { iaiKeys } from './iai.js';
// Movimento em pixels nativos, relativo à sola. Ângulo positivo desce à esquerda.
// quadril, gola, punho, ângulo, botas, mão de equilíbrio, altura do pé da frente e do pé de trás.
const ready = [0, -16, -2, -26, -11, -21, -0.42, -7, 7, 9, -19, 0, 0];
const load = [3, -13, 4, -23, 9, -30, -2.97, -6, 9, -6, -20, 2, 0];
const lift = [2, -16, 1, -25, -11, -35, -2.02, -8, 9, -9, -21, 4, 0];
const high = [-1, -15, -6, -25, -14, -31, -1.17, -12, 9, 3, -22, 2, 0];
const drive = [-7, -12, -13, -21, -23, -21, -0.32, -17, 9, 0, -24, 0, 1];
const follow = [-9, -10, -15, -17, -24, -13, 0.42, -17, 9, -2, -25, 0, 2];
const low = [-6, -10, -11, -17, -16, -10, 0.31, -16, 9, 2, -22, 0, 0];
const rise = [-7, -13, -12, -21, -23, -24, 0.12, -16, 9, 0, -18, 0, 1];
const tall = [-4, -17, -7, -28, -16, -35, -1.14, -14, 8, 4, -19, 0, 4];
const apex = [-2, -18, -4, -28, -12, -35, -2.21, -12, 7, 7, -18, 0, 5];
const back = [3, -12, 5, -20, 12, -16, -2.91, -9, 9, -6, -18, 0, 0];
const wind = [0, -11, -3, -19, 5, -11, -3.42, -11, 9, -13, -18, 2, 0];
const split = [-8, -11, -15, -19, -25, -15, 0.21, -18, 8, -2, -20, 0, 1];
const sink = [-9, -10, -15, -17, -21, -12, 0.36, -18, 8, -3, -24, 0, 2];
const rest = [-4, -13, -7, -22, -15, -17, 0.18, -12, 8, 5, -20, 0, 0];
const kneel = [1, -10, -3, -18, -9, -12, 0.37, -9, 8, 9, -16, 0, 0];
const keys = {
  golpe: [
    [0, ready],
    [3, [2, -13, 1, -22, -6, -21, -1.55, -7, 8, 5, -17, 0, 0]],
    [6, load],
    [8, lift],
    [10, high],
    [12, drive],
    [14, follow],
    [16, sink],
    [20, rest],
    [23, ready],
  ],
  contra: [
    [0, ready],
    [4, kneel],
    [7, low],
    [9, [-8, -10, -13, -17, -17, -12, 0.39, -16, 9, 0, -17, 0, 1]],
    [12, rise],
    [14, tall],
    [16, apex],
    [19, high],
    [23, ready],
  ],
  tecnica: [
    [0, ready],
    [3, load],
    [5, lift],
    [6, high],
    [8, drive],
    [10, follow],
    [13, low],
    [15, [-5, -11, -10, -19, -16, -11, 0.34, -16, 9, 1, -17, 0, 0]],
    [18, rise],
    [20, tall],
    [22, apex],
    [24, load],
    [25, back],
    [26, [1, -13, 2, -21, 9, -19, -3.14, -10, 9, -8, -19, 2, 0]],
    [27, [0, -12, -3, -20, -2, -16, -3.14, -12, 9, -11, -23, 3, 0]],
    [28, [-4, -11, -8, -19, -15, -15, 0.01, -15, 9, 4, -23, 2, 0]],
    [29, [-8, -11, -14, -19, -25, -17, -0.12, -18, 9, 0, -24, 0, 1]],
    [31, sink],
    [35, [-9, -10, -14, -17, -18, -10, 0.27, -18, 8, -2, -24, 0, 0]],
    [41, rest],
    [47, ready],
  ],
  especial: iaiKeys,
};
export const scores = {
  golpe: [
    [545, 0],
    [825, 12],
    [1100, 24],
  ],
  contra: [
    [300, 0],
    [580, 12],
    [870, 24],
  ],
  tecnica: [
    [580, 0],
    [730, 8],
    [900, 18],
    [1090, 29],
    [1520, 48],
  ],
  especial: [
    [0, 0],
    [760, 14],
    [1160, 24],
    [1840, 43],
    [2320, 53],
    [2820, 64],
  ],
};
export function attackClip(b) {
  if (b.counter) return b.duel ? 'tecnica' : 'contra';
  return b.move === 3 ? 'especial' : b.move === 1 ? 'tecnica' : 'golpe';
}
// Keep the fast parry approach, then play Fio de sal at its normal cadence.
const riposte = scores.tecnica.map(([ms, frame]) => [ms - scores.tecnica[0][0] + 300, frame]);
export function attackScore(b) {
  return b.counter && b.duel ? riposte : scores[attackClip(b)];
}
export function sample(rows, t) {
  let j = 1;
  while (j < rows.length - 1 && rows[j][0] < t) j++;
  let [a, p] = rows[j - 1],
    [b, q] = rows[j],
    w = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return typeof p === 'number' ? p + (q - p) * w : p.map((v, i) => v + (q[i] - v) * w);
}
export function cutFrame(k, f) {
  if (!keys[k]) return null;
  const a = sample(keys[k], f);
  // Shorten the projection when the wrist turns toward camera.
  const length = Math.min(
    25,
    Math.floor(59 + a[5]),
    a[6] > 0 ? Math.floor((-a[5] - 2) / Math.sin(a[6])) : 25,
  );
  const depth = k === 'tecnica' ? { 26: 19, 27: 5, 28: 17 }[f] : 0;
  return { pos: a.slice(0, 11), rise: a[11], backRise: a[12], length: depth || length };
}
// Lay successive points along the path of the moving blade. Width tapers at both ends.
export function paintArc(k, f, line, dot) {
  const accents = scores[k].slice(1, -1);
  for (const [, at] of accents) {
    const age = f - at;
    if (age < -2 || age > 5) continue;
    if (k === 'tecnica' && at === 29) {
      // The blade points toward the viewer in the middle of the waist-level sweep.
      const head = Math.min(1, (age + 3) / 3),
        tail = Math.max(0, (age - 0.3) / 5);
      for (let j = 0; j < 200; j++) {
        const r = j / 200,
          u = tail + (head - tail) * r;
        const x = Math.round(-10 + 40 * Math.cos(u * 3.14)),
          y = Math.round(-19 + 10 * Math.sin(u * 3.14) - u * 1);
        const w = Math.round(Math.sin(Math.PI * r) * Math.min(6, (age + 3) * 2, 6 - age));
        dot('d', x, y - w, 1, w + 1);
        if (w > 0) dot('z', x, y - w + 1, 1, w);
        if (w > 1) dot('q', x, y - 2, 1, 3);
        if (w > 2) dot('w', x, y);
      }
      continue;
    }
    const start = Math.max(at - 3.6, f - 4.4),
      end = Math.min(f, at + 2.2);
    const special = k === 'especial',
      asc = k === 'contra' || (k === 'tecnica' && at === 18) || (special && (at === 29 || at === 47));
    const tones = special ? ['B', 'F', 'a', 'w'] : ['d', 'z', 'q', 'w'];
    const strength = Math.min(1, (age + 3) / 3, (6 - age) / 4);
    for (let i = 0; i <= 180; i++) {
      const r = i / 180,
        atF = start + (end - start) * r;
      let {
        pos: [, , , , u, v, a],
        length,
      } = cutFrame(k, atF);
      if (asc && atF < at) {
        const z = Math.max(0, (atF - at + 3.6) / 3.6);
        const tipX = -39 - 9 * Math.sin((z * Math.PI) / 2),
          tipY = -2 - 19 * z;
        u = tipX + Math.cos(a) * length;
        v = tipY - Math.sin(a) * length;
      }
      // Keep the luminous edge on a continuous curve between the keyed sword tips.
      const pt = (d) => [Math.round(u - Math.cos(a) * d), Math.round(v + Math.sin(a) * d)];
      const w = Math.max(0, Math.sin(r * Math.PI) * strength * (special ? 13 : asc ? 8 : 10));
      let outer = length + Math.min(1, w);
      line(tones[0], ...pt(outer - w), ...pt(outer));
      if (w > 1) line(tones[1], ...pt(outer - w * 0.81), ...pt(outer));
      if (w > 2) line(tones[2], ...pt(outer - w * 0.5), ...pt(outer));
      if (w > 3) line('w', ...pt(outer - w * 0.22), ...pt(outer));
    }
  }
}
