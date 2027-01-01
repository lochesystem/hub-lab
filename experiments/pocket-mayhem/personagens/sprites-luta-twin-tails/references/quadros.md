# Atlas e tempo de jogo

Índices inclusivos, a partir de zero, por linha da esquerda para a direita. A raiz é medida desde o canto superior esquerdo da célula. No Canvas, transladar para os pés, aplicar a direção em X e desenhar em (−raizX, −raizY).

| Folha | Grade | Célula | Raiz | Repouso | Corrida | Ar |
|---|---|---|---|---|---|---|
| [Junco](junco.png) | 8 × 15 | 80 × 64 | 40,52 | 0–7 | 8–23 | 24–31 |
| [Aventureiro](adv.png) | 8 × 5 | 80 × 64 | 40,56 | 0–3 | 4–11 | 12–15 |
| [Faísca](fire.png) | 4 × 8 | 64 × 40 | 28,36 | 0–3 | 4–11 | 12–15 |

## Junco · drawRabbit

32–35 esquiva e imagens residuais, 36 guarda, 37 agarrão, 38–39 dano. Tesoura em três toques com 40–55, 56–67 e 68–83. O forte também usa o fechamento em X. 84–99 Passo Fantasma e 100–119 recuperação aérea. Corrida troca a cada 2 ticks e repouso a cada 7. No especial, avança nos ticks 3–9, vira no 10 e pode acertar de 10 a 14. A direção do desenho usa a orientação salva no início do especial.

## Aventureiro · drawHero

16–23 espada, 24–25 esquiva, 26–27 dano e 28–39 invocação. Guarda usa 18. A espada chega ao quadro 20 no primeiro tick ativo. oakTrail inicia um tick antes e escolhe entre 12 desenhos de oakFrame durante 14,4 ticks. O rastro é separado da folha. No especial, remove projéteis nos ticks 6–23 e causa dano nos ticks 8–23.

## Faísca · drawFire

16–19 preparação, 20–27 ataque e saída, 28–31 esquiva e avanço. Guarda usa 16, dano usa 14. O leve salta de 20 para 25 e 26. O especial avança nos ticks 5–9 se houver espaço, com janela de contato de 10 a 14. Corrida troca a cada 4 ticks, repouso a cada 13, assim como o Aventureiro.

## Conferência de tempo

Um tick vale 1/60 s. Contar a idade do golpe a partir de 1. Ataques leves comuns ficam ativos do tick 4 ao 8. No forte, Junco usa 9–13 e os outros dois usam 11–15. Exemplo do primeiro leve do Junco em 12 ticks, com o contato começando em 52.

`43 46 49 | 52 53 54 55 55 | 55 55 55 55`

A faixa de desenhos disponíveis pode ser maior que a sequência amostrada. Conferir os seletores no [jogo de referência](https://github.com/lochesystem/hub-lab/blob/d5cbf6e18581793028361dcf133c890b532d1c29/experiments/pocket-mayhem/index.html).
