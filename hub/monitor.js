const image = new Image();
image.src = './assets/branding/idle.png';
const g = document.getElementById('crt').getContext('2d');
let last = -1;
export function monitor(ms) {
  const tick = Math.floor(ms / 64);
  if (last === tick || !image.naturalWidth) return;
  last = tick;
  const u = tick % 148;
  g.fillStyle = '#073442';
  g.fillRect(0, 0, 128, 92);
  g.fillStyle = '#0d5157';
  for (let i = 0; i < 15; i++) {
    const x = i * 10,
      y = 50 - Math.cos(i * 4) * 7;
    g.fillRect(x, y, 9, 32);
  }
  g.fillStyle = '#4f9383';
  for (let i = 0; i < 20; i++) g.fillRect((i * 31 + 6) % 125, 6 + ((i * 11) % 37), 1, 1);
  const f =
    u < 40 ? u % 24 : u < 66 ? 24 + (u % 8) : u < 94 ? 32 + (u - 66) : u < 117 ? u % 24 : 24 + (u % 8);
  const x = u < 40 ? 29 : u < 66 ? 29 + (u - 40) * 1.97 : u < 117 ? 80 : 80 - (u - 117) * 1.64;
  g.fillStyle = '#4a9186';
  g.fillRect(0, 71, 128, 2);
  g.save();
  g.translate(Math.round(x), 30);
  if (u >= 117) g.scale(-1, 1);
  g.drawImage(image, (f % 10) * 48, Math.floor(f / 10) * 48, 48, 48, -24, 0, 48, 48);
  g.restore();
  g.fillStyle = '#040f3240';
  for (let i = 0; i < 92; i += 3) g.fillRect(0, i, 128, 1);
  g.fillStyle = '#84ffcb0e';
  g.fillRect(0, tick % 92, 128, 4);
}
