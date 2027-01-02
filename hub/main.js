import { audio } from '../core/audio.js';
import { Input, actionNames, remap } from '../core/input.js';
import { config, save } from '../core/storage.js';
import { catalog } from './catalog.js?v=082vr';
import { icon, logo } from './icons.js';
import { monitor } from './monitor.js';
import { size, fullscreen, setupTouch, syncTouch } from './touch.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage'),
  panel = $('panel'),
  canvas = $('game'),
  intro = $('intro'),
  video = intro.querySelector('video');
const query = new URLSearchParams(location.search);
const input = new Input(() => refreshDevice());
let page = 'boot',
  selected = 0,
  current = 0,
  rows = [],
  game = null,
  mod = null,
  assets = null,
  manifest = null;
let ratio = size(),
  started = false,
  returnTo = 'home',
  controller = null,
  previewAt = 0,
  screens = null,
  notice,
  loading = 0;
const button = (title, action, ic = '', value = null, adjust = null) => ({
  title,
  action,
  ic,
  value,
  adjust,
});
const key = (k) => '<span class="key ' + k + '">' + k + '</span>';
const keySeq = (keys) => [...keys].map(key).join('');
const go =
  (p, n = 0) =>
  () =>
    show(p, n);
const about =
  'Twin Tails cria jogos e experimentos independentes. No Hub Lab, cada espaço é um teste jogável de movimento, combate ou tecnologia.';
const status = () =>
  input.device === 'pad'
    ? 'Controle conectado'
    : input.device === 'touch' || navigator.maxTouchPoints
      ? 'Toque'
      : 'Teclado';
