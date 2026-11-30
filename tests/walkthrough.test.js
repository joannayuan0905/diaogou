import { describe, it, expect } from 'vitest';
import { playToEpilogue } from './helpers.js';

describe('critical path', () => {
  it('reaches the true ending 〈寄件人〉', () => {
    const g = playToEpilogue();
    g.combine('copy', 'envelope');
    g.combine('pen', 'notebook');
    g.combine('pen', 'envelope');
    const chainBefore = g.state.chain;
    const out = g.look('door');
    expect(out.events).toContainEqual({ type: 'ending', id: 'signed' });
    expect(g.state.ending).toBe('signed');
    expect(g.state.chain).toBe(chainBefore);
  });

  it('reaches the anonymous ending if he mails without a name (after one warning)', () => {
    const g = playToEpilogue();
    const warn = g.look('door');
    expect(warn.lines.join('')).toContain('沒有寄件人');
    expect(g.state.ending).toBeNull();
    g.look('door');
    expect(g.state.ending).toBe('anonymous');
  });

  it('the desk hotspot also accepts the epilogue items', () => {
    const g = playToEpilogue();
    g.use('copy', 'desk');
    g.use('pen', 'desk'); // 先寫小簿子
    g.use('pen', 'desk'); // 再署名
    expect(g.is('ledgerDone')).toBe(true);
    expect(g.is('named')).toBe(true);
  });

  it('the twist: chain link is traded away, carbon copy surfaces only in 筆錄室', () => {
    const g = playToEpilogue();
    expect(g.has('link')).toBe(false);
    expect(g.has('helmet')).toBe(false);
    expect(g.state.inventory).toEqual(expect.arrayContaining(['pen', 'notebook', 'envelope', 'hongbao', 'copy']));
  });
});
