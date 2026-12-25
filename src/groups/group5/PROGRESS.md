# 第 5 組進度

## 2026-12-25
- 完成：
  - 被告模式：選擇身分 → 被告版開庭前準備（書記官問證據、證物補充）→ 六個階段（AI 扮演原告房客）→ 辯論終結。
  - 辯論終結後詢問要不要評分：「不用，離開」回 /g5；「要，幫我評分」依這一場的回答評分（live 用 AI，mock 用 lib/score.ts 的程式規則）。
- 還差：390 px 寬截圖、3 分鐘備用影片、`AI_MODE=live` 測試 AI 品質。

## 2026-12-13
- 草稿放進起始專案；加回開庭前準備、證物補充、未登記證物提醒、證人具結作證；全站填滿畫面（改了共用樣式，見 REQUESTS.md）。
- `npm run check` 0 錯誤；mock 模式從頭走到尾正常；部署到 Render（tingshangjian 帳號）。

## 2026-12-12
- 寫好 F13 草稿：ProcedureAlert、procedure.ts、CourtPage、stageGuide.json。
