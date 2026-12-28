# Iara · Guia técnico da versão 0.2.0

[Voltar ao caderno](README.md) · [Código da sala](../../experiments/iara/) · [Arquivos de arte](../../experiments/iara/art/) · [Geradores](../../tools/iara/)

## Onde mexer

| Necessidade | Fonte |
| --- | --- |
| Alterar a ficha do experimento | [manifest.json](../../experiments/iara/manifest.json) e [catálogo](../../hub/catalog.js) |
| Ajustar degraus, sinos, impulsos, aceleração ou duração das fases | [motion.js](../../experiments/iara/motion.js), funções initial e advance |
| Corrigir qual pose aparece em cada fase | Função sample em motion.js e [motion.json](../../experiments/iara/art/motion.json) |
| Ajustar câmera, clima, marcas, prévia ou comandos da sala | [main.js](../../experiments/iara/main.js) |
| Revisar o movimento de referência | [visor.html](../../experiments/iara/visor.html) e [trajectory.json](../../experiments/iara/art/trajectory.json) |
| Mudar a forma da mão ou o ciclo de passada | [sprite.cjs](../../tools/iara/passos/sprite.cjs) |
| Mudar a silhueta aérea, o centro e a roupa | [poses.cjs](../../tools/iara/saltos/poses.cjs), [build.py](../../tools/iara/saltos/build.py) e [cloth.py](../../tools/iara/saltos/cloth.py) |

## Contrato das folhas

| Ação | Células | Tempo de referência | Uso em partida |
| --- | ---: | --- | --- |
| Andar | 16 | 15 poses/s | Avançar uma pose a cada 2 px percorridos |
| Correr | 16 | 30 poses/s | Avançar uma pose a cada 5 px percorridos |
| Idle | 16 | 110 pulsos de 1/60 s | Repetição em repouso |
| Salto | 24 | 69 pulsos | Aterrissagem determinada pela colisão |
| Duplo | 32 | 90 pulsos | Entrar na segunda parte ao repetir o comando |
| Mortal | 32 | 73 pulsos | 20 poses aéreas, com ajuste do fim do giro ao pousar mais alto |

São 136 posições nas duas folhas. Preparação e recuperação compartilham desenhos. Contar células como desenhos inéditos inflaria o número. Sustentar uma pose por dois pulsos mantém o desenho visível por 1/30 s.

- [Passada.aseprite](../../experiments/iara/art/Passada.aseprite) e [Passada.png](../../experiments/iara/art/Passada.png) usam 8 colunas de 80 × 64 px, âncora (39, 56). Os índices 0–15 são caminhada e 16–31 são corrida.
- [Iara.aseprite](../../experiments/iara/art/Iara.aseprite) e [Iara.png](../../experiments/iara/art/Iara.png) usam 8 colunas de 80 × 80 px, âncora (40, 64). O centro aéreo está em (40, 40). Nove camadas separam pernas, braços, bainha, tecido, tronco, cabelo e cabeça.
- [Cais](../../experiments/iara/art/Cais.aseprite) e [Temporal](../../experiments/iara/art/Temporal.aseprite) fornecem sete camadas cada. Cenario.png empilha os dois conjuntos de 480 × 180 px por camada. Alternar o fundo não modifica colisões.
- Em cada folha, a coluna é o resto da divisão do índice por 8 e a linha é a parte inteira dessa divisão. O visor apresenta as poses a partir de 1. Renderizar sem interpolação em coordenadas inteiras.

## Do desenho ao eixo

A produção usa poses descritas em código e rasterização por camadas. Os arquivos Aseprite permitem inspecionar os resultados. Durante a exportação, o mortal combina alterações de postura com rotação em torno de uma estimativa de massa. O jogo lê sprites prontos. Evitar rotacionar a célula inteira de novo no Canvas.

O centro visual muda quando os joelhos se aproximam do peito. A referência atribui mais peso ao tronco e ao quadril que às extremidades. Se o giro oscilar, verificar a posição dos membros antes de mudar o pivô. O tecido não deve arrastar o centro do corpo. A marca do visor é uma referência de alinhamento, não uma medição biomecânica.

