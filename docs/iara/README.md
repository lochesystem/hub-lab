# Iara · Caderno de movimento e pixel art

[Entrar no cais](https://lochesystem.github.io/hub-lab/?experiment=iara) · [Jogar com o eixo visível](https://lochesystem.github.io/hub-lab/?experiment=iara&debug=1) · [Comparar sprites](https://lochesystem.github.io/hub-lab/experiments/iara/visor.html) · [Física, fontes e testes](tecnica.md)

**EXP-002 · Cais da Vazante · 0.2.0** reúne as seis animações aprovadas para estudo. Use a sala para sentir a resposta ao comando e o visor para investigar por que uma pose funciona. O objetivo é acender os cinco sinos, em qualquer ordem. A sala continua aberta depois do quinto.

![Iara durante o mortal com o rastro do centro e as plataformas do cais](../images/iara.png)

## Consulta rápida

- [Como testar com GameSir, teclado e toque](#percurso)
- [Antes e depois de mãos, braço e tecido](#comparacao)
- [Tentativas, erros e decisões de desenho](#historico)
- [Como revisar um sprite](#desenho)
- [Como construir e revisar cada movimento](#movimento)
- [Combate em estudo e critérios para a próxima revisão](#combate)
- [Referências de estudo](#fontes)

<a id="percurso"></a>
## Percurso de teste

No Hub, entre em **Experimentos**, selecione **Iara** e inicie. Conecte o GameSir, pressione um botão para o navegador reconhecê-lo e confira o perfil no Hub. A tabela usa o perfil Xbox padrão. Se o navegador inverter os botões, selecione o perfil correspondente ou remapeie. No celular, use a tela em paisagem e combine direcional e botões de toque.

| Ação | GameSir · Xbox | Teclado |
| --- | --- | --- |
| Correr | Direcional ou analógico bem inclinado | A / D ou setas |
| Andar | Inclinação leve ou segurar LB ao mover | Shift ao mover |
| Salto simples | A | Espaço |
| Segundo impulso | Soltar e apertar A de novo no ar | Soltar e repetir Espaço |
| Mortal a partir do chão | B | L |
| Descer pela plataforma | ↓ + A | ↓ + Espaço |
| Ver eixo, rastro e pose | X | J |
| Alternar entardecer e temporal | Y | K |
| Zerar percurso | RB | Q |
| Pausa e saída | Start | Esc |

1. **No ponto de partida**, aguarde duas respirações. Veja o braço perto do quadril e o atraso do cabelo. Caminhe até o primeiro sino e volte correndo. Inverta o sentido para verificar a leitura das mãos dos dois lados.
2. **Na primeira escada**, salte em corrida pouco antes do primeiro tablado. Atravesse por baixo na subida e pouse por cima. Experimente descer e subir novamente. O salto simples alcança cada degrau dessa escada.
3. **No vão central**, parta da ponta direita do segundo tablado correndo. Dê o segundo impulso perto do ápice. Repita antecipando o comando para sentir a perda de alcance. Segurar o botão uma vez não deve gastar o segundo salto.
4. **No chão livre**, ative o eixo. Faça um mortal parado e outro correndo. Observe a parábola e o momento em que as pernas abrem. Repita aterrissando em uma plataforma mais alta. O mortal é independente do salto duplo.
5. **Na escada final**, acenda o último sino, troque o clima e repita o percurso ao contrário. Observe se cabelo, luvas e barra continuam legíveis sobre nuvens claras e telhados escuros. Reinicie e confira o contador zerado.

<a id="comparacao"></a>
## Antes e depois dentro do visor

Abra o [visor](https://lochesystem.github.io/hub-lab/experiments/iara/visor.html), pause e selecione uma pose. **Antes** troca a folha mantendo a pose. Clique novamente para voltar. **Sobrepor** mostra o desenho anterior no tempo, útil para detectar saltos de posição. **Fixar centro** remove a viagem pela tela para inspecionar o giro. Desative para conferir a trajetória.

| Animação | Revisão preservada | Onde olhar |
| --- | --- | --- |
| Andar e correr | [Mãos simplificadas](maos.png) | Na extensão do braço, procure a transição entre a braçadeira, o punho e o polegar. Confira também o braço distante. |
| Repouso, salto e duplo | [Braço elevado](braco.png) | Compare o repouso com a preparação e com o fim da aterrissagem. A mão deve voltar à mesma altura de descanso. |
| Mortal | [Tecido rígido](tecido.png) | Fixe o centro e alterne **Antes** na pose 15. Percorra as poses vizinhas para avaliar o atraso da ponta. |

| Antes · barra quase reta | Atual · ponta em curva |
| --- | --- |
| ![Mortal anterior](antes.png) | ![Mortal revisto](depois.png) |

A cintura conduz a roupa. Na entrada, a ponta demora a acompanhar. Durante a volta, a curva muda de direção gradualmente. Na abertura, a ponta ainda viaja enquanto o corpo freia. A bainha da arma encurta em perspectiva quando o corpo se fecha. Esses detalhes precisam sobreviver à reprodução em velocidade normal.

<a id="historico"></a>
## O que deu errado e o que vale repetir

Este é um registro das decisões da equipe nas revisões. Só as três comparações acima têm as folhas anteriores disponíveis aqui. As demais entradas registram observações e critérios para não repetir os erros.

| Etapa | O que vimos | Decisão para os próximos trabalhos |
| --- | --- | --- |
| Junco | A velocidade que ajudava a estudar o golpe deixava a partida lenta. O mortal girava em torno de um ponto atrás do corpo. | Ter controle de pose separado da partida. Testar o giro com o centro fixo e depois com deslocamento. |
| Estudos de Lume | Corrida, ataques e ambiente evoluíram. O pulo ainda parecia uma pose transportada pelo arco. | Dar funções distintas a preparação, extensão, suspensão, queda, contato e recuperação. |
| Primeira Iara | O cenário, o cachorro Sal e a locomoção funcionaram. Uma falha no contorno do cabelo aparecia em movimento. | Congelar no desenho ruim, conferir os vizinhos e rever a sequência nos dois fundos. Guardar o trabalho de cenário sem usá-lo para esconder falhas da personagem. |
| Combate inicial | Cortes para cima e para baixo com a mesma base pareciam variações do mesmo gesto. Um braço desaparecia. | Desenhar a guarda, os apoios, a mão livre e a mudança do tronco antes da espada e dos efeitos. |
| Tentativa com peças em pivôs | O braço esticava e os membros giravam como peças duras. | Recriar as massas e sobreposições nas poses extremas. Conferir encurtamento em perspectiva, ombro, cotovelo e volume da manga. |
| Tentativa em alta definição | Apareceram três braços e mãos invertidas. A resolução extra aumentou o custo de manter o desenho estável. | Versão descartada. Retomar o sprite pequeno e testar quatro silhuetas antes de multiplicar poses. Mais quadros não corrigem anatomia. |
| Retorno à escala pequena | Silhueta e proporções ficaram melhores. Faltava volume e a mão se confundia com a manga. | Manter poucos grupos de cor, separar planos por valor e reservar pixels para a forma da mão. |
| Repouso | O braço esquerdo suspenso oscilava sem motivo e parecia cansativo. | Relaxar o ombro, deixar o cotovelo flexionado e reduzir o arco da mão. A respiração vem do tronco. |
| Mortal revisado | O eixo funcionou, mas a barra acompanhava o quadril como uma placa. | Manter a raiz presa. Distribuir atraso e amortecimento até a ponta. Inspecionar também o fim do giro. |

O cais atual isola locomoção. Sal, o Guardião, golpes e efeitos de combate pertencem aos estudos anteriores. Não fazem parte desta sala.

<a id="desenho"></a>
## Revisão de desenho em três passagens

**1 · Silhueta no tamanho de jogo.** Começar por quatro poses que vendam a ação. Para Iara, manter a leitura de uma figura pequena, na faixa de 40 a 56 pixels de altura em pé. A célula inclui folga para cabelo e roupa. Pintar uma massa única para conferir direção, linha de ação, espaço entre membros e pé de apoio. Marcar qual braço está perto da câmera. Se uma mão some por perspectiva, conferir onde entra e onde reaparece. Contar braços e seguir cada um do ombro ao polegar.

**2 · Pixels ampliados em escala inteira.** Trabalhar sem suavização. Partir de uma paleta curta, como as 16 cores dos estudos, e incluir uma cor nova quando separar planos ou materiais. Usar sombra comum para unir volumes, reduzir contraste no membro distante, reservar luz para o plano próximo e manter a direção da luz. Uma borda iluminada na manga, uma quebra no punho e um pequeno bloco de polegar podem resolver a leitura sem desenhar cinco dedos.

| Defeito | Como reconhecer | Correção |
| --- | --- | --- |
| Doubles | O canto de uma diagonal ganha um pixel que engrossa a linha sem necessidade. | Retirar o cotovelo extra e rever a espessura. Preservar espessamento intencional na sombra. |
| Degraus irregulares | Uma reta tem um passo fora do ritmo ou uma curva muda de inclinação e volta sem motivo. | Regularizar os passos da reta. Nas curvas, encurtar ou alongar os trechos gradualmente. |
| Banding | Luz e sombra repetem os mesmos degraus do contorno como faixas coladas. | Desenhar a sombra pela forma do volume e quebrar paralelas acidentais. |
| Ruído | Pontos isolados piscam sem representar material ou detalhe. | Agrupar pixels. Preservar brilhos intencionais e acompanhar sua trajetória. |
| Contorno aberto | O fundo invade a massa do cabelo ou a ponta parece cortada. | Conferir os quatro vizinhos da massa exposta e a margem da célula. Rever à mão as diagonais para evitar borda grossa. |

**3 · Em movimento.** Alternar quadro anterior e seguinte, reproduzir em escala nativa e depois no jogo. Examinar a emenda do ciclo, os dois sentidos, as paradas e as trocas entre ações. Um pixel que funciona parado pode cintilar em sequência. Corrigir a massa que o produz antes de acrescentar intermediários.

<a id="movimento"></a>
## Como construir cada ação

- **Repouso.** Manter os pés plantados. Variar tórax e cabeça discretamente. Cabelo e tecido chegam depois. A última pose deve conduzir à primeira sem pausa duplicada.
- **Andar.** Marcar contato, absorção do peso, passagem e subida em cada metade. Manter ao menos um apoio. No contato, acompanhar o pé contra uma marca do piso para detectar deslizamento.
- **Correr.** Inclinar o tronco, comprimir o apoio e separar o instante de voo. Acelerar a caminhada sozinha produz passos curtos. Conferir braços em oposição às pernas e a mão distante no cruzamento.
- **Saltar.** Baixar quadril antes do impulso, estender a perna que empurra, recolher em voo, preparar os pés na descida e absorver o impacto. A altura vem da física. A pose expressa o esforço.
- **Duplo.** Criar um segundo acento legível. Recolher, estender e abrir de novo. A velocidade vertical muda no comando sem teletransportar o centro. Conferir entradas cedo, no ápice e tarde.
- **Mortal.** Agrupar ao acelerar, abrir antes do chão e deixar a roupa terminar depois. O centro não deve descrever uma segunda órbita dentro da parábola. A cabeça e os pés podem viajar bastante ao redor dele.

Começar com 8 a 16 desenhos e expandir para 24 ou 32 quando a mudança de direção, o giro ou a recuperação perderem clareza. Um desenho sustentado pode dar peso. Intermediários igualmente espaçados em toda a ação tendem a apagar aceleração e impacto. A aprovação final acontece em tempo real.

<a id="combate"></a>
## Próxima etapa de combate · proposta para testar

Desenhar a guarda em três quartos, com base larga, joelhos soltos, uma mão conduzindo a arma e outra fazendo contrapeso. Usar as referências realistas para entender os apoios. Preservar as proporções do sprite.

Testar uma estocada com avanço e encurtamento em perspectiva, um corte horizontal com transferência lateral de peso e uma varredura baixa com mudança de altura. Para cada golpe, comparar guarda, antecipação, contato e recuperação em silhueta. Variar alcance, pé de apoio, orientação do peito e saída. Só depois incluir o arco da lâmina, um quadro de arrasto se necessário e faíscas no contato. Desligar os efeitos para verificar se a direção continua evidente.

### Registro para cada nova revisão

- [ ] Guardar a folha anterior, a ação, a pose e o comando que reproduz o problema.
- [ ] Descrever o sintoma, a hipótese e uma mudança isolada.
- [ ] Conferir anatomia, volumes, contorno, mãos, colisão com as margens e direção da luz.
- [ ] Rever o movimento nos dois sentidos, em dois fundos e sem efeitos.
- [ ] Testar entrada, cancelamento permitido, pouso e volta ao repouso no controle.
- [ ] Registrar o resultado em velocidade normal, o que foi descartado e o teste que deve permanecer.

<a id="fontes"></a>
## Referências e limites do estudo

- [Tutorial de pixel art no Clip Studio TIPS](https://tips.clip-studio.com/pt-br/articles/5360) e exemplos visuais de diagonais, curvas e limpeza de pixels fornecidos durante as revisões.
- **Character Design Workflow Sheet** para a construção e comparação de silhuetas. **Run & Walk Cycles**, parte 1, por volta de 17min30, para retomar os ciclos.
- **12 Principles**, parte 3 perto de 9min e parte 4 perto de 5min30, para rever timing e movimento secundário. **Complex Attack**, parte 1 próximo de 41min, e **Heavy Attacks**, parte 1 próximo de 11min, para preparar os testes de golpes.

As marcações são pistas de consulta a partir dos estudos com transcrições automáticas e exemplos selecionados. Não equivalem a uma revisão visual integral das aulas. Os valores do jogo e as decisões sobre Iara são próprios deste protótipo. O material privado dos cursos fica fora do repositório.
