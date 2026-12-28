// Each entry is loaded only when the player opens its details.
export const catalog = [
  {
    id: 'junco',
    manifest: new URL('../experiments/junco/manifest.json', import.meta.url),
    import: () => import('../experiments/junco/main.js'),
  },
];
