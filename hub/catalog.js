// Each entry is loaded only when the player opens its details.
export const catalog = [
  {
    id: 'junco',
    manifest: new URL('../experiments/junco/manifest.json', import.meta.url),
    import: () => import('../experiments/junco/main.js'),
  },
  {
    id: 'iara',
    manifest: new URL('../experiments/iara/manifest.json', import.meta.url),
    import: () => import('../experiments/iara/main.js'),
  },
  {
    id: 'cacada',
    manifest: new URL('../experiments/cacada/manifest.json', import.meta.url),
    import: () => import('../experiments/cacada/main.js'),
  },
  {
    id: 'vigilia',
    manifest: new URL('../experiments/vigilia/manifest.json', import.meta.url),
    import: () => import('../experiments/vigilia/main.js'),
  },
  {
    id: 'pocket-mayhem',
    manifest: new URL('../experiments/pocket-mayhem/manifest.json', import.meta.url),
    import: () => import('../experiments/pocket-mayhem/main.js'),
  },
  {
    id: "fundicao",
    manifest: new URL("../experiments/fundicao/manifest.json?v=131", import.meta.url),
    import: () => import("../experiments/fundicao/main.js?v=131"),
  },
];
