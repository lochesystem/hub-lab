import { clamp, body, postBody, combos } from './combat.js';
import { width, floor, districts, labels } from './map.js';
const dir = new URL('art/', import.meta.url);
export async function loadArt({ signal } = {}) {
  const keys = ['sky', 'hills', 'mid', 'path', 'post', 'junco', 'single'];
  const images = await Promise.all(
    keys.map(async (name) => {
      const img = new Image();
      img.src = new URL(name + '.png', dir);
      await img.decode();
      return img;
    })
  );
  const poses = await (await fetch(new URL('joints.json', dir), { signal })).json();
  return { ...Object.fromEntries(keys.map((name, i) => [name, images[i]])), poses };
}
export function sprite(g, art, frame, x, y, f = 1, single = false) {
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.scale(f, 1);
  if (single && art.single)
    g.drawImage(art.single, (frame % 16) * 80, Math.floor(frame / 16) * 64, 80, 64, -40, -48, 80, 64);
  else
    g.drawImage(art.junco, (frame % 16) * 128, Math.floor(frame / 16) * 96, 128, 96, -64, -64, 128, 96);
  g.restore();
}
function tile(g, img, off, y, w, h) {
  for (let a = -(((Math.round(off) % w) + w) % w); a < g.canvas.width; a += w)
    g.drawImage(img, a, Math.round(y), w, h);
}
const sand = '#ffebbe',
  fire = '#ff8550',
  mint = '#9af7d7',
  navy = '#10282d',
  ash = '#293f41';
