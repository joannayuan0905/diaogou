// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createUI } from '../src/ui.js';

const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');

function mount() {
  document.body.innerHTML = html.match(/<body>([\s\S]*)<\/body>/)[1];
  return createUI(document.getElementById('app'), { instant: true, noCanvas: true });
}

/** 把字和場景卡全部點掉，回傳看過的字。 */
function drain(ui) {
  const seen = [];
  for (let i = 0; i < 200 && (ui.mode === 'card' || ui.busy() || ui.text); i++) {
    if (ui.text) seen.push(ui.text);
    if (ui.mode === 'card') ui.closeCard();
    else if (ui.busy()) ui.advance();
    else break;
  }
  if (ui.text) seen.push(ui.text);
  return seen;
}

const item = (id) => document.querySelector(`[data-item="${id}"]`);
const useItem = (ui, id, hotspot) => {
  item(id).click();
  ui.clickHotspot(hotspot);
  return drain(ui);
};
const look = (ui, hotspot) => {
  ui.clickHotspot(hotspot);
  return drain(ui);
};
const combine = (ui, a, b) => {
  item(a).click();
  item(b).click();
  return drain(ui);
};

describe('browser UI (jsdom)', () => {
  let ui;
  beforeEach(() => {
    ui = mount();
  });

  it('title → scene card → intro text', () => {
    expect(ui.mode).toBe('title');
    document.getElementById('start').click();
    expect(ui.mode).toBe('card');
    expect(document.querySelector('#card h2').textContent).toBe('場景一　守衛亭');
    ui.closeCard();
    expect(ui.mode).toBe('play');
    expect(ui.text).toContain('凌晨兩點五十八分');
    expect(document.getElementById('msg-more').hidden).toBe(false);
  });

  it('plays from the title screen through all five scenes to 〈寄件人〉 using clicks only', () => {
    document.getElementById('start').click();
    drain(ui);
    const where = () => document.getElementById('where').textContent;

    look(ui, 'drawer');
    expect(document.querySelectorAll('#inv-list .item')).toHaveLength(2);
    useItem(ui, 'pen', 'thermos');
    expect(useItem(ui, 'pen', 'logbook')).toContain('03:17　曾萬福');
    look(ui, 'monitor');
    expect(where()).toContain('鋼構廠');

    look(ui, 'checklist');
    look(ui, 'helmet');
    look(ui, 'chain');
    look(ui, 'chain');
    look(ui, 'chain');
    useItem(ui, 'link', 'toolbox');
    look(ui, 'shutter');
    expect(where()).toContain('阿賢家');

    for (let i = 0; i < 3; i++) look(ui, 'bars');
    look(ui, 'settlement');
    look(ui, 'mailbox');
    look(ui, 'door');
    expect(where()).toContain('尾牙');

    look(ui, 'chair');
    look(ui, 'lottery');
    useItem(ui, 'link', 'boss');
    expect(item('hongbao')).toBeTruthy();
    look(ui, 'stairs');
    expect(where()).toContain('筆錄室');

    expect(combine(ui, 'pen', 'helmet').join('')).toContain('事故前七天');
    useItem(ui, 'pen', 'statement');
    expect(where()).toContain('尾聲');

    combine(ui, 'copy', 'envelope');
    combine(ui, 'pen', 'notebook');
    combine(ui, 'pen', 'envelope');
    look(ui, 'door');
    expect(ui.mode).toBe('ending');
    const ending = document.getElementById('ending');
    expect(ending.hidden).toBe(false);
    expect(ending.querySelector('h2').textContent).toBe('終・寄件人');
    expect(ending.textContent).toContain('03:17 不是阿賢走的時間');
    expect(document.getElementById('retry').hidden).toBe(true);

    document.getElementById('restart').click();
    expect(ui.mode).toBe('card');
    expect(ui.game.state.inventory).toEqual([]);
  });

  it('selecting an item then clicking it again inspects it', () => {
    document.getElementById('start').click();
    drain(ui);
    look(ui, 'drawer');
    item('notebook').click();
    expect(document.getElementById('sel').textContent).toContain('小簿子');
    item('notebook').click();
    expect(ui.text).toContain('小簿子');
    expect(document.getElementById('sel').textContent).toBe('');
  });
});
