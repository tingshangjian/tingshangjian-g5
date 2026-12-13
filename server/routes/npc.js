/* POST /api/ai/npc  NPC 對話（引導式情境）
   規則：
   1. AI 只負責「判斷玩家在問哪個話題」和「用角色口吻說話」。
   2. 能不能拿到證據，由程式依角色卡的條件決定，不是 AI 決定。
   3. AI 只能說出該話題 reply_facts 裡的事實，不能自己編新事實。 */
import { generate, historyText, withFallback } from '../gemini.js';
import { httpError, loadCase } from '../content.js';

function classifyMock(ch, message) {
  const text = String(message);
  let best = null;
  let bestHits = 0;
  for (const t of ch.topics) {
    const hits = t.keywords.filter((k) => text.includes(k)).length;
    if (hits > bestHits) {
      best = t.id;
      bestHits = hits;
    }
  }
  return best;
}

async function classifyLive(ch, message, history) {
  const list = ch.topics.map((t) => `- ${t.id}：${t.label}（例：${t.example_questions.join('、')}）`).join('\n');
  const out = await generate({
    json: true,
    temperature: 0,
    system: '你是對話分類器。判斷玩家最新一句話在問下列哪一個話題。都不符合就回傳 null。只輸出 JSON：{"topic_id": "話題 id 或 null"}',
    contents: `話題清單：\n${list}\n\n先前對話：\n${historyText(history)}\n\n玩家最新一句：${message}`,
  });
  const id = out?.topic_id ?? null;
  return ch.topics.some((t) => t.id === id) ? id : null;
}

function decide(ch, topicId, found) {
  const topic = ch.topics.find((t) => t.id === topicId) ?? null;
  if (!topic) return { topic: null, off: true, locked: false, evidence: null };
  const locked = (topic.requires_evidence_ids ?? []).some((id) => !found.includes(id));
  const evidence = !locked && topic.gives_evidence_id && !found.includes(topic.gives_evidence_id) ? topic.gives_evidence_id : null;
  return { topic, off: false, locked, evidence };
}

function suggestionsFor(ch, currentTopicId, found, asked = []) {
  // 不再建議剛問過或已經問過的問題
  const fresh = ch.topics.filter((t) => t.id !== currentTopicId && !t.example_questions.some((q) => asked.includes(q)));
  const pending = fresh.filter((t) => t.gives_evidence_id && !found.includes(t.gives_evidence_id));
  const others = fresh.filter((t) => !pending.includes(t));
  return [...pending, ...others].slice(0, 3).map((t) => t.example_questions[0]);
}

async function replyLive(ch, d, message, history, caseTitle) {
  let instruction;
  if (d.off) instruction = `玩家離題了。用你的口吻，一兩句話把話題拉回「${caseTitle}」。可參考：「${ch.off_topic_line}」`;
  else if (d.locked) instruction = `這件事現在還不能說。用你的口吻婉轉帶過。可參考：「${d.topic.locked_reply ?? ch.off_topic_line}」`;
  else instruction = `回答玩家。你只能使用以下事實，不可以增加任何新的事實、日期、金額或人物：\n${d.topic.reply_facts.map((f) => `- ${f}`).join('\n')}`;

  return generate({
    temperature: 0.8,
    system: [
      `你在一個法庭素養教學平台裡扮演「${ch.title}${ch.name}」。`,
      `個性與立場：${ch.persona}`,
      `說話風格：${ch.speaking_style}`,
      '規則：使用台灣繁體中文口語；回答 60 字以內；不提到自己是 AI；不提供法律意見；不預測官司結果；不要用條列或表情符號。',
      `絕對不能：${ch.must_not.join('；')}`,
    ].join('\n'),
    contents: `${instruction}\n\n先前對話：\n${historyText(history, (s) => (s === 'user' ? '玩家' : s === 'npc' ? ch.name : '系統'))}\n\n玩家：${message}\n${ch.name}：`,
  });
}

export default async function npc(req, res) {
  const { case_id, character_id, message = '', history = [], found_evidence_ids = [] } = req.body ?? {};
  const asked = [...history.filter((t) => t.speaker === 'user').map((t) => t.text), message];
  const c = loadCase(case_id);
  const ch = c.characters.find((x) => x.id === character_id);
  if (!ch) throw httpError(400, 'CHARACTER_NOT_FOUND', '找不到這個角色');

  const result = await withFallback(
    async () => {
      const topicId = await classifyLive(ch, message, history);
      const d = decide(ch, topicId, found_evidence_ids);
      const reply = await replyLive(ch, d, message, history, c.title);
      return pack(ch, d, reply, found_evidence_ids, asked);
    },
    async () => {
      const d = decide(ch, classifyMock(ch, message), found_evidence_ids);
      const reply = d.off ? ch.off_topic_line : d.locked ? d.topic.locked_reply ?? ch.off_topic_line : d.topic.mock_reply;
      return pack(ch, d, reply, found_evidence_ids, asked);
    },
  );
  res.json(result);
}

function pack(ch, d, reply, found, asked) {
  const nextFound = d.evidence ? [...found, d.evidence] : found;
  return {
    reply,
    matched_topic_id: d.topic?.id ?? null,
    off_topic: d.off,
    evidence_given_id: d.evidence,
    suggestions: suggestionsFor(ch, d.topic?.id ?? null, nextFound, asked),
  };
}
