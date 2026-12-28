// Duration in 60 Hz frames, followed by held buttons. Replay at 120 Hz.
export const crossing =
  '45r 20rj 76r 23rj 34r 17rj 4r 16rj 25r 17rj 4r 16rj 10rd 16r 20rj 8r 20rj 3r 21rj 19 17rj 5r 23rj 48r 21r 20';
export const actions = {
  j: 'jump',
  l: 'left',
  r: 'right',
  d: 'dash',
  g: 'guard',
  s: 'down',
  x: 'x',
  y: 'y',
  q: 'aim',
};
export function* frames(plan) {
  for (const block of plan.trim().split(/\s+/)) {
    const [, length, keys] = block.match(/^(\d+)([a-z]*)$/);
    for (let i = 0; i < Number(length); i++) yield keys;
  }
}

// Continuous six-combo route. No position edits, warps or combat modifiers.
export const demonstration =
  '204 45r 20rj 76r 23rj 34r 17rj 4r 16rj 25r 17rj 4r 16rj 10rd 16r 20rj 8r 20rj 3r 21rj 19 17rj 5r 23rj 48r 21r 20 1q 11 2x 9 2x 9 2x 40 35 2x 9 2x 9 2y 53 27r 7rj 12 1x 10 1y 10 1x 65 26r 18 1x 10 1y 10 1y 66 24r 14rj 1jx 31 31r 12 1y 14 1x 11 1x 75 43r 111 14g 8 1y 9 1y 11 1y 73';
