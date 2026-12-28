export const width = 2560,
  floor = 464,
  height = 540;
export const districts = [
  [0, 'Pátio de entrada'],
  [330, 'Caminho do vento'],
  [633, 'Pedras suspensas'],
  [1080, 'Poço dos bambus'],
  [1450, 'Pátio de treino'],
  [2180, 'Campo livre'],
];
export const checkpoints = [52, 346, 635, 1084, 1468, 2200];
export const routes = [
  [
    'Pátio de entrada',
    52,
    'Experimente acelerar, frear e saltar a primeira caixa. Segure o salto para ganhar altura.',
  ],
  [
    'Caminho do vento',
    346,
    'Corra e use a esquiva para atravessar o caminho. Combine um salto e uma esquiva no ar.',
  ],
  [
    'Pedras suspensas',
    635,
    'As plataformas verdes se movem. Use o salto duplo sobre os vãos e desça das passarelas com baixo + salto.',
  ],
  [
    'Poço dos bambus',
    1084,
    'Salte sobre a caixa, encoste na parede e salte de novo. Vire no ar e use o salto duplo para alcançar o topo.',
  ],
  [
    'Pátio de treino',
    1468,
    'Ensaie os golpes em alvos de madeira. Lance a adaga no alvo móvel e salte até o suspenso.',
  ],
  [
    'Defesa e parry',
    1926,
    'Quebre o escudo com um golpe forte. Quando a faixa da sentinela encher, apare o golpe e responda com Y Y Y.',
  ],
  [
    'Campo livre',
    2326,
    'Combine movimentos e golpes sem interrupções. A lista de combos permite treinar cada sequência.',
  ],
];
export const stationX = [1550, 1668, 1766, 1855, 1965, 2095, 2352];
export const labels = ['Madeira', 'Elevado', 'Móvel', 'Aéreo', 'Guarda', 'Sentinela', 'Livre'];
export function makeMap() {
  const items = [];
  const add = (x, y, w, h, type = 'solid', dx = 0, dy = 0, period = 4) => {
    items.push({ id: items.length, x, y, w, h, type, dx, dy, period, ox: x, oy: y, stepX: 0, stepY: 0 });
  };
  for (const [a, b] of [
    [0, 715],
    [783, 870],
    [993, 1200],
    [1250, 2560],
  ])
    add(a, floor, b - a, 96, 'ground');
  add(230, 444, 27, 20);
  add(546, 438, 36, 26);
  add(647, 427, 56, 9, 'pass');
  add(705, 394, 58, 10, 'pass');
  add(804, 411, 58, 9, 'pass', 0, 30, 3.4);
  add(890, 436, 57, 8, 'pass', 42, 0, 3);
  add(951, 372, 68, 10, 'pass');
  add(1092, 424, 35, 40);
  // A pair of long walls is reachable from the lower route on both sides.
  add(1160, 319, 36, 145);
  add(1255, 264, 36, 200);
  add(1116, 373, 31, 9, 'pass');
  add(1100, 270, 48, 10, 'pass');
  add(1148, 219, 46, 9, 'pass');
  add(1248, 163, 63, 9, 'pass', 0, 32, 4);
  add(1164, 107, 58, 9, 'pass');
  add(1309, 324, 59, 10, 'pass');
  add(1378, 383, 52, 10, 'pass');
  add(1580, 395, 55, 8, 'pass');
  add(1641, 428, 51, 8, 'pass');
  add(1790, 392, 46, 8, 'pass');
  add(1910, 374, 45, 8, 'pass');
  return items;
}
export function advanceMap(map, time) {
  for (const o of map)
    if (o.dx || o.dy) {
      const s = Math.sin((time * 2 * Math.PI) / o.period);
      const x = o.ox + s * o.dx,
        y = o.oy + s * o.dy;
      o.stepX = x - o.x;
      o.stepY = y - o.y;
      o.x = x;
      o.y = y;
    }
}
export function dummies() {
  return stationX.map((x, i) => ({
    i,
    x,
    base: x,
    y: floor - (i === 1 ? 36 : i === 3 ? 49 : 0),
    hp: 100,
    recoil: 0,
    hurt: 0,
    respawn: 0,
    flash: 0,
    clock: 0,
    warning: 0,
    guard: 0,
    air: 0,
    vy: 0,
    total: 0,
    phase: 0,
  }));
}
