# Histórico do Hub Lab

## 0.6.0 · 29 de dezembro de 2026

- Vigília inclui batalha em turnos, defesa em tempo real, treino, visor de poses e trilha própria.
- O Hub aceita trilha por sessão, retorno de seleção pelo teclado e notificação de pausa ao módulo.

## 0.5.1 · 28 de dezembro de 2026

- O combo de adagas da Iara segue o ritmo da Tesoura do Junco e aceita dois toques antecipados, inclusive durante o impacto.

## 0.5.0 · 28 de dezembro de 2026

- Caçada recebeu parry e contra-ataque, inimigos mais rápidos, indicadores de vida e recarga em pixel art e um banco próprio de 15 efeitos.

## 0.4.1 · 28 de dezembro de 2026

- Iara · Caçada ganhou um novo cão de brasa com trote sincronizado ao piso e mira do arco acompanhando o alvo até a soltura.

## 0.4.0 · 28 de dezembro de 2026

- Novo teste Iara · Caçada com três ondas, dois inimigos e combate com adagas, arco e dash elétrico. O percurso dos sinos permanece no catálogo.

## 0.3.2 · 28 de dezembro de 2026

- Junco mantém os pés no mesmo lugar ao agachar e levantar, com uma ou duas adagas.

## 0.3.1 · 28 de dezembro de 2026

- Junco mantém uma única camada de portais durante a subida e a descida. As copas dos bambus acompanham o cenário sem deslocar o piso.

## 0.3.0 · 28 de dezembro de 2026

- Junco recebe 128 células de movimento, caminhada com C, passadas por distância, pouso variável e giro com centro corrigido.
- [Roteiro do teste e medidas de desvio](docs/junco.md#movimento-03--aplicação-do-estudo-da-iara) para as duas variantes de adaga.

## 0.2.0 · 28 de dezembro de 2026

- EXP-002 Iara com seis animações, seis plataformas, cinco sinos, dois climas e inspeção de trajetória.
- Visor quadro a quadro com comparação das três revisões preservadas.
- [Caderno de decisões de arte e movimento](docs/iara/README.md), projetos Aseprite, exportadores e testes de física, controles virtuais e toque.

## 0.1.0 · 28 de dezembro de 2026

Primeira versão jogável do laboratório da Twin Tails.

- Hub com abertura, catálogo extensível, prévia animada, preferências locais e retorno pela pausa.
- EXP-001 Junco com duas adagas, seis combos, prática guiada, defesa perfeita, esquiva aérea, salto duplo e salto de parede.
- Travessia delimitada com seis setores, sete entradas, plataformas móveis, alvos de treino e recuperação nos marcos.
- Teclado, perfis de controle, remapeamento, toque simultâneo e adaptação a telas em paisagem.
- Laboratório com inspeção de colisões, ajuste de movimento e combate, pausa quadro a quadro e salvamento das preferências.
- Correções de contato do projétil nas velocidades altas, limite superior dos saltos e recuperação de falhas durante a troca de módulos.
- Código de geração de sprites, cenário e efeitos sonoros, testes automatizados e gravação reproduzível pelo GitHub Actions.

### Validação pendente em hardware

Conferir latência e vibração no GameSir físico e testar tela cheia, rotação e áudio em aparelhos reais. O [roteiro de verificação](docs/validacao.md) descreve os passos.
