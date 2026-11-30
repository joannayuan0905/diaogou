// 真瀏覽器煙霧測試：用 production build 從標題一路點到真結局。
// 用法：npm run build && npm run e2e   （CHROME_PATH 可指定 Chrome/Chromium 路徑）
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { scenes } from '../src/content/scenes.js';

const PORT = 4317;
const candidates = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
const executablePath = candidates.find((p) => p && existsSync(p));

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], {
  stdio: ['ignore', 'pipe', 'inherit'],
});
const ready = new Promise((res, rej) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && res());
  server.on('exit', (code) => rej(new Error(`vite preview exited (${code}); is port ${PORT} in use?`)));
});

let browser;
try {
  await ready;
  browser = await chromium.launch(executablePath ? { executablePath } : {});
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`http://localhost:${PORT}/`);

  const state = () => page.evaluate(() => ({ mode: __diaogou.mode, busy: __diaogou.busy(), walking: __diaogou.walking, scene: __diaogou.game.state.scene }));
  async function drain() {
    for (let i = 0; i < 100; i++) {
      const s = await state();
      if (s.walking) await page.waitForTimeout(100);
      else if (s.mode === 'card') await page.click('#card');
      else if (s.busy) await page.click('#msg');
      else return s;
    }
    throw new Error('drain did not settle');
  }
  async function clickHotspot(id) {
    const scene = (await state()).scene;
    const h = scenes[scene].hotspots.find((x) => x.id === id);
    const [x, y, w, hh] = h.rect;
    const box = await page.locator('#screen').boundingBox();
    await page.mouse.click(box.x + ((x + w / 2) * box.width) / 320, box.y + ((y + hh / 2) * box.height) / 180);
    await page.waitForTimeout(50);
    return drain();
  }
  const pick = (id) => page.click(`[data-item="${id}"]`);
  async function use(item, id) {
    await pick(item);
    return clickHotspot(id);
  }
  async function combine(a, b) {
    await pick(a);
    await pick(b);
    return drain();
  }
  async function expectScene(id) {
    const s = await state();
    if (s.scene !== id) throw new Error(`expected scene ${id}, got ${s.scene}`);
    console.log(`  ✓ ${scenes[id].title}`);
  }

  await page.click('#start');
  await drain();
  await expectScene('guardhouse');
  await clickHotspot('drawer');
  await use('pen', 'thermos');
  await use('pen', 'logbook');
  await clickHotspot('monitor');
  await expectScene('factory');
  for (const id of ['checklist', 'helmet', 'chain', 'chain', 'chain', 'shutter']) await clickHotspot(id);
  await expectScene('apartment');
  for (const id of ['bars', 'settlement', 'mailbox', 'door']) await clickHotspot(id);
  await expectScene('banquet');
  await clickHotspot('lottery');
  await use('link', 'boss');
  await clickHotspot('stairs');
  await expectScene('interrogation');
  await combine('pen', 'helmet');
  await use('pen', 'statement');
  await expectScene('epilogue');
  await combine('copy', 'envelope');
  await combine('pen', 'envelope');
  await clickHotspot('door');
  const title = await page.textContent('#ending h2');
  if (!(await page.isVisible('#ending')) || title !== '終・寄件人') throw new Error(`ending not shown (${title})`);
  console.log(`  ✓ ${title}`);
  if (errors.length) throw new Error(`page errors: ${errors.join('; ')}`);
  console.log('e2e OK');
} catch (e) {
  console.error('e2e FAILED:', e.message);
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.kill('SIGKILL');
  process.exit(process.exitCode ?? 0);
}
