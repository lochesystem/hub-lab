import { Battle } from './battle.js';
import { draw, home } from './scene.js';
export const controlHelp =
  'LB ou Shift troca de rival. Direcional para escolher. A confirma e marca o ritmo. B volta ou esquiva. RB apara. Y abre opções e treino. Teclado: setas, Enter, Backspace, K, J e Q. Start ou Esc pausa. Toque no comando e no alvo, depois confirme.';
const url = (s) => new URL(s, import.meta.url);
async function image(path, signal) {
  const img = new Image();
  img.src = url(path);
  await img.decode();
  signal.throwIfAborted();
  return img;
}
export async function load({ signal }) {
  const [neve, bank, track, fx] = await Promise.all([
    image('neve.webp', signal),
    Promise.all([
      image('sprites.webp?v=070a', signal),
      fetch(url('atlas.json?v=070a'), { signal }).then((r) => r.json()),
    ]),
    fetch(url('tema.mp3'), { signal }).then((r) => r.arrayBuffer()),
    fetch(url('efeitos.mp3'), { signal }).then((r) => r.arrayBuffer()),
  ]);
  const decoder = new OfflineAudioContext(2, 1, 48000);
  let [theme, buffer] = await Promise.all([track, fx].map((b) => decoder.decodeAudioData(b)));
  signal.throwIfAborted();
  return {
    neve,
    theme,
    bank,
    effects: {
      buffer,
      clips: {
        steel: [0, 0.52],
        snow: [2.06, 0.8],
        crystal: [4, 1.94],
        roar: [5.99, 1.38],
        ice: [9.99, 1.5],
      },
    },
  };
}
export function cover(canvas, assets, seconds) {
  const b = new Battle(undefined, true);
  b.next(false);
  b.time = seconds * 1000;
  draw(canvas, assets, b, [], '', true);
}
export function panels(ui, game) {
  game.quit = () => ui.quit();
}
export function create({ canvas, audio, input, pause, signal }, assets) {
  let fx = [],
    areas = [],
    paused = false,
    last = 0,
    resume = 0,
    theme = false,
    nextRepeat = 0,
    dir = '',
    quit = false;
  const sound = (id, v = 0.7, r = 1) =>
    audio.play(id, v, r, assets.effects.clips[id] ? assets.effects : undefined);
  function cue(duration = 0.3) {
    const c = audio.context;
    if (!c || c.state !== 'running') return;
    const rate = c.sampleRate,
      n = Math.round(rate * duration),
      bank = c.createBuffer(1, n, rate),
      arr = bank.getChannelData(0);
    let theta = 0,
      low = 0;
    for (let j = 0; j < n; j++) {
      let t = j / n;
      theta += (2 * Math.PI * (330 + 780 * t * t)) / rate;
      low = low * 0.65 + (Math.random() - 0.5) * 0.35;
      arr[j] = (0.17 * Math.sin(theta) + low) * Math.sin(Math.PI * t ** 2);
    }
    audio.play('cue', 0.95, 1, { buffer: bank, clips: { cue: [0, duration] } });
  }
  function event(type, i, n) {
    if (type === 'rival') {
      const url = new URL(location.href);
      url.searchParams.set('rival', i);
      history.replaceState(null, '', url);
      sound('ok');
      return;
    }
    if (type === 'phase') {
      if (i === 'intro') fx = [];
      return;
    }
    if (type === 'quit') {
      quit = true;
      return;
    }
    if (type === 'cue' && b.rival.sprite !== 3) sound(b.rival.sprite === 4 ? 'snow' : 'swing', 0.32, 1.35);
    if (type === 'cue') {
      cue();
      return;
    }
    if (type === 'mare') {
      const [id, v, r] = [
        ['steel', 0.44, 1.45],
        ['crystal', 0.35, 1.7],
        ['dash', 0.81, 1.32],
        ['swing', 0.55, 0.72],
        ['dash', 0.85, 0.82],
        ['heavy', 0.88, 0.68],
      ][n];
      sound(id, v, r);
      return;
    }
    if (type === 'blade') {
      sound('swing', 0.54, [1.12, 1.38, 1.02, 0.88][n]);
      return;
    }
    if (type === 'slice') {
      sound('steel', 0.42, 1.24 - n * 0.13);
    }
    if (type === 'parry') sound('steel', 1.05);
    if (type === 'perfect' || type === 'dodge') sound('snow', 0.8);
    if (type === 'special' || type === 'heal' || type === 'win')
      sound('crystal', 0.58, type === 'win' ? 1.1 : 1);
    if (type === 'hit' && b.move === 3 && !b.counter) sound('ice', 1.2);
    if (type === 'death' && i === 3 && b.rival.sprite === 3) sound('roar', 0.65, 0.8);
    const sounds = {
      hit: 'heavy',
      parry: 'parry',
      miss: 'hit',
      perfect: 'dash',
      dodge: 'dash',
      death: 'break',
      ui: 'ui',
      ok: 'ok',
      invalid: 'hit',
      heal: 'ok',
      go: 'swing',
      special: 'heavy',
      counter: 'swing',
      win: 'ok',
      lose: 'break',
      missQ: 'ui',
    };
    if (sounds[type])
      sound(
        sounds[type],
        type === 'ui' ? 0.3 : 0.8,
        type === 'perfect' ? 1.4 : type === 'special' ? 0.6 : type === 'invalid' ? 0.56 : 1,
      );
    if (!home[i]) return;
    let [x, y] = home[i];
    let c =
      { miss: '#ff724d', parry: '#ffca60', perfect: '#a1fff9', dodge: '#9fceff', heal: '#50fcb9' }[type] ||
      '#89edff';
    const push = (txt, y, size, color = c, dur = 610) =>
      fx.push({ txt, x, y, size, c: color, at: b.time, dur });
    if (type === 'number' && i === 3 && b.cutIndex) {
      x += [-22, 9, 41, 73][b.cutIndex - 1];
    }
    if (type === 'number')
      push(n > 0 ? String(n) : '+' + -n, y - (i === 0 ? 87 : 77), 16, n < 0 ? '#6affbe' : '#fff4cc', 850);
    if (type === 'label') push(n, y - 42, 12);
    if (type === 'late') {
      fx = fx.filter((e) => e.txt !== 'Sem defesa');
      push('Tarde demais', y - 64, 12, '#ffb46d');
    }
    if (['slice', 'hit', 'miss', 'parry', 'heal', 'perfect'].includes(type)) {
      const X = x;
      x += type === 'parry' ? -24 : i === 3 ? 20 : 0;
      push(
        null,
        y - (type === 'parry' ? 39 : i === 3 ? 41 : 26),
        0,
        type === 'slice' ? '#87fff0' : c,
        type === 'slice' ? 175 : 405,
      );
      x = X;
      input.pulse(type === 'slice' ? 17 : 42, type === 'parry' ? 0.82 : type === 'slice' ? 0.26 : 0.36);
    }
    const title = {
      parry: 'Aparo!',
      perfect: 'Perfeita!',
      dodge: 'Esquiva',
      miss: b.practice >= 0 ? (b.lastDelta == null ? 'Sem defesa' : 'Cedo demais') : '',
    }[type];
    if (title) push(title, Math.max(60, y - 93), 12, c, 440);
  }
  const query = new URLSearchParams(location.search);
  const rehearsal = query.get('ensaio') === 'iai';
  let b = new Battle(event, true, rehearsal ? 'cervo' : query.get('rival'));
  b.rehearsal = rehearsal;
  const send = (key, offset = 0) => {
    if (paused || resume > 0) return;
    let n = Number(key.slice(-1));
    if (key === 'pause') {
      pause();
      return;
    }
    if (key === 'exit' || (b.practice >= 0 && key === 'back')) {
      b.practice = -1;
      b.reset();
      b.next(false);
      return;
    }
    if (key.startsWith('move')) {
      b.move = n;
      b.target = b.targets()[0];
      key = 'ok';
    }
    if (key.startsWith('aim')) {
      b.target = n;
      sound('ui');
      return;
    }
    if (key.startsWith('choose')) {
      b.choose = n;
      key = 'ok';
    }
    b.input(key, offset);
  };
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (paused || !e.isPrimary) return;
      e.preventDefault();
      input.use('touch');
      let r = canvas.getBoundingClientRect(),
        rot = innerHeight > innerWidth;
      let u = (e.clientX - r.left) / r.width,
        v = (e.clientY - r.top) / r.height;
      let ratio = canvas.width / canvas.height,
        w = Math.max(480, 270 * ratio),
        h = w / ratio;
      const x = (rot ? v : u) * w - Math.round((w - 480) / 2),
        y = (rot ? 1 - u : v) * h - Math.round((h - 270) / 2);
      const hit = areas.find((a) => x >= a.x && x < a.x + a.w && y >= a.y && y < a.y + a.h);
      if (hit) {
        send(hit.key, Math.max(0, Math.min(50, e.timeStamp - last)));
        areas = [];
      }
    },
    { signal },
  );
  const game = {
    b,
    handlesBack: true,
    setTouch() {
      let node = document.getElementById('touch');
      if (node) node.hidden = true;
    },
    setPaused(p) {
      if (paused && !p && b.phase === 'enemy') resume = 950;
      paused = p;
      if (p) audio.stop();
    },
    reset() {
      b.practice = -1;
      b.reset();
      resume = 0;
      quit = false;
    },
    resize(ratio) {
      canvas.width = Math.round(Math.max(480, 270 * ratio)) * 2;
      canvas.height = Math.round(canvas.width / ratio);
    },
    update(dt, I) {
      if (quit) {
        quit = false;
        queueMicrotask(() => game.quit?.());
        return;
      }
      if (!theme && audio.context) {
        audio.theme(assets.theme);
        theme = true;
        if (b.phase === 'intro')
          sound(b.rival.sprite === 4 ? 'snow' : b.rival.sprite === 5 ? 'steel' : 'roar', 0.66);
      }
      if (resume > 0) {
        resume = Math.max(0, resume - dt * 1000);
        if (!resume && b.phase === 'enemy' && b.cue)
          cue(Math.max(0.005, (b.plan.beats[b.beat] - b.t) / 1000));
        return;
      }
      const has = (...ids) => ids.some((id) => I.press(id));
      let d = I.down('left') || I.down('up') ? 'prev' : I.down('right') || I.down('down') ? 'next' : '';
      if (has('left', 'up', 'right', 'down') || (d && (dir !== d || b.time >= nextRepeat))) {
        if (b.phase === 'menu') {
          b.move ^= I.down('up') || I.down('down') || has('up', 'down') ? 2 : 1;
          b.target = b.targets()[0];
          sound('ui', 0.3);
        } else send(d || (has('left', 'up') ? 'prev' : 'next'));
        nextRepeat = b.time + (d !== dir ? 350 : 124);
      }
      dir = d;
      if (b.phase === 'enemy') {
        if (has('back', 'guard') && b.practice >= 0) send('exit');
        else if (has('aim', 'x')) send('parry');
        else if (has('dash', 'y')) send('dodge');
      } else if (has('guard') && b.phase === 'menu') send('rivals');
      else if (has('aim', 'y')) send('settings');
      else if (has('back', 'dash')) send('back');
      else if (has('confirm', 'jump')) send('ok');
      if (b.phase === 'attack' && b.t < b.impact - 155 && b.t + dt * 1000 >= b.impact - 155 && !b.support)
        sound('swing', 0.56, b.actor === 1 ? 0.89 : 1.18);
      b.tick(dt * 1000);
      fx = fx.filter((e) => b.time - e.at <= e.dur);
    },
    render() {
      last = performance.now();
      areas = draw(canvas, assets, b, fx, input.device);
      if (resume > 0) {
        let g = canvas.getContext('2d');
        g.resetTransform();
        g.fillStyle = '#17152caa';
        g.fillRect(0, 0, canvas.width, canvas.height);
        g.textAlign = 'center';
        g.font = 'bold 38px Barlow';
        g.fillStyle = 'white';
        g.fillText('Retomando em ' + Math.ceil(resume / 320), canvas.width / 2, canvas.height / 2);
      }
    },
    destroy() {
      if (theme) audio.theme(null);
      fx = [];
      areas = [];
      canvas.getContext('2d').resetTransform();
    },
  };
  return game;
}
