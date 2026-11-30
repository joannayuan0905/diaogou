// Pure game logic. No DOM, no canvas — the UI drives it and tests walk it.
import { scenes as defaultScenes, items as defaultItems, combos as defaultCombos, endings as defaultEndings } from './content/index.js';

export const START_SCENE = 'guardhouse';

export function initialState() {
  return {
    scene: null,
    inventory: [],
    flags: {},
    counters: {},
    chain: 3,
    ending: null,
  };
}

export class Game {
  constructor(content = {}) {
    this.scenes = content.scenes ?? defaultScenes;
    this.items = content.items ?? defaultItems;
    this.combos = content.combos ?? defaultCombos;
    this.endings = content.endings ?? defaultEndings;
    this.state = initialState();
    this.checkpoints = {};
    this._out = null;
  }

  // ---- actions (each returns { lines, events }) ----

  start() {
    this.state = initialState();
    this.checkpoints = {};
    return this._run(() => this.goto(START_SCENE));
  }

  /** Rewind to the moment a scene was entered (used to retry 尾聲 after the anonymous ending). */
  rewind(sceneId) {
    const cp = this.checkpoints[sceneId];
    if (!cp) throw new Error(`no checkpoint for ${sceneId}`);
    this.state = structuredClone(cp);
    return this._run(() => {
      this.emit('scene', { id: sceneId, at: 0 });
      this.say(...this.scene.intro);
    });
  }

  look(hotspotId) {
    const h = this._hotspot(hotspotId);
    return this._run(() => h.look(this));
  }

  use(itemId, hotspotId) {
    const h = this._hotspot(hotspotId);
    if (!this.has(itemId)) throw new Error(`not holding ${itemId}`);
    return this._run(() => {
      const handler = h.use?.[itemId];
      if (handler) handler(this);
      else this.say(this.items[itemId].fallback ?? '這樣沒有用。');
    });
  }

  inspect(itemId) {
    if (!this.has(itemId)) throw new Error(`not holding ${itemId}`);
    return this._run(() => this.items[itemId].look(this));
  }

  combine(a, b) {
    if (!this.has(a) || !this.has(b)) throw new Error(`not holding ${a}/${b}`);
    const key = [a, b].sort().join('+');
    return this._run(() => {
      const c = this.combos[key];
      if (c) c(this);
      else this.say('這兩樣東西湊不到一起。');
    });
  }

  // ---- queries ----

  get scene() {
    return this.scenes[this.state.scene];
  }

  visibleHotspots() {
    return this.scene.hotspots.filter((h) => !h.when || h.when(this));
  }

  // ---- helpers used by content ----

  say(...lines) {
    this._out.lines.push(...lines);
  }
  emit(type, data = {}) {
    this._out.events.push({ type, ...data });
  }
  has(id) {
    return this.state.inventory.includes(id);
  }
  give(id) {
    if (!this.has(id)) this.state.inventory.push(id);
    this.emit('item', { id });
  }
  take(id) {
    this.state.inventory = this.state.inventory.filter((i) => i !== id);
  }
  is(flag) {
    return !!this.state.flags[flag];
  }
  set(flag, v = true) {
    this.state.flags[flag] = v;
  }
  /** Read-only counter. */
  n(key) {
    return this.state.counters[key] ?? 0;
  }
  /** Returns the counter value BEFORE incrementing (0 on first call). */
  tick(key) {
    const v = this.n(key);
    this.state.counters[key] = v + 1;
    return v;
  }
  lowerChain() {
    this.state.chain += 1;
    this.emit('sfx', { name: 'chain' });
  }
  goto(sceneId) {
    if (!this.scenes[sceneId]) throw new Error(`unknown scene ${sceneId}`);
    this.state.scene = sceneId;
    this.checkpoints[sceneId] = structuredClone(this.state);
    this.emit('scene', { id: sceneId, at: this._out.lines.length });
    this.say(...this.scenes[sceneId].intro);
  }
  end(endingId) {
    this.state.ending = endingId;
    this.emit('ending', { id: endingId });
  }

  // ---- internals ----

  _hotspot(id) {
    if (this.state.ending) throw new Error('game is over');
    const h = this.visibleHotspots().find((x) => x.id === id);
    if (!h) throw new Error(`no visible hotspot ${id} in ${this.state.scene}`);
    return h;
  }
  _run(fn) {
    this._out = { lines: [], events: [] };
    fn();
    const out = this._out;
    this._out = null;
    return out;
  }
}

/** Hotspot rect [x,y,w,h]; some hotspots move as the state changes. */
export function hotspotRect(h, g) {
  return h.rectFn ? h.rectFn(g) : h.rect;
}
