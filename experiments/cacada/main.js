import { load as loadCais, hero, landscape } from '../iara/main.js';
import { arena, frameFoe, tick } from './fight.js';
import { clamp } from '../iara/motion.js';

export const bindingNames = {
  x: 'Adagas',
  y: 'Arco',
  dash: 'Dash elétrico',
  aim: 'Giro',
  guard: 'Andar',
};
export const controlHelp =
  'Direcional ou A/D para mover. X/J encadeia três golpes. ↓ + X/J varre, ↑ + X/J lança e mergulha. RB/Q gira. Y/K dispara o arco e prioriza o voador. B/L usa o dash elétrico. A/Espaço salta duas vezes. LB/Shift anda e com B/L faz um mortal. Use X/J no final para repetir.';
export async function load(opts) {
  async function read(file) {
    const res = await fetch(new URL(file, import.meta.url), { signal: opts.signal });
    if (!res.ok) throw Error(file);
    if (file.endsWith('.json')) return res.json();
    const image = await createImageBitmap(await res.blob());
    if (opts.signal.aborted) image.close();
    else opts.signal.addEventListener('abort', () => image.close(), { once: true });
    return image;
  }
  const [cais, combat, enemies, dog, bow, times] = await Promise.all([
    loadCais(opts),
    read('combate.png'),
    read('fauna.png'),
    read('cao.png'),
    read('mira.png'),
    read('tempos.json'),
  ]);
  return { ...cais, combat, enemies, dog, bow, times };
}
const dark = '#14142d',
  cream = '#fff5d5',
  cool = '#75ffe4',
  amber = '#ffc96a';
