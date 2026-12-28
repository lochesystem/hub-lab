import { width, ground, decks, bells, clamp, initial, advance, sample } from './motion.js';
export const bindingNames = {
  dash: 'Mortal',
  x: 'Eixo e rastro',
  y: 'Clima',
  guard: 'Andar',
  aim: 'Reiniciar percurso',
};
export const controlHelp =
  'Direcional ou A/D para correr. Segure LB ou Shift para andar. A ou Espaço salta e repete no ar. B ou L faz o mortal. ↓ + salto desce. X ou J mostra o eixo. Y ou K muda o clima. RB ou Q reinicia.';
const path = (n) => new URL('./art/' + n, import.meta.url);
export async function load({ signal }) {
  async function read(file) {
    const res = await fetch(path(file), { signal });
    if (!res.ok) throw Error(file);
    return file.endsWith('.json') ? res.json() : createImageBitmap(await res.blob());
  }
  const [Iara, Passada, Cenario, frames] = await Promise.all(
    ['Iara.png', 'Passada.png', 'Cenario.png', 'motion.json'].map(read)
  );
  const dispose = () => [Iara, Passada, Cenario].forEach((im) => im.close());
  if (signal.aborted) {
    dispose();
    throw new DOMException('Cancelado', 'AbortError');
  }
  signal.addEventListener('abort', dispose, { once: true });
  const groups = {};
  for (const f of frames) (groups[f.name] ??= []).push(f);
  return { Iara, Passada, Cenario, groups };
}
const ink = '#19172f',
  teal = '#80ffda',
  gold = '#ffcf74',
  white = '#fff7d4';
