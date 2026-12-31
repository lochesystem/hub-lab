# Crown Crash 0.2.7 | Renderização da arena

A meta é entregar um quadro a cada 16,67 ms em tela a 60 Hz. Para o Quest, o prazo depende da frequência da sessão XR. O teste local usou Chromium e SwiftShader em CPU. Ele valida a imagem, a execução dos shaders e os comandos enviados. Não demonstra 60 FPS em uma GPU física.

## Comparação com a versão 0.2.6

Quatro câmeras fixas, 1040 × 585, Nomad, rival desligado, sem gravação. O teste usa renderer.info.render de uma renderização da câmera principal com atualização das sombras forçada. Os telões mantêm sua última imagem. A contagem inclui o passe de sombras, mas exclui o passe adicional do drone. Os números são do quadro inteiro, não de um objeto isolado.

| Vista | Chamadas antes → depois | Triângulos antes → depois |
|---|---:|---:|
| Barril e caixote | 157 → 92 | 172.400 → 132.466 |
| Suprimentos e pórtico | 168 → 94 | 172.706 → 132.480 |
| Atrás do buggy | 257 → 138 | 207.362 → 166.888 |
| Rampa | 150 → 103 | 173.324 → 134.106 |

Na vista de pilotagem, foram 46,3% menos chamadas e 19,5% menos triângulos. O número de texturas registradas passou de 18 para 20, o de geometrias de 87 para 90 e o de programas de shader de 33 para 40. Isso aumenta pressão de memória e pode causar pausas na primeira compilação. Os custos abaixo são estimativas qualitativas por recurso. O ensaio comparou as versões completas e não isolou milissegundos de cada parâmetro.

## 1. Sol, ambiente e luzes da pista

| Ajuste | Efeito e custo |
|---|---|
| Sol de #ffdbac / 3,52 para #ffdfb8 / 3,10 | Reduz estouro no metal. Mesma luz direcional com sombras. A direção do disco solar agora coincide com o vetor da luz (−44, 33, 19). A mudança de cor e intensidade não acrescenta passes. |
| Hemisférica de 0,74 para 0,52, céu #c6dcff e chão #e6945c. Recorte frio de 0,82 para 0,38 | Recupera contraste nas faces voltadas para baixo. Duas luzes de preenchimento existentes, sem novas sombras. |
| IBL de 0,37 para 0,61 e filtragem PMREM de 0,020 para 0,035 | O céu procedural com valores HDR e o solo ocre substituem a sala de estúdio. O mapa de reflexos é calculado uma vez na carga. A filtragem suaviza brilhos e exige memória para os níveis de rugosidade. A pintura dos carros mantém intensidade própria de 0,72. |
| Seis luminárias no pórtico, emissão 3,1 e rugosidade 0,29. Luzes de barricada e fitas ciano nas caixas | Lentes agrupadas por material. Manchas de luz aditivas com opacidade 0,19 no pórtico e 0,64 nos suprimentos. As manchas aumentam a sobreposição de pixels, mas dispensam luzes pontuais com sombras para cada objeto. A iluminação local é simulada e não afeta dinamicamente os carros. |

## 2. Sombras e contato

| Ajuste | Efeito e custo |
|---|---|
| PCF suave mantido em 1024² no celular e 2048² no PC. Meia largura da câmera solar de 25 para 22 m na pilotagem | Melhora o detalhe próximo sem aumentar o mapa. Perde 3 m de cobertura em cada borda. A garagem continua em 8 m. |
| normalBias de 0,021 para 0,028 e bias de −0,00025 para −0,00014 | Ajuste entre manchas e afastamento da sombra. Não acrescenta amostras. |
| Contato com opacidade 0,83. Até 128 planos agrupados, com inclinação calculada pelo terreno | Aproximação local de oclusão sob bases, pés e caixas. Sai junto com o objeto destruído ou coletado. Dispensa SSAO de quadro inteiro e não calcula oclusão entre todas as superfícies. Custo de transparência e consultas de altura na CPU. |
| Sombra das rodas pela borracha principal. Molas, braços de suspensão e agaves sem projeção própria | Reduz geometria enviada à luz. Os detalhes continuam visíveis no passe de cor. A silhueta de sombra perde pequenos recortes. |

## 3. Blender, materiais e geometria

track.blend inclui caixa, tambor, barreira, suprimentos, piso de rampa e proteção do pórtico. A física usa as superfícies anteriores. Duas caixas foram deslocadas 34 e 50 cm para evitar interseções. A posição usada nos impactos acompanha o modelo.