A barra é calculada em seis segmentos encadeados. A orientação da cintura, o arrasto desenhado para a pose e a gravidade alimentam uma resposta amortecida. A resposta fica mais lenta perto da ponta. O cálculo ocorre na exportação, em passos de um quarto de pulso. Para diagnosticar uma barra dura, comparar as direções da raiz e da ponta. Se parecer borracha, verificar comprimento e amortecimento. Se atravessar a perna, conferir a ordem das camadas e o perfil da curva. Após qualquer mudança, testar entrada, inversão e pouso. O tecido segue as poses gravadas, sem reagir dinamicamente ao clima.

## Física e tempo

O mundo tem 1080 px de largura e piso em y = 144. O eixo vertical cresce para baixo. O Hub simula a 120 Hz. A leitura das poses usa uma base de 60 Hz. Na demonstração, o arco é pré-calculado. Na sala, a queda termina quando os pés cruzam o topo de uma plataforma na descida.

| Parâmetro | Valor atual | O que verificar ao alterar |
| --- | --- | --- |
| Velocidades de chão | 30 e 150 px/s | Cadência e alcance dos vãos |
| Aceleração horizontal | 1420 no chão e 840 no ar, em px/s² | Inversão e distância para frear |
| Gravidade | 936 px/s² | Tempo de voo e sincronismo do giro |
| Impulso simples, segundo e mortal | −281, −274 e −312 px/s | Altura máxima e leitura do contato |
| Preparação | 83 ms na partida, 200 ms no estudo | Resposta ao comando e compressão visível |
| Tolerância depois da borda | 90 ms | Saltar logo depois de perder o apoio |
| Memória do comando | 130 ms | Apertar pouco antes de tocar o piso |
| Segundo impulso | Após 80 ms de voo simples | Bloquear repetição infinita |
| Recuperação | 350 ms parado, 85 ms em movimento, novo salto após 65 ms | Peso sem travar a próxima ação |

Em terreno plano, a altura ideal é a velocidade inicial ao quadrado dividida pelo dobro da gravidade. O simples sobe cerca de 42 px em 0,30 s e o mortal 52 px em 0,33 s. O segundo impulso acrescenta cerca de 40 px a partir do ponto em que é disparado. Se mudar a gravidade, recalcular também o valor de 52 usado pelo ajuste do mortal em plataformas elevadas.

A direção do desenho fica travada durante o voo para não inverter o giro. Ainda há controle horizontal. Quando o pouso elevado antecipa o contato, o avanço das poses do mortal é monotônico. Sair da região de uma plataforma não deve fazer a volta rodar ao contrário.

## Reproduzir a sala e a arte

Para jogar localmente, execute na raiz e abra [a sala local](http://localhost:8080/?experiment=iara&debug=1).

```sh
npm start
```

Para regenerar a arte, use Node.js 22 e Python 3.12 em uma cópia de trabalho limpa. **Salve alterações manuais antes de exportar.** O gerador sobrescreve as duas folhas, os projetos da personagem, os metadados e a composição de cenário. Os dois projetos de cenário são entradas. As folhas históricas em docs/iara ficam separadas.

```sh
python3 -m pip install pillow numpy scipy
python3 tools/iara/export.py
git diff --stat -- experiments/iara/art
```

O verificador de saltos recompõe as camadas, confere os pixels e durações e imprime os índices que encostam na borda. Investigue qualquer lista de borda não vazia. Uma comparação binária correta ainda exige revisão visual de anatomia e limpeza. Se editar no Aseprite, sincronize a fonte geradora ou preserve a revisão como fonte manual independente antes de executar novamente.

## Testar e entregar

```sh
node --test tests/iara.test.js
python3 -m pip install playwright==1.55.0
python3 -m playwright install chromium
python3 tests/iara_browser.py
```

Os [testes de movimento](../../tests/iara.test.js) cobrem limites, passadas, salto simples, segundo impulso, eixo do mortal, plataformas, tolerância de borda, coleta dos cinco sinos e progressão do giro. O [teste de navegador](../../tests/iara_browser.py) abre o catálogo com três perfis virtuais, entra na sala, aciona controles, volta ao Hub, testa toque e confere o visor. Para validar o laboratório inteiro, siga o [roteiro geral](../validacao.md).

Antes de atestar compatibilidade física, registrar modelo do GameSir, sistema, navegador, modo de conexão e perfil. Conferir zona morta, caminhada leve, combinação de direcional com salto, pausa, reconexão e retorno ao catálogo. A simulação de botões não verifica firmware, latência Bluetooth ou vibração.
