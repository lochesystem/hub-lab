import { sample, scores } from './cortes.js';
import { sprite } from './art.js';
const { sin, cos, PI, round: R, min, max, abs } = Math;
const clamp = (t) => max(0, min(1, t));
const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const motion = [
  [0, [349, 166, 1]],
  [655, [349, 166, 1]],
  [720, [265, 166, 1]],
  [760, [169, 166, 1]],
  [828, [52, 166, 1]],
  [910, [49, 166, 1]],
  [975, [45, 162, 0]],
  [990, [248, 166, 0]],
  [1055, [234, 166, 1]],
  [1100, [229, 166, 1]],
  [1160, [163, 139, 1]],
  [1240, [58, 95, 1]],
  [1340, [55, 86, 1]],
  [1650, [218, 94, 1]],
  [1740, [231, 105, 1]],
  [1840, [164, 144, 1]],
  [1920, [51, 166, 1]],
  [2010, [49, 166, 1]],
  [2060, [47, 164, 0]],
  [2080, [34, 114, 0]],
  [2160, [43, 115, 1]],
  [2240, [56, 132, 1]],
  [2320, [116, 136, 1]],
  [2390, [206, 166, 1]],
  [2440, [221, 166, 1]],
  [2820, [221, 166, 1]],
];
export function path(t) {
  let [x, y, alpha] = sample(motion, t);
  if (t >= 1340 && t <= 1650) y -= 27 * sin(((t - 1340) * PI) / 310);
  return { x: R(x), y: R(y), alpha, k: 'especial', u: sample(scores.especial, t) / 64 };
}
export function lens(t) {
  const charge = ease(t / 430) * (1 - ease((t - 555) / 260)),
    lock = ease((t - 510) / 285) * (1 - ease((t - 2600) / 710)),
    flip = ease((t - 1040) / 250) * (1 - ease((t - 1720) / 250)),
    end = ease((t - 2120) / 200) * (1 - ease((t - 2410) / 410));
  const zoom = 1 + 0.47 * charge + 0.29 * lock - 0.21 * flip + 0.1 * end;
  return {
    zoom,
    tx: 240 - zoom * (240 + 82 * charge - 103 * lock),
    ty: 135 - zoom * (135 - 23 * lock - 42 * flip - 27 * end),
  };
}
export function veil(g, t, rect, petal, dx, dy) {
  const opacity = ease(t / 360) * (1 - ease((t - 2540) / 570));
  g.save();
  g.globalAlpha = opacity;
  rect('#090f27', -dx - 480, -dy - 300, 1440 + dx * 2, 860 + dy * 2);
  // Indigo bands and snow caught in the wake.
  for (let n = 0; n < 20; n++) {
    g.globalAlpha = opacity * 0.038;
    rect('#1b7199', -dx - 370, 14 + n * 6, 1220 + dx * 2, 280 - n * 12);
  }
  // Reflected moonlight and silhouettes of the far banks.
  g.globalAlpha = opacity * 0.8;
  for (let v = -30; v <= 30; v += 2) {
    const w = Math.round(Math.sqrt(900 - v * v));
    rect(v < 0 ? '#90d2e2' : '#5897b6', 36 - w, 87 + v, 2 * w + 1, 2);
  }
  for (let i = -160; i <= 370; i += 2) {
    const h = R(11 + 14 * (1 + sin(i * 0.041)) + 5 * cos(i * 0.14) + 3 * sin(i * 0.39));
    rect('#134167', i, 155 - h, 2, h);
    rect('#28608a', i, 155 - h, 2, 2);
    const h2 = R(5 + 6 * (1 + sin(i * 0.079)) + 4 * cos(i * 0.31));
    rect('#0b2948', i, 157 - h2, 2, h2);
  }
  for (let j = 0; j < 20; j++) {
    const y = 161 + j * 3,
      w = 3 + R(21 * (1 - j / 21) * (1 + 0.3 * sin(j + t * 0.002)));
    g.globalAlpha = opacity * (0.49 - j * 0.02);
    rect('#89d5e5', 36 - w + R(6 * cos(j + t * 0.004)), y, 2 * w, 1);
  }
  for (let n = 0; n < 155; n++) {
    const x = ((n * 97 + t * (0.004 + (n % 3) * 0.014)) % 910) - 280,
      y = ((n * 31) % 219) - 13;
    g.globalAlpha = opacity * (0.4 + 0.27 * sin(n + t * 0.006));
    if (n % 11 === 0) petal(x, y, '#ffa2ab');
    else rect('#86edff', x, y, n % 3 === 0 ? 2 : 1, 1);
  }
  for (let n = 0; n < 112; n++) {
    let d = (n * 47) % 95;
    g.globalAlpha = opacity * (0.35 - 0.003 * d);
    rect(n % 4 ? '#4686be' : '#8ef0ff', -140 + ((n * 149 + t * 0.019) % 640), 168 + d, 3 + (n % 23), 1);
  }
  g.restore();
}
export function echoes(g, bank, t) {
  if (t < 670 || t > 2600) return;
  for (let n = 5; n >= 1; n--) {
    const p = path(t - 31 * n),
      q = path(t);
    if (abs(p.x - q.x) + abs(p.y - q.y) < 9) continue;
    g.save();
    g.globalAlpha = p.alpha * (6 - n) * 0.064;
    g.globalCompositeOperation = 'lighter';
    g.translate(p.x, p.y);
    g.scale(2, 2);
    sprite(g, bank, 0, p.k, p.u, 0, 0);
    g.restore();
  }
}
export function wake(g, t, rect, star, petal, still) {
  const p = path(t);
  g.save();
  if (t > 405 && t < 750) {
    const v = sin(((t - 405) * PI) / 345);
    star(p.x - 10, p.y - 29, '#6bfbff', R(13 * v));
    rect('#fff9cd', p.x - 10 - 38 * v, p.y - 29, 76 * v, 1);
  }
  for (let [ms, x, y] of [
    [930, 42, 135],
    [1010, 239, 135],
    [2020, 43, 133],
    [2110, 39, 45],
  ]) {
    let v = (t - ms + 35) / 230;
    if (v < 0 || v > 1) continue;
    g.globalAlpha = (1 - v) * 0.95;
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4,
        r = (10 + (i % 8) * 4) * v;
      rect(i % 3 ? '#8dfcff' : '#fff5c6', x + cos(a) * r, y + sin(a) * r * 1.5 - 12 * v, 2, 2 + v * 9);
    }
  }
  // Sword track of the tucked flip. The head and the blade have separate arcs.
  if (t > 1280 && t < 1810) {
    for (let i = 0; i < 98; i++) {
      let u = (t - 1280) / 450 - i * 0.003;
      if (u < 0 || u > 1) continue;
      let q = path(1280 + u * 450),
        a = u * PI * 2 + 1.96;
      let x = q.x + cos(a) * 50,
        y = q.y - 38 + sin(a) * 45;
      g.globalAlpha = (1 - i / 98) * 0.83;
      rect(i < 27 ? '#f0ffff' : '#52d5ff', x, y, 3, 2 + 3 * sin((i * PI) / 98));
    }
  }
  // Delayed crossed cuts blossom together after the landing.
  const cuts = [
    [760, 0, 1],
    [1160, -0.5, -1],
    [1840, 0.49, -1],
    [2320, 0.61, 1],
    [2410, -0.61, 1],
  ];
  for (let [ms, s, d] of cuts) {
    const age = t - ms,
      fin = ms >= 2320;
    if (age < -67 || age > 430) continue;
    const energy = clamp((age + 67) / 78) * (1 - ease((age - 36) / 340));
    const edge = clamp((age + 67) / 155);
    g.globalAlpha = energy;
    const reach = fin ? 161 : 141;
    for (let i = 0; i < reach * 2; i++) {
      const x = i - reach,
        progress = 0.5 + (x * d) / (reach * 2);
      if (progress > edge) continue;
      const w = (1 - abs(x) / reach) ** 1.3 * (fin ? 12 : 7) * min(1, energy + 0.2);
      const y = 128 + x * s;
      rect('#2465cd', 128 + x, y - w, 2, w * 2 + 1);
      rect('#48eafa', 128 + x, y - w * 0.62, 2, w * 1.23 + 1);
      rect('#fffef8', 128 + x, y - w * 0.26, 2, w * 0.5 + 1);
      if (i % 9 === 0 && w > 1) rect('#6ce9ff', 128 + x, y + sin(i) * w * 1.7, 4, 1);
    }
    for (let i = 0; i < 35; i++) {
      let a = i * 2.4,
        r = (1 - (1 - clamp(age / 400)) ** 3) * (25 + (i % 9) * 11);
      if (age < 0) break;
      let x = 130 + cos(a) * r,
        y = 127 + sin(a) * r * 0.69 + age * age * 0.00015;
      if (i % 5 === 0) petal(x, y, '#ffd8e6');
      else
        for (let j = 0; j < 6; j++)
          rect(j < 2 ? '#fffceb' : '#35cafa', x - cos(a) * j * 1.7, y - sin(a) * j, 2, 1);
    }
    if (age >= 0 && age < 160) star(130, 127, '#edffff', R((fin ? 31 : 17) * (1 - age / 160)));
  }
  if (!still && t > 2405 && t < 2530) {
    g.globalAlpha = 0.24 * (1 - (t - 2405) / 125);
    rect('#cbffff', -450, -260, 1400, 900);
  }
  g.restore();
}
