# CLAUDE.md — 〈吊鉤〉專案慣例

## 這是什麼
Midnight Scenes 風格的像素點擊恐怖冒險原型。故事依據 `SCRIPT.md`（劇本是設計來源；改內容先改劇本）。

## 指令
- `npm test` — vitest（必須全綠才能提交）
- `npm run build` — Vite production build（必須通過）
- `npm run build && npm run e2e` — 用 playwright-core + 本機 Chrome 跑通關煙霧測試
- `npm run dev` — 開發伺服器

## 架構
- `src/engine.js` — `Game`：純邏輯，沒有 DOM。動作 `start/look/use/inspect/combine/rewind` 都回傳 `{ lines, events }`。
- `src/content/` — 所有劇情文字與謎題邏輯（`scenes.js`、`items.js`、`endings.js`）。hotspot 形狀見 `scenes.js` 開頭註解。
- `src/render/` — `palette.js`（16 色，唯一色源）、`art.js`（每個場景一個 `draw(p, g, t)`，只能呼叫 `p.r(colorIndex, x, y, w, h)`）、`renderer.js`。
- `src/ui.js` — DOM：輸出佇列（一行一行顯示、場景卡、結局）、道具欄、走路、點擊判定。`createUI(root, { instant, noCanvas })` 讓 jsdom 測試可用。
- `src/audio.js` — 極簡 WebAudio 音效。
- `window.__diaogou` — 開發／e2e 用的 UI handle。

## 規則
- 玩家看得到的文字一律**繁體中文**；識別字用英文。
- 調性：克制、憂傷。**不得**加入 jump scare、死者（阿賢）的鬼影／臉／聲音、血。怪事只能來自曾萬福自己的筆跡、焊接、簽名。
- 不改寓意與翻轉：03:17 是簽名時間；他早就報過吊鏈磨損，然後簽了偽證。
- 畫面固定 320×180、顏色只能用 `PALETTE` 索引（測試會檢查）。不要引入外部圖片或圖像生成 API。
- 不要加 UI 框架（不要 React／shadcn）。保持依賴極少。
- 新增 hotspot：放進 `scenes.js`，需有 `id/name/rect/look`；rect 要在畫面內（測試會檢查）。新增道具要同時在 `items.js` 與 `art.js` 的 `ICONS` 加上。
- 道具合併的 key 是排序後的兩個 id 以 `+` 相連（例：`envelope+pen`）。
- 改了關鍵路徑，要同步更新 `tests/helpers.js`、`tests/ui.test.js`、`scripts/e2e.mjs` 與 `SCRIPT.md` 附錄 A。
- 跑 `pkill -f` 時小心：模式會匹配到自己的 shell 指令。
