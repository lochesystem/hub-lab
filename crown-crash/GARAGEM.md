# Crown Crash • Garagem e arenas

**Versão jogável 0.2.8** — Nomad e Titan, um adversário local, Cânion da Ferrugem, metralhadora, nitro, mísseis e minas. As habilidades, os novos carros, as demais fases e o modo Coroa abaixo são propostas de design.

## A ideia da disputa

A coroa transmite a posição do líder para todos. Quem a segura acumula tempo até somar cinco minutos. Ao explodir, o portador larga a coroa onde caiu. Se tocar o domo, a coroa volta ao último trecho seguro pelo qual ele passou. O cronômetro de cada piloto fica guardado. Para testar o ritmo, começar com partidas de 90 segundos de posse acumulada e três oponentes locais.

O líder precisa decidir entre se esconder atrás de uma formação rochosa e cruzar uma reta exposta para conseguir munição. O perseguidor pode cortar caminho ou preparar uma emboscada. Para evitar que a arena maior fique vazia, testar uma indicação discreta da direção do líder no painel e no horizonte, além de um alerta sonoro ao mudar a posse.

## A primeira garagem

Manter metralhadora, nitro e um compartimento para o item da caixa em todos os veículos. O especial próprio recarrega ao longo da partida. As durações abaixo são pontos de partida para testes. No VR, os botões laterais do Touch continuam reservados para o volante.

| Carro e identidade visual | Básica | Especial proposto | Como enfrentar |
|---|---|---|---|
| Nomad, buggy azul com chassi exposto | Metralhadora leve de rajada longa | **Cortina de pó**. Levanta poeira por 3 s e quebra a mira automática de quem vem atrás. Recarga de 16 s. | Subir pela rota lateral e interceptar na saída. O efeito deixa a primeira pessoa do piloto limpa. |
| Titan, monster truck vermelho | Dupla de cadência baixa e tiros pesados | **Aríete**. Reforça o contato frontal por 2 s. Transfere impulso horizontal, sem lançar carros para cima. Recarga de 21 s. | Desviar antes do contato. A direção do Titan fica mais lenta durante a carga. |
| **Maré Alta**, Kombi de oficina verde-água, teto branco, bagageiro, compressor e remendos de chapa | Rajadas curtas, boa precisão a média distância | **Oficina móvel**. Se andar devagar por 3 s recupera até 22 de integridade. Recarga de 26 s. | Um impacto direto interrompe o conserto. A luz do teto anuncia a reparação. |
| **Brasa**, cupê V8 cor de cobre, compressor baixo, tomada lateral de ar e duas faixas assimétricas | Três tiros concentrados por rajada | **Vácuo**. Seguir na esteira do rival carrega 1,5 s de aceleração. Recarga de 16 s. | Quebrar a linha de visão ou forçar uma curva curta. |
| **Vespa**, esportivo elétrico grafite, linhas amarelas e faróis verticais | Rajadas rápidas que aquecem depressa | **Desvio**. Deslocamento lateral curto com colisão contínua, sem invulnerabilidade. Recarga de 13 s. | Espalhar minas nas saídas estreitas. Uma rocha ou o domo interrompe a manobra. |
| **Guará**, guincho de resgate vinho e marfim, roldanas e cabo fluorescente | Metralhadora de apoio frontal | **Cabo de arrasto**. Prende o adversário por 1,8 s e puxa os dois conforme a massa. Recarga de 24 s. | Virar atrás de um obstáculo para romper o cabo. |

**Prioridade de modelagem** — Maré Alta primeiro. A cabine alta e o banco dianteiro sobre o eixo dão uma visão bem diferente da do buggy. Em seguida, Brasa permite testar a velocidade e o campo de visão com capô longo. Modelar cada cabine no Blender com pilares, vidros, volante, mãos, instrumentos e materiais próprios. A mão deve continuar presa ao aro em ambas as direções de esterço.

## Fases

| Arena | Decisão do jogador | Evento ou atalho proposto |
|---|---|---|
| **Cânion da Ferrugem** • já jogável | Usar a terra ondulada para despistar ou voltar ao pórtico para atacar. | Próxima experiência sugerida para o mapa atual é uma oficina exposta entre dois tanques, com duas saídas e um tempo de recarga global. |
| **Baixada do Sino** • centro histórico ao entardecer | Rodar entre o mercado e o largo ou atravessar o terminal de ônibus. | Portões de chapa quebráveis ligam dois quarteirões. O sino sinaliza o retorno das caixas especiais. |
| **Doca Zero** • porto de contêineres à noite | Cruzar a via elevada iluminada ou entrar no corredor de carga. | Guindastes deslocam contêineres entre áreas sinalizadas e alteram a passagem. Manter duas fugas abertas. |
| **Caldeirão** • estádio de barro sob refletores | Ganhar velocidade na curva inclinada ou atravessar o centro estreito. | Uma comporta molha uma faixa de cada vez. Os telões mostram qual setor ficará escorregadio. |
| **Salina 13** • lago industrial seco | Usar a reta rápida ou contornar os montes de sal para se proteger de mísseis. | Uma esteira quebra e abre uma travessia baixa. Rampas de acesso apontam para o interior. |

Cada arena deve ter um marco visível da cabine, uma rota rápida, uma rota de cobertura e um encontro de alto risco. Nenhum salto obrigatório pode terminar no domo. Testar a saída das rampas com o carro mais rápido da garagem carregado de nitro.

## O que motivou essas escolhas

A [StrategyWiki sobre os veículos](https://strategywiki.org/wiki/Twisted_Metal/Characters) destaca diferenças de condução, resistência e ataques próprios. O [guia do jogo](https://strategywiki.org/wiki/Twisted_Metal) descreve coleta e reparos. O [manual da PlayStation](https://secure.cdn.us.playstation.com/manuals/classic/games/twisted-metal-manual-en.pdf) explica a recarga de especiais e a variedade das arenas. A [entrevista da Game Informer](https://gameinformer.com/2010/12/15/david-jaffe-and-scott-campbell-talk-twisted-metal) discute atravessar construções e interagir com o cenário. A proposta do Crown Crash combina esses princípios com a disputa de posse e a visibilidade exigida pelo VR.
