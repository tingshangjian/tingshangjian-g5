/* =========================================================
   範例頁：引導式情境對話（路徑 /examples/npc）
   這是「第三部分：引導式情境規則」的標準做法示範，
   第 3、4、5、6 組做對話類功能時，照這一頁的結構做。

   重點：
   1. 路線固定：StepProgress 顯示步驟，GoalCard 顯示本步目標與進度。
   2. 對話自由：玩家可以自由打字，也可以點建議問題。
   3. 證據由程式決定：AI 只負責說話，取得哪個證據由後端依角色卡判斷。
   4. 離題兩次就提醒使用提示（F10）。三層提示用 preset 事先寫好（demo 最穩定）。
   5. 目標完成後顯示小結卡，說明學到什麼，再進入下一步。
   6. 完成時呼叫 recordEvent() 記錄學習進度。
   ========================================================= */
import { useMemo, useState } from 'react';
import caseData from '../content/cases/CASE-RENT-001.json';
import type { CaseFile, ChatTurn } from '../types';
import { ai } from '../lib/aiClient';
import { recordEvent } from '../lib/learningEvents';
import { ChatTemplate } from '../templates';
import { Avatar, ButtonLink, Composer, HintButton, MyMessage, Notice, NpcMessage, SummaryCard, Suggestions, Typing } from '../components';

const CASE = caseData as CaseFile;
const STEPS = ['了解案情', '找證據', '整理時間線', '調查小結'];
const TARGET_EVIDENCE = ['EV-01', 'EV-02', 'EV-03', 'EV-04'];
/** 這一步的三層提示（事先寫好、可審核；有 preset 就不會呼叫 AI） */
const HINTS: [string, string, string] = [
  '想一想：要證明搬走時屋況良好，哪些東西可以證明你說的是真的？',
  '有沒有哪些資料其實在你自己或朋友手上？點交那天，還有誰在現場？',
  '幫你搬家的朋友可能拍了照片；當時在場的管理員可以當證人。去問問朋友和管理員。',
];

type Line = ChatTurn & { notice?: 'success' | 'info' };

export function GuidedChatExample() {
  const askable = CASE.characters.filter((c) => c.side !== 'court');
  const [charId, setCharId] = useState(askable[0].id);
  const [lines, setLines] = useState<Record<string, Line[]>>({});
  const [found, setFound] = useState<string[]>(CASE.evidence.filter((e) => e.start_found).map((e) => e.id));
  const [suggestions, setSuggestions] = useState<string[]>(askable[0].topics.slice(0, 2).map((t) => t.example_questions[0]));
  const [offTopic, setOffTopic] = useState(0);
  const [loading, setLoading] = useState(false);

  const char = askable.find((c) => c.id === charId)!;
  const myLines = lines[charId] ?? [];
  const done = TARGET_EVIDENCE.every((id) => found.includes(id));
  const items = useMemo(
    () => TARGET_EVIDENCE.map((id) => ({ label: CASE.evidence.find((e) => e.id === id)!.title, done: found.includes(id) })),
    [found],
  );

  function push(id: string, line: Line) {
    setLines((old) => ({ ...old, [id]: [...(old[id] ?? []), line] }));
  }

  function switchChar(id: string) {
    setCharId(id);
    const c = askable.find((x) => x.id === id)!;
    setSuggestions(c.topics.slice(0, 2).map((t) => t.example_questions[0]));
  }

  async function send(text: string) {
    push(charId, { speaker: 'user', text });
    setLoading(true);
    try {
      const res = await ai.npcChat({
        case_id: CASE.case_id,
        character_id: charId,
        step_id: 'find_evidence',
        message: text,
        history: myLines.slice(-10),
        found_evidence_ids: found,
      });
      push(charId, { speaker: 'npc', text: res.reply, character_id: charId });
      setSuggestions(res.suggestions);
      if (res.evidence_given_id && !found.includes(res.evidence_given_id)) {
        const ev = CASE.evidence.find((e) => e.id === res.evidence_given_id);
        const next = [...found, res.evidence_given_id];
        setFound(next);
        push(charId, { speaker: 'system', text: `取得新證據：${ev?.title}`, notice: 'success' });
        if (TARGET_EVIDENCE.every((id) => next.includes(id))) {
          recordEvent({ group: 'group3', feature: 'F06', case_id: CASE.case_id, event: 'step_completed', score: 1, skills: { evidence: 1 }, detail: { step: 'find_evidence' } });
        }
      }
      const off = res.off_topic ? offTopic + 1 : 0;
      setOffTopic(off);
      if (off >= 2) push(charId, { speaker: 'system', text: '好像離題了。可以點右上角「需要提示」，看看下一步該問什麼。', notice: 'info' });
    } catch {
      push(charId, { speaker: 'system', text: '連線有點問題，請再試一次。', notice: 'info' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <ChatTemplate
      title={CASE.title}
      moduleTag="B 案件調查"
      backTo="/"
      steps={{ steps: STEPS, current: 1 }}
      right={
        <HintButton group="group3" feature="F10" caseId={CASE.case_id} stepId="find_evidence" preset={HINTS}
          goal="找出退租時屋況良好的證據" progress={`已找到 ${found.length}／${TARGET_EVIDENCE.length} 項證據`} />
      }
      goal={{ goal: '找出退租時屋況良好的證據', progressText: `已找到 ${found.filter((f) => TARGET_EVIDENCE.includes(f)).length}／${TARGET_EVIDENCE.length} 項`, items }}
      composer={
        done ? (
          <ButtonLink to="/g3/timeline" block>下一步：整理時間線</ButtonLink>
        ) : (
          <>
            <Suggestions items={suggestions} onPick={send} />
            <Composer placeholder={`問${char.title}${char.name}…`} disabled={loading} onSend={send} />
          </>
        )
      }
    >
      <div className="suggestions" role="tablist" aria-label="詢問對象">
        {askable.map((c) => (
          <button key={c.id} type="button" role="tab" aria-selected={c.id === charId}
            className={`suggestion${c.id === charId ? ' suggestion--active' : ''}`} onClick={() => switchChar(c.id)}>
            <Avatar text={c.avatar_text} />
            {c.title}
          </button>
        ))}
      </div>
      {myLines.length === 0 && (
        <Notice text={c2s(char.side)} />
      )}
      {myLines.map((l, i) =>
        l.speaker === 'user' ? <MyMessage key={i} text={l.text} /> :
        l.speaker === 'npc' ? <NpcMessage key={i} name={i === myLines.findIndex((x) => x.speaker === 'npc') ? `${char.title}　${char.name}` : undefined} avatarText={char.avatar_text} text={l.text} /> :
        <Notice key={i} tone={l.notice ?? 'info'} text={l.text} />,
      )}
      {loading && <Typing who={char.name} />}
      {done && (
        <SummaryCard
          points={TARGET_EVIDENCE.map((id) => {
            const ev = CASE.evidence.find((e) => e.id === id)!;
            return `${ev.title}：${ev.why_useful}`;
          })}
          source="教學用範例，內容待法律專家審核"
        />
      )}
    </ChatTemplate>
  );
}

function c2s(side: string) {
  if (side === 'opponent') return '對造通常不會配合提供證據。想想看，哪些證據其實在你自己手上？';
  if (side === 'ally') return '朋友可能記得你忘記的細節。';
  return '中立的第三人看到的經過，可以成為證人說法。';
}
