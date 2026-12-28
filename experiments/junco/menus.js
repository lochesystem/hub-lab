// Created for a single session. No global listeners or mutable module state.
export function panels(ui, game, mod, assets) {
  const {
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
  } = ui;
  const $ = (id) => document.getElementById(id);
  let comboId = 0;
  function build(page, selected) {
    if (page === 'pause') {
      const w = game.world;
      return sheet(
        'Em pausa',
        'EXP-001  /  JUNCO',
        cols(
          list(
            [
              button('Continuar', resume, 'play'),
              button('Lista de combos', go('combos', comboId), 'book'),
              button('Configurações', go('settings'), 'gear'),
              button('Ferramentas de laboratório', go('lab'), 'lab'),
              button('Escolher trecho', go('routes'), 'play'),
              w.practice == null
                ? button('Reiniciar treinamento', restart, 'restart')
                : button(
                    'Sair do treino guiado',
                    () => {
                      game.travel(6);
                      resume();
                    },
                    'back'
                  ),
              button('Retornar ao Hub', quit, 'home'),
            ],
            'pauseList'
          ),
          '<div class="eyebrow">SESSÃO DE TREINO</div><h2>Junco</h2><div class="inset stack">' +
            [
              ['Acertos', w.hits],
              ['Melhor sequência', w.max + '×'],
              ['Dano causado', w.damage],
              ['Defesas perfeitas', w.stats.parry || 0],
            ]
              .map(([s, v]) => '<div class="controlLine">' + s + '<b>' + v + '</b></div>')
              .join('') +
            '</div><p>X e Y no controle, J e K no teclado. A lista de combos abre cada treino no campo livre.</p>'
        )
      );
    }
    if (page === 'routes') {
      return sheet(
        'Escolher trecho',
        'ACESSO DIRETO',
        cols(
          list(
            mod.routes.map(([name, x], i) =>
              button(
                name,
                () => {
                  game.travel(i);
                  resume();
                },
                '',
                String(i + 1).padStart(2, '0')
              )
            ),
            'compact'
          ),
          '<div id="routeInfo"></div>',
          true
        )
      );
    }
    if (page === 'combos') {
      return sheet(
        'Lista de combos',
        ui.input.device === 'keyboard' && !navigator.maxTouchPoints
          ? 'X = J   /   Y = K    •    ENTER PARA TREINAR'
          : 'ESCOLHA PARA TREINAR',
        cols(
          list(
            mod.combos.map((c) =>
              button(
                c.name,
                () => {
                  game.world.train(c.id);
                  resume();
                  toast('Treino • ' + c.name);
                },
                '',
                keySeq(c.keys)
              )
            ),
            'comboList'
          ),
          '<div id="details"></div>',
          true
        )
      );
    }
    if (page === 'lab' || page === 'physics') return lab(page, selected);
    return '';
  }
  function routeInfo(selected) {
    const [name, x, description] = mod.routes[selected];
    $('routeInfo').innerHTML =
      '<div class="stack"><div class="cover route"><canvas id="routePreview" width="320" height="180"></canvas></div><h3>' +
      name +
      '</h3><p>' +
      description +
      '</p></div>';
    mod.routePreview($('routePreview'), assets, selected);
  }
  function details(selected) {
    if (!$('details')) return;
    comboId = selected;
    ui.rewind();
    const c = mod.combos[selected];
    const opening = c.keys[0] === 'X' ? 0 : 4,
      second = c.keys.startsWith('XX')
        ? 0
        : c.keys.startsWith('XY')
          ? 2
          : c.keys.startsWith('YX')
            ? 4
            : 5;
    const seconds = mod.combos[opening].durations[0] + mod.combos[second].durations[1] + c.durations[2];
    $('details').innerHTML =
      '<div class="stack">' +
      preview('PRÉVIA  •  ' + c.name, 82) +
      '<p>' +
      c.desc +
      '</p><div class="metric">3 impactos · ' +
      (seconds / game.opt.attack).toFixed(2).replace('.', ',') +
      ' s · alcance ' +
      c.reach +
      ' px</div><div class="subtle">Esquiva após o contato leve ou nos últimos 17% do forte. Finalizador sem cancelamento.</div></div>';
  }
  const profiles = [
    ['Padrão', {}],
    [
      'Ágil',
      { run: 230, jump: 370, gravity: 1200, dash: 555, dashTime: 120, cooldown: 255, attack: 1.2 },
    ],
    [
      'Precisão',
      { run: 150, jump: 315, gravity: 885, dash: 380, dashTime: 130, cooldown: 440, attack: 0.85 },
    ],
    ['Flutuante', { gravity: 680, jump: 330, run: 175, dashTime: 165 }],
  ];
  const fields = [
    'run',
    'jump',
    'gravity',
    'dash',
    'dashTime',
    'cooldown',
    'attack',
    'anim',
    'stop',
    'shake',
  ];
  function profile(o) {
    const index = profiles.findIndex(([, values]) =>
      fields.every((k) => o[k] === (values[k] ?? mod.defaults[k]))
    );
    const change = (dir) => {
      const values = profiles[index < 0 ? 0 : (index + dir + profiles.length) % profiles.length][1];
      for (const k of fields) o[k] = values[k] ?? mod.defaults[k];
      show('physics', 6);
    };
    const current = profiles[index]?.[0] || 'Manual';
    return button('Perfil', () => change(1), '', '‹ ' + current + ' ›', change);
  }
  function lab(page, selected) {
    const o = game.opt,
      range = (k, t, min, max, s, suffix) => number(k, t, o, min, max, s, suffix);
    const reset = () => {
      Object.assign(o, mod.defaults);
      game.save();
      show(page, selected);
    };
    const bottom = [
      button('Salvar ajustes', game.save, 'lab'),
      button('Restaurar padrões', reset, 'restart'),
      button('Voltar', back, 'back'),
    ];
    if (page === 'physics')
      return sheet(
        'Física e combate',
        'AJUSTE EM TEMPO REAL',
        cols(
          list(
            [
              range('run', 'Corrida', 80, 360, 5, ' px/s'),
              range('gravity', 'Gravidade', 450, 1800, 25, ''),
              range('jump', 'Salto', 200, 560, 10, ''),
              range('dash', 'Esquiva', 220, 850, 20, ''),
              range('dashTime', 'Duração', 60, 260, 10, ' ms'),
              range('cooldown', 'Recarga', 50, 900, 25, ' ms'),
              profile(o),
            ],
            'compact'
          ),
          list(
            [
              range('attack', 'Ataque', 0.5, 2, 0.05, '×'),
              range('anim', 'Animações', 0.5, 2, 0.05, '×'),
              range('stop', 'Pausa de impacto', 0, 2, 0.1, '×'),
              range('shake', 'Tremor da câmera', 0, 2, 0.1, '×'),
              ...bottom,
            ],
            'compact'
          )
        )
      );
    return sheet(
      'Laboratório',
      'AJUSTES DA SESSÃO',
      cols(
        list(
          [
            button('Física e combate', go('physics'), 'lab'),
            cycle(
              'speed',
              'Velocidade',
              o,
              [0.25, 0.5, 0.75, 1, 1.5],
              ['25%', '50%', '75%', '100%', '150%']
            ),
            toggle('boxes', 'Áreas de ataque', o),
            toggle('hurt', 'Áreas vulneráveis', o),
            toggle('colliders', 'Colisores', o),
            toggle('stats', 'FPS, estado e quadro', o),
            toggle('history', 'Histórico de comandos', o),
            toggle('god', 'Invulnerabilidade', o),
          ],
          'compact'
        ),
        list(
          [
            toggle('infinite', 'Esquiva infinita', o),
            toggle('tips', 'Dicas no cenário', o),
            button(
              'Reiniciar bonecos',
              () => {
                game.resetTargets();
                toast('Bonecos restaurados');
              },
              'restart'
            ),
            toggle('freeze', 'Congelar tempo', o),
            button(
              'Avançar quadro',
              () => {
                o.freeze = true;
                resume();
                stepFrame();
              },
              'play'
            ),
            ...bottom,
          ],
          'compact'
        ) + '<div class="subtle">X ou ponto avança • A ou Espaço retoma</div>'
      )
    );
  }

  return {
    build,
    onSelect(page, index) {
      if (page === 'combos') details(index);
      if (page === 'routes') routeInfo(index);
    },
    backTo: { lab: ['pause', 3], physics: ['lab', 0], combos: ['pause', 1], routes: ['pause', 4] },
    shortcut(I) {
      return I.press('combos') ? ['combos', comboId] : I.press('lab') ? ['lab', 0] : null;
    },
    paint(canvas, elapsed) {
      mod.preview(canvas, assets, comboId, elapsed);
    },
  };
}
