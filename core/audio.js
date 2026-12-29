import { config } from './storage.js';
export const clips = {
  foot: [0.06, 0.32],
  land: [0.49, 0.35],
  swing: [1.04, 0.29],
  heavy: [1.59, 0.4],
  dash: [2.29, 0.41],
  hit: [3.04, 0.51],
  break: [3.69, 0.65],
  parry: [4.54, 0.83],
  jump: [5.6, 0.57],
  ui: [6.54, 0.29],
  ok: [7.13, 0.48],
};
let theme,
  ctx,
  buffer,
  bed,
  music,
  job,
  ducked = false;
const track = (name, ext) => new URL('../assets/audio/' + name + '.' + ext, import.meta.url);
const extension = () => (new Audio().canPlayType('audio/mp4; codecs="mp4a.40.2"') ? 'm4a' : 'ogg');
const level = (k) => config[k] * (k === 'music' && ducked ? 0.35 : 1);
const sources = new Set();
const bus = {};
function sync() {
  if (ctx) for (const k of Object.keys(bus)) bus[k].gain.setTargetAtTime(level(k), ctx.currentTime, 0.04);
}
function ambient() {
  if (!buffer || bed) return;
  bed = ctx.createBufferSource();
  bed.buffer = buffer;
  bed.loop = true;
  bed.loopStart = 8.22;
  bed.loopEnd = 19.7;
  bed.connect(bus.ambient);
  bed.start(0, 8.22);
}
export const audio = {
  unlock() {
    if (!window.AudioContext) return;
    if (!ctx) {
      ctx = new AudioContext();
      for (const k of ['ambient', 'fx', 'music']) {
        bus[k] = ctx.createGain();
        bus[k].connect(ctx.destination);
      }
      sync();
      const ext = extension();
      music = new Audio(track('treino', ext));
      music.loop = true;
      music.onerror = () => {
        music.onerror = null;
        music.src = track('treino', ext === 'ogg' ? 'm4a' : 'ogg');
        music.play().catch(() => {});
      };
      ctx.createMediaElementSource(music).connect(bus.music);
      const load = async (ext) => {
        const response = await fetch(track('lab', ext));
        if (!response.ok) throw Error('Falha ao carregar os efeitos sonoros');
        return ctx.decodeAudioData(await response.arrayBuffer());
      };
      job = load(ext)
        .catch(() => load(ext === 'ogg' ? 'm4a' : 'ogg'))
        .then((b) => {
          buffer = b;
          ambient();
        })
        .catch((e) => console.warn(e.message));
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    if (!theme && music.paused) music.play().catch(() => {});
  },
  play(key, volume = 1, rate = 1, bank) {
    const data = bank?.buffer ?? buffer,
      points = bank?.clips ?? clips;
    if (!data || !points[key] || ctx?.state !== 'running' || sources.size >= 22) return;
    const [t, d] = points[key],
      src = ctx.createBufferSource(),
      gain = ctx.createGain();
    src.buffer = data;
    src.playbackRate.value = rate;
    gain.gain.value = volume;
    src.connect(gain).connect(bus.fx);
    src.onended = () => sources.delete(src);
    sources.add(src);
    src.start(0, t, d);
  },
  theme(buffer) {
    theme?.stop();
    theme = null;
    if (!ctx) return;
    if (!buffer) {
      music.play().catch(() => {});
      return;
    }
    music.pause();
    theme = ctx.createBufferSource();
    theme.buffer = buffer;
    theme.loop = true;
    theme.connect(bus.music);
    theme.start();
  },
  stop() {
    for (const s of sources) s.stop();
    sources.clear();
  },
  suspend() {
    ctx?.suspend();
    music?.pause();
  },
  duck(down) {
    ducked = down;
    sync();
  },
  sync,
  get context() {
    return ctx;
  },
  get ready() {
    return !!buffer;
  },
  connectRecording(dest) {
    for (const b of Object.values(bus)) b.connect(dest);
  },
};
