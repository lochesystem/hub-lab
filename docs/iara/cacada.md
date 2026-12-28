# Iara · Caçada

[Jogar a arena](https://lochesystem.github.io/hub-lab/?experiment=cacada) · [Percurso dos sinos](https://lochesystem.github.io/hub-lab/?experiment=iara)

Na primeira onda, observe os espinhos de brasa e o agachamento do cão. Espere o aviso de bote e atravesse o ataque com o dash. Na segunda, saia da linha pontilhada da mariposa e use o arco enquanto ela recupera altitude. Na última onda os dois atacam juntos. A vida da Iara persiste nas três ondas. Cada golpe recebido custa um dos seis segmentos. A barra verde indica a recarga do dash.

| Ação | Teclado | Controle padrão ou toque |
|---|---|---|
| Correr, andar | A/D, segurar Shift | Direcional, segurar LB |
| Salto duplo | Espaço duas vezes | A duas vezes |
| Mortal | Shift + L | LB + B |
| Estocada, volta e giro | J, J, J | X, X, X |
| Varredura | ↓ + J | ↓ + X |
| Quebra-mar | ↑ + J | ↑ + X |
| Giro direto | Q | RB |
| Fio da Tempestade | L | B |
| Arco | K | Y |
| Repetir após vitória ou derrota | J | X |

Os golpes começam no chão. Pressione o próximo ataque perto da recuperação. A fila guarda uma intenção por 0,32 s. Sem direção, o arco vira para o voador vivo ou para o cão caso esteja sozinho. A flecha segue em linha reta depois de sair. Abra a pausa para ver a ajuda ou reiniciar.

## Estudos dos 284 quadros enviados

- 6621, 56 quadros. Durante a descida do corpo as asas sobem. A batida acelera, ergue a massa e deixa uma recuperação. O corpo da mariposa passa por 12 alturas amostradas e a ponta das asas muda de lado antes da inversão vertical.
- 6633, 155 quadros. Piscar, comprimir, atacar e se desfazer em partes separam intenção e resultado. O olho da mariposa acende no aviso. As partículas na derrota desaparecem sem gerar adversários extras.
- 6634, 55 quadros. O inseto alterna dois extremos muito rápidos e recolhe as asas no mergulho. Mantivemos a dobra e abrimos uma janela de mira de 0,66 s. O destino fica fixo para permitir esquiva.
- 6636, 12 quadros. As patas dianteiras e traseiras trabalham em fases opostas. A cauda e as cristas do cão respondem ao dorso.
- 6637, 6 quadros. Recolhimento, salto estendido e contato anterior orientaram as oito poses de bote. A altura real segue um arco sobre o piso.

## Integração e revisão

O experimento usa o cenário, a corrida e os saltos da Iara. Uma configuração de terreno plano impede colisões com plataformas invisíveis e a coleta de sinos. O percurso original continua com seu próprio terreno. O dash lê o avanço acumulado do arquivo de tempos uma única vez. A flecha que aparecia na folha de demonstração foi removida para evitar duplicação com o projétil jogável.

Na folha fauna.png, leia oito colunas de 64 × 64. Cão nas células 0–31 e mariposa nas 32–63. Dentro de cada grupo, 0–11 para deslocamento, 12–19 para aviso, 20–27 para ataque e 28–31 para reação. A derrota usa fragmentos em tempo real. Em combate.png cada célula mede 192 × 160. O ponto de referência é (96,122). tempos.json registra pulsos a 60 Hz, deslocamento do tronco, altura e avanço. A simulação roda a 120 Hz.

Ajustes futuros possíveis incluem ataques livres em pleno salto e mais variedade de padrões. O primeiro teste privilegia ler a preparação, acertar e escapar. O dano usa regiões por fase e não depende do comprimento visual das faíscas.

Para reproduzir a folha dos inimigos na raiz do projeto, use Node e FFmpeg.

```sh
node tools/cacada/fauna.cjs /tmp/fauna.rgba
ffmpeg -y -f rawvideo -pix_fmt rgba -s 512x512 -i /tmp/fauna.rgba -frames:v 1 experiments/cacada/fauna.png
python3 tools/cacada/validar.py
npm test
npm run test:browser
```

O validador requer NumPy e Pillow. O [controle por célula](controle-cacada.csv) registra área, diferença entre vizinhos e 12 verificações técnicas. Um indica aprovação. O teste do navegador usa GameSir simulado no perfil padrão e toque emulado. O teste de partida integral reproduz os comandos de uma vitória sem modificar o estado da arena.
