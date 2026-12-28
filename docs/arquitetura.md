# Arquitetura do Hub Lab

A aplicação usa HTML, CSS e módulos ES nativos. O mesmo diretório funciona no servidor de desenvolvimento e no GitHub Pages. Os endereços internos usam caminhos relativos. Não há servidor de aplicação, login nem banco de dados.

## Quem controla cada recurso

| Camada | Responsabilidade | Arquivos principais |
| --- | --- | --- |
| Hub | Abertura, menus, foco, pausa, troca de experimento | `index.html`, `hub/main.js`, `hub/lab.css` |
| Catálogo | Manifestos e importação sob demanda | `hub/catalog.js` |
| Equipamentos | Teclado, gamepad, toque, vibração, rotação | `core/input.js`, `hub/touch.js` |
| Áudio | Desbloqueio, volumes, efeitos, redução na pausa | `core/audio.js` |
| Preferências | Leitura e gravação locais | `core/storage.js` |
| Experimento | Estado, arte, física e regras de combate | `experiments/junco/` |
| Iara | Locomoção, plataformas, sinos e visor | [Guia técnico](iara/tecnica.md) |
| Desenvolvimento | Exportadores, validação e captura | `tools/`, `tests/`, `.github/workflows/` |

## Ciclo de vida

1. O Hub prepara uma única instância de entrada, saída de áudio e relógio. No primeiro acesso, a abertura da Twin Tails pode ser pulada ou ativada com som. A opção de abertura fica em Configurações.
2. Selecionar um cartão solicita o manifesto e importa o módulo. O Hub cancela o sinal anterior e identifica cada abertura por um contador. Se o jogador trocar de tela durante o carregamento, uma resposta atrasada não substitui a escolha atual.
3. `load({signal})` prepara a arte. `cover(canvas, assets, seconds)` desenha a amostra. O atalho `?experiment=junco` entra diretamente na sessão.
4. `create(ctx, assets)` recebe canvas, áudio, entrada, pausa, aviso, estado de depuração e sinal de cancelamento. A sessão implementa `resize(aspect)`, `update(dt, input)`, `render(hz)`, `reset()` e `destroy()`.
5. Ao pausar, o conjunto de teclas retidas é limpo, a música abaixa e o mundo fica suspenso. Perda de foco e desconexão do controle também pausam a sessão.
6. Ao sair, o Hub aborta o sinal, descarta a sessão, remove o HUD, interrompe efeitos e restaura o nível musical. Uma exceção durante o carregamento ou a atualização abre uma tela de recuperação.

O Hub fornece a pausa básica. `experiments/junco/menus.js` demonstra o adaptador opcional `panels(ui, game, mod, assets)` com menus próprios, prévia, seleção, atalhos e caminhos de retorno. O exemplo mínimo está no [guia de extensão](novo-experimento.md).

## Relógio e entrada

O navegador apresenta quadros com `requestAnimationFrame`. A simulação acumula o tempo transcorrido em passos fixos de 1/120 s. Em uma tela a 60 Hz, normalmente são dois passos por quadro. Um intervalo acima de 60 ms é limitado para evitar saltos bruscos após uma interrupção. O modo de quadro único avança 1/60 s. O multiplicador de velocidade do laboratório altera o tempo do mundo inteiro. O ajuste de ataques afeta a cadência de combate.

A leitura de entrada oferece `axis` entre −1 e 1, `down` enquanto a ação está segura, `press` na borda inicial e `up` na soltura. Uma fila preserva até três toques de ataque. Se um passo retorna `false` durante a pausa de impacto, os toques continuam disponíveis até a simulação avançar. Menus consomem os comandos ao trocar de tela.

## Junco

- `map.js` define terreno, plataformas, alvos, marcos e pontos de acesso.
- `combat.js` descreve o atlas, os momentos de contato, as janelas de movimento e as dimensões das lâminas.
- `physics.js` contém a simulação independente do navegador. O mesmo mundo é exercitado pelos testes de Node.
- `view.js` desenha camadas do cenário, câmera, faíscas, alvo, personagem e caixas de depuração.
- `main.js` transforma eventos em áudio, vibração, números de dano e informações na tela.
- `menus.js` reúne prática de combos, escolha de trecho e ferramentas.

O campo possui 2.560 × 540 unidades. A altura de referência é 180 pixels. A largura acompanha a proporção da tela dentro dos limites do renderizador. A câmera usa coordenadas arredondadas. A posição da simulação conserva frações de pixel, o que mantém o movimento suave sem borrar a arte.

## Estado local

O prefixo `tt.hub.1.` separa as chaves desta versão. O Hub grava `settings` ao alterar configurações. Junco grava `junco` ao escolher **Salvar ajustes**. O congelamento sempre inicia desligado. Se o armazenamento estiver indisponível, a sessão usa valores em memória. Nada é sincronizado entre aparelhos.