const ctx = { audio, input, canvas, toast, pause, debug: query.get('debug') === '1' };
function toast(msg) {
  $('notice').textContent = msg;
  notice = performance.now() + 1550;
}
function refreshDevice() {
  syncTouch(input, page === 'play');
  const mobile = !$('touch').hidden;
  $('hud').classList.toggle('touch', mobile);
  if (game && page === 'play') game.setTouch?.(mobile ? config.size : 0);
  if ($('help')) $('help').dataset.source = input.device;
  if ($('device')) $('device').textContent = status();
  if ($('help')) $('help').innerHTML = hints();
}
function unlock() {
  if (page === 'intro') {
    return;
  }
  audio.unlock();
  if (!started) {
    started = true;
    if (navigator.maxTouchPoints) fullscreen();
  }
}
function hints() {
  if (input.device === 'pad')
    return '<div class="keygroup">' + key('A') + ' Confirmar ' + key('B') + ' Voltar</div>';
  if (navigator.maxTouchPoints || input.device === 'touch') return 'Toque para escolher';
  return (
    '<div class="keygroup">' + key('↑') + key('↓') + ' Navegar ' + key('Enter') + ' Confirmar</div>'
  );
}
function frame(inner) {
  return (
    '<div class="top"><div class="brand"><img src="./assets/branding/icon.svg" alt="">TWIN TAILS</div><button class="status" id="full" title="Tela cheia"><i></i><span id="device">' +
    status() +
    '</span></button></div>' +
    inner +
    '<div class="foot"><div id="help">' +
    hints() +
    '</div><div>' +
    (page === 'home'
      ? '<span class="ver">HUB LAB &nbsp; / &nbsp; v0.6.0</span>'
      : '<button id="back">‹ Voltar</button>') +
    '</div></div>'
  );
}
function list(a, style = '') {
  return (
    '<div class="list ' +
    style +
    '">' +
    a
      .map((b) => {
        const i = rows.push(b) - 1;
        return (
          '<button class="row" data-i="' +
          i +
          '">' +
          icon(b.ic) +
          '<span>' +
          b.title +
          '</span><span class="end">' +
          (b.value ?? '<span class="arrow">›</span>') +
          '</span></button>'
        );
      })
      .join('') +
    '</div>'
  );
}
function sheet(title, kicker, body) {
  return (
    '<section class="sheet"><header><h1>' +
    title +
    '</h1><small>' +
    kicker +
    '</small></header>' +
    body +
    '</section>'
  );
}
function cols(a, b, narrow = false) {
  return (
    '<div class="columns ' +
    (narrow ? 'narrow' : '') +
    '"><div class="stack">' +
    a +
    '</div><div class="stack">' +
    b +
    '</div></div>'
  );
}
function preview(tag, h = 100) {
  return (
    '<div class="cover" style="height:' +
    Math.round(h * 3) +
    'px"><canvas width="160" height="' +
    h +
    '" id="preview"></canvas><span class="tag">' +
    tag +
    '</span></div>'
  );
}
function build() {
  rows = [];
  if (page === 'home')
    return (
      '<section class="home">' +
      logo() +
      '<div class="eyebrow">LABORATÓRIO DE JOGOS</div>' +
      list([
        button('Experimentos', () => openExperiment(0), 'play'),
        button('Configurações', go('settings'), 'gear'),
        button('Controles', () => controls('home'), 'pad'),
        button('Sobre o laboratório', go('about'), 'info'),
      ]) +
      '</section>'
    );
  if (page === 'error')
    return sheet(
      'Experimento interrompido',
      'HUB LAB',
      cols(
        '<div class="inset note">Não foi possível executar este teste. Você pode tentar novamente ou voltar ao laboratório. Os ajustes salvos estão preservados.</div>',
        list([
          button('Tentar novamente', () => openExperiment(current), 'restart'),
          button('Voltar ao Hub', quit, 'home'),
        ])
      )
    );
  if (page === 'loading')
    return sheet('Abrindo experimento…', 'TWIN TAILS', '<p>Preparando o cenário e os movimentos.</p>');
  if (page === 'experiments') {
    const m = manifest;
    return sheet(
      'Experimentos',
      String(current + 1).padStart(2, '0') + ' / ' + String(catalog.length).padStart(2, '0'),
      cols(
        preview(m.code + ' • v' + m.version, 109) +
          '<div class="wrap">' +
          m.inputs.map((x) => '<span class="chip">' + x + '</span>').join('') +
          '<span class="chip">' +
          m.tech +
          '</span></div>',
        '<div class="tag"><i></i>' +
          m.status +
          ' &nbsp; / &nbsp; ' +
          m.genre +
          '</div><h2 class="big">' +
          m.name +
          '</h2><h3>' +
          m.subtitle +
          '</h3><p>' +
          m.description +
          '</p>' +
          list(
            [
              button('Iniciar experimento', launch, 'play'),
              button('Ver controles', () => controls('experiments'), 'pad'),
              ...(catalog.length > 1
                ? [
                    button(
                      'Trocar experimento',
                      () => openExperiment((current + 1) % catalog.length),
                      'lab'
                    ),
                  ]
                : []),
              button('Voltar ao Hub', back, 'back'),
            ],
            'compact'
          )
      )
    );
  }
  if (page === 'about')
    return sheet(
      'Sobre o laboratório',
      'TWIN TAILS  /  0.6.0',
      cols(
        '<div style="margin:38px 0">' + logo() + '</div><p>' + about + '</p>',
        '<div class="eyebrow">EXPERIMENTOS</div><h2>Do cais à neve</h2><p>Treine com Junco, acompanhe Iara ou escolha um rival em Vigília. Use Trocar experimento no catálogo.</p><div class="inset note">A pausa permite reiniciar ou voltar ao Hub.</div>' +
          list([button('Voltar', back, 'back')])
      )
    );
  if (page === 'settings') return settings();
  if (page === 'controls' && mod?.controlHelp && returnTo === 'experiments')
    return sheet(
      'Controles',
      manifest.name,
      cols(
        '<p>' + mod.controlHelp + '</p>',
        list([button('Configurar GameSir', go('mapping'), 'pad'), button('Voltar', back, 'back')])
      )
    );
  if (page === 'controls') return controlsPage();
  if (page === 'mapping') return mappingPage();
  if (screens?.build) {
    const html = screens.build(page, selected);
    if (html) return html;
  }
  if (page === 'pause') {
    return sheet(
      'Em pausa',
      manifest.name,
      list([
        button('Continuar', resume, 'play'),
        button('Reiniciar', restart, 'restart'),
        button('Configurações', go('settings'), 'gear'),
        button('Retornar ao Hub', quit, 'home'),
      ])
    );
  }
  return '';
}
function number(k, title, obj, min, max, step, suffix = '', factor = 1) {
  const pct = () => Math.round(obj[k] * factor * 100) / 100 + suffix;
  const adjust = (d) => {
    obj[k] = Math.max(min, Math.min(max, Math.round((obj[k] + step * d) * 1000) / 1000));
    changed(obj);
  };
  return button(title, () => adjust(1), '', '‹ ' + pct() + ' ›', adjust);
}
function cycle(k, title, obj, vals, labels) {
  const adjust = (d) => {
    obj[k] = vals[(vals.indexOf(obj[k]) + d + vals.length) % vals.length];
    if (k === 'scheme') config.buttons = {};
    changed(obj);
  };
  return button(title, () => adjust(1), '', '‹ ' + labels[vals.indexOf(obj[k])] + ' ›', adjust);
}
function toggle(k, title, obj) {
  return cycle(k, title, obj, [false, true], ['Não', 'Sim']);
}
function changed(obj) {
  if (obj === config) {
    save();
    audio.sync();
    resize();
  }
  show(page, selected);
}
function settings() {
  return sheet(
    'Configurações',
    'SALVAMENTO LOCAL',
    cols(
      '<div class="eyebrow">SOM E TELA</div>' +
        list(
          [
            number('music', 'Música', config, 0, 1, 0.05, '%', 100),
            number('fx', 'Efeitos', config, 0, 1, 0.05, '%', 100),
            number('ambient', 'Ambiente', config, 0, 1, 0.05, '%', 100),
            toggle('intro', 'Abertura Twin Tails', config),
            button('Tela cheia', () => fullscreen(true), 'play'),
            button('Controles', () => controls('settings'), 'pad'),
          ],
          'compact'
        ),
      '<div class="eyebrow">CONTROLE E TOQUE</div>' +
        list(
          [
            number('dead', 'Zona morta', config, 0.05, 0.6, 0.05, '%', 100),
            toggle('buzz', 'Vibração', config),
            cycle('touch', 'Toque', config, ['auto', 'on', 'off'], ['Auto', 'Sim', 'Não']),
            number('size', 'Tamanho', config, 0.7, 1.35, 0.05, '%', 100),
            number('opacity', 'Opacidade', config, 0.25, 1, 0.05, '%', 100),
            button('Voltar', back, 'back'),
          ],
          'compact'
        ) +
        '<div class="subtle">Use ← e → ou toque nas extremidades da linha.</div>'
    )
  );
}
function controls(from) {
  returnTo = from;
  show('controls');
}
const table = [
  ['Mover', 'Analógico', 'A D'],
  ['Agachar / descer', '↓', 'S'],
  ['Salto / salto duplo', 'A', 'Espaço'],
  ['Esquiva', 'B', 'L'],
  ['Ataque leve', 'X', 'J'],
  ['Ataque forte', 'Y', 'K'],
  ['Defesa / parry', 'LB', 'Shift'],
  ['Mira automática', 'RB', 'Q'],
  ['Reposicionar', 'Select', 'R'],
  ['Pausa', 'Start', 'Esc'],
  ['Lista de combos', 'Pausa', 'Tab'],
  ['Laboratório', 'Pausa', 'F2'],
];
function controlsPage() {
  const lines = (arr) =>
    arr
      .map(([a, b, c]) => '<div class="controlLine">' + a + '<b>' + key(b) + key(c) + '</b></div>')
      .join('');
  return sheet(
    'Controles',
    'JUNCO  ·  XBOX  /  TECLADO',
    cols(
      '<div>' +
        lines(table.slice(0, 6)) +
        '</div>' +
        list([button('Configurar GameSir', go('mapping'), 'pad'), button('Voltar', back, 'back')]),
      '<div>' +
        lines(table.slice(6)) +
        '</div><div class="inset note">Iara • No percurso, B faz o mortal. Na Caçada, B dispara o dash. Veja os comandos de cada teste na ficha do catálogo.</div>'
    )
  );
}
function mappingPage() {
  return sheet(
    'Diagnóstico do controle',
    'GAMEPAD API',
    cols(
      list(
        [
          cycle(
            'scheme',
            'Perfil',
            config,
            ['xbox', 'switch', 'android'],
            ['Xbox', 'Switch', 'Android']
          ),
          ...Object.entries(actionNames)
            .slice(0, 6)
            .map(([k, v]) => mapRow(k, v)),
        ],
        'compact'
      ),
      list(
        [
          ...Object.entries(actionNames)
            .slice(6)
            .map(([k, v]) => mapRow(k, v)),
          button(
            'Restaurar padrão',
            () => {
              config.scheme = 'xbox';
              config.buttons = {};
              changed(config);
            },
            'restart'
          ),
          button('Voltar', back, 'back'),
        ],
        'compact'
      ) +
        '<div class="inset note" style="overflow-wrap:anywhere" id="diag"></div><div id="capture" class="subtle">Selecione uma ação e pressione o botão físico desejado. Esc cancela a captura.</div>'
    )
  );
}
function mapRow(k, v) {
  v = mod?.bindingNames?.[k] || v;
  return button(
    v,
    () => {
      if (!input.pad) {
        toast('Conecte o controle e pressione um botão');
        return;
      }
      $('capture').textContent = 'Aguardando botão para ' + v + '…';
      input.capture = (index) => {
        if (index >= 12 && index <= 15) {
          toast('Direcional reservado para navegar');
          show(page, selected);
          return;
        }
        remap(k, index);
        show(page, selected);
        toast(v + ' • botão ' + index);
      };
    },
    '',
    'B' + input.binding(k)
  );
}
function select(n, sound = true) {
  if (!rows.length) return;
  selected = (n + rows.length) % rows.length;
  panel.querySelectorAll('.row').forEach((el, i) => {
    el.classList.toggle('active', i === selected);
    el.tabIndex = i === selected ? 0 : -1;
  });
  if (sound) audio.play('ui', 0.38, 1.14);
  screens?.onSelect?.(page, selected);
}
function show(next, n = 0) {
  page = next;
  game?.setPaused?.(next !== 'play');
  input.consume();
  input.capture = null;
  rows = [];
  if (next !== 'play') {
    notice = 0;
    $('notice').textContent = '';
  }
  stage.classList.toggle('dim', !['home', 'play', 'intro'].includes(page));
  $('room').hidden = !!game;
  canvas.hidden = !game;
  panel.innerHTML = page === 'play' || page === 'intro' ? '' : frame(build());
  if ($('back')) $('back').onclick = back;
  if ($('full')) $('full').onclick = () => fullscreen(true);
  panel.querySelectorAll('.row').forEach((el, i) => {
    el.onpointermove = (e) => {
      if (e.pointerType === 'mouse' && selected !== i) select(i);
    };
    el.onclick = (e) => {
      unlock();
      select(i, false);
      audio.play('ok', 0.47);
      if (rows[i]?.adjust) {
        const b = el.getBoundingClientRect(),
          rot = innerHeight > innerWidth,
          frac = rot ? (e.clientY - b.top) / b.height : (e.clientX - b.left) / b.width;
        rows[i].adjust(frac < 0.5 ? -1 : 1);
      } else rows[i]?.action();
    };
  });
  select(n, false);
  refreshDevice();
}
function back() {
  if (input.capture) {
    input.capture = null;
    return show(page, selected);
  }
  const parent = screens?.backTo?.[page];
  if (parent) return show(...parent);
  switch (page) {
    case 'pause':
      resume();
      break;
    case 'play':
      pause();
      break;
    case 'controls':
      show(returnTo, returnTo === 'home' ? 2 : returnTo === 'experiments' ? 1 : 5);
      break;
    case 'mapping':
      show('controls');
      break;
    case 'settings':
      show(game ? 'pause' : 'home', game ? 2 : 1);
      break;
    case 'loading':
    case 'experiments':
    case 'error':
      quit();
      break;
    case 'intro':
      skip();
      break;
    default:
      show('home', page === 'about' ? 3 : 0);
  }
}
async function openExperiment(i, direct = false) {
  controller?.abort();
  controller = new AbortController();
  const { signal } = controller;
  const token = ++loading;
  assets = null;
  manifest = null;
  mod = null;
  current = i;
  show('loading');
  try {
    const item = catalog[i];
    const [m, source] = await Promise.all([
      fetch(item.manifest, { signal }).then((r) => {
        if (!r.ok) throw Error('Manifesto indisponível');
        return r.json();
      }),
      item.import(),
    ]);
    if (loading !== token) return;
    if (
      m.id !== item.id ||
      !Array.isArray(m.inputs) ||
      (typeof source.create !== 'function' && typeof source.launch !== 'function') ||
      typeof source.cover !== 'function'
    )
      throw Error('Registro de experimento inválido');
    const art = await source.load?.({ signal });
    if (loading !== token) return;
    manifest = m;
    mod = source;
    assets = art;
    previewAt = performance.now();
    if (direct) launch();
    else show('experiments');
  } catch (error) {
    if (token === loading) failExperiment(error);
  }
}
function failExperiment(error) {
  console.error('Experimento ' + catalog[current].id, error);
  quit('error');
}
function launch() {
  try {
    if (mod.launch) return mod.launch();
    beginSession();
  } catch (error) {
    failExperiment(error);
  }
}
function beginSession() {
  const session = { ...ctx, signal: controller.signal };
  game = mod.create(session, assets);
  for (const name of ['resize', 'reset', 'destroy', 'update', 'render']) {
    if (typeof game?.[name] !== 'function') throw Error('Experimento sem método ' + name);
  }
  game.resize(ratio);
  const ui = {
    button,
    list,
    sheet,
    cols,
    preview,
    keySeq,
    number,
    toggle,
    cycle,
    go,
    show,
    resume,
    quit,
    restart,
    toast,
    back,
    stepFrame,
    input,
    rewind: () => (previewAt = performance.now()),
  };
  screens = mod.panels?.(ui, game, mod, assets);
  canvas.setAttribute('aria-label', manifest.name + ' • ' + manifest.subtitle);
  show('play');
  history.replaceState(
    null,
    '',
    location.pathname + '?experiment=' + manifest.id + (game.b?.rehearsal ? '&ensaio=iai' : '') + (game.b?.rival?.sprite > 3 ? '&rival='+game.b.rival.id : '') + (ctx.debug ? '&debug=1' : '')
  );
  if (ctx.debug) toast('Depuração ativa');
}
function pause() {
  if (!game || page !== 'play') return;
  input.clear();
  audio.duck(true);
  show('pause');
}
function resume() {
  input.clear();
  audio.duck(false);
  show('play');
}
function restart() {
  game.reset();
  game.resetTargets?.();
  resume();
}
function quit(destination = 'home') {
  ++loading;
  controller?.abort();
  controller = null;
  try {
    game?.destroy?.();
  } catch (error) {
    console.error(error);
  }
  manifest = null;
  $('hud').replaceChildren();
  audio.stop();
  game = null;
  mod = null;
  assets = null;
  screens = null;
  input.clear();
  audio.duck(false);
  history.replaceState(null, '', location.pathname);
  show(destination);
}
function skip() {
  video.pause();
  intro.hidden = true;
  show('home');
  if (started) audio.unlock();
}
function resize() {
  ratio = size();
  game?.resize(ratio);
}
setupTouch(input, unlock);
window.addEventListener('resize', resize);
window.addEventListener('gamepaddisconnected', () => {
  pause();
  toast('Controle desconectado');
});
window.addEventListener('blur', () => {
  input.clear();
  pause();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    input.clear();
    pause();
    audio.suspend();
  } else if (started) {
    audio.unlock();
    audio.duck(!!game && page !== 'play');
  }
});
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener(
  'pointerdown',
  (e) => {
    if (e.pointerType === 'touch') input.use('touch');
    if (page === 'intro') {
      if (e.target.id === 'introSound') {
        video.muted = !video.muted;
        e.target.textContent = video.muted ? 'Ativar som' : 'Silenciar';
        started = true;
        return;
      }
      skip();
      unlock();
      return;
    }
    unlock();
  },
  { capture: true }
);
window.addEventListener('keydown', (e) => {
  if (!e.repeat && page !== 'intro') unlock();
});
let then = 0,
  acc = 0,
  hz = 60,
  frames = 0,
  watch = 0;