function rect(g, c, x, y, w, h) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), w, h);
}
function text(g, str, x, y, c = cream, size = 9) {
  g.font = '700 ' + size + 'px Barlow, sans-serif';
  g.textAlign = 'center';
  g.fillStyle = c;
  g.fillText(str, Math.round(x), Math.round(y));
}
function sprite(g, img, id, w, h, x, y, anchorX, anchorY, dir, cols = 8) {
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.scale(dir, 1);
  g.drawImage(img, (id % cols) * w, Math.floor(id / cols) * h, w, h, -anchorX, -anchorY, w, h);
  g.restore();
}
function draw(g, art, s, preview = false) {
  const p = s.p,
    m = s.move,
    w = g.canvas.width,
    wet = s.wave > 1,
    mid = Math.floor(w / 2);
  g.imageSmoothingEnabled = false;
  landscape(g, art, 55, s.time, wet);
  rect(g, wet ? '#110c311f' : '#230f3026', 0, 0, w, 180);
  for (const e of s.foes) {
    if (!e.hp) continue;
    rect(g, '#151025aa', e.x - 12, 144, 24, 2);
    if (e.state === 'aim') {
      const color = Math.floor(e.clock * 12) % 2 ? amber : cream;
      if (e.fly) {
        for (let i = 1; i <= 9; i++)
          rect(g, color, e.x + ((e.tx - e.x) * i) / 10, e.y + ((e.ty - e.y) * i) / 10, 1, 1);
      }
      rect(g, '#ff704d', e.tx - 12, e.ty + 13, 24, 2);
      rect(g, color, e.tx - 3, e.ty + 12, 6, 1);
    }
    g.globalAlpha = e.flash > 0 && Math.floor(e.flash * 40) % 2 ? 0.58 : 1;
    if (!e.fly) sprite(g, art.dog, frameFoe(e), 80, 64, e.x, e.y, 40, 34, -e.dir);
    else sprite(g, art.enemies, frameFoe(e), 64, 64, e.x, e.y, 32, e.fly ? 32 : 34, -e.dir);
    g.globalAlpha = 1;
    if (!preview) {
      const y = e.y - (e.fly ? 28 : 25);
      rect(g, dark, e.x - 13, y, 26, 5);
      rect(g, e.fly ? '#ff99da' : '#ff8755', e.x - 12, y + 1, Math.ceil((24 * e.hp) / e.max), 3);
      if (e.state === 'aim') {
        rect(g, dark, e.x - 4, y - 12, 9, 12);
        text(g, '!', e.x, y - 2, amber, 11);
      }
    }
  }
  rect(g, '#100e25bb', p.x - 12, 144, 24, 2);
  if (s.immune > 0 && Math.floor(s.immune * 12) % 2) g.globalAlpha = 0.55;
  if (m || p.action === 'Idle') {
    const id = m?.cell ?? Math.floor(s.time * 12) % 16;
    if (m?.sight && m.f >= 6 && m.f <= 29)
      sprite(
        g,
        art.bow,
        m.sight.row * 24 + m.f - 6,
        96,
        96,
        p.x + p.dir * m.root,
        p.y,
        44,
        76,
        p.dir,
        24
      );
    else sprite(g, art.combat, id, 192, 160, p.x + p.dir * art.times[id][1], p.y, 96, 122, p.dir);
  } else hero(g, art, p, p.x, p.y, false);
  g.globalAlpha = 1;
  for (const a of s.shots) {
    for (let j = 0; j < 23; j++)
      rect(
        g,
        j < 3 ? cream : j < 12 ? amber : '#ec5637',
        a.x - (a.dx * j) / 420,
        a.y - (a.dy * j) / 420,
        2,
        j < 4 ? 3 : 1
      );
  }
  for (const a of s.fx) {
    const n = a.burst ? 22 : 9;
    for (let j = 0; j < n; j++) {
      let r = 4 + a.t * (37 + (j % 5) * 22),
        x = a.x + Math.cos(j * 2.4) * r,
        y = a.y + Math.sin(j * 2.4) * r - 65 * a.t + 226 * a.t * a.t;
      if (y < 146) rect(g, j % 3 === 0 ? cream : a.fly ? '#ffa1d1' : amber, x, y, a.t > 0.2 ? 1 : 3, 2);
    }
  }
  if (preview) return;
  rect(g, dark, 7, 6, 79, 22);
  text(g, 'IARA', 21, 16, cool);
  for (let j = 0; j < 6; j++) rect(g, j < s.life ? '#ff7151' : '#52324b', 36 + j * 8, 10, 6, 6);
  rect(g, '#33466b', 12, 20, 69, 3);
  rect(g, cool, 12, 20, Math.ceil(69 * (1 - s.dash / 1.65)), 3);
  rect(g, dark, mid - 30, 6, 60, 15);
  text(g, 'ONDA   ' + s.wave + ' / 3', mid, 17);
  if (s.result) {
    rect(g, '#111126ed', mid - 72, 56, 144, 52);
    rect(g, s.life ? cool : amber, mid - 72, 56, 144, 2);
    text(g, s.result, mid, 80, s.life ? cool : amber, 16);
    text(g, 'X  /  J     Jogar de novo', mid, 97);
  } else if (s.clear) text(g, 'ONDA CONCLUÍDA', mid, 43, cool, 11);
}
export function cover(canvas, art, t) {
  const g = canvas.getContext('2d'),
    s = arena(canvas.width);
  s.p.x = 60;
  s.time = t;
  s.foes[0].x = canvas.width - 42;
  s.foes[0].clock = t;
  s.foes.push({ ...s.foes[0], x: canvas.width * 0.55, y: 87, fly: true });
  g.save();
  g.translate(0, -52);
  draw(g, art, s, true);
  g.restore();
}
export function create(ctx, art) {
  const { canvas, audio, input } = ctx,
    g = canvas.getContext('2d'),
    hud = document.getElementById('hud');
  hud.innerHTML =
    '<div class="hud" id="tip"></div><button class="hud" id="pause" aria-label="Pausar"></button>';
  const [tip, button] = hud.children;
  button.onclick = ctx.pause;
  let s,
    touch = false;
  function reset() {
    s = arena(canvas.width);
  }
  function emit(k) {
    const sound = { damage: 'heavy', step: 'foot', double: 'jump' }[k] || k;
    audio.play(sound, k === 'step' ? 0.2 : 0.75, k === 'damage' ? 0.72 : 1);
    if (['hit', 'damage', 'break'].includes(k)) input.pulse(k === 'damage' ? 105 : 48, 0.46);
  }
  return {
    get state() {
      return s;
    },
    get player() {
      return s.p;
    },
    reset,
    resize(ratio) {
      canvas.height = 180;
      canvas.width = Math.round(180 * ratio);
      if (!s) return reset();
      const scale = canvas.width / s.width;
      for (const a of [s.p, ...s.foes, ...s.shots, ...s.fx]) {
        for (const k of ['x', 'sx', 'tx']) if (k in a) a[k] *= scale;
      }
      s.width = canvas.width;
    },
    setTouch(n) {
      touch = !!n;
    },
    update(dt, i) {
      if (i.press('reset') || (s.result && i.press('x'))) return reset();
      tick(s, dt, i, art.times, emit);
    },
    render() {
      draw(g, art, s);
      const pad = touch || input.device === 'pad';
      const hint =
        s.result || s.time > 9
          ? ''
          : pad
            ? 'X Adagas    Y Arco    B Dash    RB Giro'
            : 'J Adagas    K Arco    L Dash    Q Giro';
      if (tip.textContent !== hint) tip.textContent = hint;
    },
    destroy() {
      hud.replaceChildren();
    },
  };
}
export function panels({ button, list, sheet, cols, resume, restart, quit, go }) {
  return {
    build(page) {
      if (page !== 'pause') return '';
      return sheet(
        'Em pausa',
        'IARA  /  CAÇADA',
        cols(
          '<h2>Tempestade no cais</h2><p>' +
            controlHelp +
            '</p><p>A faixa verde indica a recarga do dash. O sinal de exclamação anuncia o ataque. Saia da marca ou atravesse o inimigo com o dash.</p>',
          list([
            button('Continuar', resume, 'play'),
            button('Reiniciar', restart, 'restart'),
            button('Configurações', go('settings'), 'gear'),
            button('Retornar ao Hub', () => quit(), 'home'),
          ])
        )
      );
    },
  };
}
