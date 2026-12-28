# Recursos de produção

As imagens, fontes e faixas utilizadas durante a partida estão no próprio repositório. Os geradores abaixo sobrescrevem as respectivas saídas. Antes de rodar, preserve em outra cópia qualquer alteração manual.

## Iara e o cais

Consulte o [guia das folhas e da exportação](iara/tecnica.md) e o [histórico visual](iara/README.md#comparacao).

## Junco e cenário

A animação de Junco parte das poses do projeto de demonstração da Twin Tails. O arquivo [Junco.aseprite](../experiments/junco/art/Junco.aseprite) guarda a sequência em camadas. São 575 quadros, 24 camadas e 20 etiquetas. O jogo preserva os 40 quadros adicionais originais e inclui 128 novas células de locomoção. A revisão de movimento é gerada por `tools/atlas/movement.py` nos dois PNGs e no JSON. O projeto Aseprite permanece como fonte histórica. Para regenerar só a extensão, execute `python3 tools/atlas/movement.py` na raiz.

```sh
python3 -m pip install pillow numpy
(cd tools/atlas && python3 game.py)
(cd tools/scenery && python3 game.py)
```

No Windows, entre em cada diretório e execute `py game.py`. Os caminhos de saída dependem do diretório atual.

| Saída | Uso |
| --- | --- |
| `experiments/junco/art/junco.png` | Atlas com 743 células, 16 colunas, células de 128 × 96 e pivô em (64, 64). |
| `single.png` | Variante compacta sem a lâmina fria para o lançamento independente. |
| `joints.json` | Deslocamento, direção, cabos e pontas das duas lâminas por quadro. |
| `post.png` | Animação do alvo de treino. |
| `assets/branding/idle.png` | Prévia usada no monitor do Hub. |
| `sky.png`, `hills.png`, `mid.png`, `path.png` | Camadas do cenário usadas pelo renderizador. |

O Aseprite e os atlas são saídas paralelas dos scripts em `tools/atlas/`. Alterar o Aseprite manualmente não atualiza os PNGs nem as âncoras. Para mudar o golpe de maneira reproduzível, edite as poses, gere os arquivos e confira a trajetória das duas mãos no laboratório. Ajuste a janela de contato em `experiments/junco/combat.js` se necessário.

## Identidade e som

- A abertura Twin Tails é a vinheta do estúdio também usada em Tiny Relics. As versões MP4 e WebM atendem navegadores diferentes.
- A ilustração original da bancada em `assets/branding/lab.webp` foi gerada para o Hub com ImageGen. A animação de Junco no monitor é desenhada pelo Hub.
- A trilha original de treino foi criada com Sound para o projeto e está em `assets/audio/treino.m4a` e `treino.ogg`.
- Os efeitos e o ambiente são sintetizados em `tools/sound.py`. Para regenerar `lab.m4a` e `lab.ogg`, instale NumPy, SciPy e FFmpeg com AAC e libopus. Execute `python3 tools/sound.py` na raiz. Os recortes usados em tempo de execução estão em `core/audio.js`.

## Tipografia

Os arquivos WOFF2 são servidos localmente. As licenças SIL Open Font License acompanham as famílias [Barlow](../assets/fonts/barlow-OFL.txt) e [IBM Plex Mono](../assets/fonts/ibm-plex-mono-OFL.txt). Preserve os avisos ao redistribuir as fontes.
