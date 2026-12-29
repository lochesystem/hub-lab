import { actions, roster, sheet, clips, W, H } from './art.js';
const el = (id) => document.getElementById(id),
  canvas = el('pose'),
  g = canvas.getContext('2d');
let frame = 0,
  last = 0,
  index = 0,
  k = 'guarda',
  data,
  playing = true,
  selected = 0,
  ghost = false,
  axis = false;
const stagTimes = {
  guarda: 1720,
  correr: 365,
  voltar: 465,
  golpe: 975,
  tecnica: 820,
  especial: 1005,
  dano: 380,
  queda: 610,
};
const durations = {
  guarda: 1780,
  correr: 310,
  voltar: 570,
  golpe: 555,
  tecnica: 940,
  especial: 2820,
  dano: 350,
  queda: 610,
  contra: 560,
  esquiva: 385,
  aparo: 380,
};
function options(id, a) {
  el(id).replaceChildren(...a.map((title, n) => new Option(title[0].toUpperCase() + title.slice(1), n)));
}
function draw() {
  let n = clips[k];
  frame = (frame + n) % n;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, W, H);
  if (index < 3) g.translate(-44, -54);
  function put(f) {
    g.drawImage(data.c, (f % 8) * W, (f >> 3) * H, W, H, 0, 0, W, H);
  }
  if (ghost) {
    g.globalAlpha = 0.28;
    put((frame + n - 1) % n);
    g.globalAlpha = 1;
  }
  put(frame);
  if (axis) {
    g.fillStyle = '#ff6087';
    g.fillRect(96, 0, 1, H);
    g.fillRect(0, 116, W, 1);
    for (let pt of Object.values(data.marks[frame])) {
      g.fillStyle = '#14fad3';
      g.fillRect(Math.round(pt[0]) + 95, Math.round(pt[1]) + 115, 3, 3);
    }
  }
  el('slider').value = frame;
  el('count').textContent = String(frame + 1).padStart(2, '0') + ' / ' + n;
  let strip = el('strip');
  for (let node of strip.children) node.classList.remove('on');
  strip.children[frame].classList.add('on');
}
function play(v) {
  playing = v;
  el('play').textContent = v ? 'Pausa' : 'Animar';
  last = performance.now();
}
function seek(f) {
  play(false);
  frame = f;
  draw();
}
function refresh() {
  k = actions(index)[+el('act').value];
  if (index === 0 && k === 'contra') k = 'tecnica';
  canvas.width = index < 3 ? 96 : W;
  canvas.height = index < 3 ? 72 : H;
  el('zoom').onchange();
  data = sheet(index, k);
  frame = 0;
  el('slider').max = clips[k] - 1;
  let strip = el('strip');
  strip.replaceChildren();
  for (let j = 0; j < clips[k]; j++) {
    let btn = document.createElement('button'),
      c = document.createElement('canvas');
    c.width = 128;
    c.height = 110;
    btn.onclick = () => seek(j);
    c.getContext('2d').drawImage(data.c, (j % 8) * W + 17, (j >> 3) * H + 10, 128, 110, 0, 0, 128, 110);
    btn.append(c, String(j + 1));
    strip.append(btn);
  }
  draw();
  play(true);
}
function change() {
  index = [0, 3, 4, 5][+el('hero').value];
  options('act', actions(index));
  refresh();
}
el('hero').onchange = change;
el('act').onchange = refresh;
el('slider').oninput = (e) => seek(+e.target.value);
el('play').onclick = () => play(!playing);
el('prev').onclick = () => seek(frame - 1);
el('next').onclick = () => seek(frame + 1);
el('zoom').onchange = () => (canvas.style.width = +el('zoom').value * canvas.width + 'px');
el('zoom').onchange();
el('bg').onclick = () =>
  (canvas.parentElement.style.background = ['#343450', '#fff1d4', '#060a16', '#6a998a'][++selected % 4]);
el('onion').onclick = () => {
  el('onion').classList.toggle('on', (ghost = !ghost));
  draw();
};
el('axis').onclick = () => {
  el('axis').classList.toggle('on', (axis = !axis));
  draw();
};
el('save').onclick = () => {
  let a = document.createElement('a');
  let file = data.c;
  if (index < 3) {
    file = document.createElement('canvas');
    file.width = 8 * 96;
    file.height = Math.ceil(clips[k] / 8) * 72;
    for (let f = 0; f < clips[k]; f++)
      file
        .getContext('2d')
        .drawImage(data.c, (f % 8) * W + 44, (f >> 3) * H + 54, 96, 72, (f % 8) * 96, (f >> 3) * 72, 96, 72);
  }
  a.href = file.toDataURL();
  a.download = roster[index] + '-' + k + '.png';
  a.click();
};
window.onkeydown = (e) => {
  if (e.target.tagName === 'SELECT') return;
  if (e.code === 'Space') play(!playing);
  else if (e.code === 'ArrowLeft') seek(frame - 1);
  else if (e.code === 'ArrowRight') seek(frame + 1);
  else return;
  e.preventDefault();
};
options('hero', [roster[0], ...roster.slice(3)]);
const actor = new URLSearchParams(location.search).get('ator');
el('hero').value = String(Math.max(0, ['nara', 'cervo', 'coelho', 'macaco'].indexOf(actor)));
change();
function loop(now) {
  let step = (index >= 3 ? stagTimes : durations)[k] / clips[k] / +el('speed').value;
  if (playing && now >= last + step) {
    let n = Math.floor((now - last) / step);
    frame += n;
    last += n * step;
    draw();
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
