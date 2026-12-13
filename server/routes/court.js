/* POST /api/ai/court  模擬法庭的一輪（F11、F12、F15、F16 共用）
   規則：
   1. 階段由程序規格（court_specs/*.json）控制。AI 只能建議「進入下一階段」，
      而且只能是規格裡的下一個階段，不能跳。
   2. AI 判斷使用者發言是否符合目前階段，不符合時給出程序提醒（F13）。
   3. AI 不預測判決結果、不提供個案法律意見。 */
import { generate, historyText, withFallback } from '../gemini.js';
import { httpError, loadCase, loadCourtSpec } from '../content.js';

const SPEAKERS = ['judge', 'clerk', 'opponent', 'witness', 'mediator', 'lay_judge', 'pro_judge', 'system'];
const WARNING_CODES = ['SPEAK_WITHOUT_PERMISSION', 'OFF_ISSUE', 'UNKNOWN_EVIDENCE', 'WRONG_STAGE', 'IMPROPER_ADDRESS', 'EMOTIONAL'];
const NAMES = { judge: '審判長', clerk: '書記官', opponent: '對造', witness: '證人', mediator: '調解委員', lay_judge: '國民法官', pro_judge: '職業法官', user: '使用者', plaintiff: '原告', defendant: '被告', party: '當事人', system: '系統' };

const EMOTIONAL_WORDS = ['騙子', '不要臉', '可惡', '爛人', '去死', '白痴'];

function mockTurn(spec, idx, message) {
  const host = spec.host?.speaker ?? 'judge';
  const stage = spec.stages[idx];
  const next = spec.stages[idx + 1] ?? null;
  if (!message.trim()) return { turns: [{ speaker: host, text: stage.judge_opening }], warning: null, next_stage_id: null };
  if (EMOTIONAL_WORDS.some((w) => message.includes(w))) {
    return {
      turns: [{ speaker: host, text: '請注意秩序，針對事實與證據陳述就好。' }],
      warning: { code: 'EMOTIONAL', message: '發言帶有情緒性字眼', explain: '情緒性的指責不會被當作證據，請針對爭點與證據說明。' },
      next_stage_id: null,
    };
  }
  const turns = [{ speaker: host, text: spec.ack_line ?? '好，本院記明筆錄。' }, ...(stage.mock_turns ?? [])];
  if (next) turns.push({ speaker: host, text: next.judge_opening });
  return { turns, warning: null, next_stage_id: next?.id ?? null };
}

async function liveTurn(c, spec, idx, body) {
  const stage = spec.stages[idx];
  const next = spec.stages[idx + 1] ?? null;
  const out = await generate({
    json: true,
    temperature: 0.6,
    system: [
      `你是法庭素養教學平台的「模擬程序引擎」，主持人是${spec.host?.title ?? '審判長'}（speaker 用 ${spec.host?.speaker ?? 'judge'}）。`,
      `由你扮演的角色：${spec.ai_roles ?? '審判長、書記官與對造'}`,
      '依真實程序主持，語氣正式但友善，使用台灣繁體中文，每句 60 字以內。',
      '不預測判決結果、不提供個案法律意見、不編造案件資料以外的事實。',
      '判斷使用者發言是否符合「目前階段可以做的事」。不符合時給出 warning（code 只能是：' + WARNING_CODES.join('、') + '），並由主持人提醒。',
      '只有當目前階段的目的已達成時，advance 才是 true。advance 為 true 時，不要替下一階段開場，程式會自動加上下一階段的開場白。',
      '只輸出 JSON：{"turns":[{"speaker":"judge|clerk|opponent|witness|mediator|lay_judge|pro_judge","text":"..."}],"warning":null 或 {"code":"...","message":"一句話","explain":"為什麼"},"advance":true 或 false}',
    ].join('\n'),
    contents: [
      `案件：${c.title}。${c.summary}`,
      `使用者身分：${NAMES[body.user_role] ?? body.user_role}；手上的證據：${(body.evidence_ids ?? []).join('、') || '無'}`,
      `不爭執事項：${c.undisputed_facts.join('；')}`,
      `爭點：${c.issues.join('；')}`,
      `目前階段：${stage.name}（目的：${stage.goal}；可以做的事：${stage.user_can.join('、')}）`,
      `下一階段：${next ? next.name : '無（這是最後階段）'}`,
      `先前對話：\n${historyText(body.history, (s) => NAMES[s] ?? s)}`,
      `程序：${spec.name}`,
      `使用者這次發言：${body.message || '（未發言，請主持人開場或推進）'}`,
    ].join('\n'),
  });
  const turns = (Array.isArray(out.turns) ? out.turns : [])
    .filter((t) => SPEAKERS.includes(t.speaker) && typeof t.text === 'string')
    .slice(0, 3);
  if (turns.length === 0) throw new Error('AI 沒有產生發言');
  const w = out.warning;
  const warning = w && WARNING_CODES.includes(w.code) ? { code: w.code, message: String(w.message), explain: String(w.explain) } : null;
  const advance = Boolean(out.advance && next);
  if (advance) turns.push({ speaker: spec.host?.speaker ?? 'judge', text: next.judge_opening });
  return { turns, warning, next_stage_id: advance ? next.id : null };
}

export default async function court(req, res) {
  const body = req.body ?? {};
  const c = loadCase(body.case_id);
  const spec = loadCourtSpec(body.spec_id ?? 'civil');
  const idx = spec.stages.findIndex((s) => s.id === body.stage_id);
  if (idx < 0) throw httpError(400, 'STAGE_NOT_FOUND', '找不到這個程序階段');
  const message = String(body.message ?? '');
  const result = await withFallback(
    () => liveTurn(c, spec, idx, { ...body, message }),
    () => mockTurn(spec, idx, message),
  );
  res.json(result);
}
