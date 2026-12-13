/* POST /api/ai/hint  三層提示（F10）。蘇格拉底式引導，第 1、2 層不直接給答案。 */
import { generate, withFallback } from '../gemini.js';

const LEVEL_RULE = {
  1: '第 1 層「方向提示」：只指出要往哪個方向想，不提具體答案。一到兩句。',
  2: '第 2 層「關鍵問題」：用一個問題引導使用者自己想到答案，不直接說出答案。',
  3: '第 3 層「答案解析」：說明答案與理由，並告訴使用者下一步可以怎麼做。',
};

// 固定回應是通用內容，任何功能都適用。各功能的具體提示請用 HintButton 的 preset 傳入。
const MOCK = {
  1: (goal) => `想一想：要完成「${goal}」，第一步應該先確認什麼？`,
  2: (_goal, progress) => `你現在的進度是「${progress}」。對照目標卡，還差哪一個部分？`,
  3: () => '把目標卡上還沒完成的項目一項一項做完就可以了。還是卡住的話，可以回頭再看一次這一步的說明。',
};

export default async function hint(req, res) {
  const b = req.body ?? {};
  const level = [1, 2, 3].includes(Number(b.level)) ? Number(b.level) : 1;
  const result = await withFallback(
    async () => ({
      level,
      text: await generate({
        temperature: 0.5,
        system: `你是法庭素養教學平台的學習助理，採用蘇格拉底式引導。使用台灣繁體中文，80 字以內，不提供個案法律意見。${LEVEL_RULE[level]}`,
        contents: `功能：${b.feature}\n這一步的目標：${b.goal}\n使用者目前進度：${b.progress}`,
      }),
    }),
    async () => ({ level, text: MOCK[level](b.goal || '這一步', b.progress || '剛開始') }),
  );
  res.json(result);
}
