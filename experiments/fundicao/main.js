export const controlHelp =
  'WASD move, Shift corre e o mouse mira. Clique para atirar e segure o botão direito para aproximar. ' +
  'R recarrega, I inspeciona a pistola e Esc pausa. No celular, arraste para mirar e use os botões na tela. ' +
  'Quest • Y calibra a altura. Pegue a pistola com o grip direito, destrave com B e atire com o gatilho. ' +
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
  if (new URLSearchParams(location.search).has('experiment')) location.replace(new URL('./', import.meta.url));
  else location.assign(new URL('./', import.meta.url));
}
