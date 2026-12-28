import { config } from '../core/storage.js';
const stage = document.getElementById('stage'),
  safe = document.getElementById('safe'),
  touch = document.getElementById('touch');
let rotated = false,
  ratio = 16 / 9,
  scale = 1;
export function size() {
  rotated = innerHeight > innerWidth;
  const w = rotated ? innerHeight : innerWidth,
    h = rotated ? innerWidth : innerHeight;
  stage.style.width = w + 'px';
  stage.style.height = h + 'px';
  stage.style.transform = rotated ? 'translateX(' + h + 'px) rotate(90deg)' : '';
  ratio = w / h;
  scale = Math.min(w / 1280, h / 720);
  stage.style.setProperty('--scale', scale);
  // Keep the entire desk in frame, and extend the dark sides on ultra-wide displays.
  stage.style.setProperty('--roomw', Math.round(1280 * scale) + 'px');
  stage.style.setProperty('--roomh', Math.round(720 * scale) + 'px');
  touch.style.setProperty('--touch', config.size * scale);
  touch.style.setProperty('--opacity', config.opacity);
  return ratio;
}
export function syncTouch(input, playing) {
  touch.hidden =
    !playing ||
    config.touch === 'off' ||
    (config.touch === 'auto' &&
      (input.device === 'pad' || (!navigator.maxTouchPoints && input.device !== 'touch')));
  if (touch.hidden) {
    for (const key of input.touch.values()) if (typeof key === 'string') input.end(key);
    input.touch.clear();
    touch.querySelectorAll('.on').forEach((n) => n.classList.remove('on'));
    touch.querySelector('span').style.transform = '';
  }
}
export function setupTouch(input, unlock) {
  const stick = document.createElement('div');
  stick.id = 'stick';
  stick.innerHTML = '<span></span>';
  touch.append(stick);
  const cancel = (e) => {
    const node = e.currentTarget;
    if (node === stick) node.firstChild.style.transform = '';
    if (!input.touch.has(e.pointerId)) return;
    if (node !== stick) input.end(node.dataset.a);
    node.classList.remove('on');
    input.touch.delete(e.pointerId);
  };
  const apply = (e) => {
    const n = e.currentTarget;
    if (n !== stick) {
      input.touch.set(e.pointerId, n.dataset.a);
      n.classList.add('on');
      return;
    }
    const r = n.getBoundingClientRect(),
      dx = e.clientX - r.left - r.width / 2,
      dy = e.clientY - r.top - r.height / 2;
    let x = (rotated ? dy : dx) / (r.width * 0.31),
      y = (rotated ? -dx : dy) / (r.height * 0.31);
    const d = Math.max(1, Math.hypot(x, y));
    x /= d;
    y /= d;
    n.firstChild.style.transform = 'translate(' + Math.round(x * 64) + '%,' + Math.round(y * 64) + '%)';
    input.touch.set(e.pointerId, { x: Math.abs(x) < 0.12 ? 0 : x, y });
  };
  const attach = (n) => {
    n.onpointerdown = (e) => {
      e.preventDefault();
      input.use('touch');
      unlock();
      n.setPointerCapture(e.pointerId);
      apply(e);
      if (n !== stick) input.begin(n.dataset.a);
    };
    n.onpointermove = (e) => {
      if (n === stick && n.hasPointerCapture(e.pointerId)) apply(e);
    };
    n.onlostpointercapture = n.onpointerup = n.onpointercancel = cancel;
  };
  attach(stick);
  for (const [a, title, x, y] of [
    ['jump', 'A', 125, 32],
    ['dash', 'B', 36, 108],
    ['x', 'X', 216, 108],
    ['y', 'Y', 125, 184],
    ['guard', 'LB', 224, 227],
    ['aim', 'RB', 29, 227],
  ]) {
    const b = document.createElement('button');
    b.dataset.a = a;
    b.textContent = title;
    b.style.cssText = 'right:calc(var(--touch)*' + x + 'px);bottom:calc(var(--touch)*' + y + 'px)';
    touch.append(b);
    attach(b);
  }
}
export async function fullscreen(toggle = false) {
  try {
    if (document.fullscreenElement) {
      if (toggle) await document.exitFullscreen();
      return;
    }
    if (document.documentElement.requestFullscreen)
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    else document.documentElement.webkitRequestFullscreen?.();
  } catch {}
  try {
    if (navigator.maxTouchPoints) await screen.orientation?.lock('landscape');
  } catch {}
}
