# Junco · Guia do treino

## Primeiros passos

Na tela do experimento, escolha **Iniciar experimento**. Pressione o analógico parcialmente para andar ou incline até o fim para correr. Experimente soltar o salto cedo e depois segurá-lo. Há um salto adicional no ar. Para trocar de parede, mantenha a direção contra a superfície e aperte salto. O impulso é para o lado oposto. Retome a direção desejada ainda no ar.

As bordas claras identificam plataformas que podem ser atravessadas de baixo para cima. As móveis têm bordas verdes e pontos que indicam o percurso. Use baixo e salto para descer. Cair na água devolve o Junco ao último marco. Os marcos também consideram saltos que atravessam a placa antes do pouso.

**Pausa → Escolher trecho** abre sete entradas para seis setores. Defesa e parry é um acesso dentro do pátio de treino. Os números nas placas identificam o setor.

| Entrada | Exercício |
| --- | --- |
| Pátio de entrada | Testar aceleração, freio, agachamento e altura do salto. |
| Caminho do vento | Combinar deslocamento rápido e esquiva aérea. |
| Pedras suspensas | Sair das plataformas móveis e cair de volta sobre elas. |
| Poço dos bambus | Escalar usando caixa, passarelas, impulso na parede e salto duplo. |
| Pátio de treino | Treinar em alvos no chão, em altura, em movimento e suspenso. |
| Defesa e parry | Romper o escudo, observar o aviso da sentinela e aparar. |
| Campo livre | Repetir golpes em um alvo isolado e praticar mudanças de lado. |

## Ritmo do combate

A animação de demonstração enfatiza a leitura das poses. Na partida, o primeiro toque já inicia o golpe. As entradas seguintes determinam o caminho. Soltar a sequência após o primeiro corte devolve o controle ao jogador. Um toque adicional pode entrar durante o movimento ou até 180 ms depois de uma etapa intermediária.

![Menu de sequências com prévia animada](images/combos.webp)

A duração abaixo cobre as etapas contínuas no perfil padrão. Pausas de impacto, espera entre comandos e a abertura especial após a defesa alteram o tempo observado.

| Sequência | Teclado | Duração base | Propriedade |
| --- | --- | --- | --- |
| XXX | JJJ | 0,75 s | Fecho cruzado com as duas lâminas |
| XXY | JJK | 0,82 s | Varredura baixa e lançamento |
| XYX | JKJ | 1,05 s | Ascensão, ataque no ar e mergulho |
| XYY | JKK | 0,99 s | Mudança de lado e corte reverso |
| YXX | KJJ | 0,88 s | Projétil físico, avanço e retorno |
| YYY | KKK | 1,16 s | Giro e estocada dupla com bônus após defesa perfeita |

Na lista, selecionar o nome coloca o Junco na distância de treino. As letras acendem conforme os comandos são aceitos. **Sequência completa** exige os três contatos. Se faltar um, reposicione-se ou use **Repetir**. R e Select também repetem o exercício. O botão × dispensa o guia. Para treinar livremente com o controle, use **Pausa → Sair do treino guiado**.

Os golpes só causam dano quando a área ativa encontra o alvo. O retorno da adaga é calculado a partir do caminho percorrido, inclusive entre dois passos da simulação. Em curta distância o Junco abre espaço com os pés. Depois do contato leve ou no fim do forte, é possível cancelar com salto ou esquiva. O finalizador tem recuperação própria.

## Defesa perfeita

Aproxime-se da sentinela no final do pátio. A faixa vermelha mostra o alcance e a linha clara indica a preparação. Aperte LB ou Shift pouco antes de a faixa encher. A janela inicial da defesa dura 145 ms. Mantê-la pressionada bloqueia. Solte e inicie YYY enquanto o brilho estiver ativo para aproveitar a resposta reforçada. O bloqueio comum empurra o Junco para trás. Ao perder os cinco corações, o personagem retorna ao marco.

## GameSir

1. Conecte o controle ao aparelho e pressione um botão com a página em foco. A conexão pode usar USB ou Bluetooth, conforme o modelo e o sistema.
2. Abra **Controles → Configurar GameSir**. O painel informa o identificador recebido, o mapeamento declarado, os botões ativos e até quatro eixos.
3. Comece por Xbox quando o sistema expuser o padrão convencional. Se os botões de face estiverem trocados, experimente Switch. Android é uma alternativa para layouts não padronizados. Escolha pelo resultado observado no painel.
4. Selecione uma ação e pressione o botão correspondente no aparelho. O Hub permuta as atribuições em conflito. O direcional permanece reservado. Mudar o perfil limpa as remarcações anteriores.
5. Em **Configurações**, ajuste a zona morta se o analógico deslocar o personagem sozinho. A vibração depende do atuador exposto pelo navegador.

| Ação | Xbox | Switch | Android |
| --- | ---: | ---: | ---: |
| Saltar / esquivar | 0 / 1 | 1 / 0 | 0 / 1 |
| Leve / forte | 2 / 3 | 3 / 2 | 3 / 4 |
| Defesa / mira | 4 / 5 | 4 / 5 | 6 / 7 |
| Reposicionar / pausa | 8 / 9 | 8 / 9 | 10 / 11 |

