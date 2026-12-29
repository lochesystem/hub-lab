# Pixel art pequena no Hub Lab

## Antes de desenhar

Abra o [caderno da Iara](iara/README.md#desenho), leia [a técnica](iara/tecnica.md) e compare a sequência de apoios em [passos](../tools/iara/passos/sprite.cjs) com o ritmo do [Junco](junco.md). Na Vigília, a tabela legs em [mini.js](../experiments/vigilia/mini.js) adapta a troca de apoio da Iara para a direção esquerda. As duas pernas têm oito quadros de defasagem. Confira o deslocamento da sola na tela durante a fase de contato.

Os estudos Character Design Workflow, Relic Guardian Moc ups e Samurai Re-design da pasta pixelart do Drive orientaram a revisão de silhueta, massas de luz e sombra e separação de arma, corpo e tecido. O material dos cursos fica no Drive.

## Primeira prova de uma nova personagem

1. Desenhe em pixels nativos, primeiro em silhueta, depois com luz e sombra. Na Vigília, a distância do topo do rosto ao apoio fica entre 36 e 38 pixels em guarda. A célula inclui espaço para a ponta da arma e para o avanço. Amplie por vizinho mais próximo.
2. Compare a guarda de todos em preto, sem interface. Reconheça cada integrante por postura, perfil, distribuição de peso e arma. Confira se há espaço negativo entre espada, queixo, mão e capa da vizinha. Volte às cores e procure degraus irregulares, linhas duplas, faixas de sombra paralelas e pixels soltos.
3. Use a formação da batalha sobre o chão real. A personagem do fundo precisa de neve debaixo das duas botas. Faça o retrato com a mesma fonte da cena. Na Vigília a referência é face da guarda, quadro zero.
4. Faça guarda, passada, preparação, contato e recuperação. Confira a 1× e 4×, com e sem pose anterior, em fundo claro e escuro. Desligue os efeitos para observar a empunhadura. Retorne à velocidade normal e observe a transição entre clipes. Teste o contra-ataque com o inimigo mais perto e o mais longe.
5. Só então expanda o conjunto. Revise novamente com efeitos, câmera, retratos e controles. Compare a captura e a folha nativa. Um movimento de capa pode tornar dois quadros diferentes mesmo com o corpo parado. A leitura do gesto precisa de avaliação visual.

## Verificação executável

Rode npm test em Hub-Lab. O [teste de pixels](../tests/pixel-art.test.js) verifica a guarda de Nara, a orientação da arma, o recorte e a trajetória de retorno no ataque, na técnica, no contra-ataque e no especial. Em outra formação, ajuste os limites do piso e as dimensões do desenho à nova cena. Os critérios de mãos, intenção, continuidade, contraste e peso exigem revisão humana. A verificação de bytes na raiz do kit compara as folhas ao atlas em uso.
