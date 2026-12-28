# Adicionar um experimento

Use uma pasta por protótipo. O identificador da pasta, o campo `id` e a chave usada no endereço devem coincidir. Use minúsculas, números e hífens.

## 1. Descrever a entrada

Exemplo para `experiments/orbita/manifest.json`. Mantenha título, resumo e lista de entradas curtos para caberem no cartão. O conteúdo do manifesto é versionado como parte do jogo.

```json
{
  "id": "orbita",
  "code": "EXP-003",
  "name": "Órbita",
  "subtitle": "Estudo de movimento",
  "version": "0.1.0",
  "status": "Jogável",
  "genre": "Movimento",
  "inputs": ["Teclado", "Controle", "Toque"],
  "tech": "Canvas 2D",
  "description": "Mude a velocidade de um ponto em órbita."
}
```

## 2. Criar o módulo

Exemplo mínimo para `experiments/orbita/main.js`. O Hub fornece o relógio, a área de desenho, o menu de pausa, os comandos e o encerramento da sessão.

```js
export const controlHelp = 'Use o direcional para acelerar e o salto para inverter o giro.';

function draw(canvas, angle) {
  const g = canvas.getContext('2d');
  const x = canvas.width / 2;
  const y = canvas.height / 2;
  g.fillStyle = '#0b1d2b';
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.fillStyle = '#ff9944';
  g.fillRect(Math.round(x + Math.cos(angle) * 35) - 3,
             Math.round(y + Math.sin(angle) * 35) - 3, 6, 6);
}

export function cover(canvas, assets, seconds) {
  draw(canvas, seconds * 2);
}

export function create({canvas}) {
  let angle = 0;
  let direction = 1;
  return {
    resize(aspect) {
      canvas.width = Math.round(aspect * 180);
      canvas.height = 180;
    },
    update(dt, input) {
      if (input.press('jump')) direction *= -1;
      angle += dt * direction * (2 + input.axis * 1.5);
    },
    render() { draw(canvas, angle); },
    reset() { angle = 0; direction = 1; },
    destroy() { canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height); }
  };
}
```

Acrescente `export async function load({signal})` para carregar recursos. Use `new URL('./arte.png', import.meta.url)` para preservar o subdiretório de Pages. Reutilize o objeto retornado por `load` tanto na prévia quanto na sessão. Ao criar eventos próprios, associe `{signal}` recebido pelo primeiro argumento de `create`. O Hub aborta esse sinal ao encerrar a sessão. Limpe também temporizadores, nós de áudio, referências e recursos de renderização no método `destroy`.

## 3. Registrar no Hub

Adicione o objeto abaixo ao array de [hub/catalog.js](../hub/catalog.js).

```js
{
  id: 'orbita',
  manifest: new URL('../experiments/orbita/manifest.json', import.meta.url),
  import: () => import('../experiments/orbita/main.js'),
}
```

Com duas entradas, aparecem **Trocar experimento** e a navegação lateral no catálogo. O acesso direto fica em `?experiment=orbita`. Este exemplo só entra na seleção se você o registrar.

## 4. Validar

1. Abra o cartão, troque de entrada e volte antes que todos os recursos carreguem.
2. Teste o acesso direto, a pausa, o reinício e o retorno ao Hub.
3. Entre no Junco. Confirme que nenhuma tecla ou som do outro experimento continua ativo.
4. Rotacione a tela e navegue com o controle. Verifique se todas as ações anunciadas na ficha estão disponíveis.
5. Acrescente testes do módulo a `tests/` e atualize o histórico.

O teste [catalog.py](../tests/catalog.py) adiciona um módulo adicional temporariamente, simula uma falha e verifica o descarte da sessão. O catálogo de produção permanece intacto.
