import { config, save } from './storage.js';
export const padDefault = {
  jump: 0,
  dash: 1,
  x: 2,
  y: 3,
  guard: 4,
  aim: 5,
  reset: 8,
  pause: 9,
  up: 12,
  down: 13,
  left: 14,
  right: 15,
};
export const bindings = {
  ArrowLeft: 'left',
  KeyA: 'left',
  KeyC: 'walk',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowUp: 'up',
  KeyW: 'up',
  Space: 'jump',
  KeyJ: 'x',
  KeyK: 'y',
  KeyL: 'dash',
  ShiftLeft: 'guard',
  ShiftRight: 'guard',
  KeyQ: 'aim',
  KeyR: 'reset',
  Escape: 'pause',
  KeyP: 'pause',
  Enter: 'confirm',
  NumpadEnter: 'confirm',
  Backspace: 'back',
  Tab: 'combos',
  F2: 'lab',
  Period: 'frame',
  KeyF: 'fullscreen',
};
export const actionNames = {
  jump: 'Saltar',
  dash: 'Esquiva',
  x: 'Ataque leve',
  y: 'Ataque forte',
  guard: 'Defesa',
  aim: 'Mirar',
  reset: 'Reposicionar',
  pause: 'Pausa',
};
function mapping() {
  const base = { ...padDefault };
  if (config.scheme === 'switch') Object.assign(base, { jump: 1, dash: 0, x: 3, y: 2 });
  if (config.scheme === 'android')
    Object.assign(base, { x: 3, y: 4, guard: 6, aim: 7, reset: 10, pause: 11 });
  return { ...base, ...config.buttons };
}
export function remap(k, index) {
  const map = mapping(),
    other = Object.keys(map).find((a) => map[a] === index);
  if (other) config.buttons[other] = map[k];
  config.buttons[k] = index;
  save();
}
export class Input {
  constructor(onDevice) {
    this.keys = new Set();
    this.touch = new Map();
    this.raw = new Set();
    this.held = new Set();
    this.pressed = new Set();
    this.released = new Set();
    this.axis = 0;
    this.strikes = [];
    this.edge = new Set();
    this.history = [];
    this.repeat = {};
    this.device = 'keyboard';
    this.onDevice = onDevice;
    const key = (e, down) => {
      const a = bindings[e.code];
      if (!a || e.ctrlKey || e.altKey || e.metaKey) return;
      e.preventDefault();
      if (e.repeat) return;
      if (down) {
        this.use('keyboard');
        this.keys.add(e.code);
        this.begin(a);
      } else {
        this.keys.delete(e.code);
        this.end(a);
      }
    };
    window.addEventListener('keydown', (e) => key(e, true));
    window.addEventListener('keyup', (e) => key(e, false));
    window.addEventListener('gamepaddisconnected', () => {
      this.clear();
      this.use('keyboard');
    });
    window.addEventListener('gamepadconnected', () => this.use('pad'));
  }
  use(mode) {
    if (mode !== this.device) {
      this.device = mode;
      this.onDevice(mode);
    }
  }
  begin(a) {
    this.edge.add(a);
    this.record(a);
  }
  end(a) {
    this.edge.delete(a);
    this.released.add(a);
  }
  record(a) {
    if (a === 'x' || a === 'y') {
      // Keep taps in order, even if several arrive between animation frames.
      if (this.strikes.length < 3) this.strikes.push(a);
      this.pressed.add(this.strikes[0]);
    } else this.pressed.add(a);
    if (this.history[0]?.a !== a || performance.now() - this.history[0].time > 60)
      this.history.unshift({ a, time: performance.now() });
    this.history.length = Math.min(9, this.history.length);
  }
  poll() {
    let pads = [];
    try {
      pads = Array.from(navigator.getGamepads?.() || []).filter(Boolean);
    } catch {}
    const g = (this.pad =
      pads.find((p) => p.buttons.some((b) => b.pressed) || p.axes.some((x) => Math.abs(x) > 0.45)) ||
      pads[0]);
    const held = new Set([...this.keys].map((code) => bindings[code]));
    let ax = 0;
    if (g) {
      const raw = new Set(
        g.buttons.map((b, i) => (b.pressed || b.value > 0.55 ? i : -1)).filter((i) => i >= 0)
      );
      const fresh = [...raw].find((i) => !this.raw.has(i));
      this.raw = raw;
      if (fresh != null && this.capture) {
        const capture = this.capture;
        this.capture = null;
        capture(fresh);
        this.ignore = true;
      }
      if (!raw.size) this.ignore = false;
      let a = g.axes[0] || 0,
        b = g.axes[1] || 0;
      const dz = config.dead;
      if (Math.abs(a) > dz) ax = Math.sign(a) * Math.min(1, (Math.abs(a) - dz) / (1 - dz));
      if (!this.ignore) {
        for (const [action, i] of Object.entries(mapping())) if (raw.has(i)) held.add(action);
        if (b < -0.52) held.add('up');
        if (b > 0.52) held.add('down');
        if (fresh != null || Math.abs(ax) > 0.3 || Math.abs(b) > 0.5) this.use('pad');
      }
    } else {
      this.raw.clear();
      this.ignore = false;
      if (this.device === 'pad') this.use('keyboard');
    }
    for (const val of this.touch.values()) {
      if (typeof val === 'string') held.add(val);
      else {
        ax = val.x;
        if (val.y > 0.5) held.add('down');
        if (val.y < -0.5) held.add('up');
      }
    }
    if (held.has('left') || held.has('right')) ax = Number(held.has('right')) - Number(held.has('left'));
    if (ax < -0.4) held.add('left');
    else if (ax > 0.4) held.add('right');
    for (const a of held) if (!this.held.has(a) && !this.edge.has(a)) this.record(a);
    for (const a of this.held) if (!held.has(a)) this.released.add(a);
    this.axis = ax;
    this.held = held;
  }
  tick() {
    const input = {
      axis: this.axis,
      down: (a) => this.held.has(a),
      press: (a) => this.pressed.has(a),
      up: (a) => this.released.has(a),
    };
    return input;
  }
  consume(all = true) {
    this.pressed.clear();
    this.released.clear();
    if (all) this.strikes.length = 0;
    else this.strikes.shift();
    if (this.strikes.length) this.pressed.add(this.strikes[0]);
  }
  clear() {
    this.edge.clear();
    this.keys.clear();
    this.touch.clear();
    this.held.clear();
    this.axis = 0;
    this.consume();
    this.repeat = {};
    this.ignore = this.raw.size > 0;
  }
  binding(k) {
    return mapping()[k];
  }
  pulse(ms = 40, strong = 0.4) {
    if (!config.buzz || this.device !== 'pad') return;
    try {
      this.pad?.vibrationActuator
        ?.playEffect('dual-rumble', {
          duration: ms,
          strongMagnitude: strong,
          weakMagnitude: strong * 0.72,
          startDelay: 0,
        })
        ?.catch(() => {});
    } catch {}
  }
}
