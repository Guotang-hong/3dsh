# Asset Manifest

## 使用方式

貪食蛇遊戲使用 Three.js 程序化幾何繪製場地、蛇身與能量球，並以 Web Audio API 即時合成音效；不使用外部圖片或音效檔案。

| Asset | Source | Author | License | Purpose |
| --- | --- | --- | --- | --- |
| Three.js 0.160.0 | https://threejs.org/ | Three.js contributors | MIT | 3D WebGL 渲染；由 jsDelivr CDN 載入 |
| 場地主題、蛇身、蛇眼、障礙物、普通／金色能量球及光環 | 本專案程序化生成（`game.js`） | 專案作者 | 專案未指定授權 | 遊戲場景、關卡障礙、角色與食物效果 |
| 遊戲音效 | Web Audio API 即時合成（`game.js`） | 專案作者 | 無外部音效素材 | 開始、得分、暫停、過期與碰撞回饋 |
| `runnnnn.glb` | 專案內既有檔案，未載入 | 未確認 | 未確認 | 未用於本遊戲 |

## 備註

- 新增外部素材前，先確認授權並逐項補入此表。
- 遊戲需要網路連線取得 Three.js CDN 模組。
