# Oficina de personagens · Pocket Mayhem

[Prompt para copiar](PROMPT.md) · [Skill](sprites-luta-twin-tails/SKILL.md) · [Mapa das animações](sprites-luta-twin-tails/references/quadros.md) · [Jogar](https://lochesystem.github.io/hub-lab/experiments/pocket-mayhem/)

Estas são as três folhas usadas no [EXP-005](../index.html) na versão d5cbf6e. Os PNGs contêm 192 células. Os geradores desenham com código, matrizes de pixels e coordenadas por pose. A seleção durante a luta depende da física e do tempo do golpe.

## 1. Escolher a guia pelo movimento

### Faísca · 32 quadros

![Folha de Faísca](sprites-luta-twin-tails/references/fire.png)

O estudo inicial de uma espadachim de cabelo branco serviu como referência visual de proporção e leitura. A Faísca ganhou outra silhueta, rabo de cavalo laranja, roupa violeta e punhos de fogo. [sprite.js](src/sprite.js) define uma paleta por letras e desenha os grupos com dot, rect e stamp. Compare a posição do punho na carga 16–19 e no contato 20. O rastro fica atrás do avanço. A folha externa da espadachim não está incluída.

### Aventureiro · 40 quadros

![Folha do Aventureiro](sprites-luta-twin-tails/references/adv.png)

![Guia do Tiny Relics](src/hero.png)

Use a [guia do Tiny Relics](src/hero.png) para manter o cabelo, o lenço e a relação cabeça/corpo. Em [aventura.js](src/aventura.js), cada ataque define mão e vetor até a ponta. O especial usa [12 imagens de 74 × 74 empilhadas](src/tiger.png). A versão de Carvalho ajusta as coordenadas das poses 19–22 do gerador anterior. O arco antigo fica desligado para permitir que oakFrame e oakTrail desenhem o corte no jogo. Para estudar o arco anterior isoladamente, execute `EMBED_ARC=1 bash src/build.sh`.

### Junco · 120 quadros

![Folha do Junco](sprites-luta-twin-tails/references/junco.png)

Abra a [folha de origem](src/Junco-Hub.png) e os [pontos das adagas](src/joints.json). O [gerador](src/draw.js) seleciona poses de 128 × 96 com origem 64,64. Por exemplo, 615–622 viram o repouso e 647–662 viram a corrida. Ele redesenha corpo, pernas e orelhas, ajusta mãos e pontas em X por 0,89 e Y por 0,79 e aproveita quatro cores dos rastros com escala vertical de 0,83. Ao trocar uma pose, confira a direção e as duas mãos. O Passo Fantasma atravessa, vira e só então acerta.

## 2. Reproduzir e editar

Na pasta deste documento, com Bash, Node.js e ImageMagick com convert, montage e compare, execute

```bash
bash src/build.sh
for id in fire adv junco; do
  echo "$id"
  compare -metric AE "src/out/$id.png" "sprites-luta-twin-tails/references/$id.png" null: 2>&1
  echo
done
```

Cada saída deve indicar zero pixels diferentes antes das suas edições. O script usa uma pasta temporária e substitui apenas as saídas em src/out. Para editar à mão, copie uma folha para outro local antes de recompilar. Preserve transparência e grade. Para separar o Junco em células, use `convert src/out/junco.png -crop 80x64 +repage quadro-%03d.png`.

## 3. Animar e integrar

Desenhe primeiro apoio, preparo, contato e retorno. Acrescente fases intermediárias onde a direção muda. Confira o contorno em 1×, depois inspecione em 4× sem suavização. Verifique o pé no chão, pixels soltos, escadas irregulares, contorno duplo e faixas paralelas de sombra. Faça o teste com o efeito desligado para saber se o gesto se sustenta.

O jogo embute as folhas em base64 no objeto textures. Recompilar o PNG sozinho não altera a partida. Para substituir uma folha existente numa cópia, converta o PNG em base64 puro e substitua apenas a primeira string da chave correspondente. Para um lutador adicional, crie chave e índice próprios. Atualize names, colors, seleção, retratos, renderActor, movimento, colisão e CPU. Procure limites fixos do elenco e condições por p.id antes de testar.

Calcule a origem de recorte com `x = (f % colunas) * largura` e `y = Math.floor(f / colunas) * altura`. Use o [mapa](sprites-luta-twin-tails/references/quadros.md) para ligar o estado ao quadro. No primeiro leve do Junco, o contato no tick 4 exige chegar ao desenho 52. Exibir todos os desenhos em ordem atrasaria o golpe.

## 4. Validar na arena

- Teste o personagem dos dois lados. Confira o pé no pouso e a mão que segura a arma na inversão.
- Avance tick a tick perto do contato. Compare alcance visual e área de dano. Verifique se dois oponentes podem ser atingidos uma vez cada na mesma janela.
- Execute três leves, forte, defesa, esquiva, especial e recuperação aérea. Interrompa o preparo com dano e observe o retorno ao repouso.
- Compare uma partida em velocidade normal e outra em câmera lenta. Guarde as referências com o gerador e registre alterações de ritmo e pivô.

O teste de reprodução desta oficina comparou os três PNGs gerados com os do HTML. As verificações de arena acima servem para cada novo lutador.