O arquivo track.glb ocupa 1.054.176 bytes. Um atlas de 1536 × 768 com oito regiões reúne mapas de cor, normal tangente e rugosidade/metalização. As texturas usam WebP com qualidade 89. A compressão reduz transferência, mas a memória decodificada depende do navegador. Três mapas RGBA8 desse tamanho com mipmaps consumiriam cerca de 18 MiB. A normal tem escala 0,8 e a cor usa anisotropia 4. Superfícies inclinadas ficam mais legíveis, com mais leituras de textura.

| Região | Rugosidade base | Metalização base |
|---|---:|---:|
| Madeira | 0,84 | 0 |
| Chapa escura | 0,51 | 0,71 |
| Faixa de perigo | 0,48 | 0,37 |
| Aço escovado | 0,34 | 0,85 |
| Tambor pintado | 0,48 | 0,41 |
| Caixa azul | 0,41 | 0,44 |
| Faixa da barreira | 0,66 | 0,17 |
| Piso antiderrapante | 0,61 | 0,56 |

A textura modula a rugosidade entre 0,25 e 0,96. Os valores mudam o formato do reflexo e não a contagem de passes. Rodas, suspensão, objetos repetidos, ícones e revestimentos das rampas compartilham chamadas por instância. Há atualizações de matrizes na CPU. Depois de 49 m em alta ou 34 m nos níveis reduzidos e no XR, caixas, tambores e barreiras usam silhuetas simples. Detalhes e ícones reaparecem ao se aproximar.

## 4. Atmosfera, ACES e estabilidade

| Ajuste | Efeito e custo |
|---|---|
| Névoa de #ffc68a / 0,0067 para #ffcb9c / 0,0062 | A densidade combina uma parcela constante de 48% com 52% de uma camada exponencial de altura, decaimento de 0,052 por metro. A integração é aproximada por vértice. O custo vem de exponenciais e interpolação. Não há marcha de raios, feixes com sombras ou passes extras por olho. |
| ACES Filmic mantido. Exposição de 0,96 para 1,02 | O mapeamento de tons continua no shader de saída. Sem compositor adicional, bloom, profundidade de campo ou desfoque na cabine. |
| Limite de densidade de pixels de 1,70 para 1,50 no PC e de 1,25 para 1,20 no celular | Reduz preenchimento em telas densas. O limite só atua quando a densidade do dispositivo é maior. |
| Alta, média e leve em 100%, 85% e 70% da resolução linear limitada | Média e leve desenham cerca de 72% e 49% dos pixels da imagem principal em tela. XR conserva a resolução fornecida pelo headset. Sombras a cada 1, 2 ou 3 quadros, no XR a cada 2 ou 3. Atualizações espaçadas podem gerar atraso visual. |
| Telões em 15, 8 ou 5 Hz no PC e 10, 8 ou 5 Hz no celular | Reduz as renderizações extras. Em XR mantém 7 Hz. Gravar preserva a meta de 30 fps, 720p ou 1080p, e pode reduzir a fluidez. |
| Ajuste a cada janela de pelo menos 1,2 s | Duas janelas abaixo de 55 FPS reduzem um nível. Oito a partir de 59 FPS recuperam um nível. Histerese evita trocas constantes. O passo de física permanece em 1/60 s. |

## Como verificar no aparelho

Abra [a versão com medidor](https://lochesystem.github.io/hub-lab/crown-crash/?v=027&stats) ou use F3 no PC. O medidor em tela inclui as chamadas do drone quando ele renderiza. A consulta assíncrona de GPU é opcional, a cada 12 quadros quando disponível. O traço indica consulta indisponível ou ainda sem resultado. O tempo pode excluir a composição do navegador e a codificação de vídeo. O painel HTML não aparece dentro do headset.

Para reproduzir as imagens, use audit.mjs com CHROMIUM, NAME e URL apontando para a build local com ?fixed. Para avaliar estabilidade, rode o mesmo percurso por três minutos com e sem rival e depois com o drone gravando. Compare tempo de quadro, aquecimento e quedas durante explosões. Uma média de 60 FPS pode esconder engasgos. No Quest use uma medição da sessão imersiva no próprio aparelho.

## Resultado do teste funcional emulado

No perfil móvel de 640 × 360 com densidade 2, o jogo coletou três mísseis, destruiu dois alvos e entrou na cabine. O ajuste baixou a densidade de 1,20 para 0,84. Uma amostra no nível leve mostrou 2,4 FPS e uma consulta de 570,6 ms no renderizador por software. FPS e tempo de GPU usam janelas distintas. Essa amostra ficou muito abaixo da meta e não prevê a velocidade de um celular real. A emulação do Quest 3 confirmou entrada e saída da sessão, encaixe, giro e soltura das luvas. Continua pendente medir o desempenho com aceleração por hardware.
