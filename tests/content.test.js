import { describe, it, expect } from 'vitest';
import { Game, hotspotRect } from '../src/engine.js';
import { scenes, SCENE_ORDER, items, combos, endings } from '../src/content/index.js';
import { PALETTE } from '../src/render/palette.js';
import art, { W, H, ICONS, drawPlayer } from '../src/render/art.js';
import { playToEpilogue } from './helpers.js';

function recordingPainter() {
  const colors = new Set();
  const outOfBounds = [];
  return {
    colors,
    outOfBounds,
    r(c, x, y, w, h) {
      colors.add(c);
      if (x < 0 || y < 0 || x + w > W || y + h > H) outOfBounds.push([c, x, y, w, h]);
    },
  };
}

describe('content integrity', () => {
  it('has five scenes plus 尾聲, in order', () => {
    expect(SCENE_ORDER).toHaveLength(6);
    expect(Object.keys(scenes).sort()).toEqual([...SCENE_ORDER].sort());
  });

  it('every hotspot has a name, a look handler, an on-screen rect, and only known items in use{}', () => {
    const g = new Game();
    g.start();
    for (const s of Object.values(scenes)) {
      g.state.scene = s.id;
      const ids = new Set();
      for (const h of s.hotspots) {
        expect(ids.has(h.id), `${s.id}/${h.id} duplicated`).toBe(false);
        ids.add(h.id);
        expect(h.name).toBeTruthy();
        expect(typeof h.look).toBe('function');
        const [x, y, w, h2] = hotspotRect(h, g);
        expect(w * h2).toBeGreaterThan(0);
        expect(x >= 0 && y >= 0 && x + w <= W && y + h2 <= H, `${s.id}/${h.id} off-screen`).toBe(true);
        for (const item of Object.keys(h.use ?? {})) expect(items[item], `${s.id}/${h.id} uses ${item}`).toBeTruthy();
      }
      // 守衛亭沒有門可走：入口是監視器四號畫面
      expect(s.hotspots.some((h) => h.exit) || s.id === 'guardhouse', s.id).toBe(true);
    }
  });

  it('combo keys are sorted pairs of real items', () => {
    for (const key of Object.keys(combos)) {
      const [a, b] = key.split('+');
      expect(items[a] && items[b], key).toBeTruthy();
      expect([a, b].sort().join('+')).toBe(key);
    }
  });

  it('every item has a name, look and fallback', () => {
    for (const [id, it] of Object.entries(items)) {
      expect(it.name, id).toBeTruthy();
      expect(typeof it.look).toBe('function');
      expect(it.fallback, id).toBeTruthy();
      expect(typeof ICONS[id], `icon for ${id}`).toBe('function');
    }
  });

  it('both endings exist and only the true ending spells out the recontextualization', () => {
    expect(endings.signed.truth.join('')).toContain('03:17');
    expect(endings.anonymous.truth).toHaveLength(0);
    expect(endings.anonymous.retry).toBe(true);
  });

  it('player-facing text is Traditional Chinese (no common simplified forms)', () => {
    const g = playToEpilogue();
    const blob = JSON.stringify({ endings }) + g.look('logbook').lines.join('');
    for (const ch of ['这', '签', '时', '间', '钟', '锁', '记', '么']) expect(blob).not.toContain(ch);
  });
});

describe('pixel art', () => {
  it(`uses at most 16 colours, all from the palette, and stays on the ${W}x${H} canvas`, () => {
    expect(PALETTE.length).toBeLessThanOrEqual(16);
    const g = playToEpilogue();
    // 讓所有會變的狀態都畫到
    Object.assign(g.state.counters, { pull: 5, bars: 5, laundry: 5, chair: 5 });
    g.set('drawn');
    g.set('named');
    const p = recordingPainter();
    for (const id of SCENE_ORDER) for (const t of [0, 5000, 99999]) art[id](p, g, t);
    drawPlayer(p, 0, 1, -1);
    drawPlayer(p, W - 12, 0, 1);
    for (const c of p.colors) expect(PALETTE[c], `colour index ${c}`).toBeTruthy();
    expect(p.outOfBounds).toEqual([]);
  });
});

