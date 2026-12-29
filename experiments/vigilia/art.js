import { rabbit, monkey } from './fauna.js';
import { stag } from './cervo.js';
import { mini } from './mini.js';
// Pixel rasterizer. Every contour is resolved at native resolution.
// Coordinates relative to the ground anchor. No canvas scaling or rotating limbs.
export const roster = ['Nara', 'Brina', 'Seli', 'Cervo', 'Coelho', 'Macaco'];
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
  if (i === 1 || i === 2) return [];
  return i < 3
    ? Object.keys(clips).filter((k) => i === 0 || (k !== 'especial' && k !== 'voltar'))
    : ['guarda', 'correr', 'voltar', 'golpe', 'dano', 'queda', 'tecnica', 'especial'];
}
const { round: rd, min, max } = Math;
export const W = 192,
  H = 128;
export function paint(ctx, i, k, f, X = 0, Y = 0) {
  const ox = X + 96,
    oy = Y + 116,
    n = clips[k];
  if (i < 3) return mini(ctx, i, k, f, n, ox, oy);
  if (i === 3) return stag(ctx, k, f, n, ox, oy);
  ctx.save();
  ctx.beginPath();
  ctx.rect(X, Y, W, 116);
  ctx.clip();
  const marks = (i === 4 ? rabbit : monkey)(ctx, k, f, n, ox, oy);
  ctx.restore();
  return marks;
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
