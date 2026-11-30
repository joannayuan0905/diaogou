import './style.css';
import { createUI } from './ui.js';

// 掛在 window 上，方便 scripts/e2e.mjs 和開發時在 console 檢查狀態。
window.__diaogou = createUI(document.getElementById('app'));
