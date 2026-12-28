import { test } from 'node:test';
import assert from 'node:assert/strict';
import { View } from '../experiments/junco/view.js';
import { floor } from '../experiments/junco/map.js';
import { make } from './world.js';

test('Junco • uma única camada de portais durante a subida e a descida', () => {
  const world = make();
  const art = { mid: { height: 160 }, path: { height: 160 } };
  const calls = [];
  const g = {
    canvas: { width: 510, height: 180 },
    save() {},
    restore() {},
    scale() {},
    translate() {},
    fillRect() {},
    strokeRect() {},
    drawImage(img, x, y, w, h) {
      if (img === art.mid || img === art.path) calls.push({ img, x, y, w, h });
    },
  };
  const view = new View({ getContext: () => g }, art);
  for (const x of [0, 1030, 2049]) {
    view.cx = x;
    for (const y of [325, 290, 289, 288, 200, 120, 60, 0, 120, 289, 325]) {
      calls.length = 0;
      view.cy = y;
      view.paint(world);
      // Horizontal wrap can draw two adjacent tiles, never two over the same pixel.
      for (const col of [0, 255, 509]) {
        const at = (layer) => calls.filter((a) => a.img === layer && a.x <= col && col < a.x + a.w);
        const middle = at(art.mid),
          path = at(art.path);
        assert.equal(middle.length, 1);
        assert.equal(path.length, 1);
        assert.equal(middle[0].y + middle[0].h, Math.round(209 + (325 - y) * 0.4));
        assert.equal(path[0].y + path[0].h - 48, floor - y);
      }
    }
  }
});
