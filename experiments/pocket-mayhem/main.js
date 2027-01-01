export const controlHelp =
  'Setas para escolher o lutador e alternar entre duelo e trio. Enter joga, V assiste. ' +
  'Use Espaço para pular, J e K para atacar, L para o especial e Shift para defender. ' +
  'No controle, use A, X, Y, B e RT. No celular, use os botões na tela. ' +
  'Para sair, volte ao menu do jogo e escolha Voltar ao Hub.';

export async function load({ signal }) {
  const image = new Image();
  image.src = new URL('./cover.png', import.meta.url);
  await image.decode();
  signal.throwIfAborted();
  return image;
}

export function cover(canvas, image, elapsed) {
  const g = canvas.getContext('2d');
  const n = Math.floor(elapsed * 12) % 24;
  g.imageSmoothingEnabled = false;
  g.drawImage(image, (n % 6) * 160, Math.floor(n / 6) * 109, 160, 109, 0, 0, canvas.width, canvas.height);
}

// Keep the game's own canvas, multitouch, pause menu and gamepad loop isolated.
export function launch() {
  location.assign(new URL('./', import.meta.url));
}