function rect(g, x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
// Hand-drawn 3 × 5 numerals keep signs and damage crisp on all platforms.
const numerals = {
  0: [7, 5, 5, 5, 7],
  1: [2, 6, 2, 2, 7],
  2: [7, 1, 7, 4, 7],
  3: [7, 1, 7, 1, 7],
  4: [5, 5, 7, 1, 1],
  5: [7, 4, 7, 1, 7],
  6: [7, 4, 7, 5, 7],
  7: [7, 1, 1, 2, 2],
  8: [7, 5, 7, 5, 7],
  9: [7, 5, 7, 1, 7],
  ' ': [0, 0, 0, 0, 0],
  '›': [4, 2, 1, 2, 4],
  '!': [2, 2, 2, 0, 2],
};
function text(g, value, x, y, c = sand, size = 7, align = 'left') {
  const chars = String(value),
    scale = size >= 11 ? 2 : 1;
  let left = Math.round(x - (align === 'center' ? ((chars.length * 4 - 1) * scale) / 2 : 0));
  for (const char of chars) {
    const bitmap = numerals[char];
    for (let row = 0; row < 5; row++)
      for (let col = 0; col < 3; col++)
        if (bitmap[row] & (4 >> col))
          rect(g, left + col * scale, y + (row - 5) * scale, scale, scale, c);
    left += scale * 4;
  }
}
export function line(g, x, y, u, v, c) {
  let steps = Math.ceil(Math.max(Math.abs(x - u), Math.abs(y - v))) || 1;
  for (let i = 0; i <= steps; i++)
    rect(g, x + ((u - x) * i) / steps, y + ((v - y) * i) / steps, 1, 1, c);
}
function tint(g, box, color) {
  const { x, y, w, h } = box;
  g.fillStyle = color + '52';
  g.fillRect(x, y, w, h);
  g.strokeStyle = color;
  g.strokeRect(Math.floor(x) + 0.5, Math.floor(y) + 0.5, Math.round(w), Math.round(h));
}
function stamp(g, num, x, y, txt) {
  rect(g, x - 1, y, 2, 19, '#654f35');
  rect(g, x - 11, y, 22, 10, navy);
  rect(g, x - 11, y, 22, 1, '#c89a62');
  text(g, '0' + num + ' ›', x, y + 8, sand, 7, 'center');
}
export function dagger(g, x, y, a) {
  let u = Math.cos(a),
    v = Math.sin(a);
  line(g, x - u * 2, y - v * 2, x + 8 * u, y + 8 * v, '#1b3035');
  line(g, x + 2 * u, y + 2 * v, x + 8 * u, y + 8 * v, mint);
  line(g, x + 2 * u - v, y + 2 * v + u, x + 7 * u - v, y + 7 * v + u, '#fffbe0');
  line(g, x - v, y + u, x + v, y - u, '#ffbf61');
}
function platform(g, o) {
  const x = Math.round(o.x),
    y = Math.round(o.y),
    w = o.w,
    h = o.h;
  if (o.type === 'ground') return;
  const moving = o.dx || o.dy,
    wall = h > 70;
  if (moving) {
    const a = o.ox + w / 2,
      b = o.oy + 4;
    for (let i = -1; i <= 1.01; i += 0.1) rect(g, a + o.dx * i, b + o.dy * i, 1, 1, '#e6ffe2');
  }
  rect(g, x, y, w, h, ash);
  if (h > 12) {
    for (let r = 0; r < h - 8; r += 8)
      for (let l = 0; l < w; l += 10) {
        const m = Math.min(w - l - 1, 9);
        rect(g, x + l + 1, y + 5 + r, m, 6, (l / 10 + r / 8) % 2 ? '#475755' : '#53615b');
        rect(g, x + l + 1, y + 5 + r, m, 1, '#75816b');
      }
    rect(g, x + 2, y + 5, 3, h - 5, '#3e4641');
    rect(g, x + w - 5, y + 5, 3, h - 5, '#303c3e');
    if (wall) {
      for (let n = y + 15; n < y + h - 8; n += 19)
        for (const b of [x + 1, x + w - 4]) {
          rect(g, b, n, 3, 2, '#c09557');
          rect(g, b, n + 2, 3, 1, '#a95737');
        }
      for (let j = 0; j < 3; j++) {
        line(g, x + w / 2 - 4, y + 20 + j * 5, x + w / 2, y + 17 + j * 5, '#e7ce91');
        line(g, x + w / 2, y + 17 + j * 5, x + w / 2 + 4, y + 20 + j * 5, '#e7ce91');
      }
    }
  }
  rect(g, x, y, w, 5, '#81563e');
  rect(g, x, y + 2, w, 1, '#af7849');
  rect(g, x, y, w, 2, moving ? mint : o.type === 'pass' ? '#ffe3a2' : '#acbc78');
  for (let z = 3; z < w - 2; z += 11) rect(g, x + z, y + 2, 2, 4, '#473d37');
  if (moving) {
    rect(g, x + w / 2 - 4, y + 5, 8, 2, '#2ab9a6');
    rect(g, x + w / 2 - 2, y + 5, 4, 1, mint);
  }
}
function post(g, art, d, time, locked, debug) {
  if (d.respawn) {
    rect(g, d.x - 5, d.y - 1, 10, 2, '#554638');
    rect(g, d.x - 5, d.y - 2, 10 * (1 - d.respawn / 1.25), 1, mint);
    return;
  }
  g.save();
  g.translate(Math.round(d.x), Math.round(d.y));
  g.scale(d.recoil < 0 ? -1 : 1, 1);
  const idx = d.hurt ? Math.min(10, 1 + Math.floor((0.19 - d.hurt) * 42)) : 0;
  if (d.i === 3) {
    line(g, 0, -34, 0, -53, '#7a7259');
    line(g, -9, -34, 8, -34, '#565d55');
    rect(g, -7, -35, 14, 1, '#ebb86b');
  }
  if (d.flash > 0.034) g.filter = 'brightness(1.75)';
  g.drawImage(art.post, idx * 24, 0, 24, 36, -12, -32, 24, 36);
  if (d.i === 4 && d.guard <= 0) {
    rect(g, -9, -23, 5, 16, '#344950');
    rect(g, -9, -23, 1, 15, mint);
    rect(g, -8, -18, 5, 5, '#e7b765');
    rect(g, -7, -17, 3, 3, navy);
  }
  g.restore();
  const x = d.x,
    y = d.y;
  if (d.warning > 0) {
    rect(g, x - 51, y - 2, 102, 2, '#b9372d');
    rect(g, x - 51, y - 2, 102 * (1 - d.warning / 0.75), 1, '#ffe3a2');
    text(g, '!', x, y - 41, '#ff421f', 12, 'center');
  } else if (d.i === 5 && d.clock < 0.12 && d.clock > 0 && d.phase) {
    rect(g, x - 52, y - 15, 104, 2, '#ff7647');
    rect(g, x - 48, y - 14, 96, 1, '#ffeebb');
  }
  if (locked || d.hurt || d.hp < 100 || d.i === 5) {
    rect(g, x - 10, y - 35, 20, 3, navy);
    rect(g, x - 9, y - 34, d.hp * 0.18, 1, d.i === 5 ? fire : mint);
  }
  if (locked) {
    const dy = 2 * Math.sin(time * 7);
    for (let n = 0; n < 4; n++) rect(g, x - 3 + n, y - 42 + n + dy, 7 - 2 * n, 1, '#ffce66');
  }
  if (debug) tint(g, postBody(d), '#ffdc66');
}
const lights = [-34, 43, 87, 180, 214, 306, 352, 440, 487, 580, 646, 732, 793, 880, 925].map((v) =>
  Math.round((128 + v + (v % 2 ? -8 : 8)) * 1.5)
);
function lanterns(g, off, y, t, night) {
  for (const a of lights) {
    let u = (a - off + 1920) % 1920;
    if (u > 1884) u -= 1920;
    if (u > g.canvas.width + 24) continue;
    const glow = 0.7 + 0.15 * Math.sin(5 * t + a) + 0.13 * Math.sin(13 * t + a);
    for (const [r, k] of [
      [19, 0.05],
      [13, 0.06],
      [8, 0.08],
      [4, 0.14],
    ]) {
      g.globalAlpha = glow * k * (0.6 + night * 1.5);
      rect(g, u - r, y - 36 - r + 2, r * 2 + 1, r * 2 - 3, '#ffb139');
      rect(g, u - r + 2, y - 36 - r, r * 2 - 3, 2, '#ffae37');
      rect(g, u - r + 2, y - 36 + r - 1, r * 2 - 3, 2, '#ffae37');
    }
    g.globalAlpha = 0.45 * glow;
    rect(g, u - 2, y - 39, 5, 5, '#fff099');
  }
  g.globalAlpha = 1;
}
export class View {
  constructor(canvas, art) {
    this.canvas = canvas;
    this.g = canvas.getContext('2d', { alpha: false });
    this.art = art;
    this.padding = 0;
    this.cy = floor - 139;
    this.cx = 0;
    this.shake = 0;
    this.bits = [];
    this.ghosts = [];
    this.numbers = [];
    this.g.imageSmoothingEnabled = false;
  }
  resize(aspect) {
    let w = clamp(Math.round(180 * aspect), 256, 510);
    if (w !== this.canvas.width) {
      this.canvas.width = w;
      this.canvas.height = 180;
      this.g.imageSmoothingEnabled = false;
    }
  }
  snap(p) {
    this.cx = clamp(
      p.x - this.canvas.width * 0.44,
      -this.padding,
      width - this.canvas.width + this.padding
    );
    this.cy = clamp(p.y - 134, 0, floor - 139);
    this.bits.length = this.ghosts.length = this.numbers.length = 0;
  }
  burst(x, y, n, s, c, dir = 1) {
    for (let k = 0; k < n && this.bits.length < 135; k++) {
      const t = 0.12 + Math.random() * 0.28;
      this.bits.push({
        x,
        y,
        vx: (Math.random() - 0.35) * dir * s,
        vy: -Math.random() * s,
        t,
        len: t,
        c: c[k % c.length],
      });
    }
  }
  update(w, dt) {
    const p = w.p,
      g = this.g,
      W = g.canvas.width;
    let aim = p.lock ? w.nearest() : null;
    const off =
      aim && Math.abs(aim.x - p.x) < 100
        ? (aim.x - p.x) * 0.36
        : clamp(p.vx * 0.14, -38, 38) + p.dir * 12;
    const x = clamp(p.x - W / 2 + off, -this.padding, width - W + this.padding);
    this.cx += (x - this.cx) * (1 - Math.exp(-dt * 8));
    this.cy +=
      (clamp(p.y - 114 + clamp(p.vy * 0.041, -12, 18), 0, floor - 139) - this.cy) *
      (1 - Math.exp(-dt * 9));
    this.cy = clamp(this.cy, Math.max(0, p.y - 162), Math.min(floor - 139, p.y - 53));
    this.shake = Math.max(0, this.shake - dt * 28);
    for (let i = this.bits.length - 1; i >= 0; i--) {
      let a = this.bits[i];
      a.t -= dt;
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.vy += 260 * dt;
      if (a.t <= 0) this.bits.splice(i, 1);
    }
    for (const list of [this.ghosts, this.numbers])
      for (let i = list.length - 1; i >= 0; i--) if ((list[i].t -= dt) <= 0) list.splice(i, 1);
    if (
      (p.dash || p.attack?.idx === 3) &&
      (!this.ghosts.length || Math.abs(p.x - this.ghosts.at(-1).x) > 5)
    ) {
      this.ghosts.push({ x: p.x, y: p.y, f: p.dir, k: p.frame, one: !!w.blade, t: 0.114 });
    }
  }
  paint(w) {
    const { g, art } = this,
      p = w.p,
      W = g.canvas.width;
    const shake = () => Math.round((Math.random() - 0.5) * this.shake * w.opt.shake);
    const x = Math.round(this.cx) + shake(),
      y = Math.round(this.cy) + shake(),
      t = w.time;
    rect(g, 0, 0, W, 180, '#8ca59b');
    tile(g, art.sky, x * 0.07, -12 + (floor - 139 - y) * 0.035, 448, 224);
    tile(g, art.hills, x * 0.25, -22 + (floor - 139 - y) * 0.145, 720, 230);
    // The extra canopy rows extend above the original image. Keep the base registered.
    const midExtra = Math.round((art.mid.height - 128) * 230 / 128);
    tile(g, art.mid, x * 0.52, -21 + (floor - 139 - y) * 0.4 - midExtra, 1116, 230 + midExtra);
    const zone = districts.findLastIndex(([a]) => p.x >= a);
    const twilight = clamp((p.x - 670) / 1420, 0, 1);
    if (twilight) {
      g.globalAlpha = twilight * 0.45;
      rect(g, 0, 0, W, 180, '#122346');
      g.globalAlpha = 1;
    }
    // Native Travessia path has a floor line at row 96.
    const gy = floor - y;
    const pathExtra = (art.path.height - 128) * 1.5;
    tile(g, art.path, x, gy - 144 - pathExtra, 1920, 192 + pathExtra);
    if (gy < 227) lanterns(g, x, gy, t, twilight);
    for (let i = 0; i < 44; i++) {
      const ax = ((((i * 149 - x * 0.82 - t * 19) % (W + 20)) + (W + 20)) % (W + 20)) - 10,
        ay = (i * 31 + t * 7 + Math.sin(t * 2 + i) * 2) % 175;
      rect(g, ax, ay, i % 3 ? 1 : 2, 1, i % 3 ? '#efb466' : '#fff2ab');
    }
    g.save();
    g.translate(-x, -y);
    for (const [a, b] of [
      [715, 783],
      [870, 993],
      [1200, 1250],
    ]) {
      for (let k = 0; k < 44; k += 4)
        rect(
          g,
          a,
          floor + k,
          b - a,
          4,
          ['#4d746e', '#365b5d', '#254951', '#1d3e45', '#152d38'][Math.min(4, k / 4)]
        );
      for (let k = 0; k < 10; k++) {
        const u = a + 2 + ((k * 17 + t * 15) % (b - a - 8));
        rect(g, u, floor + 1 + Math.sin(k + t * 5) * 2, 5, 1, k % 2 ? mint : '#aec3a4');
      }
    }
    for (const o of w.platforms)
      if (o.x < x + W + 4 && o.x + o.w > x - 4) {
        platform(g, o);
        if (w.opt.colliders) tint(g, o, '#45ffff');
      }
    districts.forEach(([pos, name], i) => stamp(g, i + 1, pos + 18, floor - 19, name));
    for (const edge of [0, width]) {
      if (edge < x - 5 || edge > x + W + 6) continue;
      rect(g, edge - 4, floor - 300, 8, 300, ash);
      rect(g, edge - 2, floor - 300, 4, 300, '#475452');
      for (let j = 0; j < 23; j++) {
        rect(g, edge - 4, floor - 10 - j * 14, 8, 1, '#bca274');
      }
      rect(g, edge === 0 ? -125 : edge, floor - 300, 125, 390, '#10202a99');
    }
    const lock = p.lock ? w.nearest() : null;
    for (const d of w.targets)
      if (Math.abs(d.x - x - W / 2) < W / 2 + 70) post(g, art, d, t, lock === d, w.opt.hurt);
    if (p.ground) rect(g, p.x - 8, p.y, 17, 2, '#3d514a');
    for (const a of this.ghosts) {
      g.globalAlpha = a.t * 3.2;
      sprite(g, art, a.k, a.x, a.y, a.f, a.one);
    }
    g.globalAlpha = 1;
    const facing = p.state === 'roll' ? p.rollDir : p.dir;
    if (w.blade) {
      const b = w.blade;
      const [u, v] = art.poses[p.frame][4],
        sx = p.x + facing * u,
        sy = p.y + v;
      const middle = (sx + b.x) / 2,
        low = (sy + b.y) / 2 + Math.min(3, Math.abs(b.x - sx) / 12);
      line(g, sx, sy, middle, low, '#374f54');
      line(g, middle, low, b.x, b.y, '#374f54');
      dagger(g, b.x, b.y, b.state === 'out' ? b.rot : b.dir > 0 ? 0 : Math.PI);
    }
    if (p.inv && !p.dead && !p.dash && Math.floor(t * 15) % 2) g.globalAlpha = 0.6;
    sprite(g, art, p.frame, p.x, p.y, facing, !!w.blade);
    if (w.opt.stats && p.state === 'roll') {
      const cx = p.x + facing * 3,
        cy = p.y - 15;
      rect(g, cx - 3, cy, 7, 1, '#ffde63');
      rect(g, cx, cy - 3, 1, 7, '#ffde63');
    }
    g.globalAlpha = 1;
    if (p.power)
      for (let j = 0; j < 4; j++) rect(g, p.x + Math.sin(t * 10 + j) * 9, p.y - 10 - j * 6, 2, 2, mint);
    for (const a of this.bits) {
      g.globalAlpha = Math.min(1, a.t * 12);
      line(g, a.x, a.y, a.x + a.vx * 0.022, a.y + a.vy * 0.022, a.c);
    }
    g.globalAlpha = 1;
    for (const b of this.numbers) {
      let y = b.y - (0.51 - b.t) * 30;
      text(g, b.str, b.x + 1, y + 1, navy, 9, 'center');
      text(g, b.str, b.x, y, b.color, 9, 'center');
    }
    if (w.opt.hurt) tint(g, body(p), '#ff5566');
    if (w.opt.boxes) {
      for (const b of w.boxes) tint(g, b, '#4dff6e');
      if (w.blade) tint(g, { x: w.blade.x - 5, y: w.blade.y - 3, w: 10, h: 6 }, '#ffdb52');
    }
    g.restore();
    return { zone: zone + 1, name: districts[zone][1], target: lock ? labels[lock.i] : '' };
  }
}
