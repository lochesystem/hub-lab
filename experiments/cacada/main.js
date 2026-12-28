import { load as loadCais, hero, landscape } from '../iara/main.js';
import { arena, frameFoe, tick, imminent } from './fight.js';
import { clamp } from '../iara/motion.js';

export const bindingNames = {
  x: 'Adagas',
  y: 'Arco',
  dash: 'Dash elétrico',
  aim: 'Giro',
  guard: 'Parry / andar',
};
export const controlHelp =
  'Direcional ou A/D para mover. X/J encadeia três golpes. ↓ + X/J varre, ↑ + X/J lança e mergulha. RB/Q gira. Y/K dispara o arco e prioriza o voador. B/L usa o dash elétrico. A/Espaço salta duas vezes. Toque LB/Shift antes do contato para aparar. Segure para andar e com B/L faz um mortal. Use X/J no final para repetir.';
export async function load(opts) {
  async function read(file) {
    const res = await fetch(new URL(file, import.meta.url), { signal: opts.signal });
    if (!res.ok) throw Error(file);
    if (file.endsWith('.json')) return res.json();
    if (file.endsWith('.pcm')) {
      const samples = new Int16Array(await res.arrayBuffer());
      const buffer = new AudioBuffer({ length: samples.length, numberOfChannels: 1, sampleRate: 24000 });
      buffer.copyToChannel(
        Float32Array.from(samples, (n) => n / 32768),
        0
      );
      return buffer;
    }
    const image = await createImageBitmap(await res.blob());
    if (opts.signal.aborted) image.close();
    else opts.signal.addEventListener('abort', () => image.close(), { once: true });
    return image;
  }
  const [cais, combat, enemies, dog, bow, times, defense, buffer, clips] = await Promise.all([
    loadCais(opts),
    read('combate.png'),
    read('fauna.png'),
    read('cao.png'),
    read('mira.png'),
    read('tempos.json'),
    read('aparo.png'),
    read('pulso.pcm'),
    read('pulso.json'),
  ]);
  return { ...cais, combat, enemies, dog, bow, times, defense, bank: { buffer, clips } };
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

function gem(g, x, y, r, fill) {
  for (let j = -r; j <= r; j++) {
    const d = r - Math.abs(j);
    rect(g, dark, x - d, y + j, d * 2 + 1, 1);
    if (d >= 2) rect(g, fill, x - d + 2, y + j, d * 2 - 3, 1);
  }
}
function spark(g, x, y, n, c) {
  rect(g, c, x - n, y, n * 2 + 1, 1);
  rect(g, c, x, y - n, 1, n * 2 + 1);
  if (n > 3) rect(g, cream, x - 1, y - 1, 3, 3);
}
function hud(g, s, w) {
  for (let j = 0; j < 6; j++) {
    let x = 12 + j * 11,
      live = j < s.life;
    gem(g, x, 11, 6, live ? '#b83344' : '#4b3650');
    if (live) {
      gem(g, x, 10, 4, '#ff7645');
      rect(g, '#ff864c', x - 2, 10, 5, 3);
      rect(g, cream, x - 1, 9, 2, 2);
    }
  }
  for (let [x, remaining, c] of [
    [8, s.dash / 1.65, cool],
    [43, s.lock / 0.55, amber],
  ]) {
    rect(g, dark, x, 20, 29, 5);
    rect(g, '#473858', x + 1, 21, 27, 3);
    rect(g, c, x + 1, 21, Math.round(27 * (1 - remaining)), 2);
    gem(g, x + 3, 22, 5, remaining ? '#514058' : c);
    if (!remaining) spark(g, x + 3, 22, 2, cream);
  }
  const right = w - 33,
    bar = Math.min(81, Math.floor(w * 0.25));
  s.foes.forEach((e, i) => {
    const y = 10 + i * 12,
      x = right - bar,
      c = e.fly ? '#f894d3' : '#ff9450';
    rect(g, dark, x, y - 4, bar + 2, 9);
    rect(g, '#432943', x, y - 2, bar, 5);
    let value = Math.round((bar * e.hp) / e.max);
    rect(g, e.state === 'open' ? cool : c, x, y - 2, value, 4);
    rect(g, cream, x, y - 2, value, 1);
    for (let j = 1; j < e.max; j++) rect(g, dark, x + Math.floor((bar * j) / e.max), y - 3, 1, 7);
    gem(g, x - 4, y, 7, e.hp ? c : '#493957');
    const crest = e.fly ? ['10001', '11011', '01110', '01010'] : ['10001', '11111', '01110', '00100'];
    crest.forEach((line, row) =>
      [...line].forEach((v, j) => {
        if (v === '1') rect(g, dark, x - 6 + j, y - 2 + row, 1, 1);
      })
    );
  });
  const mid = Math.min(Math.floor(w / 2), right - bar - 41);
  if (right - bar > 142) {
    rect(g, dark, mid - 21, 5, 42, 13);
    gem(g, mid - 21, 11, 6, amber);
    gem(g, mid + 21, 11, 6, amber);
    text(g, 'ONDA  ' + s.wave, mid, 15, cream, 9);
  }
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
      const y = e.y - (e.fly ? 30 : 28);
      if (e.state === 'aim' || e.state === 'strike') {
        const flash =
          (!s.lock && !s.move && !s.stun && !s.immune && p.phase !== 'air' && imminent(e, p)) ||
          (s.guard && imminent(e, p));
        gem(g, e.x, y, 8, flash ? cool : amber);
        if (flash) spark(g, e.x, y, 4, cream);
        else {
          rect(g, dark, e.x - 1, y - 4, 3, 5);
          rect(g, dark, e.x - 1, y + 2, 3, 2);
        }
      } else if (e.state === 'open')
        for (let j = 0; j < 3; j++)
          spark(
            g,
            e.x + Math.cos(j * 2 + s.time * 12) * 10,
            y + Math.sin(j * 2 + s.time * 12) * 3,
            2,
            amber
          );
    }
  }
  rect(g, '#100e25bb', p.x - 12, 144, 24, 2);
  if (s.immune > 0 && Math.floor(s.immune * 12) % 2) g.globalAlpha = 0.55;
  if (!m && p.phase !== 'air' && (s.guard || s.riposte > 0.15 || s.lock > 0.29)) {
    const id = s.guard
      ? Math.min(6, Math.floor((0.175 - s.guard) * 55))
      : s.riposte
        ? Math.min(11, 7 + Math.floor((0.32 - s.riposte) * 30))
        : Math.min(11, 7 + Math.floor((0.375 - s.lock) * 58));
    sprite(g, art.defense, id, 96, 96, p.x, p.y, 44, 76, p.dir, 12);
    if (s.guard) spark(g, p.x + p.dir * 15, p.y - 34, 4, cool);
  } else if (m || p.action === 'Idle') {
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
    if (a.parry) {
      const q = a.t / 0.32;
      for (let j = 0; j < 12; j++) {
        const angle = (j * Math.PI) / 6 + 0.25,
          r = 4 + Math.sqrt(q) * (j % 2 ? 22 : 32);
        for (let k = 0; k < (1 - q) * 10; k++)
          rect(
            g,
            k < 3 ? cream : j % 2 ? amber : cool,
            a.x + (r - k) * Math.cos(angle),
            a.y + (r - k) * Math.sin(angle),
            2,
            2
          );
      }
      if (q < 0.45) spark(g, a.x, a.y, Math.ceil((0.45 - q) * 40), cream);
      continue;
    }
    const n = a.burst ? 22 : 9;
    for (let j = 0; j < n; j++) {
      let r = 4 + a.t * (37 + (j % 5) * 22),
        x = a.x + Math.cos(j * 2.4) * r,
        y = a.y + Math.sin(j * 2.4) * r - 65 * a.t + 226 * a.t * a.t;
      if (y < 146) rect(g, j % 3 === 0 ? cream : a.fly ? '#ffa1d1' : amber, x, y, a.t > 0.2 ? 1 : 3, 2);
    }
  }
  if (preview) return;
  hud(g, s, w);
  if (s.riposte) {
    const x = clamp(p.x, 25, w - 25),
      y = Math.round(p.y - 60);
    rect(g, dark, x - 21, y - 9, 42, 12);
    text(g, 'PARRY', x, y, cool, 10);
  }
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
    const sound = k === 'double' ? 'jump' : k;
    const speed =
      k === 'growl'
        ? 0.63
        : k === 'step'
          ? 1 + 0.06 * Math.sin(s.time * 13)
          : k === 'swing'
            ? 1 + 0.06 * (s.serial % 3)
            : 1;
    audio.play(sound, k === 'step' ? 0.6 : k === 'lunge' ? 0.7 : 1, speed, art.bank);
    if (k === 'parry') input.pulse(85, 0.75);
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
        s.result || s.time > 6
          ? ''
          : pad
            ? 'X Adagas    Y Arco    B Dash    LB Parry'
            : 'J Adagas    K Arco    L Dash    Shift Parry';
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
            '</p><p>A barra verde indica o dash e a dourada, o parry. Apare no brilho turquesa. O acerto restaura o dash e deixa o inimigo vulnerável ao próximo golpe.</p>',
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
