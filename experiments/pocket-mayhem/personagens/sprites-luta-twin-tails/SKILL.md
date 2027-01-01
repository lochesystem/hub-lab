---
name: sprites-luta-twin-tails
description: Criar, adaptar ou revisar lutadores 2D em pixel art quadro a quadro no estilo Twin Tails. Usar para spritesheets, golpes, combos, poses, efeitos e integração no Pocket Mayhem ou em jogos de plataforma do Hub Lab.
---

# Lutadores em pixel art

1. Ler [mapa de animações](references/quadros.md). Abrir a folha mais próxima do movimento desejado, [Junco](references/junco.png) para adagas e combo veloz, [Aventureiro](references/adv.png) para espada e invocação ou [Faísca](references/fire.png) para golpes de punho e avanço. Conferir a versão atual do jogo antes de alterar índices.
2. Separar identidade visual e guia de movimento. Anotar proporção da cabeça, altura útil sem VFX, pé de apoio, punhos e pontas das armas. Criar três marcas legíveis em miniatura. Usar referências de terceiros apenas para estudo de ritmo e proporções. Redesenhar contorno, roupa e armas do personagem original.
3. Fixar o pivô no chão. Testar repouso, passada aberta, antecipação, contato e recuperação em silhueta. Dobrar joelho e cotovelo, transferir peso pelo quadril e deixar tecido, cabelo ou orelhas reagirem depois. Desenhar poses intermediárias com agrupamentos de pixels inteiros. Evitar girar o corpo pronto ou interpolar uma imagem achatada.
4. Planejar a cadência a 60 atualizações/s. Marcar preparação, primeiro contato, último acerto e saída. Reservar mais desenhos para mudanças de direção. Em combos, começar o próximo preparo a partir do apoio anterior. Verificar punho e ponta a cada quadro. Testar a leitura sem rastro antes de acrescentar luz e partículas.
5. Exportar PNG transparente, grade regular, mapa de índices e fonte editável. Ligar o seletor de poses ao estado físico. Espelhar em torno da raiz e desativar suavização. Conferir dano em ambos os lados com dois adversários e deduplicar acertos por alvo na mesma janela.
6. Rever quadro a quadro em 1× e 4× e em velocidade de jogo. Corrigir tremor do pé, degraus irregulares, contornos duplicados, banding, pixels soltos e recortes. Verificar pouso, interrupção por dano, retorno ao repouso e transição entre golpes. Registrar o que foi de fato testado.

Consultar [fontes e reprodução](https://github.com/lochesystem/hub-lab/tree/main/experiments/pocket-mayhem/personagens) ao precisar dos geradores ou das referências de origem.