const step = 1 / 120;
function stepFrame() {
  for (let i = 0; i < 2; i++) {
    game.update(step, input.tick(), true);
    input.consume();
  }
  game.render(hz);
}
function menuControls(now) {
  const I = input.tick();
  if (page === 'loading') {
    if (I.press('pause') || I.press('back') || I.press('dash')) back();
    return;
  }
  if (page === 'intro') {
    if (input.pressed.size) {
      skip();
      unlock();
    }
  } else if (I.press('pause') || I.press('back') || I.press('dash')) back();
  else if (input.capture) return;
  else if (I.press('jump') || I.press('confirm') || I.press('x')) {
    unlock();
    audio.play('ok', 0.45);
    rows[selected]?.action();
  } else {
    for (const a of ['up', 'down', 'left', 'right']) {
      if (!I.down(a)) input.repeat[a] = 0;
      if (!I.press(a) && !(I.down(a) && input.repeat[a] && now >= input.repeat[a])) continue;
      input.repeat[a] = now + (I.press(a) ? 340 : 118);
      const d = a === 'left' || a === 'up' ? -1 : 1;
      if (a === 'up' || a === 'down') select(selected + d);
      else if (rows[selected]?.adjust) rows[selected].adjust(d);
      else if (page === 'experiments' && catalog.length > 1)
        openExperiment((current + d + catalog.length) % catalog.length);
      else select(selected + d);
      break;
    }
  }
}
function loop(ms) {
  try {
    tickFrame(ms);
  } catch (error) {
    if (!mod && !game) throw error;
    failExperiment(error);
  }
  requestAnimationFrame(loop);
}
function tickFrame(ms) {
  if (notice && ms >= notice) {
    $('notice').textContent = '';
    notice = 0;
  }
  const delta = Math.max(0, Math.min(0.06, (ms - then) / 1000));
  then = ms;
  if (ms - watch >= 500) {
    hz = (frames * 1000) / (ms - watch);
    watch = ms;
    frames = 0;
  }
  frames++;
  input.poll();
  if (input.pressed.size && page !== 'intro') unlock();
  if (input.pressed.has('fullscreen') && page !== 'intro') fullscreen(true);
  if (page === 'play') {
    const I = input.tick(),
      shortcut = screens?.shortcut?.(I);
    if (I.press('pause') || (I.press('back') && !game.handlesBack)) pause();
    else if (shortcut) {
      pause();
      show(...shortcut);
    } else if (game.opt?.freeze) {
      if (I.press('jump')) game.opt.freeze = false;
      else if (I.press('x') || I.press('frame')) {
        if (I.press('x') && !I.press('frame')) input.consume();
        stepFrame();
      }
      input.consume();
      game.render(hz);
    } else {
      acc += delta * (game.opt?.speed ?? 1);
      while (acc + 1e-10 >= step) {
        if (game.update(step, input.tick()) !== false) input.consume(false);
        acc = Math.max(0, acc - step);
      }
      game.render(hz);
    }
  } else {
    acc = 0;
    menuControls(ms);
    input.consume();
    if (!game) monitor(ms);
    const cv = $('preview');
    if (cv && mod) {
      const elapsed = Math.max(0, ms - previewAt) / 1000;
      if (page === 'experiments') mod.cover(cv, assets, elapsed);
      else screens?.paint?.(cv, elapsed);
    }
    if ($('diag'))
      $('diag').textContent = input.pad
        ? input.pad.id.slice(0, 54) +
          ' • ' +
          (input.pad.mapping || 'manual') +
          ' · Botões ' +
          ([...input.raw].join(', ') || '—') +
          ' · Eixos ' +
          input.pad.axes
            .slice(0, 4)
            .map((v) => v.toFixed(2))
            .join(' / ')
        : 'Nenhum controle detectado. Conecte o GameSir e pressione A.';
  }
}
const direct = catalog.findIndex((e) => e.id === query.get('experiment'));
if (direct >= 0) openExperiment(direct, true);
else if (config.intro && query.get('intro') !== '0') {
  show('intro');
  intro.hidden = false;
  video.volume = config.fx;
  video.onended = video.onerror = () => {
    if (page === 'intro') skip();
  };
  video.play().catch(() => {
    if (page === 'intro') skip();
  });
  setTimeout(() => {
    if (page === 'intro') skip();
  }, 8500);
} else show('home');
requestAnimationFrame(loop);
if (ctx.debug)
  Object.defineProperty(window, 'lab', {
    value: {
      get game() {
        return game;
      },
      get page() {
        return page;
      },
      input,
      audio,
      get selected() {
        return selected;
      },
    },
  });
