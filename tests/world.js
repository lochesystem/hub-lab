import { readFileSync } from 'node:fs';
import { World } from '../experiments/junco/physics.js';
import { defaults } from '../experiments/junco/combat.js';

export const poses = JSON.parse(
  readFileSync(new URL('../experiments/junco/art/joints.json', import.meta.url))
);
export function make(options = {}, emit) {
  return new World(poses, { ...defaults, ...options }, emit);
}
export const dt = 1 / 120;
export function tick(w, axis = 0, press = '', held = '', up = '') {
  const matches = (value) => (a) => value.split(' ').includes(a);
  return w.tick(dt, { axis, press: matches(press), down: matches(held), up: matches(up) });
}
export function run(w, n, axis = 0, held = '') {
  for (let i = 0; i < n; i++) tick(w, axis, '', held);
}
export function sequence(w, keys, period = 22, total = 335) {
  let pending = [];
  for (let i = 0; i < total; i++) {
    if (i % period === 0 && i / period < keys.length) pending.push(keys[i / period].toLowerCase());
    if (tick(w, 0, pending[0])) pending.shift();
  }
}
