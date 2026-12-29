# Vigília · Nara e o Cervo · 0.5.0

O duelo é o único modo jogável desta versão. A cópia de trabalho do Hub conserva código e testes do protótipo de grupo para comparação. A textura, o visor e as folhas contêm só Nara e o Cervo.

Abra [o duelo](https://lochesystem.github.io/hub-lab/?experiment=vigilia) ou rode npm start na raiz do projeto e acesse http://localhost:8080/?experiment=vigilia. A oficina abre em http://localhost:8080/experiments/vigilia/visor.html. Na oficina, escolha Nara, Voltar e a velocidade ¼. Ative Pose anterior e Pivô para comparar os apoios.

## Comandos

| Ação | Controle padrão | Teclado |
|---|---|---|
| Escolher | Direcional | Setas |
| Confirmar e marcar ritmo | A | Enter ou Espaço |
| Cancelar | B | Backspace |
| Esquiva | B | K |
| Aparo | RB | J |
| Opções de treino | Y | Q |
| Pausa | Start | Esc |

No celular, toque no comando e confirme o alvo. Há duas áreas grandes de defesa durante o turno do Cervo. Para o contra-ataque, apare todos os contatos de uma série.

O ataque normal dá 1 PA e marca o Cervo. Fio de sal custa 2 PA, consome a marca e passa de 72 a 118 de dano antes do bônus de ritmo. Guardar recupera 1 PA e reduz o dano do próximo turno inimigo. Nara começa com duas pétalas. Técnicas e séries inteiras de aparos completam as seis necessárias para Linha de Maré.

## Arte e movimento

A fonte de Nara está em experiments/vigilia/nara.js, com poses e apoios em mini.js. O rosto tem três vistas. A guarda usa uma grade nativa de até 39 pixels de altura. A resolução da célula inclui a arma e o espaço de deslocamento. O retorno tem quatro quadros de virada, dezesseis de passada e quatro de freada. A trajetória de 128 unidades usa a fase central. O cabelo acompanha o giro. Não há capa na nova roupa.

O pacote traz 18 folhas RGBA com oito colunas e 512 quadros. Para Nara, as células são de 96 × 72 px e o chão fica em (52, 62). Para o Cervo, 192 × 128 px e (96, 116). Há desenhos de pixel, poses-chave e interpolação. Nem todos os quadros foram desenhados à mão.

Os PNGs em Folhas são editáveis. O jogo lê sprites.webp e atlas.json. A edição isolada de uma folha não atualiza o jogo. Para reconstruir a textura depois de alterar as fontes JS, abra o visor via HTTP e execute no console do navegador.

```js
const {pack} = await import('./pack.js')
const {png,index} = pack()
for (const [name,src] of [['sprites.png','data:image/png;base64,'+png],['atlas.json','data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(index))]]) {
 const a = document.createElement('a')
 a.href=src
 a.download=name
 a.click()
}
```

Converta o PNG para WebP sem perdas e substitua a textura e o índice juntos. Exporte de novo as folhas correspondentes na oficina. Para comparar folhas e textura, instale sharp na raiz do pacote com npm install --no-save sharp e rode node conferir.cjs. Em Hub-Lab rode npm test. O teste de navegador requer Python, Playwright e CHROME_PATH apontando para Chromium.

## Revisão de espada

A coreografia está em experiments/vigilia/cortes.js. As chaves descrevem quadril, gola, mão, ângulo da espada, pés e braço de equilíbrio. A tabela scores relaciona milissegundos simulados com os quadros de contato da lâmina. A oficina exibe os quadros uniformemente para inspeção. A batalha varia o tempo de cada trecho e inclui pequenas pausas de impacto.

| Ação | Quadros | Contatos desde o início da ação em ms |
|---|---:|---|
| Atacar | 24 | 825 |
| Contra-ataque | 24 | 580 |
| Fio de sal | 48 | 730, 900 e 1090 |
| Linha de Maré | 64 | 760, 1160, 1840 e 2320 |

Em Fio de sal, o primeiro corte desce, o segundo sobe e o terceiro varre a altura da cintura. A marca e o bônus dos dois comandos de ritmo entram no cálculo do total. As duas primeiras parcelas usam 26% e 30% do dano base da técnica com ou sem marca. O último contato entrega o saldo. Linha de Maré distribui 168 pontos em 27, 30, 37 e 74. Um inimigo derrotado deixa de receber contatos.

Os testes de tests/pixel-art.test.js cobrem a distribuição do dano a 30, 60 e 120 Hz, além dos apoios, da volta e dos limites da folha. Para conferir o arco no visor, escolha Nara e Técnica. Avance manualmente pelos quadros 6–12, 16–22 e 25–34. Os GIFs e o vídeo de referência não integram este pacote.

## Ensaio da katana

[Ensaio de iai](https://lochesystem.github.io/hub-lab/?experiment=vigilia&ensaio=iai) abre a prática separada. Pule a entrada, selecione Especial e confirme o alvo. O menu de treino restaura os PV do Cervo e as pétalas de Nara a cada repetição. O duelo normal começa com duas pétalas.

A pose de saque e o mortal estão em iai.js. A trajetória, câmera, cenário noturno, ecos e rastros usam mare.js. Os 64 quadros de Especial mostram as poses da protagonista. A oficina isola o sprite e omite efeitos da arena. Após o último impacto a Nara pousa e usa a animação de volta, com 24 quadros adicionais.
