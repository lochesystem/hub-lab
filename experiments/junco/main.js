import { dummies, routes } from './map.js';
import { World } from './physics.js';
import { View, loadArt, sprite, dagger } from './view.js';
import { combos, defaults, clamp } from './combat.js';
import { floor } from './map.js';
import { read, write } from '../../core/storage.js';
export { combos, defaults, routes };
export const load = loadArt;
export { panels } from './menus.js';
export function cover(canvas, art, time) {
  preview(canvas, art, Math.floor(time / 2.55) % combos.length, time % 2.55, true);
}
const inputNames = {
  up: '↑',
  down: '↓',
  left: '←',
  right: '→',
  aim: 'MIRA',
  jump: 'SALTO',
  pause: 'PAUSA',
  guard: 'DEFESA',
  combos: 'COMBOS',
  lab: 'LAB',
  reset: 'REINÍCIO',
  dash: 'ESQUIVA',
};
const $ = (id) => document.getElementById(id);
const keys = (s) =>
  s
    .split('')
    .map((k) => '<span class="key ' + k + '">' + k + '</span>')
    .join('');
export function preview(canvas, art, id, time, full = false) {
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  const W = canvas.width,
    H = canvas.height;
  g.fillStyle = '#829584';
  g.fillRect(0, 0, W, H);
  for (const [key, off] of [
    ['sky', 0],
    ['hills', 35],
    ['mid', 46],
    ['path', 65],
  ]) {
    const src = art[key];
    g.drawImage(src, off, Math.max(0, 96 - H + 15), W, H, 0, 0, W, H);
  }
  const c = combos[id],
    i = Math.min(59, Math.floor(time * (full ? 32 : 24)) % 78);
  const [u, y] = art.poses[c.start + i];
  const target = Math.round(W * 0.58),
    ground = H - 15;
  const hit = c.hits.find((h) => i >= h && i < h + 8);
  g.drawImage(art.post, (hit ? i - hit + 1 : 0) * 24, 0, 24, 36, target - 12, ground - 32, 24, 36);
  sprite(g, art, c.start + i, target + u, ground - y, 1, id === 4 && i >= 10 && i <= 47);
  if (id === 4 && i >= 10 && i <= 47) {
    const d = i < 12 ? i * 8 - 104 : i <= 40 ? -7 : -7 - (i - 40) * 2;
    g.strokeStyle = '#314748';
    g.beginPath();
    g.moveTo(target + u, ground - 14);
    g.lineTo(target + d, ground - 16);
    g.stroke();
    dagger(g, target + d, ground - 16, i > 40 ? i * 0.57 : 0);
  }
}
export function create(ctx, art) {
  const { audio, input, toast } = ctx,
    opt = { ...defaults, ...read('junco', {}) };
  opt.freeze = false;
  if (ctx.debug)
    Object.assign(opt, { boxes: true, hurt: true, stats: true, colliders: true, history: true });
  let world,
    view = new View(ctx.canvas, art),
    flash = 0,
    hudKey = '',
    lastPractice = '',
    fps = 60,
    dead = false;
  function label(str, duration = 0.8) {
    $('flash').textContent = str;
    flash = duration;
  }
  function event(name, b) {
    if (!world) return;
    const p = world.p;
    switch (name) {
      case 'reset':
        view.snap(p);
        audio.stop();
        flash = 0;
        break;
      case 'jump':
        audio.play('jump', 0.8, b ? 1.5 : 1.13);
        view.burst(p.x, p.y, 10, 57, ['#ffe1a4', '#d0ae7d'], -p.dir);
        break;
      case 'land':
        audio.play('land', Math.min(1, b / 400));
        view.burst(p.x, p.y, 9, 60, ['#ffdea6', '#a5a28a'], -p.dir);
        break;
      case 'foot':
        audio.play('foot', 0.46, 1 + Math.random() * 0.16);
        view.burst(p.x, p.y, 2, 26, ['#efc58e'], -p.dir);
        break;
      case 'dash':
        audio.play('dash');
        view.burst(p.x, p.y, 14, 88, ['#d0fbe1', '#ddd6ae'], -p.dir);
        break;
      case 'swing':
        audio.play(b === 'X' ? 'swing' : 'heavy', 0.8, 1.25);
        break;
      case 'throw':
      case 'return':
        audio.play('dash', 0.62, 1.36);
        break;
      case 'catch':
      case 'guard':
        audio.play('ui', 0.49);
        break;
      case 'strike':
        audio.play('heavy');
        b.phase = 1;
        break;
      case 'block':
        audio.play('parry', 0.55, 0.63);
        view.burst(b.x, b.y - 18, 8, 85, ['#f6d164', '#fcfff0']);
        break;
      case 'hurt':
        audio.play('break', 1, 0.92);
        view.shake = 5;
        input.pulse(130, 0.74);
        break;
      case 'lock':
        label(b ? 'MIRA ATIVA' : 'MIRA LIVRE');
        break;
      case 'parry':
        audio.play('parry');
        view.shake = 4;
        label('PARRY  •  Y Y Y', 1.25);
        input.pulse(75, 0.8);
        view.burst(p.x, p.y - 16, 22, 115, ['#95ffea', '#ffffff']);
        break;
      case 'hit':
        audio.play(b.heavy ? 'break' : 'hit', 0.91, 1 + Math.random() * 0.11);
        view.shake = b.heavy ? 4 : 1.8;
        input.pulse(b.heavy ? 66 : 32, b.heavy ? 0.71 : 0.32);
        view.burst(
          b.x,
          b.y,
          b.heavy ? 18 : 11,
          b.heavy ? 145 : 80,
          ['#ffca68', '#fff4cd', '#ff7743'],
          b.dir
        );
        view.numbers.push({
          str: b.damage,
          x: b.x,
          y: b.y - 24,
          t: 0.51,
          color: b.heavy ? '#ffdd65' : '#ffefda',
        });
        break;
      case 'shatter':
        view.burst(b.x, b.y - 12, 40, 135, ['#875437', '#efae71', '#ab5e46']);
        break;
      case 'trained':
        label('SEQUÊNCIA COMPLETA', 1);
        audio.play('ok');
        break;
      case 'miss':
        label('AJUSTE A DISTÂNCIA', 0.82);
        break;
      case 'finish':
        if (world.practice == null) label(b.name.toUpperCase(), 0.5);
        break;
    }
  }
  world = new World(art.poses, opt, event);
  view.snap(world.p);
  $('hud').innerHTML =
    '<div id="vitals" class="hud"><canvas width="22" height="22"></canvas><div><div id="life"></div><div id="dash"><div></div></div></div></div><div class="hud" id="area"></div><div class="hud" id="chain"></div><div class="hud" id="stats"></div><div id="hist" class="hud"></div><div id="flash" class="hud"></div><div id="practice" class="hud"></div><div id="tip" class="hud"></div><button id="pause" class="hud" aria-label="Pausar"></button>';
  const portrait = $('vitals').querySelector('canvas');
  portrait.style.width = '42px';
  portrait.style.height = '42px';
  sprite(portrait.getContext('2d'), art, 0, 10, 36);
  $('pause').onclick = () => ctx.pause();
  function hint(p) {
    if (world.practice != null || opt.stats || opt.freeze || flash > 0 || !opt.tips) return '';
    const type =
      input.device === 'pad'
        ? 'pad'
        : input.device === 'touch' || navigator.maxTouchPoints
          ? 'touch'
          : 'key';
    const pad = type !== 'key';
    if (p.x < 202)
      return pad
        ? 'A  Saltar   •   B  Esquiva   •   X / Y  Atacar'
        : 'A D  Mover   •   Espaço  Saltar   •   Tab  Combos';
    if (p.x > 345 && p.x < 515)
      return pad
        ? 'A   →   A   →   B     Salto duplo e esquiva'
        : 'Espaço   →   Espaço   →   L     Salto duplo e esquiva';
    if (p.x > 608 && p.x < 708)
      return pad ? '↓ + A    Descer da plataforma' : '↓ + Espaço    Descer da plataforma';
    if (p.x > 1036 && p.x < 1300 && p.y > 318)
      return pad
        ? 'Na parede, segure a direção e pressione A'
        : 'Na parede, segure a direção e pressione Espaço';
    if (p.x > 1460 && p.x < 1570 && !world.hits)
      return pad ? 'RB  Mirar   •   X X X  Tesoura' : 'Q  Mirar   •   J J J  Tesoura';
    if (Math.abs(p.x - 1965) < 50 && world.targets[4].guard <= 0)
      return pad ? 'Y    Quebrar guarda' : 'K    Quebrar guarda';
    if (Math.abs(p.x - 2095) < 70)
      return pad ? 'LB    Aparar quando a faixa encher' : 'Shift    Aparar quando a faixa encher';
    if (p.x > 2420)
      return type === 'touch'
        ? 'Pausa   •   Escolher trecho'
        : pad
          ? 'Start   •   Escolher trecho'
          : 'Esc   •   Escolher trecho';
    return '';
  }
  function hud({ zone, name, target }) {
    const p = world.p;
    $('flash').hidden = flash <= 0;
    const tip = hint(p);
    if ($('tip').textContent !== tip) $('tip').textContent = tip;
    const k = [p.hp, zone, p.lock, target, world.practice, world.streak].join(':');
    if (k !== hudKey) {
      hudKey = k;
      $('area').textContent = '0' + zone + '  /  ' + name;
      $('life').innerHTML = Array.from(
        { length: 5 },
        (_, i) => '<b class="' + (i >= p.hp ? 'off' : '') + '"></b>'
      ).join('');
      $('chain').textContent = [target, world.streak ? world.streak + '×' : '']
        .filter(Boolean)
        .join('  ');
    }
    $('dash').firstChild.style.transform =
      'scaleX(' + clamp(1 - p.dashCd / (opt.cooldown / 1000), 0, 1) + ')';
    const c = combos[world.practice],
      seq = p.attack?.keys || (world.lastTime > 0 ? world.last : '');
    if (lastPractice !== world.practice + '|' + seq) {
      lastPractice = world.practice + '|' + seq;
      $('practice').innerHTML = c
        ? '<span>' +
          c.name +
          '</span><span class="seq">' +
          keys(c.keys) +
          '</span><button id="retry" aria-label="Repetir treino">Repetir</button><button id="endTraining" aria-label="Sair do treino">×</button>'
        : '';
      if (c) {
        $('practice')
          .querySelectorAll('.key')
          .forEach((node, i) =>
            node.classList.toggle('lit', seq.slice(0, i + 1) === c.keys.slice(0, i + 1))
          );
        $('retry').onclick = () => world.train(c.id);
        $('endTraining').onclick = () => {
          world.practice = null;
          world.p.lock = false;
        };
      }
    }
    $('stats').textContent =
      opt.stats || opt.freeze
        ? Math.round(fps) +
          ' FPS  ' +
          (opt.freeze ? 'QUADRO' : opt.speed + '×') +
          '\n' +
          p.state +
          ' · ' +
          p.frame +
          '\nx ' +
          Math.round(p.x) +
          '  y ' +
          Math.round(p.y) +
          '\n' +
          (p.attack?.keys ?? '') +
          ' ' +
          world.damage +
          ' dano'
        : '';
    $('hist').textContent = opt.history
      ? input.history
          .slice(0, 5)
          .reverse()
          .map(({ a }) => inputNames[a] || a.toUpperCase())
          .join(' › ')
      : '';
  }
  return {
    world,
    view,
    art,
    opt,
    setTouch(scale) {
      const old = view.padding;
      view.padding = Math.round(scale * 79);
      if (old !== view.padding) view.snap(world.p);
    },
    resize: (ratio) => view.resize(ratio),
    update(dt, I, force = false) {
      if (dead) return false;
      if (opt.freeze && !force) return true;
      if (force) world.freeze = 0;
      const ok = world.tick(dt, I);
      if (ok) {
        view.update(world, dt);
        flash -= dt;
      }
      return ok;
    },
    render(hz) {
      fps = hz;
      hud(view.paint(world));
    },
    travel(i) {
      world.practice = null;
      world.reset(routes[i][1]);
      if (i === 5) world.targets = dummies();
    },
    resetTargets() {
      world.targets = dummies();
      world.hits = world.damage = world.max = world.streak = 0;
    },
    reset() {
      world.practice = null;
      world.stats = {};
      world.reset();
    },
    save() {
      toast(write('junco', { ...opt, freeze: false }) ? 'Ajustes salvos' : 'Armazenamento indisponível');
    },
    destroy() {
      dead = true;
      audio.stop();
      $('hud').replaceChildren();
      view = null;
      world = null;
    },
  };
}

export function routePreview(canvas, art, i) {
  const w = new World(art.poses, { ...defaults });
  w.reset(routes[i][1]);
  const view = new View(canvas, art);
  view.snap(w.p);
  view.cx = clamp(w.p.x - 64, 0, 2560 - canvas.width);
  view.paint(w);
}