Os números são índices da Gamepad API, a partir de zero. Os símbolos nas sequências seguem a convenção de ações X e Y. Se o aparelho remapear as letras, use o botão atribuído à ação leve ou forte.

## Ferramentas

Pressione F2 ou use **Pausa → Ferramentas de laboratório**. O [atalho de depuração](https://lochesystem.github.io/hub-lab/?experiment=junco&debug=1) ativa os indicadores na entrada.

- Verde representa o ataque, vermelho o corpo do Junco, amarelo os alvos e ciano o cenário.
- A velocidade global pode ser 25%, 50%, 75%, 100% ou 150%. **Congelar tempo** permite avançar com ponto ou X. Espaço ou A retoma. No toque, **Avançar quadro** avança um quadro e retorna à arena congelada.
- Física e combate oferece os perfis Padrão, Ágil, Precisão e Flutuante. Há ajustes de corrida, gravidade, salto, velocidade e duração da esquiva, recarga, ataques, animação, pausa de impacto e tremor.
- O padrão usa corrida de 185 px/s, gravidade de 1.050 px/s², salto de 340 px/s e esquiva de 480 px/s por 140 ms. O salto antecipado dura 120 ms. É possível iniciar o salto até 100 ms após sair da borda.
- As mudanças valem durante a sessão. **Salvar ajustes** grava os parâmetros no navegador. **Restaurar padrões** também grava a restauração. Os recursos de treino incluem invulnerabilidade, esquivas ilimitadas e reposição dos bonecos.

## Movimento 0.3 · aplicação do estudo da Iara

[Jogar](https://lochesystem.github.io/hub-lab/?experiment=junco) · [Inspecionar o eixo](https://lochesystem.github.io/hub-lab/?experiment=junco&debug=1) · [Caderno de Iara](iara/README.md) · [Gerador](../tools/atlas/movement.py)

O coelho mantém o alcance dos saltos, o controle de altura ao soltar o botão, a esquiva no B e o salto na parede. O segundo toque em A dispara o mortal. O corpo de Junco é menor e as orelhas têm peso visual alto. Por isso usamos poses próprias e preservamos a posição das mãos quando uma adaga está fora do corpo.

| Ação | Índices no jogo | O que verificar |
| --- | --- | --- |
| Repouso | 615–630 | Respiração, piscada e mudança de inclinação das orelhas com os pés parados. |
| Caminhada | 631–646 | Use pouca inclinação ou segure C com a direção no teclado. Observe cada pé contra o piso. |
| Corrida | 647–662 | Passe de andar a correr. Os contatos ocorrem nas fases 0 e 8 dos dois ciclos. |
| Impulso, ápice e queda | 663–686 | Compare salto curto e longo. O primeiro quadro expressa compressão e a física reage no mesmo instante. |
| Aterrissagem | 687–694 | Pare e deixe o corpo recuperar. Depois pouse correndo ou salte de novo imediatamente. |
| Salto duplo com mortal | 695–718 | Salte parado e repita A perto do ápice. Inverta a direção durante o giro. A trajetória pode mudar sem espelhar a pose no meio da volta. |
| Frenagem e virada | 719–734 | Solte a direção em alta velocidade e compare com uma inversão direta. São oito poses por ação. |
| Parede | 735–742 | Deslize, saia com um impulso e confira se o giro anterior foi encerrado. |

### Diagnóstico e regressão

A corrida antiga usava tempo acumulado multiplicado pela velocidade instantânea. Ao desacelerar, essa conta podia voltar a uma pose anterior. Agora a fase avança pelo deslocamento horizontal efetivo, descontando o transporte pela plataforma. Na velocidade padrão da animação, cada pixel avança uma pose ao andar e cada três pixels avançam uma pose ao correr. A passada continua na troca de marcha.

O mortal antigo usava a origem padrão de −24 px para a pose e girava ao redor de x = 0. A nova sequência estima um centro com pesos para tronco, quadril, cabeça, braços e pernas. O agrupamento fecha no meio do giro e abre antes do pouso. O lenço usa orientações anteriores para atrasar a ponta. Os cabos e as pontas das adagas passam pela mesma transformação do sprite. O jogador pode interromper a volta com esquiva, defesa ou ataque.

A cruz amarela com as estatísticas ligadas marca o eixo de referência durante o mortal. O [teste de silhueta](../tools/atlas/check_movement.py) calcula outra medida independente. Ele encontra a média das coordenadas dos pixels opacos em cada célula e registra a maior distância ao ponto fixo (0, −15) relativo aos pés. O lenço e as armas também contam. Essa métrica detecta órbitas indesejadas e não mede o centro anatômico real.

| Folha | Mortal original | Mortal 0.3 |
| --- | ---: | ---: |
| Duas adagas | 22,76 px | 5,53 px |
| Uma adaga | 23,54 px | 5,77 px |

Para repetir, execute na raiz com Pillow, NumPy e Node.js instalados.

```sh
python3 tools/atlas/check_movement.py
node --test tests/motion.test.js
npm test
npm run test:stress
```

O teste de silhueta exige desvio abaixo de 7 px e de um terço do original. Também confere margens e pontos de pega. O teste de movimento verifica a ordem das 24 poses em voo livre. Um contato antecipado ou o cancelamento por outra ação pode encurtar a sequência. Complete a revisão visual em velocidade real nos dois sentidos, com as duas variantes de adaga.
