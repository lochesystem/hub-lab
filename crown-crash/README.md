# Crown Crash · Laboratório 01

[Entrar no Cânion da Ferrugem](https://lochesystem.github.io/hub-lab/crown-crash/)

Pilote o Nomad ou o Titan. Destrua caixas, barreiras e barris. Os alvos voltam após 14 segundos. O rival persegue e tenta bater. O botão Rival permite treinar sozinho. Cada alvo vale um ponto e cada destruição do rival vale cinco.

- GameSir em modo padrão de navegador. Analógico esquerdo dirige, RT acelera, LT freia e engata a ré, B aciona o freio de mão, A usa nitro, Y alterna a câmera, L3 repõe e Start volta à garagem.
- Quest 3. No navegador do headset, entre sentado em VR. Gatilhos Touch aceleram e freiam, analógico esquerdo dirige, A e B controlam nitro e derrapagem. X centraliza e Y repõe. Com GameSir, Start centraliza. A faixa amarela do painel mostra o nitro e a verde indica integridade.
- Celular em paisagem. Quando o controle é detectado, os botões virtuais somem. Pressione um botão no controle se o navegador ainda não o reconheceu.
- PC. WASD, Shift, Espaço, C, Q, R e Esc. Arraste para girar a câmera.

Protótipo local em Three.js e JoltPhysics.js. Modelos do Blender com materiais metálicos e texturas WebP. Peças soltas são visuais. O modo de disputa online pela coroa ainda não faz parte desta versão.

## 0.2.0 · Arena ao vivo

A metralhadora é permanente. Atire com RB, F, clique esquerdo, TIRO ou o botão de aperto direito do Touch. A caixa azul substitui a carga especial por três mísseis ou quatro minas. Dispare com LB, E, clique direito, o botão do item ou o aperto esquerdo do Touch. Os mísseis perseguem o rival se ele estiver à frente. As minas ficam atrás do veículo.

Os dois telões mostram a mesma câmera aérea, sem interface. No modo tela, pressione G ou Drone para gravar sem áudio, depois Parar e Salvar vídeo. O arquivo é gerado localmente pelo navegador, sem usar câmera ou microfone. O botão depende de MediaRecorder e captureStream. Guarde o vídeo antes de fazer outra gravação.
