# 6V6 排球少年

一款使用 HTML、CSS、JavaScript 與 Three.js 製作的 3D 校園排球網頁遊戲。

## 功能

- 6V6藍紅對抗與先得 5 分勝利規則
- 一傳、二傳、扣球觸球流程
- 6 名藍隊球員可切換控制
- AI 隊友移動與接球
- 排球少年風格角色、隊服與館內場景
- 開始畫面、暫停、得分、勝負與重新比賽介面
- 擊球粒子與 Web Audio 音效
- 桌面與手機版縮放支援

## 操作

- `W / A / S / D` 或方向鍵：移動
- `Space`：跳躍
- `J`：靠近球時擊球
- `Tab`：切換藍隊球員
- `P` 或 `Esc`：暫停／繼續
- `R`：重置比賽

## 啟動方式

在專案資料夾執行：

```powershell
python -m http.server 4173
```

然後開啟：

```text
http://127.0.0.1:4173/
```

## 專案結構

- `index.html`：頁面與 HUD
- `style.css`：介面與響應式版面
- `game.js`：3D 場景、物理、AI、計分與遊戲體驗
- `GAME_PLAN.md`：遊戲企劃
- `assets/ASSETS.md`：素材來源與授權紀錄
