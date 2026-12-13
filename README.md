# 庭上見｜法庭素養學習平台（網頁版起始專案）

淡江大學資訊管理學系專題《庭上見》AI 模擬法庭與法庭素養學習平台。

## 快速開始

**Windows**：雙擊 `啟動庭上見.bat`（只要雙擊一次；第一次會自動安裝套件，完成後自動打開瀏覽器）。

**手動啟動（Windows、Mac 都可以）**：

```bash
npm install
cp .env.example .env     # Windows：copy .env.example .env
npm run dev              # 打開 http://localhost:5173
```

- 展示入口：http://localhost:5173/demo
- 引導式情境對話範例：http://localhost:5173/examples/npc
- 後端狀態：http://localhost:5173/api/health

## 開發規範

**所有規範都在 [AGENTS.md](./AGENTS.md)。** 開始寫程式之前，請把 AGENTS.md 交給你的 AI 工具（Codex 會自動讀取），並照第 21 節的開場提示詞開始。

每位組員只修改自己組的資料夾 `src/groups/groupN/`。
