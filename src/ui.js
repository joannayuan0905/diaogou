// DOM 介面：把滑鼠／鍵盤轉成 Game 的動作，把 Game 的輸出排成一行一行的字、場景卡和結局。
import { Game, hotspotRect } from './engine.js';
import { W, H, ICONS } from './render/art.js';
import { renderFrame, canvasPainter } from './render/renderer.js';
import * as audio from './audio.js';

const SPEED = 0.09; // px per ms

export function createUI(root, opts = {}) {
  const instant = !!opts.instant;
  const $ = (sel) => root.querySelector(sel);
  const el = {
    canvas: $('#screen'),
    hover: $('#hover'),
    title: $('#title'),
    card: $('#card'),
    ending: $('#ending'),
    msg: $('#msg-text'),
    more: $('#msg-more'),
    where: $('#where'),
    inv: $('#inv-list'),
    sel: $('#sel'),
    mute: $('#mute'),
  };
  const ctx = opts.noCanvas ? null : el.canvas.getContext('2d');
  const game = new Game();
  const player = { x: 60, target: null, walking: false, facing: 1, onArrive: null };
  let queue = [];
  let selected = null;
  let mode = 'title'; // title | card | play | ending

  // ---------- output queue ----------

  function enqueue(out) {
    const lines = out.lines.map((text) => ({ kind: 'line', text }));
    // 場景卡插在換場那一刻（之後才是新場景的開場白）
    const sceneEvs = out.events.filter((e) => e.type === 'scene');
    for (const e of sceneEvs.reverse()) lines.splice(e.at, 0, { kind: 'card', id: e.id });
    for (const e of out.events) {
      if (e.type === 'sfx') audio.sfx(e.name);
      if (e.type === 'ending') lines.push({ kind: 'ending', id: e.id });
    }
    queue.push(...lines);
    advance();
    renderInventory();
  }

  function advance() {
    const next = queue.shift();
    if (!next) {
      el.msg.textContent = '';
      el.more.hidden = true;
      return;
    }
    if (next.kind === 'line') {
      el.msg.textContent = next.text;
      el.more.hidden = queue.length === 0;
    } else if (next.kind === 'card') showCard(next.id);
    else if (next.kind === 'ending') showEnding(next.id);
  }

  function busy() {
    return queue.length > 0;
  }

  // ---------- screens ----------

  function showCard(id) {
    const s = game.scenes[id];
    mode = 'card';
    el.msg.textContent = '';
    el.more.hidden = true;
    el.card.querySelector('h2').textContent = s.title;
    el.card.querySelector('p').textContent = s.time;
    el.card.hidden = false;
    el.canvas.style.filter = s.filter;
    el.where.textContent = `${s.title}｜${s.time}`;
    player.x = 40;
    player.target = null;
    player.walking = false;
    audio.setHum(id === 'guardhouse' || id === 'epilogue');
  }

  function closeCard() {
    el.card.hidden = true;
    mode = 'play';
    advance();
  }

  function showEnding(id) {
    const e = game.endings[id];
    mode = 'ending';
    el.msg.textContent = '';
    el.more.hidden = true;
    el.ending.querySelector('h2').textContent = e.title;
    const body = el.ending.querySelector('.ending-body');
    body.replaceChildren();
    for (const t of e.lines) body.append(para(t));
    if (e.truth.length) {
      const ul = document.createElement('ul');
      ul.className = 'truth';
      for (const t of e.truth) {
        const li = document.createElement('li');
        li.textContent = t;
        ul.append(li);
      }
      body.append(ul);
    }
    body.append(para(e.moral, 'moral'));
    el.ending.querySelector('#retry').hidden = !e.retry;
    el.ending.hidden = false;
    audio.setHum(false);
  }

  function para(text, cls) {
    const p = document.createElement('p');
    p.textContent = text;
    if (cls) p.className = cls;
    return p;
  }

  function start() {
    audio.resume();
    el.title.hidden = true;
    el.ending.hidden = true;
    selected = null;
    queue = [];
    enqueue(game.start());
  }

  function retry() {
    el.ending.hidden = true;
    selected = null;
    queue = [];
    enqueue(game.rewind('epilogue'));
  }

  // ---------- inventory ----------

  function renderInventory() {
    el.inv.replaceChildren();
    for (const id of game.state.inventory) {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.item = id;
      b.className = `item item-${id}${selected === id ? ' selected' : ''}`;
      b.title = game.items[id].name;
      b.setAttribute('aria-label', game.items[id].name);
      b.addEventListener('click', () => clickItem(id));
      const icon = document.createElement('canvas');
      icon.width = 16;
      icon.height = 16;
      const ictx = opts.noCanvas ? null : icon.getContext('2d');
      if (ictx) ICONS[id](canvasPainter(ictx));
      b.append(icon);
      li.append(b);
      el.inv.append(li);
    }
    el.sel.textContent = selected ? `手上：${game.items[selected].name}（再點一次看它；點別的道具＝合併；右鍵放下）` : '';
  }

  function clickItem(id) {
    if (mode !== 'play') return;
    if (busy()) return advance();
    if (!game.has(id)) return;
    if (selected === null) {
      selected = id;
      renderInventory();
      return;
    }
    const a = selected;
    selected = null;
    if (a === id) enqueue(game.inspect(id));
    else enqueue(game.combine(a, id));
  }

  // ---------- scene interaction ----------

  function hit(x, y) {
    const hs = game.visibleHotspots();
    for (let i = hs.length - 1; i >= 0; i--) {
      const [hx, hy, hw, hh] = hotspotRect(hs[i], game);
      if (x >= hx && x < hx + hw && y >= hy && y < hy + hh) return hs[i];
    }
    return null;
  }

  function walkTo(x, then) {
    const tx = Math.max(4, Math.min(W - 16, x - 6));
    if (instant) {
      player.x = tx;
      then?.();
      return;
    }
    player.facing = tx >= player.x ? 1 : -1;
    player.target = tx;
    player.walking = true;
    player.onArrive = then;
  }

  /** 點一個 hotspot：先走過去，再看（或用手上的道具）。 */
  function clickHotspot(id) {
    if (mode !== 'play') return;
    if (busy()) return advance();
    const h = game.visibleHotspots().find((x) => x.id === id);
    if (!h) return;
    const [hx, , hw] = hotspotRect(h, game);
    const item = selected;
    selected = null;
    renderInventory();
    walkTo(hx + hw / 2, () => {
      if (game.state.ending || game.state.scene == null) return;
      if (!game.visibleHotspots().includes(h)) return;
      enqueue(item ? game.use(item, id) : game.look(id));
    });
  }

  function toCanvas(e) {
    const r = el.canvas.getBoundingClientRect();
    return [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height];
  }

  el.canvas.addEventListener('click', (e) => {
    if (mode === 'card') return closeCard();
    if (mode !== 'play') return;
    if (busy()) return advance();
    const [x, y] = toCanvas(e);
    const h = hit(x, y);
    if (h) clickHotspot(h.id);
    else walkTo(x);
  });
  el.canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    selected = null;
    renderInventory();
  });
  el.canvas.addEventListener('mousemove', (e) => {
    if (mode !== 'play') return (el.hover.textContent = '');
    const [x, y] = toCanvas(e);
    const h = hit(x, y);
    el.canvas.classList.toggle('pointing', !!h);
    if (!h) return (el.hover.textContent = '');
    el.hover.textContent = selected ? `${game.items[selected].name} → ${h.name}` : h.name;
  });
  el.card.addEventListener('click', closeCard);
  $('#msg').addEventListener('click', () => mode === 'play' && busy() && advance());
  $('#start').addEventListener('click', start);
  $('#restart').addEventListener('click', start);
  $('#retry').addEventListener('click', retry);
  el.mute.addEventListener('click', () => {
    el.mute.textContent = audio.toggleMute() ? '聲音：關' : '聲音：開';
  });
  root.ownerDocument.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      selected = null;
      renderInventory();
    } else if (e.key === ' ' || e.key === 'Enter') {
      if (mode === 'card') closeCard();
      else if (mode === 'play' && busy()) advance();
      else return;
      e.preventDefault();
    }
  });

  // ---------- loop ----------

  let last = 0;
  function frame(t) {
    const dt = last ? Math.min(50, t - last) : 0;
    last = t;
    if (player.target != null) {
      const d = player.target - player.x;
      const stepPx = SPEED * dt;
      if (Math.abs(d) <= stepPx) {
        player.x = player.target;
        player.target = null;
        player.walking = false;
        const cb = player.onArrive;
        player.onArrive = null;
        cb?.();
      } else player.x += Math.sign(d) * stepPx;
    }
    renderFrame(ctx, game, player, t);
    requestAnimationFrame(frame);
  }
  if (!instant) requestAnimationFrame(frame);

  return {
    game,
    get mode() {
      return mode;
    },
    get text() {
      return el.msg.textContent;
    },
    get walking() {
      return player.target != null;
    },
    busy,
    advance,
    closeCard,
    clickHotspot,
    clickItem,
    start,
    retry,
  };
}
