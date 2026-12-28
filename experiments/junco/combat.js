export const combos = [
  [
    'Tesoura',
    'XXX',
    'Dois cortes alternados. Feche as lâminas em X.',
    [12, 24, 39],
    [0, 19, 31, 60],
    [0.216, 0.206, 0.33],
    30,
  ],
  [
    'Raiz rasteira',
    'XXY',
    'Deslize rente ao chão e lance o alvo para cima.',
    [14, 27, 40],
    [0, 21, 33, 60],
    [0.228, 0.22, 0.401],
    36,
  ],
  [
    'Lua partida',
    'XYX',
    'Suba com o alvo, corte no ar e mergulhe.',
    [11, 23, 40],
    [0, 16, 30, 60],
    [0.238, 0.354, 0.48],
    34,
  ],
  [
    'Passo fantasma',
    'XYY',
    'Atravesse o alvo e ataque pelo outro lado.',
    [12, 27, 40],
    [0, 21, 34, 60],
    [0.24, 0.329, 0.42],
    61,
  ],
  [
    'Fio de retorno',
    'YXX',
    'Lance, avance e recolha a lâmina pelo fio.',
    [12, 26, 40],
    [0, 19, 34, 60],
    [0.313, 0.23, 0.34],
    68,
  ],
  [
    'Olho do vendaval',
    'YYY',
    'Apare, gire e perfure. Após um parry, o golpe ganha força.',
    [16, 30, 44],
    [0, 21, 35, 60],
    [0.365, 0.354, 0.495],
    43,
  ],
].map(([name, keys, desc, hits, cut, durations, reach], id) => ({
  id,
  name,
  keys,
  desc,
  hits,
  cut,
  durations,
  reach,
  seconds: durations.reduce((x, y) => x + y, 0),
  start: 215 + id * 60,
}));
export const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
export const sign = (n) => (n < 0 ? -1 : 1);
export const defaults = {
  run: 185,
  gravity: 1050,
  jump: 340,
  dash: 480,
  dashTime: 140,
  cooldown: 350,
  attack: 1,
  anim: 1,
  stop: 1,
  shake: 1,
  speed: 1,
  god: false,
  infinite: false,
  tips: true,
  boxes: false,
  hurt: false,
  colliders: false,
  stats: false,
  history: false,
  freeze: false,
};
export const body = (p) => ({ x: p.x - 6, y: p.y - p.h, w: 12, h: p.h });
export const overlaps = (a, b) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
export function postBody(d) {
  return { x: d.x - 6, y: d.y - 30, w: 12, h: 30 };
}
export function pick(keys, selected, powered) {
  if (selected != null && combos[selected].keys.startsWith(keys)) return selected;
  if (powered && 'YYY'.startsWith(keys)) return 5;
  if (keys === 'Y') return 4;
  return combos.findIndex((c) => c.keys.startsWith(keys));
}
// Time remap. Keep the contact pose on screen while compressing the return.
export function frameAt(id, part, u) {
  const { cut, hits } = combos[id],
    start = cut[part],
    end = cut[part + 1] - 1;
  const hit = hits[part],
    contact = part === 2 ? 0.47 : 0.54;
  return Math.round(
    u < contact
      ? start + (hit - start) * (u / contact)
      : u < contact + 0.09
        ? hit
        : hit + (end - hit) * clamp((u - contact - 0.09) / (1 - contact - 0.09), 0, 1)
  );
}
export const root = (j, k, poses) => poses[combos[j].start + k];
export function daggerBox(p, pose, which, reach = 0) {
  const [ax, ay, bx, by] = pose[3 + which];
  const a = p.x + ax * p.dir,
    b = p.x + (bx + reach) * p.dir;
  return {
    x: Math.min(a, b) - 3,
    y: p.y + Math.min(ay, by) - 4,
    w: Math.abs(b - a) + 6,
    h: Math.abs(ay - by) + 8,
  };
}
