# 驚魂館 Tycoon

3D 密室逃脫館／鬼屋經營模擬遊戲（React 19 + Vite + TypeScript + Three.js）。
從經營者視角觀察遊客闖關反應、調度設施與升級機關，打造廢棄醫院驚魂體驗。

## 本地運行

**Prerequisites:** Node.js

1. 安裝依賴：`npm install`
2. 開發模式：`npm run dev`
3. 測試：`npm test`
4. 構建：`npm run build`

## 部署

- `main` 分支為源碼；構建產出發布到 `gh-pages` 分支（legacy Pages，根目錄）。
- 構建時傳入 `VITE_BASE=/<repo-name>/`，例如：
  `VITE_BASE=/horror-tycoon/ npm run build`
- 線上把玩：https://lisjfixm.github.io/horror-tycoon/

## 專案結構

- `src/game/`：模擬邏輯、目錄（場景／升級／里程碑／藍圖）、型別、音效、測試。
- `src/three/`：Three.js 場景、道具、貼圖程序生成。
- `src/components/`：React UI（面板、結算、標題、暫停、標記等）。
