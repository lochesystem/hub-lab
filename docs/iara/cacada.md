# Iara · Caçada

[Jogar a arena](https://lochesystem.github.io/hub-lab/?experiment=cacada) · [Percurso dos sinos](https://lochesystem.github.io/hub-lab/?experiment=iara)

Na primeira onda, observe a cauda de brasa e o agachamento do cão. Espere o aviso de bote e atravesse o ataque com o dash. Na segunda, saia da linha pontilhada da mariposa e use o arco enquanto ela recupera altitude. Na última onda os dois atacam juntos. A vida da Iara persiste nas três ondas. Cada golpe recebido custa um dos seis segmentos. A barra verde indica a recarga do dash.

| Ação | Teclado | Controle padrão ou toque |
|---|---|---|
| Correr, andar | A/D, segurar Shift | Direcional, segurar LB |
| Salto duplo | Espaço duas vezes | A duas vezes |
| Mortal | Shift + L | LB + B |
| Estocada, volta e giro | J, J, J | X, X, X |
| Varredura | ↓ + J | ↓ + X |
| Quebra-mar | ↑ + J | ↑ + X |
| Parry | Toque Shift | Toque LB |
| Giro direto | Q | RB |
| Fio da Tempestade | L | B |
| Arco | K | Y |
| Repetir após vitória ou derrota | J | X |

Os golpes começam no chão. As adagas aceitam dois toques antecipados. Para as outras ações, a fila guarda uma intenção por 0,32 s. O arco vira para o voador vivo ou para o cão caso esteja sozinho. A flecha segue em linha reta depois de sair. Abra a pausa para ver a ajuda ou reiniciar.

## Ritmo das adagas · versão 0.5.1

Para encadear estocada, retorno e giro, toque três vezes em X no controle ou em J no teclado. Pode antecipar os dois próximos toques, inclusive na pausa do impacto. Um único toque continua gerando um único ataque. Depois de terminar um corte, há 180 ms para continuar a sequência. O giro avulso usa o mesmo tempo do finalizador.

A versão 0.5.0 exibia cada pose por tempo demais. A sequência ocupava 2,10 s antes das pausas de contato. A Tesoura do Junco distribui 216, 206 e 330 ms entre as três etapas. Na Iara, as exposições individuais somam 26, 25 e 40 passos a 120 Hz. Os primeiros dois contatos de adaga usam uma pausa de 25 ms. O arco, o dash e os movimentos direcionais mantêm seus tempos.

No teste a 60 fps sem contato, os comandos chegaram nos quadros 15, 25 e 34. Junco e Iara voltaram à guarda no quadro 60. A segunda etapa da Iara começou um quadro antes da do Junco. O teste de partida completa também cobre o encadeamento após o parry, com impactos e recuo reais.

## Pulso do cais · versão 0.5.0

Toque **LB** no controle ou na tela, ou **Shift** no teclado, quando o losango do atacante brilhar em turquesa. Segurar continua servindo para andar, sem renovar o parry. LB + B ou Shift + L faz o mortal. O parry só parte do solo, fora de um ataque e da invulnerabilidade. Pular cancela a guarda.

O losango dourado avisa que a trajetória foi definida. O brilho turquesa prevê contato nos próximos 19 passos da simulação se Iara mantiver a posição. A janela dura 175 ms e uma tentativa consome 550 ms de recarga. O acerto interrompe o inimigo, restaura o dash e deixa o alvo vulnerável por 620 ms. Acerte nesse intervalo para causar um ponto de dano extra. Há uma pausa de impacto de 58 ms e 310 ms de proteção para sair de um cerco.

Os seis cristais representam a vida. As barras sob eles mostram dash em verde e parry em dourado. No lado direito, laranja identifica o cão e rosa identifica a mariposa. A barra do inimigo aparado fica turquesa até o primeiro golpe ou o fim da abertura.

| Movimento | Antes | Agora |
|---|---:|---:|
| Cão em perseguição, onda 1 | 54 px/s | 90 px/s |
| Cão em perseguição, onda 3 | 64 px/s | 104 px/s |
| Mariposa na horizontal | 51 px/s | 87 px/s |
| Preparação do cão | 480 ms | 340 ms |
| Preparação da mariposa | 660 ms | 440 ms |
| Bote | 310 ms | 235 ms |
| Mergulho | 340 ms | 255 ms |

O trote ainda acompanha a distância. Na 0.5.0 o arco passou a 1,35× e as adagas a 1,16×. O dash mantém seu tempo. O arquivo aparo.png contém 12 poses preparadas com o gerador do arco.

### Som

A antiga captura lia o áudio de treino com índices do banco de efeitos. Para evitar esse erro, o jogo e a captura de Pulso usam pulso.pcm e pulso.json. O banco dedicado tem 15 efeitos mono em PCM de 16 bits a 24 kHz. A síntese recupera o sopro de ar nas adagas, a pancada grave e as ressonâncias metálicas de O Sino da Vazante. O parry combina impacto e metal a 651 Hz. A tentativa sem contato tem som curto e não toca o sino de acerto. Para gerar o banco, rode `python3 tools/cacada/pulso.py` com NumPy e SciPy.

## Estudos dos 284 quadros enviados

- 6621, 56 quadros. Durante a descida do corpo as asas sobem. A batida acelera, ergue a massa e deixa uma recuperação. O corpo da mariposa passa por 12 alturas amostradas e a ponta das asas muda de lado antes da inversão vertical.
- 6633, 155 quadros. Piscar, comprimir, atacar e se desfazer em partes separam intenção e resultado. O olho da mariposa acende no aviso. As partículas na derrota desaparecem sem gerar adversários extras.
- 6634, 55 quadros. O inseto alterna dois extremos muito rápidos e recolhe as asas no mergulho. Mantivemos a dobra e abrimos uma janela de mira de 0,66 s. O destino fica fixo para permitir esquiva.
- 6636, 12 quadros. As patas dianteiras e traseiras trabalham em fases opostas. A cauda e as cristas do cão respondem ao dorso.
- 6637, 6 quadros. Recolhimento, salto estendido e contato anterior orientaram as primeiras poses de bote. A altura real segue um arco sobre o piso.

## Rastro · revisão de 28 de dezembro

Nos vídeos 5192 e 5193, cada um com 135 quadros, o apoio no passo difere da corrida estendida. O cão persegue em trote e reserva a extensão máxima para o bote. Os GIFs 6636 e 6637 orientaram a defasagem das patas e a sequência de compressão, voo e pouso.

O antigo ciclo de 12 desenhos avançava pelo relógio mesmo em repouso. Agora cada pixel de deslocamento do centro arredondado avança um quadro. Enquanto uma pata sustenta o peso, ela percorre um pixel local no sentido oposto. A perna distante começa meia passada depois da próxima. O quadril antecede a ponta da cauda. A validação percorre os 32 quadros nos dois sentidos e confere os pixels de apoio na folha.

| Células em cao.png | Ação |
|---|---|
| 0–31 | Trote |
| 32–43 | Preparação |
| 44–59 | Bote |
| 60–67 | Aterrissagem |
| 68–71 | Reação |
| 72–79 | Respiração |

O cão usa oito colunas de 80 × 64, origem em (40,34). A mariposa continua em fauna.png. O cão antigo permanece nessa folha só para comparação.

Antes, só o projétil apontava para o alvo. Agora mira.png tem 37 linhas de −90° a +90° em passos de 5°, com 24 poses de 96 × 96 por linha, origem (44,76). Elas substituem os quadros 6–29 da ação de 32 quadros. As poses são rasterizadas por código antes do jogo. O cotovelo recua na puxada e a cabeça sai da linha da corda em ângulos altos. A simulação recalcula a direção até o primeiro instante do quadro 22. A animação arredonda para a linha mais próxima e a flecha conserva o ângulo contínuo. Um alvo que se move depois pode escapar.

Para rever, use K na primeira onda enquanto o cão se aproxima. Na segunda, deixe a mariposa cruzar a Iara e atire enquanto ela sobe. Confira também o pouso do cão e o retorno ao repouso depois de uma esquiva.

## Integração e revisão

O experimento usa o cenário, a corrida e os saltos da Iara. Uma configuração de terreno plano impede colisões com plataformas invisíveis e a coleta de sinos. O percurso original continua com seu próprio terreno. O dash lê o avanço acumulado do arquivo de tempos uma única vez. A flecha que aparecia na folha de demonstração foi removida para evitar duplicação com o projétil jogável.

Na folha fauna.png, leia oito colunas de 64 × 64. Versão inicial do cão nas células 0–31 e mariposa nas 32–63. Dentro de cada grupo, 0–11 para deslocamento, 12–19 para aviso, 20–27 para ataque e 28–31 para reação. A derrota usa fragmentos em tempo real. Em combate.png cada célula mede 192 × 160. O ponto de referência é (96,122). tempos.json registra pulsos a 60 Hz, deslocamento do tronco, altura e avanço. A simulação roda a 120 Hz.

Ajustes futuros possíveis incluem ataques livres em pleno salto e mais variedade de padrões. O primeiro teste privilegia ler a preparação, acertar e escapar. O dano usa regiões por fase e não depende do comprimento visual das faíscas.

Para reproduzir a folha dos inimigos na raiz do projeto, use Node e FFmpeg.

```sh
node tools/cacada/fauna.cjs /tmp/fauna.rgba
ffmpeg -y -f rawvideo -pix_fmt rgba -s 512x512 -i /tmp/fauna.rgba -frames:v 1 experiments/cacada/fauna.png
node tools/cacada/cao.cjs
node tools/cacada/mira.cjs
python3 tools/cacada/validar.py
npm test
npm run test:browser
```

O validador requer NumPy e Pillow. O [controle por célula](controle-cacada.csv) registra área, diferença entre vizinhos e 12 verificações técnicas. Um indica aprovação. O teste do navegador usa GameSir simulado no perfil padrão e toque emulado. O teste de partida integral reproduz os comandos de uma vitória sem modificar o estado da arena.
