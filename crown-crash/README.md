# Crown Crash · Laboratório 01

[Entrar no Cânion da Ferrugem](https://lochesystem.github.io/hub-lab/crown-crash/)

Pilote o Nomad ou o Titan. Destrua caixas, barreiras e barris. Os alvos voltam após 14 segundos. O rival persegue e tenta bater. O botão Rival permite treinar sozinho. Cada alvo vale um ponto e cada destruição do rival vale cinco.

- GameSir em modo padrão de navegador. Analógico esquerdo dirige, RT acelera, LT freia e engata a ré, B aciona o freio de mão, A usa nitro, Y alterna a câmera, L3 repõe e Start volta à garagem.
- Quest 3. No navegador do headset, entre sentado em VR. Gatilhos Touch aceleram e freiam, analógico esquerdo dirige, A e B controlam nitro e derrapagem. X centraliza e Y repõe. Com GameSir, Start centraliza. A faixa amarela do painel mostra o nitro e a verde indica integridade.
- Celular em paisagem. Quando o controle é detectado, os botões virtuais somem. Pressione um botão no controle se o navegador ainda não o reconheceu.
- PC. WASD, Shift, Espaço, C, Q, R e Esc. Arraste para girar a câmera.

Protótipo local em Three.js e JoltPhysics.js. Modelos do Blender com materiais metálicos e texturas WebP. Peças soltas são visuais. O modo de disputa online pela coroa ainda não faz parte desta versão.

## 0.2.0 · Arena ao vivo

A metralhadora é permanente. Atire com RB, F, clique esquerdo, TIRO ou o clique no analógico direito do Touch. A caixa azul substitui a carga especial por três mísseis ou quatro minas. Dispare com LB, E, clique direito, o botão do item ou o clique no analógico esquerdo do Touch. Os mísseis perseguem o rival se ele estiver à frente. As minas ficam atrás do veículo.

Os dois telões mostram a mesma câmera aérea, sem interface. No modo tela, pressione G ou Drone para gravar sem áudio, depois Parar e Salvar vídeo. O arquivo é gerado localmente pelo navegador, sem usar câmera ou microfone. O botão depende de MediaRecorder e captureStream. Guarde o vídeo antes de fazer outra gravação.

## 0.2.2 · Piloto e volante

Entre sentado e centralize com X. Aproxime uma ou duas mãos do aro. A pulseira acende em âmbar quando você pode pegar o volante. Mantenha o botão lateral do Touch pressionado para prender a luva e gire o controle em torno do centro do volante. A pulseira fica verde. Solte para trocar a posição da mão. Soltar as duas devolve a direção ao analógico. Com o GameSir, as mãos acompanham o volante automaticamente.

As cabines compartilham a estrutura e têm acabamentos próprios. O painel mostra velocidade, marcha, rotação, arma, nitro e integridade. Em baixa velocidade, a suspensão e os limites de subida e rotação reduzem os saltos em impactos. O nitro precisa de duas rodas apoiadas.

## 0.2.6 · Estabilidade e gravação

Nomad com 1.390 kg e Titan com 3.200 kg. O colisor do Titan desce até a altura do para-choque do buggy. A suspensão, a inércia, o centro de massa e o controle de rolagem reduzem os impulsos e giros nas batidas. O nitro empurra um pouco menos e os saltos têm queda mais rápida.

No modo tela, o botão Drone ou a tecla G ativa a renderização em 1280 × 720 em dispositivos com ponteiro grosso (como celulares) e 1920 × 1080 nos demais. A meta é 30 fps, com 7,5 e 14 Mb/s respectivamente. A taxa efetiva depende do navegador e do desempenho. A gravação continua sem áudio. Fora da gravação, os telões voltam à resolução econômica.

## 0.2.7 · Materiais e luz da arena

Modelos do Blender com mapas PBR, novas sombras de contato, iluminação de ambiente do deserto e qualidade dinâmica. Use F3 ou abra [o jogo com medidor](https://lochesystem.github.io/hub-lab/crown-crash/?v=027&stats) em tela. Consulte a [auditoria de renderização](RENDER.md) para as medições e os limites dos testes.

## 0.2.8 · Cânion da Ferrugem

480 m de diâmetro. O domo hexagonal fica alaranjado ao se aproximar, com aviso de distância no cockpit e na tela. O primeiro contato destrói o veículo, que retorna após dois segundos. Há seis rampas com corredor de pouso, 28 caixas de armas, 17 formações de arenito e oito depósitos de combustível. O modo atual continua sendo o laboratório com rival local. Veja o [plano de carros e fases](GARAGEM.md).
