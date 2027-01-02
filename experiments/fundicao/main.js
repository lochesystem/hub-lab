export const controlHelp =
  'WASD move, Shift corre e o mouse mira. Clique para atirar e segure o botão direito para aproximar. ' +
  'R recarrega, I inspeciona a pistola e Esc pausa. No celular, arraste para mirar e use os botões na tela. ' +
  'Quest • Escolha Zumbi antes de entrar em VR. Y calibra. Analógico direito gira suavemente. Pressione o esquerdo para correr. Grip direito pega ou solta a pistola, B destrava e o gatilho dispara. ' +
  'A ejeta. Segure o grip na cintura esquerda e encaixe pela base. Se esvaziar, puxe o ferrolho ou aperte A. X pausa.';

export async function load({ signal }) {
  const image = new Image();
  image.src = new URL('./cover.webp', import.meta.url);
  await image.decode();
  signal.throwIfAborted();
  return image;
}

export function cover(canvas, image) {
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
}

export function launch() {
  if (new URLSearchParams(location.search).has('experiment')) location.replace(new URL('./?v=150', import.meta.url));
  else location.assign(new URL('./?v=150', import.meta.url));
}