describe('puzzle gates', () => {
  it('scene 1: cold pen cannot sign; monitor does not open until signed and notebook taken', () => {
    const g = new Game();
    g.start();
    g.look('monitor');
    expect(g.state.scene).toBe('guardhouse');
    g.look('drawer');
    const cold = g.use('pen', 'logbook');
    expect(cold.lines.join('')).toContain('沒水');
    expect(g.is('signed')).toBe(false);
    g.use('pen', 'thermos');
    const signed = g.use('pen', 'logbook');
    expect(signed.lines).toContain('03:17　曾萬福');
    expect(signed.events).toContainEqual({ type: 'sfx', name: 'chain' });
  });

  it('scene 2: shutter needs checklist + helmet + link', () => {
    const g = new Game();
    g.start();
    g.state.scene = 'factory';
    expect(g.look('shutter').lines.join('')).toContain('拉不起來');
    g.look('helmet');
    expect(g.visibleHotspots().map((h) => h.id)).not.toContain('helmet');
    g.look('chain');
    g.look('chain');
    g.look('chain');
    expect(g.has('link')).toBe(true);
    expect(g.look('shutter').lines.join('')).toContain('牆上那張表');
    g.look('checklist');
    g.look('shutter');
    expect(g.state.scene).toBe('apartment');
  });

  it('scene 3: uncanny repeats escalate (鐵窗 → 鏈子, 制服 → 護理師)', () => {
    const g = new Game();
    g.start();
    g.state.scene = 'apartment';
    const bars = [0, 1, 2].map(() => g.look('bars').lines.join(''));
    expect(bars[2]).toContain('是鏈子');
    const uni = [0, 1, 2, 3].map(() => g.look('laundry').lines.join(''));
    expect(uni[0]).toContain('國小');
    expect(uni[3]).toContain('護理師');
  });

  it('scene 4: only the chain link buys the 紅包, and only after the draw', () => {
    const g = new Game();
    g.start();
    g.state.scene = 'banquet';
    g.state.inventory = ['link', 'helmet', 'envelope', 'pen', 'notebook'];
    g.use('link', 'boss');
    expect(g.has('hongbao')).toBe(false);
    g.look('lottery');
    for (const other of ['helmet', 'envelope', 'pen', 'notebook']) {
      g.use(other, 'boss');
      expect(g.has('hongbao')).toBe(false);
    }
    expect(g.look('stairs').lines.join('')).toContain('頭獎還沒領');
    g.use('link', 'boss');
    expect(g.has('hongbao')).toBe(true);
    expect(g.has('link')).toBe(false);
  });

  it('scene 5: helmet only opens in the 筆錄室; pen writes nothing but the signature', () => {
    const g = new Game();
    g.start();
    g.state.inventory = ['pen', 'helmet'];
    g.combine('pen', 'helmet');
    expect(g.has('copy')).toBe(false);
    g.state.scene = 'interrogation';
    expect(g.use('pen', 'memo').lines.join('')).toContain('只寫得出一個簽名');
    expect(g.look('door').lines.join('')).toContain('鎖上');
    g.combine('helmet', 'pen');
    expect(g.has('copy')).toBe(true);
    expect(g.use('copy', 'statement').lines.join('')).toContain('中間隔了七天');
  });

  it('尾聲: cannot sign an empty envelope; the chain stops once named', () => {
    const g = playToEpilogue();
    g.combine('pen', 'envelope');
    expect(g.is('named')).toBe(false);
    expect(g.look('monitor').lines.join('')).toContain('又放下一節');
    g.combine('copy', 'envelope');
    g.combine('pen', 'envelope');
    expect(g.look('monitor').lines).toContain('吊鏈停了。');
  });

  it('rewind returns to the start of 尾聲 after the anonymous ending', () => {
    const g = playToEpilogue();
    g.look('door');
    g.look('door');
    expect(g.state.ending).toBe('anonymous');
    const out = g.rewind('epilogue');
    expect(g.state.ending).toBeNull();
    expect(g.state.scene).toBe('epilogue');
    expect(out.events[0]).toEqual({ type: 'scene', id: 'epilogue', at: 0 });
    expect(g.has('copy')).toBe(true);
  });
});
