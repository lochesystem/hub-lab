const colors = {
  k: '21172f',
  v: '3e2852',
  p: '674476',
  b: '763448',
  r: 'bc412d',
  o: 'f76b29',
  y: 'ffbb49',
  s: 'de7555',
  a: 'ffb879',
  w: 'fff0be',
  d: '18435d',
  t: '087980',
  j: '12b9a6',
  m: '82f4ce',
  h: '9fb2cd',
  l: 'fafff2',
};
const W = 64,
  H = 64;
let cells = [],
  a;
function start() {
  a = Array.from({ length: H }, () => Array(W).fill('.'));
  cells.push(a);
}
function dot(c, x, y) {
  if (!Number.isInteger(x + y) || x < 0 || y < 0 || x >= W || y >= H) throw Error([x, y]);
  a[y][x] = c;
}
function stamp(x, y, t) {
  t.split('/').forEach((row, j) =>
    [...row].forEach((c, i) => {
      if (c != '.') dot(c, x + i, y + j);
    })
  );
}
function line(c, x, y, u, v) {
  let n = Math.max(Math.abs(x - u), Math.abs(y - v));
  for (let i = 0; i <= n; i++)
    dot(c, Math.round(x + ((u - x) * i) / (n || 1)), Math.round(y + ((v - y) * i) / (n || 1)));
}
function shape(c, ...q) {
  let ps = [];
  for (let i = 0; i < q.length; i += 2) ps.push(q.slice(i, i + 2));
  for (let j = 0; j < H; j++) {
    let hits = [];
    ps.forEach(([x, y], i) => {
      let [u, v] = ps[(i + 1) % ps.length];
      if ((y <= j && v > j) || (v <= j && y > j)) hits.push(x + ((j - y) * (u - x)) / (v - y));
    });
    hits.sort((x, y) => x - y);
    for (let i = 0; i < hits.length; i += 2) line(c, Math.round(hits[i]), j, Math.round(hits[i + 1]), j);
  }
  ps.forEach((p, i) => line(c, ...p, ...ps[(i + 1) % ps.length]));
}
const fs = require('node:fs');
Object.assign(colors, {
  k: '110e25',
  n: '271933',
  v: '382044',
  p: '574475',
  b: '8c3051',
  r: 'e54432',
  o: 'ff8531',
  y: 'ffda68',
  z: '83f1f6',
  u: 'b04ea3',
  g: 'deff7e',
  f: 'ff9ec7',
});
const R = Math.round;
function outline() {
  let old = a.map((row) => [...row]);
  for (let y = 1; y < 63; y++)
    for (let x = 1; x < 63; x++)
      if (
        old[y][x] == '.' &&
        [old[y - 1][x], old[y + 1][x], old[y][x - 1], old[y][x + 1]].some((c) => c != '.')
      )
        dot('k', x, y);
}
function hound(i) {
  let run = i < 12,
    prep = i >= 12 && i < 20,
    leap = i >= 20 && i < 28,
    hurt = i >= 28;
  let bend = prep ? Math.min(6, i - 11) : hurt ? 3 : leap ? [3, 1, 0, 0, 0, 1, 3, 5][i - 20] : 0;
  let x = 32 + (prep ? R(bend * 0.65) : leap ? -2 : hurt ? 3 : 0),
    y = 32 + bend + (run ? [0, -1, -2, -2, -1, 0, 1, 2, 2, 1, 0, 0][i] : 0);
  let wave = R(3 * Math.sin(i * 0.53)),
    s = prep ? 'y' : 'o';
  // Tail tip follows the spine with a delay
  let u = x + 19,
    v = y - 3 + wave - (prep ? 6 : 0);
  shape('b', x + 6, y, x + 12, y - 5, u, v, u + 5, v - 3, u + 2, v + 1, x + 13, y - 1, x + 9, y + 3);
  line('r', x + 11, y - 4, u, v);
  line(s, u, v, u + 5, v - 3);
  function leg(front, far) {
    let j = (i + (far ? 4 : 0) + (front ? 0 : 7)) % 12;
    let [d, h] = run
      ? [
          [-8, 0],
          [-6, 0],
          [-3, 0],
          [0, 0],
          [3, 0],
          [6, 0],
          [8, 2],
          [6, 5],
          [3, 7],
          [-2, 7],
          [-6, 5],
          [-9, 3],
        ][j]
      : leap
        ? [front ? -11 : 9, front ? 4 : 6]
        : [front ? -3 : 5, 0];
    if (leap && i >= 25) {
      d = R((d * (27 - i)) / 3);
      h = R((h * (27 - i)) / 3);
    }
    let bx = x + (front ? -8 : 8),
      px = bx + d,
      py = 47 - h,
      kx = bx + R(d * 0.32) + (front ? 3 : -3),
      ky = y + 6 - R(h / 2),
      c = far ? 'k' : 'n';
    shape(c, bx - 3, y, bx + 3, y, kx + 2, ky, px + 1, py, px - 2, py, px - 1, py - 2, kx - 2, ky);
    if (!far) {
      line(front ? 'p' : 'r', kx + 1, ky, px, py - 2);
      line(front ? 'v' : 'b', bx + 2, y, kx + 1, ky);
      line('p', px - 2, py - 1, px, py - 1);
    }
  }
  leg(false, true);
  leg(true, true);
  shape(
    'n',
    x - 13,
    y - 3,
    x - 8,
    y - 7,
    x + 1,
    y - 4,
    x + 9,
    y - 6,
    x + 12,
    y,
    x + 7,
    y + 5,
    x,
    y + 3,
    x - 7,
    y + 7,
    x - 12,
    y + 4
  );
  shape('v', x - 8, y - 6, x + 2, y - 4, x + 9, y - 6, x + 11, y, x + 4, y - 1, x, y + 1);
  for (let j = 0; j < 3; j++) {
    let q = x - 4 + 4 * j;
    shape(j == 0 ? 'b' : 'r', q, y - 3, q + 5, y - 10 + (wave % 2), q + 3, y - 4, q + 1, y + 2);
    line(s, q + 2, y - 5, q + 5, y - 10 + (wave % 2));
  }
  leg(false, false);
  leg(true, false);
  let hx = x - 20,
    hy = y - 8 + (prep ? 3 : leap ? 4 : 0);
  stamp(
    hx,
    hy,
    '...........pp/...pv....ppv/...pvvvppvv/...vvppvvvn/..vppvvvnnnv/.vnnnnvvnnnn/nnkzzznvnnvv/knnztnnnvvv/.nnnnnvnnvn/..wwnnvvnn/...knnnbn/.....nnb'
  );
  if (leap) {
    stamp(hx, hy + 9, '..wwkkk/...rrb/...nnnnn/.....kkk');
  }
  if (prep) stamp(hx + 2, hy + 6, 'ywwy/.oy');
  if (hurt) line('w', hx + 2, hy + 7, hx + 5, hy + 6);
}
function moth(i) {
  let ready = i >= 12 && i < 20,
    dive = i >= 20 && i < 28,
    hurt = i >= 28;
  let x = 32,
    y = 31 + [1, 2, 3, 3, 2, 0, -2, -3, -3, -2, -1, 0][i % 12];
  if (dive) y = 31;
  let [span, lift] = [
    [18, 4],
    [15, 10],
    [12, 15],
    [11, 17],
    [18, 8],
    [20, -4],
    [16, -11],
    [11, -15],
    [13, -13],
    [17, -9],
    [20, -4],
    [21, 0],
  ][i % 12];
  if (dive) {
    span = 12;
    lift = 15 - (i % 4);
  }
  if (hurt) {
    span = 13;
    lift = -10;
  }
  function wing(side) {
    let u = x + side * span,
      v = y - 4 - lift,
      h = lift > 0 ? 6 : -6;
    shape(
      'p',
      x,
      y - 3,
      u - side * 6,
      v - 3,
      u,
      v - 2,
      u - side * 2,
      v + h,
      u - side * 6,
      v + h + 1,
      u - side * 7,
      v + h - 1,
      x + side * 5,
      y + 3
    );
    shape(
      'u',
      x + side * 2,
      y - 4,
      u - side * 5,
      v - 2,
      u - side,
      v - 2,
      u - side * 4,
      v + R(h * 0.7),
      x + side * 6,
      y
    );
    line('f', x + side * 3, y - 4, u - side * 5, v - 3);
    line('w', u - side * 5, v - 3, u, v - 2);
    stamp(u - side * 5 - 1, v - 1, 'vvv/vyv/vv');
  }
  wing(1);
  wing(-1);
  let dx = dive ? 6 : 0;
  stamp(x + 1, y - 2, 'vvvppvv/vvuuufuv/vpvvuuuvv/.vppvvvuv/..uuuppvv/...gfuuv/....vuu/.....v');
  line('p', x + 6, y + 3, x + 7 + dx, y + 9 - dx);
  line('g', x + 7 + dx, y + 9 - dx, x + 6 + dx, y + 11 - dx);
  for (let j of [-1, 1]) {
    line('v', x - 4, y - 4, x - 6 + 5 * j, y - 12);
    dot('y', x - 6 + 5 * j, y - 12);
  }
  stamp(
    x - 10,
    y - 7,
    '....pppp/...pufuffp/..pufuuuuup/.puuvvvvvup/vuvkgggkvvv/vvvggywgkvv/vvkgylwgkvp/vvkgwwygkv/.vvkgggkvv/..pvvvvvp/...pufup/....pvp'
  );
  if (ready) stamp(x - 7, y - 3, 'ryyyr/ywwwy/owwwo/rryrr');
  if (hurt) stamp(x - 7, y - 3, 'vvvvv/kkkkk/fffff/vvvvv/vvvvv');
  let z = R(2 * Math.sin(i * 0.7));
  for (let j of [0, 5]) {
    line('v', x - 7 + j, y + 3, x - 7 + j - z, y + 7);
    line(dive ? 'w' : 'z', x - 7 + j - z, y + 7, x - 9 + j - z - (dive ? 5 : 0), y + 10);
  }
}
for (let fn of [hound, moth])
  for (let i = 0; i < 32; i++) {
    start();
    fn(i);
    outline();
  }
const pixels = Buffer.alloc(512 * 512 * 4);
cells.forEach((a, i) =>
  a.forEach((row, y) =>
    row.forEach((c, x) => {
      if (c != '.')
        pixels.writeUInt32BE(
          parseInt(colors[c] + 'ff', 16),
          4 * ((Math.floor(i / 8) * 64 + y) * 512 + (i % 8) * 64 + x)
        );
    })
  )
);
fs.writeFileSync(process.argv[2] || 'fauna.rgba', pixels);
