import { path, lens, veil, echoes, wake } from './mare.js';
import { attackScore, sample, attackClip } from './cortes.js';
import { sprite, roster } from './art.js';
import { hp, names, rivals } from './battle.js';
const { round: R, abs, sin, cos, min, max, floor, PI } = Math;
const clamp = (t) => max(0, min(1, t)),
  ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t)),
  mix = (a, b, u) => a + (b - a) * u;
export const home = [
  [349, 166],
  [284, 157],
  [425, 141],
  [121, 166],
  [181, 136],
  [158, 186],
];
const iceBlue = '#66cfff',
  dark = '#171731',
  cream = '#fff4cc',
  gold = '#ffcb69',
  teal = '#77fff1',
  red = '#ff8877',
  white = '#fffdf6';
const stagPatterns = [
  ['golpe'],
  ['tecnica', 'golpe', 'especial'],
  ['especial', 'tecnica'],
  ['golpe', 'tecnica', 'especial', 'golpe'],
];
// Impact always lands on the middle cel. Adjacent strikes share the recovery
// interval so even the closest pair can finish without losing a contact.
function rivalAttack(b, x, y) {
  const beats = b.plan.beats,
    t = b.t,
    last = beats.at(-1);
  const index = beats.findIndex((at, i) => t <= at + min(355, ((beats[i + 1] ?? Infinity) - at) * 0.42));
  const end = b.chain ? 380 : 820,
    recover = b.chain ? 193 : 355;
  const landing = clamp((t - last - recover) / (end - recover));
  const approach = clamp((t - 65) / 365);
  const distance = home[b.target][0] - x - b.rival.reach;
  const ground = x + distance * approach;
  if (t >= last + recover) {
    const air = sin(PI * landing);
    return { x: R(ground - distance * ease(landing)), y: y - R(19 * air), k: 'voltar', u: landing };
  }
  if (index >= 0) {
    const at = beats[index],
      dt = t - at;
    const before = min(650, index ? (at - beats[index - 1]) * 0.58 : at - 430);
    const after = index === beats.length - 1 ? recover : min(355, (beats[index + 1] - at) * 0.42);
    if (dt >= -before) {
      const k =
        b.rival.sprite === 3
          ? stagPatterns[b.pattern][index]
          : [['golpe'], ['golpe', 'tecnica'], ['especial', 'golpe'], ['tecnica', 'golpe', 'especial']][
              b.pattern
            ][index];
      const u = dt < 0 ? 0.5 * (1 + dt / before) : 0.5 + 0.5 * clamp(dt / after);
      return { x: R(ground), y, k, u };
    }
  }
  if (approach > 0 && approach < 1)
    return {
      x: R(ground),
      y: y - R((b.rival.sprite === 4 ? 13 : b.rival.sprite === 5 ? 5 : 0) * sin(PI * approach)),
      k: 'correr',
      u: approach,
    };
  return { x: R(ground), y, k: 'guarda', u: (t / 1720) % 1 };
}
export function pose(b, i) {
  let [x, y] = home[i],
    k = 'guarda',
    u = (b.time / [1670, 1930, 2090, 1720, 1390, 1510][i] + i * 0.36) % 1;
  const t = b.t;
  if (!b.life[i]) return { x, y, k: 'queda', u: clamp((b.time - b.death[i]) / 610) };
  if (b.phase === 'intro' && i === 3 && t < 1100) {
    k = 'golpe';
    u = 0.64 + 0.36 * ease(t / 1100);
  }
  if (b.phase === 'intro' && i < 3) {
    let d = clamp((t - 460 - i * 280) / 1040);
    x += R(250 * (1 - d));
    if (d < 1) {
      k = 'correr';
      u = (d * 1.95) % 1;
    }
  }
  if (b.phase === 'attack') {
    const a = b.counter ? b.target : b.actor,
      j = b.counter ? b.actor : b.target,
      special = !b.counter && b.move === 3 && !b.support;
    const lastBeat = b.support
      ? b.impact
      : attackScore(b)
          .slice(1, -1)
          .filter(([ms]) => ms <= t)
          .at(-1)?.[0];
    const gap = t - (lastBeat ?? Infinity);
    if (i === a) {
      if (special && t < 2820) return path(t);
      if (special)
        return {
          x: 221 + R(128 * clamp((((t - 2820) / 600) * 24 - 4) / 16)),
          y: 166,
          k: 'voltar',
          u: clamp((t - 2820) / 600),
        };
      const dist = b.support
        ? 0
        : x - home[j][0] - (b.rival.sprite === 4 ? 82 : b.rival.sprite === 5 ? 88 : 100);
      const prep = special ? 750 : b.move === 1 && !b.counter ? 40 : 0;
      const near = special ? 1000 : b.support ? 545 : attackScore(b)[0][0];
      const retreat = special ? 1950 : b.length - 580;
      const going = clamp((t - prep) / (near - prep));
      const returning = clamp((t - retreat) / (special ? 625 : 560));
      const travel = clamp((returning * 24 - 4) / 16);
      x -= dist * ((special ? ease(going) : going) - travel);
      if (special && t < near) y -= sin(PI * going) * 21;
      if (special && t >= 1430 && t < 1650) y -= sin((PI * (t - 1430)) / 220) * 16;
      if (!b.support && t >= retreat) {
        k = 'voltar';
        u = returning;
      } else if (!b.support && !special && t >= prep && t < near) {
        k = 'correr';
        u = going;
      } else {
        k = b.support ? ['golpe', 'tecnica', 'aparo', 'golpe'][b.move] : attackClip(b);
        const score = attackScore(b);
        u = b.support ? clamp(t / b.length) : clamp(sample(score, t) / score.at(-1)[1]);
      }
    }
    if (i === j && gap >= 0 && gap < 380 && !b.support) {
      k = 'dano';
      u = gap / 380;
      x -= sin(PI * u) * 5;
    }
  }
  if (b.phase === 'enemy') {
    let beats = b.plan.beats,
      at = beats[b.beat] ?? Infinity,
      delta = at - t,
      last = t - b.last;
    if (i === 3 && b.actor === 3 && b.duel) return rivalAttack(b, x, y);
    if (i === b.actor) {
      let [X, Y] = home[b.target],
        d = i === 5 ? 9 : X - x - (i === 3 ? 91 : 36);
      let f = clamp((t - 85) / 380) - clamp((t - beats.at(-1) - 200) / (b.chain ? 170 : 385));
      x += d * f;
      y += i === 5 ? 0 : (Y - y) * f;
      let before = min(470, b.beat ? (at - beats[b.beat - 1]) * 0.58 : 510);
      let tail = min(350, ((beats[b.beat] ?? b.last + 850) - b.last) * 0.42);
      if (last < tail || delta < before) {
        k = i === 3 ? (b.pattern === 3 ? 'especial' : b.pattern === 1 ? 'tecnica' : 'golpe') : 'golpe';
        u = last < tail ? 0.5 + (last / tail) * 0.5 : 0.5 - (delta / before) * 0.5;
      } else if (f > 0 && f < 1 && i !== 5) {
        k = 'correr';
        u = (f * 1.5) % 1;
      }
    }
    if (i === b.target) {
      let early = b.attempt?.result;
      if (early && early !== 'miss') {
        k = early === 'parry' ? 'aparo' : 'esquiva';
        u = clamp(1 - delta / max(5, -b.attempt.delta)) * (k === 'aparo' ? 0.2 : 0.44);
      } else if (last < 345) {
        k = b.result === 'miss' ? 'dano' : b.result === 'parry' ? 'aparo' : 'esquiva';
        let start = k === 'dano' ? 0 : k === 'aparo' ? 0.2 : 0.44;
        u = mix(start, 1, last / 345);
      }
      if (k === 'esquiva') x += 18 * sin(u * PI);
    }
  }
  return { x: R(x), y: R(y), k, u };
}
export function draw(canvas, assets, b, fx, device = 'keyboard', preview = false) {
  const g = canvas.getContext('2d'),
    ratio = canvas.width / canvas.height,
    ww = max(480, 270 * ratio),
    hh = ww / ratio;
  const sc = canvas.width / ww,
    dx = R((ww - 480) / 2),
    dy = R((hh - 270) / 2);
  const { time, phase, t, actor: a, target: j } = b;
  const selecting = phase === 'target',
    menu = phase === 'menu',
    enemy = phase === 'enemy',
    attack = phase === 'attack',
    intro = phase === 'intro';
  let areas = [];
  const rect = (c, x, y, w, h) => {
    g.fillStyle = c;
    g.fillRect(R(x), R(y), R(w), R(h));
  };
  const label = (s, x, y, z = 10, c = white, align = 'center', outline = false) => {
    g.font = 'bold ' + z + 'px Barlow, sans-serif';
    g.textAlign = align;
    g.textBaseline = 'middle';
    if (outline) {
      g.strokeStyle = dark;
      g.lineJoin = 'round';
      g.lineWidth = 2.5;
      g.strokeText(s, R(x), R(y));
    }
    g.fillStyle = c;
    g.fillText(s, R(x), R(y));
  };
  const box = (x, y, w, h, c = '#938698', bg = '#181932f7') => {
    rect(dark, x + 2, y, w - 4, h);
    rect(dark, x, y + 2, w, h - 4);
    rect(c, x + 2, y + 1, w - 4, h - 2);
    rect(c, x + 1, y + 2, w - 2, h - 4);
    rect(bg, x + 2, y + 2, w - 4, h - 4);
    rect(bg, x + 4, y + 1.7, w - 8, h - 3.5);
    rect(cream, x + 2, y + 2, 2, 1);
    rect(cream, x + w - 4, y + h - 3, 2, 1);
    if (h >= 30 && w >= 65) {
      rect('#ffffff18', x + 3, y + 3, w - 6, 1);
      for (let side of [0, 1]) {
        let X = side ? x + w - 4 : x + 3,
          Y = side ? y + h - 4 : y + 3;
        rect(c, side ? X - 5 : X, Y, 6, 1);
        rect(c, X, side ? Y - 5 : Y, 1, 6);
        rect(c, side ? X - 2 : X + 2, side ? Y - 2 : Y + 2, 1, 1);
      }
    }
  };
  function diamond(x, y, c, r = 3) {
    for (let z = -r; z <= r; z++) rect(c, x - r + abs(z), y + z, (r - abs(z)) * 2 + 1, 1);
  }
  function petal(x, y, c) {
    rect('#b63151', x - 2, y, 4, 2);
    rect(c, x - 1, y - 1, 4, 2);
    rect('#ffdcc0', x, y - 1, 2, 1);
  }
  function blossom(x, y, tint, core, glint = cream) {
    const map = [
      '   jj jj   ',
      '   jccjj   ',
      ' jjcccj jj ',
      'jjjcgcjjccj',
      'jccggggcccj',
      ' jjggWggjj ',
      '  jcgggcj  ',
      ' jjcgjgccj ',
      ' jccj jccj ',
      '  jj   jj  ',
    ];
    const palette = { j: tint, c: core, g: glint, W: white };
    for (let j = 0; j < map.length; j++)
      for (let k = 0; k < map[j].length; k++) {
        let col = palette[map[j][k]];
        if (col) rect(col, x - 5 + k, y - 5 + j, 1, 1);
      }
  }
  function star(x, y, c, r) {
    for (let i = -r; i <= r; i++) {
      let w = R(r * 0.38 * (1 - abs(i / r)) ** 4);
      rect(c, x - w, y + i, w * 2 + 1, 1);
      rect(c, x + i, y - w, 1, w * 2 + 1);
    }
    diamond(x, y, white, min(2, r));
  }
  const area = (x, y, w, h, key) => areas.push({ x, y, w, h, key });
  function button(x, y, w, h, s, key, on = false, enabled = true, z = 10) {
    box(x, y, w, h, on ? teal : enabled ? '#cac2b4' : '#675f74', on ? '#14405a' : '#17192f');
    if (on) {
      diamond(x + 6, y + h / 2, teal, 2);
      diamond(x + w - 7, y + h / 2, teal, 2);
    }
    label(s, x + w / 2, y + h / 2, z, enabled ? (on ? teal : cream) : '#9a8fa0');
    area(x, y, w, h, key);
  }
  function portrait(i, x, y, w) {
    const [
      sx,
      sy,
      W,
      H,
      left,
      top,
      {
        face: [hx, hy],
      },
    ] = assets.bank[1][i].guarda[0];
    const unit = Math.max(1, R(w / 20));
    g.save();
    g.beginPath();
    g.rect(x, y, w, w);
    g.clip();
    rect(['#56426b', '#245060', '#733759'][i], x, y, w, w);
    g.drawImage(
      assets.bank[0],
      sx,
      sy,
      W,
      H,
      x + R(w / 2) + (left - hx - 7) * unit,
      y + (top - hy + 2) * unit,
      W * unit,
      H * unit,
    );
    g.restore();
  }
  function meter(x, y, w, h, v, c) {
    rect('#080d20', x, y, w, h);
    rect(c, x + 1, y + 1, (w - 2) * clamp(v), h - 2);
    rect('#ffffff77', x + 1, y + 1, (w - 2) * clamp(v), 1);
  }
  g.setTransform(sc, 0, 0, sc, dx * sc, dy * sc);
  g.imageSmoothingEnabled = false;
  const poses = roster.map((_, i) => (i === 0 || i === 3 ? pose(b, i) : null));
  let zoom = 1,
    focus = 240,
    fy = 135;
  const special = attack && b.move === 3 && !b.counter && !b.support,
    attacker = b.counter ? j : a,
    victim = b.counter ? a : j;
  if (!b.still) {
    if (enemy && a !== 5) {
      let e = ease(t / 360) * ease((b.plan.beats.at(-1) + (b.chain ? 380 : 820) - t) / 310);
      zoom += 0.12 * e;
      focus += e * 52;
      fy -= e * 12;
    }
    if (intro) {
      zoom = 1 + 0.26 * (1 - ease(t / 2950));
      focus = 135;
    }
    if (attack) {
      let f = special
        ? ease(t / 430) * (1 - ease((t - 2320) / 875))
        : ease(t / 310) * (1 - ease((t - b.length + 440) / 400));
      zoom += f * (special ? 0.46 : b.counter ? 0.21 : 0.09);
      focus = mix(240, attacker === 2 ? 240 : poses[attacker].x, f);
      fy = mix(135, poses[attacker].y - 28, f);
    }
  }
  g.save();
  let shake = !b.still && b.hitstop ? (b.hitstop > 35 ? 2 : 1) : 0;
  let tx = max(
    (480 + dx) * (1 - zoom) - dx * 0.06 - 36,
    min(35 + dx * (zoom - 1), (240 - focus * zoom) * 0.84),
  );
  let ty = max((270 + dy) * (1 - zoom) - 8, min(8 + dy * (zoom - 1), (135 - fy * zoom) * 0.86));
  if (special && !b.still) ({ zoom, tx, ty } = lens(t));
  else if (special) {
    tx = R(78 * ease((t - 555) / 220) * (1 - ease((t - 2550) / 500)));
    ty = R(45 * ease((t - 555) / 220) * (1 - ease((t - 2550) / 500)));
  }
  g.translate(R(tx + shake), R(ty + shake));
  g.scale(zoom, zoom);
  let bw = ww + 120,
    bh = hh + 24;
  if (!assets.floor) {
    let ground = document.createElement('canvas');
    ground.width = 400;
    ground.height = 220;
    const ctx = ground.getContext('2d', { alpha: false });
    ctx.drawImage(assets.neve, 0, 0, 400, 220);
    ctx.fillStyle = '#f5e7e539';
    ctx.fillRect(0, 0, ground.width, ground.height);
    assets.floor = ground;
  }
  g.drawImage(assets.floor, -dx - 60, -dy - 48, bw, bh + 36);
  if (special) veil(g, t, rect, petal, dx, dy);
  for (let i = 0; i < 32; i++) {
    let x = ((i * 151 + time * 0.012) % (ww + 20)) - dx - 12 + sin(time * 0.002 + i) * 5,
      y = ((i * 53 + time * 0.016) % 236) - 10;
    if (i % 3) rect(white, x, y, 1 + (i % 2), 1);
    else petal(x, y, '#ff9390');
  }
  let active = attack || enemy;
  let reduced = active
    ? attack
      ? ease(t / 275) * ease((b.length - t) / 280)
      : ease(t / 275) * ease((b.plan.beats.at(-1) + (b.chain ? 380 : 820) - t) / 320)
    : 0;
  let layers = [3, 0];
  if (active)
    layers = layers
      .filter((i) => i !== a && i !== j)
      .concat([...new Set([enemy ? j : victim, enemy ? a : attacker])]);
  for (let i of layers) {
    let { x, y, k, u } = poses[i];
    if (!b.life[i] && i >= 3 && u >= 1) continue;
    if (active && i !== a && i !== j) {
      let near = Math.min(
        Math.hypot(poses[a].x - x, poses[a].y - y),
        Math.hypot(poses[j].x - x, poses[j].y - y),
      );
      if (near < 66) g.globalAlpha = clamp((near - 20) / 46);
    }
    const actor = i === 3 ? b.rival.sprite : i;
    let w =
      actor === 4 ? 24 : actor === 5 ? 29 : i === 3 ? (k === 'voltar' ? 42 - (166 - y) * 0.55 : 48) : 16;
    g.globalAlpha *= active && i !== a && i !== j ? 1 - reduced * (special ? 1 : 0.63) : 1;
    if (special && i === 0) {
      echoes(g, assets.bank, t);
      g.globalAlpha = poses[0].alpha ?? 1;
    }
    const groundY = (special && i === 0) || i === 3 ? 166 : y;
    for (let m = -4; m <= 4; m++) rect('#46446547', x - w + m * m * 0.6, groundY + m, 2 * w - m * m * 1.2, 1);
    if ((menu || selecting) && i === a) {
      for (let n = 0; n < 56; n++) {
        let l = (n * PI) / 28 + time * 0.0009;
        if (n % 14 < 11) rect(n % 14 < 5 ? '#e99332' : '#ffcc58', x + cos(l) * 26, y + sin(l) * 6, 2, 2);
      }
      diamond(x - 24, y, gold);
      diamond(x + 24, y, gold);
    }
    if (!b.life[i]) g.globalAlpha = i >= 3 ? 1 - u : 0.64;
    if (i < 3) {
      const cells = assets.bank[1][actor][k];
      let { front, rear } = cells[min(cells.length - 1, floor(clamp(u) * cells.length))][6];
      g.save();
      g.translate(R(x), R(y));
      g.scale(2, 2);
      for (let [foot, h] of [front, rear]) if (h === 0 && groundY === y) rect('#33213d77', foot - 4, 0, 7, 2);
      sprite(g, assets.bank, actor, k, u, 0, 0);
      g.restore();
    } else {
      const cells = assets.bank[1][actor][k];
      const marks = cells[min(cells.length - 1, floor(u * cells.length))][6];
      g.save();
      g.translate(R(x), R(y));
      g.scale(2, 2);
      for (const [foot, h] of [marks.front, marks.rear])
        if (h === 0 && groundY === y) rect('#33213d77', foot - 3, 0, 7, 1);
      sprite(g, assets.bank, actor, k, u, 0, 0);
      g.restore();
    }
    g.globalAlpha = 1;
    if (
      k === 'correr' ||
      k === 'esquiva' ||
      (k === 'voltar' && (i === 3 ? u < 0.13 || u > 0.87 : u > 0.16 && u < 0.84))
    )
      for (let n = 0; n < 9; n++) {
        let f = (time / 330 + n * 0.16) % 1;
        rect(
          n % 2 ? '#b6cdee' : white,
          x + (i < 3 && k !== 'voltar' ? 1 : -1) * ((i === 3 ? 39 : 8) + f * 21),
          groundY - 1 - sin(f * PI) * ((n * 19) % 12),
          4 - f * 3,
          2,
        );
      }
    if (i === b.mark && b.life[i])
      blossom(x - (actor === 3 ? 16 : 34), y - (actor === 3 ? 39 : 49), '#114877', teal);
    if (i === b.cover || b.guard[i]) {
      diamond(x + 14, y - 26, dark, 5);
      diamond(x + 14, y - 26, teal);
    }
  }
  if (special) wake(g, t, rect, star, petal, b.still);
  if (enemy) {
    let d = b.plan.beats[b.beat] - t,
      p = poses[a],
      tar = poses[j];
    if (d >= 0 && d < 300) {
      let f = 1 - d / 300;
      const frames = assets.bank[1][b.rival.sprite][p.k];
      const eye = frames[min(frames.length - 1, floor(p.u * frames.length))][6].eye;
      star(p.x + eye[0] * 2, p.y + eye[1] * 2, gold, 3 + R(7 * f));
      if (a === 5) {
        for (let n = 9; n >= 0; n--) {
          let r = clamp(f - 0.013 * n),
            X = mix(p.x + 12, tar.x - 8, r),
            Y = mix(p.y - 18, tar.y - 29, r) - sin(r * PI) * 32;
          if (!n) star(X, Y, '#71f6ff', 8);
          else diamond(X, Y, n % 2 ? iceBlue : teal, 4 - floor(n / 3));
        }
      }
    }
  }
  if (attack && b.support && t > 235 && t < 990) {
    let v = (t - 235) / 755,
      [X, Y] = home[j];
    for (let n = 0; n < 14; n++) {
      let r = n * 2.4 + v * 4;
      let x1 = X + cos(r) * (19 + 6 * sin(v * PI)),
        y1 = Y + sin(r) * 6 - ((n * 13 + v * 65) % 60);
      star(x1, y1, b.move === 2 ? gold : teal, 1 + R(3 * sin(v * PI)));
    }
  }
  if (attack && !b.support) {
    const sequence = attackScore(b).slice(1, -1);
    const gap = t - sequence.at(-1)[0],
      P = poses[victim];
    if (special && gap > 0 && gap < 790)
      for (let n = 0; n < 11; n++) {
        let v = clamp((gap - 46 * n) / 530),
          x = P.x + n * 10,
          y = P.y + 4 * sin(n);
        if (v > 0 && v < 1) {
          star(x, y - 9 * sin(v * PI), teal, 3 + R(11 * sin(v * PI)));
          if (v > 0.24 && v < 0.83) blossom(x, y - 12 * sin(v * PI), '#aa3263', '#ff7890');
          for (let z = 0; z < 5; z++)
            petal(x + cos(z * 1.25) * 12 * v, y - 10 + sin(z * 1.25) * 14 * v, '#ff7586');
        }
      }
  }
  for (const e of fx) {
    let f = (time - e.at) / e.dur;
    if (f < 0 || f >= 1) continue;
    let { x, y } = e;
    if (e.txt) y = max(y, (40 - ty) / zoom + 15);
    g.globalAlpha = clamp((1 - f) * 3);
    if (e.txt) label(e.txt, x, y - 16 * ease(f * 2), e.size, e.c, 'center', true);
    else {
      for (let n = 0; n < 18; n++) {
        let r = (1 - (1 - f) ** 3) * (12 + ((n * 11) % 29)),
          l = n * 2.4,
          x1 = x + cos(l) * r,
          y1 = y + sin(l) * r * 0.8 + f * f * 16;
        if (n % 4 === 0) star(x1, y1, e.c, 1 + R(4 * (1 - f)));
        else
          for (let z = 0; z < 6; z++)
            rect(z < 2 ? white : e.c, x1 - z * cos(l), y1 - z * sin(l), z < 4 ? 2 : 1, 1);
      }
      if (f < 0.4) star(x, y, e.c, 2 + R(20 * (1 - f * 2.5)));
      if (e.c === '#ffca60' && f < 0.68) {
        for (let j = 0; j < 5; j++) {
          let arc = PI * (0.67 + j * 0.157);
          for (let k = 0; k < 16; k++) {
            let r = 12 + 24 * f + k * 0.68,
              phi = arc + 0.027 * k;
            rect(k < 8 ? white : gold, x + r * cos(phi), y + r * sin(phi), k < 6 ? 2 : 1, k < 4 ? 3 : 1);
          }
        }
      }
      if (e.c === '#50fcb9') blossom(x + 12 * sin(5 * f), y - 25 * f, '#13958a', teal);
    }
    g.globalAlpha = 1;
  }
  g.restore();
  if (preview) return [];
  const pad = device === 'pad',
    touch = device === 'touch';
  const ok = pad ? 'A' : touch ? 'Toque' : 'Enter';
  if (phase === 'rivals') {
    rect('#10132ee6', -dx, -dy, ww, hh);
    label('Escolha seu rival', 240, 21, 17, cream);
    label('Trocar de rival inicia outro duelo.', 240, 41, 10, '#b7c8da');
    rivals.forEach((r, i) => {
      const x = 16 + i * 151,
        cx = x + 73,
        active = b.choose === i;
      box(x, 57, 146, 150, active ? teal : '#827f9c', active ? '#25465c' : '#20233e');
      const tone = active ? teal : cream;
      label(r.title, cx, 73, 11, tone);
      label(r.hp + ' PV', cx, 88, 9, gold);
      g.save();
      g.translate(cx, 180);
      g.scale(1.5, 1.5);
      for (let j = -2; j <= 2; j++) rect('#0d1429', -24 + j * j, j, 48 - 2 * j * j, 1);
      sprite(g, assets.bank, r.sprite, 'guarda', (time / 1720 + i * 0.21) % 1, 0, 0);
      g.restore();
      label(b.rival === r ? 'Em combate' : ['Galhada', 'Saltos rápidos', 'Bastão'][i], cx, 194, 10, tone);
      if (active) {
        diamond(cx, 57, teal, 5);
        diamond(cx, 57, dark, 2);
      }
      area(x, 57, 146, 150, 'choose' + i);
    });
    button(16, 219, 95, 36, 'Voltar', 'back');
    button(
      117,
      219,
      347,
      36,
      (touch ? '' : ok + '   •   ') +
        (rivals[b.choose] === b.rival ? 'Continuar duelo' : 'Enfrentar ' + rivals[b.choose].title),
      'ok',
      true,
    );
    return areas;
  }
  if (intro) {
    let f = clamp(t / 300) * clamp((3000 - t) / 500);
    g.globalAlpha = f;
    rect('#11132bdc', -dx, 191, ww, 50);
    rect(gold, -dx, 192, ww, 1);
    for (let sign of [1, -1]) {
      const X = 240 + sign * 86;
      blossom(X, 217, '#b26b43', gold);
      rect(gold, X + (sign === 1 ? 8 : -34), 217, 26, 1);
      diamond(X + sign * 36, 217, gold, 2);
    }
    label('V I G Í L I A', 240, 207, 11, gold);
    label('Nara e o ' + roster[b.rival.sprite], 240, 225, 20);
    g.globalAlpha = 1;
    button(392, 4, 82, 28, 'Pular  ›', 'ok');
    area(-dx, 0, ww, 270, 'ok');
    return areas;
  }
  if (phase === 'end' || phase === 'setup') {
    let end = phase === 'end';
    rect('#16142c88', -dx, -dy, ww, hh);
    box(103, 10, 274, 251, gold);
    label(end ? (b.ally.length ? 'Vitória' : 'Derrota') : 'Opções de combate', 240, 34, 17, cream);
    if (end) {
      portrait(0, 217, 55, 46);
      label(
        b.stats.parry +
          (b.stats.parry === 1 ? ' aparo' : ' aparos') +
          '    /    ' +
          b.stats.perfect +
          (b.stats.perfect === 1 ? ' esquiva perfeita' : ' esquivas perfeitas'),
        240,
        119,
        11,
      );
      label(
        b.stats.counters + (b.stats.counters === 1 ? ' contra-ataque' : ' contra-ataques'),
        240,
        139,
        11,
        teal,
      );
    } else label('Ajustes desta sessão', 240, 52, 9, teal);
    let opts = end
      ? ['Repetir batalha', 'Voltar ao Hub']
      : [
          'Defesa assistida   ' + (b.assist ? 'Sim' : 'Não'),
          'Ritmo automático   ' + (b.auto ? 'Sim' : 'Não'),
          'Câmera reduzida   ' + (b.still ? 'Sim' : 'Não'),
          'Padrão   •   ' + b.rival.plans[b.drill ?? 1].name,
          'Treinar defesa',
          'Voltar à batalha',
        ];
    opts.forEach((s, n) => button(123, (end ? 166 : 64) + n * 32, 234, 31, s, 'choose' + n, n === b.choose));
    return areas;
  }
  if (!special) {
    button(445, 3, 32, 29, '', 'pause');
    rect(cream, 457, 12, 3, 11);
    rect(cream, 463, 12, 3, 11);
    if (menu) {
      if (!b.rehearsal)
        button(355, 37, 88, 29, (pad ? 'LB   ' : touch ? '' : 'Shift   ') + 'Rival', 'rivals');
      button(355, 3, 88, 29, (pad ? 'Y   ' : touch ? '' : 'Q   ') + 'Opções', 'settings');
    }
    if (menu || selecting) {
      box(5, 4, 159, 28, '#c8aa89');
      portrait(0, 10, 8, 20);
      label('Turno de Nara', 38, 18, 11, teal, 'left');
      label('Nº ' + (1 + floor(b.turn / 6)), 155, 18, 9, gold, 'right');
      if (b.life[3]) {
        box(170, 4, 178, 28, '#c8aa89');
        label(b.rival.title, 178, 14, 9, cream, 'left');
        label(b.life[3] + ' / ' + b.rival.hp, 340, 14, 9, white, 'right');
        meter(177, 21, 164, 6, b.life[3] / b.rival.hp, red);
      }
    }
  }
  if (enemy) {
    box(109, 5, 262, 28, gold);
    label(b.plan.name + '   ›   ' + names[j], 240, 15, 11, cream);
    b.plan.beats.forEach((_, n) =>
      diamond(
        240 + (n - (b.plan.beats.length - 1) / 2) * 11,
        26,
        n < b.beat ? teal : n === b.beat ? gold : '#71617a',
        2,
      ),
    );
    if (b.practice >= 0)
      button(4, 3, 96, 30, pad ? 'LB   Sair' : touch ? 'Sair do treino' : 'Voltar   •   Sair', 'exit');
    let left = touch ? 'Esquiva' : (pad ? 'B' : 'K') + '   Esquiva',
      right = touch ? 'Aparar' : (pad ? 'RB' : 'J') + '   Aparar';
    button(10, 214, 125, 43, left, 'dodge', b.attempt?.key === 'dodge', true, 13);
    button(345, 214, 125, 43, right, 'parry', b.attempt?.key === 'parry', true, 13);
    box(141, 214, 198, 43, '#9084a1');
    let hint =
      b.attempt?.result === 'miss'
        ? 'Cedo demais'
        : b.practice >= 0 && b.lastDelta != null
          ? R(b.lastDelta) + ' ms'
          : b.chain
            ? 'Apare a série para revidar'
            : 'Defenda o próximo golpe';
    label(hint, 240, 227, 10, cream);
    label(names[j] + '   ' + b.life[j] + ' / ' + hp[j] + ' PV', 240, 242, 10, teal);
    meter(174, 249, 132, 4, b.life[j] / hp[j], teal);
  } else if (attack) {
    if (!b.support && b.cutIndex && attackScore(b).length > 3) {
      const beat = attackScore(b)[b.cutIndex];
      if (beat && t - beat[0] < 460) {
        box(376, 49, 90, 26, gold, '#16172fec');
        label(b.cutIndex + ' ×', 395, 62, 13, gold);
        label(b.cutIndex === 1 ? 'CORTE' : 'CORTES', 435, 62, 10, cream);
      }
    }
    if (!b.counter && b.move === 1 && a === 0) {
      let n = t < 790 ? 0 : 1,
        dt = [605, 1020][n] - t;
      if (t < 1290) {
        button(
          158,
          215,
          164,
          42,
          b.auto ? 'Ritmo automático' : ok + '   •   Ritmo',
          'ok',
          abs(dt) <= 100,
          true,
          12,
        );
        for (let sign of [-1, 1])
          diamond(240 + sign * (6 + clamp(dt / 345) * 67), 207, b.qte[n] === false ? red : teal, 4);
        b.qte.forEach((v, i) =>
          diamond(233 + 14 * i, 249, v === true ? teal : v === false ? red : '#877992', 3),
        );
      }
    }
    if (special) {
      const crop = R(12 * ease(t / 240) * ease((3450 - t) / 380));
      rect(dark, -dx, -dy, ww, crop);
      rect(dark, -dx, 270 + dy - crop, ww, crop);
    }
    if ((special && t < 950) || b.counter || b.support)
      label(
        special
          ? 'Linha de Maré'
          : b.counter
            ? b.duel
              ? 'Contra-ataque • Fio de sal'
              : 'Contra-ataque'
            : b.options[b.move],
        special ? 104 : 240,
        29,
        15,
        cream,
        'center',
        true,
      );
  } else {
    // Commands, cards and touch targets.
    if (menu) {
      b.options.forEach((s, n) =>
        button(
          5 + (n % 2) * 77,
          199 + floor(n / 2) * 34,
          76,
          33,
          s,
          'move' + n,
          n === b.move,
          b.legal(n),
          10,
        ),
      );
    } else {
      button(5, 207, 65, 50, 'Voltar', 'back');
      button(73, 207, 83, 50, 'Confirmar', 'ok', true);
      for (let i of b.targets()) {
        let [x, y] = home[i],
          h = i === 3 ? 79 : i >= 4 ? 36 : 56;
        area(x - 35, y - h - 4, 70, h + 10, 'aim' + i);
        if (i === j) {
          let Y = max(48, y - h - 19);
          box(x - 41, Y - 11, 82, 20, teal);
          label((i === 3 ? roster[b.rival.sprite] : names[i]) + '   ' + b.life[i] + ' PV', x, Y - 3, 9);
          meter(x - 33, Y + 3, 66, 4, b.life[i] / (i === 3 ? b.rival.hp : hp[i]), i < 3 ? teal : red);
          diamond(x, Y + 14 + sin(time / 157) * 2, dark, 5);
          diamond(x, Y + 14 + sin(time / 157) * 2, teal);
        }
      }
    }
    box(160, 215, 314, 48, teal, '#18243d');
    portrait(0, 165, 219, 40);
    label('Nara', 213, 228, 12, teal, 'left');
    label(b.life[0] + ' / ' + hp[0] + ' PV', 357, 228, 10, white, 'right');
    meter(213, 240, 145, 8, b.life[0] / hp[0], b.life[0] < 37 ? red : '#51dfbf');
    label('PA', 375, 229, 9, gold, 'left');
    label(b.pa[0] + ' / 5', 461, 229, 9, white, 'right');
    for (let n = 0; n < 5; n++) diamond(381 + 18 * n, 245, n < b.pa[0] ? iceBlue : '#505371', 5);
    box(160, 194, 314, 20, '#9084a1');
    label(b.detail, 167, 204, 9, cream, 'left');
    for (let n = 0; n < 6; n++) {
      let X = 400 + n * 13;
      if (n < b.flower) blossom(X, 204, '#ba6036', gold);
      else diamond(X, 204, '#6b637e', 3);
    }
  }
  return areas;
}
