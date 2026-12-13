/* POST /api/ai/feedback  學習回饋報告（F17）。第 4、5、6、7 組共用；評分規準與提示詞品質由第 7 組負責。
   規則：分數由 AI 依評分規準給，但總分由程式加總；分數會被限制在 0 到權重之間。
   法源只能引用名詞表裡有的 law_ref，不在清單內的會被濾掉。 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generate, historyText, withFallback } from '../gemini.js';
import { loadCase, loadGlossary, loadRubric } from '../content.js';

// 固定回應依活動分開（雙人對練再分原告、被告），找不到時用 single_court
const MOCKS = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'mocks', 'feedback.json'), 'utf8'));
const mockFor = (b) => MOCKS[b.activity === 'duo_court' ? `duo_court_${b.participant}` : b.activity] ?? MOCKS.single_court;
const NAMES = { judge: '審判長', clerk: '書記官', opponent: '對造', witness: '證人', mediator: '調解委員', lay_judge: '國民法官', pro_judge: '職業法官', user: '使用者', plaintiff: '原告', defendant: '被告', party: '當事人', system: '系統' };

function finalize(raw, rubric, req, allowedRefs) {
  const scores = rubric.items.map((item) => {
    const got = (raw.scores ?? []).find((s) => s.key === item.key) ?? {};
    const score = Math.max(0, Math.min(item.weight, Math.round(Number(got.score) || 0)));
    return { key: item.key, label: item.label, weight: item.weight, score, max: item.weight, comment: String(got.comment ?? '') };
  });
  const refs = (raw.references ?? []).map(String).filter((r) => allowedRefs.some((a) => r.includes(a)));
  return {
    report_id: `R-${Date.now()}`,
    case_id: req.case_id,
    activity: req.activity,
    participant: req.participant ?? 'user',
    total: scores.reduce((sum, s) => sum + s.score, 0),
    scores,
    strengths: (raw.strengths ?? []).map(String).slice(0, 3),
    improvements: (raw.improvements ?? []).map(String).slice(0, 3),
    references: refs,
    summary: String(raw.summary ?? ''),
    created_at: new Date().toISOString(),
  };
}

export default async function feedback(req, res) {
  const body = req.body ?? {};
  const c = loadCase(body.case_id);
  const rubric = loadRubric();
  const allowedRefs = [...new Set(loadGlossary().map((g) => g.law_ref).filter(Boolean))];

  const result = await withFallback(
    async () => {
      const raw = await generate({
        json: true,
        temperature: 0.3,
        timeoutMs: 45000,
        system: [
          '你是法庭素養教學平台的學習教練，不是裁判。依評分規準給分，重點是「哪裡做得對、哪裡可以改進、依據是什麼」。',
          '使用台灣繁體中文，語氣鼓勵但具體，每點 40 字以內，要指出逐字稿中的具體發言。',
          `評分規準：\n${rubric.items.map((i) => `- ${i.key}（${i.label}，滿分 ${i.weight}）：${i.description}`).join('\n')}`,
          `references 只能從這些法源中選：${allowedRefs.join('、') || '（目前沒有，請回傳空陣列）'}`,
          '只輸出 JSON：{"scores":[{"key":"procedure|issues|evidence|logic","score":數字,"comment":"..."}],"strengths":["..."],"improvements":["..."],"references":["..."],"summary":"一句話總評"}',
        ].join('\n'),
        contents: [
          `案件：${c.title}。爭點：${c.issues.join('；')}`,
          `活動：${body.activity}；評分對象：${NAMES[body.participant] ?? '使用者'}`,
          `逐字稿：\n${historyText(body.transcript ?? [], (s) => NAMES[s] ?? s).slice(0, 12000)}`,
        ].join('\n'),
      });
      return finalize(raw, rubric, body, allowedRefs);
    },
    async () => finalize(mockFor(body), rubric, body, allowedRefs.length ? allowedRefs : ['']),
  );
  res.json(result);
}
