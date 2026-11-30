# 〈吊鉤〉

像素點擊冒險〈吊鉤〉原型。物流倉儲夜班警衛曾萬福（64 歲）每晚都在簽到簿上發現一行他自己的簽名，時間永遠是 03:17。走過守衛亭、鋼構廠、阿賢家、尾牙、筆錄室，再回到天亮前的守衛亭。

- 完整劇本：[`SCRIPT.md`](SCRIPT.md)
- 低解析（320×180）、16 色 canvas 像素畫，點擊調查、道具欄跨場景解謎，五個場景＋尾聲，兩種結局。
- 純 Vite + 原生 JavaScript，沒有 UI 框架、沒有外部圖片。

## 需求

Node.js 18 以上（開發時用 Node 24）。

## 安裝與遊玩

```bash
npm install
npm run dev        # 開發伺服器，瀏覽器打開終端機顯示的網址（預設 http://localhost:5173）
```

或打包後預覽：

```bash
npm run build
npm run preview    # 預設 http://localhost:4173
```

## 操作

- 點場景裡的物件：主角走過去調查。
- 點道具欄的道具：拿在手上。接著點場景物件＝使用；點另一個道具＝合併；再點同一個道具＝細看。右鍵或 Esc 放下。
- 點對話框、空白鍵或 Enter：下一句。

## 測試

```bash
npm test           # vitest：遊戲邏輯、關鍵路徑、謎題條件、調色盤、jsdom 介面整套通關
npm run build && npm run e2e   # 用真的 Chrome 開 production build，從標題點到真結局
```

`npm run e2e` 需要本機有 Chrome／Chromium（預設找 `/usr/bin/google-chrome`，可用 `CHROME_PATH` 指定）。

## 目前狀態

已完成：完整劇本、五個場景＋尾聲＋兩種結局都可玩、像素場景與道具圖示、極簡音效（鐵鏈、筆、日光燈）、單元／介面／瀏覽器通關測試。

尚未完成：存檔、地下電台老歌的實際音樂、手機觸控最佳化、像素字型（目前用系統中文字型）、角色走路以外的動畫。