function box(g, c, x, y, w, h) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), w, h);
}
export function landscape(g, art, cam, time, wet) {
  const w = g.canvas.width;
  for (let i = 0; i < 7; i++) {
    const rate = [0, 0.025, 0.09, 0.19, 0.12, 1, 1.16][i];
    const dx = Math.round(49 + cam * rate + (i === 1 ? 8 * Math.sin(time * 0.38) : 0));
    for (let x = (((-dx % 480) + 480) % 480) - 480; x < w; x += 480)
      g.drawImage(art.Cenario, 0, (i + (wet ? 7 : 0)) * 180, 480, 180, x, 0, 480, 180);
    if (i === 4)
      for (let k = 0; k < 43; k++)
        box(
          g,
          wet ? '#b0b2ce' : '#ffe59e',
          213 - dx + Math.sin(time * 1.7 + k * 34) * (9 + (k % 15)),
          112 + (k % 31),
          1 + (k % 7),
          1
        );
  }
  if (wet)
    for (let j = 0; j < Math.floor(w * 0.43); j++) {
      let y = ((time * (115 + (j % 4) * 44) + 41 * j) % 190) - 5,
        x = (((j * 73 - y * 0.42 - cam * 0.45) % (w + 8)) + w + 8) % (w + 8);
      box(g, '#b8dbf388', x, y, 1, 2);
      box(g, '#b8dbf388', x - 1, y + 2, 1, 2);
    }
}
function bridge(g, x, y, w, debug) {
  for (const u of [x + 5, x + w - 10]) {
    box(g, ink, u - 1, y - 5, 7, ground - y + 5);
    box(g, '#663746', u, y - 4, 4, ground - y + 4);
    box(g, '#b86951', u, y - 4, 1, ground - y + 3);
    for (let e of [-4, 7, 10, ground - y - 6]) box(g, '#df9264', u - 1, y + e, 6, 1);
    box(g, ink, u - 2, y - 7, 8, 3);
    box(g, gold, u - 1, y - 7, 6, 1);
  }
  box(g, ink, x - 1, y, w + 2, 7);
  box(g, '#8f4643', x, y + 1, w, 3);
  for (let j = 0; j < w - 3; j += 9) {
    box(g, '#cf7751', x + j, y + 1, 6, 1);
    box(g, '#482334', x + j + 4, y + 2, 3, 2);
  }
  box(g, debug ? teal : '#ffca88', x, y, w, 1);
}
function bell(g, x, y, on, t) {
  y += Math.round(Math.sin(t * 3 + x) * 1.5);
  let c = on ? teal : gold;
  box(g, ink, x - 2, y - 7, 5, 3);
  box(g, c, x, y - 6, 1, 2);
  box(g, ink, x - 5, y - 3, 11, 7);
  box(g, ink, x - 6, y + 2, 13, 4);
  box(g, c, x - 2, y - 4, 5, 2);
  box(g, c, x - 4, y - 2, 9, 6);
  box(g, on ? '#169383' : '#ca5c34', x + 1, y - 2, 4, 6);
  box(g, white, x - 3, y - 2, 2, 3);
  box(g, c, x - 5, y + 3, 11, 1);
  box(g, ink, x - 2, y + 5, 5, 3);
  box(g, c, x - 1, y + 5, 3, 2);
  if (!on)
    for (let i = 0; i < 4; i++)
      box(g, white, x + Math.sin(t * 2 + i * 5) * 9, y + 9 - ((i * 7 + t * 12) % 22), 1, 1);
}
export function hero(g, art, p, x, y, debug) {
  const f = sample(p, art),
    sx = Math.round(x + p.dir * f.dx),
    sy = Math.round(y);
  g.save();
  g.translate(sx, sy);
  g.scale(p.dir, 1);
  g.drawImage(art[f.sheet], (f.id % 8) * 80, Math.floor(f.id / 8) * f.h, 80, f.h, -f.ax, -f.ay, 80, f.h);
  if (debug) {
    let a = Math.round(f.center[0]) - f.ax,
      b = Math.round(f.center[1]) - f.ay;
    box(g, ink, a - 3, b - 1, 7, 3);
    box(g, ink, a - 1, b - 3, 3, 7);
    box(g, teal, a - 3, b, 7, 1);
    box(g, teal, a, b - 3, 1, 7);
  }
  g.restore();
  return f;
}
export function cover(canvas, art, t) {
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.save();
  g.translate(0, -55);
  landscape(g, art, 86, t, false);
  const p = initial();
  p.time = p.timer = t;
  hero(g, art, p, 75, 144, false);
  bell(g, 126, 114, false, t);
  g.restore();
}
const labels = {
  Idle: 'Repouso',
  Andar: 'Passo',
  Correr: 'Corrida',
  Salto: 'Salto',
  Duplo: 'Duplo',
  Mortal: 'Mortal',
};
export function create(ctx, art) {
  const { canvas, input, audio, toast } = ctx,
    g = canvas.getContext('2d'),
    hud = document.getElementById('hud');
  hud.innerHTML =
    '<div class="hud" id="vitals"></div><div class="hud" id="tip"></div><button class="hud" id="pause" aria-label="Pausar"></button>';
  const [status, help, button] = hud.children;
  button.onclick = ctx.pause;
  let p = initial(),
    cam = 0,
    wet = false,
    debug = ctx.debug,
    touch = false;
  function event(key) {
    if (key === 'step') audio.play('foot', 0.31);
    if (key === 'land') audio.play('land', 0.42);
    if (key === 'jump' || key === 'double') audio.play('jump', 0.58, key === 'double' ? 1.45 : 1);
    if (key === 'bell' || key === 'complete') {
      audio.play('ok', 0.78, 1.3);
      input.pulse(40, 0.3);
    }
    if (key === 'complete') toast('Cinco sinos acesos!');
  }
  function reset() {
    p = initial();
    cam = 0;
  }
  return {
    get player() {
      return p;
    },
    get debug() {
      return debug;
    },
    get wet() {
      return wet;
    },
    reset,
    resize(aspect) {
      canvas.width = Math.round(aspect * 180);
      canvas.height = 180;
      g.imageSmoothingEnabled = false;
    },
    setTouch(size) {
      touch = !!size;
    },
    update(dt, i) {
      if (i.press('reset') || i.press('aim')) {
        reset();
        toast('De volta ao cais');
        return;
      }
      if (i.press('x') || i.press('lab')) debug = !debug;
      if (i.press('y')) {
        wet = !wet;
        toast(wet ? 'Temporal' : 'Entardecer');
      }
      advance(p, dt, i, event);
      cam +=
        (clamp(p.x - canvas.width * 0.44, 0, Math.max(0, width - canvas.width)) - cam) *
        (1 - Math.exp(-dt * 10));
    },
    render() {
      const cx = Math.round(cam),
        cy = Math.round(clamp(65 - p.y, 0, 85));
      g.save();
      g.translate(0, cy);
      if (cy) {
        const sky = g.createLinearGradient(0, -cy, 0, 0);
        sky.addColorStop(0, wet ? '#16152f' : '#143559');
        sky.addColorStop(1, wet ? '#29253f' : '#386580');
        g.fillStyle = sky;
        g.fillRect(0, -cy, canvas.width, cy);
        for (let j = 0; j < 40; j++) {
          let x = (j * 73 + canvas.width - Math.round(cx * 0.023)) % canvas.width,
            y = (-j * 31) % 89;
          if (y > -cy) box(g, '#ffedc290', x, y, 1, 1);
        }
      }
      landscape(g, art, cx, p.time, wet);
      for (const [x, y, w] of decks) bridge(g, x - cx, y, w, debug);
      bells.forEach(([x, y], i) => bell(g, x - cx, y, p.mask & (1 << i), p.time));
      if (debug) for (const a of p.trace) box(g, teal, a.x - cx, a.y, 1, 1);
      if (p.ring) {
        const age = p.time - p.ring.time;
        if (age < 0.31)
          for (let j = 0; j < 22; j++) {
            const a = (j * Math.PI) / 11,
              r = 6 + age * 74;
            box(
              g,
              j % 3 ? teal : white,
              p.ring.x - cx + Math.cos(a) * r,
              p.ring.y - 9 + Math.sin(a) * r * 0.24 + age * 19,
              2,
              1
            );
          }
      }
      let floor = ground;
      for (const [x, y, w] of decks)
        if (p.x >= x && p.x <= x + w && p.y <= y) floor = Math.min(y, floor);
      const r = Math.max(4, 12 - Math.round((floor - p.y) / 8));
      box(g, '#19172fbb', p.x - cx - r, floor, 2 * r, 2);
      const f = hero(g, art, p, p.x - cx, p.y, debug);
      g.restore();
      const score = bells.filter((_, i) => p.mask & (1 << i)).length;
      const text =
        'IARA   ·   ' +
        score +
        '/5 sinos' +
        (debug
          ? '   ·   ' + labels[p.action] + '  ' + f.frame + '   ·   ' + Math.round(p.base - p.y) + ' px'
          : '');
      if (status.textContent !== text) status.textContent = text;
      const pad = touch || input.device === 'pad';
      let hint = pad
        ? 'A Salto ×2    B Mortal    LB Andar    X Eixo    Y Clima'
        : 'Espaço Salto ×2    L Mortal    Shift Andar    J Eixo    K Clima';
      if (score === 5) hint = 'Percurso completo   ·   ' + (pad ? 'RB' : 'Q') + ' para repetir';
      else if (p.phase === 'ground' && p.base < ground)
        hint = '↓ + ' + (pad ? 'A' : 'Espaço') + ' para descer';
      else if (p.time > 10 && !debug) hint = '';
      if (help.textContent !== hint) help.textContent = hint;
    },
    destroy() {
      hud.replaceChildren();
    },
  };
}
export function panels(ui) {
  const { button, list, sheet, cols, resume, restart, quit, go } = ui;
  return {
    build(page) {
      if (page !== 'pause') return '';
      return sheet(
        'Em pausa',
        'IARA  /  CAIS DA VAZANTE',
        cols(
          '<h2>Cinco sinos</h2><p>Alcance os sinos dourados. Use o segundo salto perto do topo para subir mais alto.</p><p>' +
            controlHelp +
            '</p>',
          list([
            button('Continuar', resume, 'play'),
            button('Reiniciar', restart, 'restart'),
            button('Configurações', go('settings'), 'gear'),
            button(
              'Abrir visor de poses ↗',
              () => window.open(new URL('./visor.html', import.meta.url), '_blank', 'noopener'),
              'lab'
            ),
            button('Retornar ao Hub', () => quit(), 'home'),
          ])
        )
      );
    },
  };
}
