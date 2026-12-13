# 第 5 組進度

## 2026-12-13
- 完成：
  - 草稿放進起始專案，依 types.ts、civil.json、共用元件修正；routes.tsx 已把 /g5/court 換成 CourtPage。
  - 加回原本 F11 的設計：開庭前準備（書記官問你有哪些證據 → 調整證物清單）、證物補充（加入證物清單）、提出未登記證物時的程序提醒、證人（管理員王先生）具結作證。這些是規範外的決定，已寫進 REQUESTS.md。
  - `npm run check`：0 錯誤。
  - 在瀏覽器用 AI_MODE=mock 從頭走到尾：六個階段、F13 程序提醒（情緒性發言、引用不存在的證物）、證人作證、程序表現小結、簡易回饋報告、逐字稿存進 tsj.court.transcript、recordEvent（started、step_completed、completed 含 warnings）都正常。
- 還差：
  - 390 px 寬截圖、3 分鐘備用影片。
  - `npm run build` 在 Windows 上確認。
  - 切 `AI_MODE=live` 測試 AI 品質（需要自己的 Gemini 金鑰）。

## 2026-12-12
- 寫好 F13 草稿：ProcedureAlert、procedure.ts、CourtPage、stageGuide.json。
