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
