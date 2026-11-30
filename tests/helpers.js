import { expect } from 'vitest';
import { Game } from '../src/engine.js';

/** 關鍵路徑：從守衛亭一路走到尾聲。回傳停在尾聲的 Game。 */
export function playToEpilogue() {
  const g = new Game();
  g.start();
  // 場景一
  g.look('drawer');
  g.use('pen', 'logbook'); // 冷筆，寫不出來
  g.use('pen', 'thermos');
  g.use('pen', 'logbook');
  g.look('monitor');
  expect(g.state.scene).toBe('factory');
  // 場景二
  g.look('checklist');
  g.look('helmet');
  g.look('chain');
  g.look('chain');
  g.look('chain');
  g.look('shutter');
  expect(g.state.scene).toBe('apartment');
  // 場景三
  g.look('settlement');
  g.look('mailbox');
  g.look('door');
  expect(g.state.scene).toBe('banquet');
  // 場景四
  g.look('lottery');
  g.use('link', 'boss');
  g.look('stairs');
  expect(g.state.scene).toBe('interrogation');
  // 場景五
  g.use('pen', 'statement'); // 手停住
  expect(g.state.scene).toBe('interrogation');
  g.combine('pen', 'helmet');
  g.use('pen', 'statement');
  expect(g.state.scene).toBe('epilogue');
  return g;
}

