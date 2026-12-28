# Validar e gravar o Hub Lab

Execute os comandos na raiz do repositório. Para jogar, basta um servidor HTTP. Os pacotes desta página são ferramentas de desenvolvimento.

[Roteiro de Iara com controle](iara/README.md#percurso) · [Testes específicos de Iara](iara/tecnica.md)

## Testes automatizados

Use Node.js 22 com npm e Python 3.12. Um ambiente virtual de Python ajuda a isolar a instalação.

```sh
python3 -m pip install playwright==1.55.0
python3 -m playwright install chromium
npm test
npm run test:stress
npm run test:browser
npm run test:soak
```

No Windows, se o comando for `py`, substitua `python3` por `py` e execute os arquivos Python diretamente. Os testes de navegador usam `CHROME_PATH`, Google Chrome no PATH ou o Chromium do Playwright, nessa ordem. No Linux, use `python3 -m playwright install --with-deps chromium` se faltarem bibliotecas do sistema.

| Roteiro | O que verifica |
| --- | --- |
| `npm test` | Movimento, plataformas, bordas, recarga, queda e recuperação. Verifica os seis combos em dois sentidos, duas situações e nove cadências. Exercita a faixa de velocidades do lançamento, a defesa e uma travessia completa. |
| `npm run test:stress` | Seis simulações reproduzíveis, de parâmetros conservadores a extremos. São 180 mil passos por perfil. A variável `LAB_TICKS` altera essa quantidade por perfil. |
| `python3 tests/browser.py` | Entrada no jogo, menus, controles simulados, remapeamento, desconexão, prática, rotação e multitoque. Grava telas em `reports/`. |
| `python3 tests/catalog.py` | Injeta um segundo experimento só no navegador de teste. Verifica troca, carregamento atrasado, descarte de eventos e recuperação após erro. |
| `python3 tests/soak.py` | Intercala comandos, pausas, seleção de trechos, combos e retornos ao Hub. Por padrão dura 180 segundos. Defina `SOAK_SECONDS` para sessões mais longas. |

A variável `PAD_CYCLES` estende o teste de navegador com partidas totalmente controladas pela Gamepad API simulada. A cada ciclo, os três perfis executam os seis combos em telas de celular e computador. O teste exige que o treino confirme cada sequência e que haja 18 acertos por partida. Ciclos adicionais variam a cadência dos botões. No Linux ou macOS, use `PAD_CYCLES=1 npm run test:browser`. No PowerShell, defina `$env:PAD_CYCLES = "1"` antes do comando npm.

A integração contínua executa um ciclo de controle e roda os três primeiros comandos npm de teste em pushes e pull requests. Consulte os [resultados e imagens](https://github.com/lochesystem/hub-lab/actions/workflows/tests.yml). Para depurar uma regressão, reproduza primeiro com a mesma configuração e a mesma semente.

### Verificação física recomendada

- No GameSir, conecte o controle antes de abrir a página. Pressione um botão, navegue pelo catálogo e inicie o Junco. Confira se o analógico permite andar sem correr, se o direcional não repete confirmações e se LB permite aparar.
- Remapeie um botão, recarregue a página e confira a preferência. Desconecte o controle enquanto corre. O jogo deve pausar. Reconecte e retome.
- Em um celular real, teste dois dedos simultâneos, vire a tela durante um salto e retorne do segundo plano. Confira som, vibração, áreas junto ao recorte da câmera e tela cheia.

O controle virtual reproduz estados da Gamepad API. A identificação do aparelho, o atraso Bluetooth, a vibração e as permissões do sistema dependem do hardware e do navegador. A taxa de quadros do teste prolongado vale apenas para o ambiente medido.

## Gravar gameplay

Instale FFmpeg com H.264 por libx264 e AAC. Para a mixagem, instale também NumPy e SciPy.

```sh
python3 -m pip install numpy scipy
python3 tools/capture.py --check
python3 tools/capture.py
python3 tools/finish.py
```

O primeiro comando de captura verifica a partida local e grava imagens de referência. O segundo registra a página inteira quadro a quadro. A pasta `reports/capture/` recebe `screen.mp4` sem som e `take.json` com origem, revisão, capítulos e eventos de áudio. Mantenha os dois arquivos da mesma execução juntos. O modo de verificação também escreve o JSON. Separe as pastas antes de comparar versões.

O roteiro usa comandos de teclado automatizados e um relógio de 60 quadros por segundo. A travessia passa pelos obstáculos e pelos alvos em uma tomada. O trecho seguinte demonstra a seleção de práticas e as ferramentas do laboratório, incluindo câmera lenta. Os acertos dependem de colisões do jogo. Uma falha de roteiro deve ser investigada antes da edição.

Para usar o site publicado, execute `python3 tools/capture.py --pages` ou abra [Captura do Junco](https://github.com/lochesystem/hub-lab/actions/workflows/capture.yml) e escolha **Run workflow** em `main`. Um commit com `[captura]` na mensagem também ativa a gravação. O fluxo compara os scripts publicados com a cópia do repositório antes de iniciar. Baixe e extraia o artefato `junco-captura` em até quatro dias. Passe a pasta que contém os dois arquivos ao finalizador.

```sh
python3 tools/finish.py caminho/para/junco-captura
```

O finalizador acrescenta a abertura de cinco segundos da Twin Tails, sincroniza os efeitos registrados, mistura ambiente e música e exporta MP4 em 1080p60 e 720p60 com capítulos. O som é remontado a partir dos recursos do jogo. A gravação quadro a quadro demonstra o movimento e não serve para medir desempenho em tempo real.
