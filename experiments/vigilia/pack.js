// Compact the editable grids into shelves. The original ground anchor stays in the index.
import { roster, actions, sheet, clips, W, H } from './art.js';
export function pack() {
  const strip = document.createElement('canvas');
  strip.width = 2048;
  strip.height = 4096;
  const out = strip.getContext('2d'),
    index = [];
  let left = 1,
    top = 1,
    next = 0;
  for (let i = 0; i < roster.length; i++) {
    const entry = {};
    index.push(entry);
    for (let k of actions(i)) {
      const { c, marks } = sheet(i, k),
        src = c.getContext('2d'),
        cells = [];
      for (let f = 0; f < clips[k]; f++) {
        const x = (f % 8) * W,
          y = (f >> 3) * H,
          pixels = src.getImageData(x, y, W, H);
        let xmin = W,
          xmax = 0,
          ymin = H,
          ymax = 0;
        for (let j = 3; j < pixels.data.length; j += 4)
          if (pixels.data[j]) {
            let a = (j >> 2) % W,
              b = Math.floor((j >> 2) / W);
            xmin = Math.min(xmin, a);
            xmax = Math.max(xmax, a);
            ymin = Math.min(ymin, b);
            ymax = Math.max(ymax, b);
          }
        let w = xmax - xmin + 1,
          h = ymax - ymin + 1;
        if (!xmin || !ymin || xmax === W - 1 || ymax === H - 1) throw Error('Corte em ' + [i, k, f]);
        if (left + w + 1 >= strip.width) {
          left = 1;
          top = next + 1;
        }
        out.drawImage(c, x + xmin, y + ymin, w, h, left, top, w, h);
        cells.push([left, top, w, h, xmin - 96, ymin - 116, marks[f]]);
        left += w + 2;
        next = Math.max(next, top + h + 1);
      }
      entry[k] = cells;
      c.width = c.height = 1;
    }
  }
  if (next > 4096) throw Error('Atlas excedeu o limite');
  const small = document.createElement('canvas');
  small.width = 2048;
  small.height = next;
  small.getContext('2d').drawImage(strip, 0, 0);
  return { png: small.toDataURL().split(',')[1], index };
}
