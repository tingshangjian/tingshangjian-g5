/* POST /api/ai/explain  白話說明（F05 名詞、F03 出庭準備清單、F04 迷思解說等）。
   名詞會先查名詞表（glossary.json），AI 只能依名詞表與規則做白話化，不能自創法條。 */
import { generate, withFallback } from '../gemini.js';
import { loadGlossary } from '../content.js';

const KIND_RULE = {
  term: '用白話解釋這個法律名詞，舉一個生活例子。',
  checklist: '依使用者的情境，列出出庭前要準備的文件與注意事項（例如開庭通知書、身分證件、證據影本），每點一句。',
  myth: '說明這個常見迷思為什麼對或錯，語氣中立。',
  general: '用白話回答這個與法庭程序有關的一般性問題。',
};

export default async function explain(req, res) {
  const b = req.body ?? {};
  const kind = KIND_RULE[b.kind] ? b.kind : 'general';
  const input = String(b.input ?? '');
  const glossary = loadGlossary();
  const hit = glossary.find((g) => g.term === input || g.aliases.includes(input));

  const result = await withFallback(
    async () => {
      const out = await generate({
        json: true,
        temperature: 0.4,
        system: [
          '你是法庭素養教學平台的白話解說員。使用台灣繁體中文，適合一般民眾，不提供個案法律意見。',
          KIND_RULE[kind],
          hit ? `必須以這份審核過的資料為準，不可與它矛盾：${JSON.stringify(hit)}` : '如果不確定，就說明「建議向專業人士確認」，不要編造法條。',
          '只輸出 JSON：{"title":"...","text":"100 字以內的說明","points":["最多 5 點"],"references":["只能填資料中有的法源，沒有就空陣列"]}',
        ].join('\n'),
        contents: `${input}${b.context ? `\n情境：${b.context}` : ''}`,
      });
      return {
        title: String(out.title ?? input),
        text: String(out.text ?? ''),
        points: (out.points ?? []).map(String).slice(0, 5),
        references: hit?.law_ref ? [hit.law_ref] : [],
      };
    },
    async () => {
      // 優先順序：各組事先寫好的 fallback → 名詞表 → 通用說明
      if (b.fallback?.text) return { title: String(b.fallback.title ?? input), text: String(b.fallback.text), points: (b.fallback.points ?? []).map(String), references: hit?.law_ref ? [hit.law_ref] : [] };
      if (hit) return { title: hit.term, text: hit.plain, points: [hit.short], references: hit.law_ref ? [hit.law_ref] : [] };
      return { title: input || '說明', text: '目前是固定回應模式，這裡會顯示事先寫好的說明。請在呼叫時提供 fallback 內容。', points: [], references: [] };
    },
  );
  res.json(result);
}
