// F11 單人 AI 模擬法庭＋F13 程序引導與錯誤即時提醒｜/g5/court｜ChatTemplate
// 流程：開庭前說明 → 開庭前準備（書記官問你有哪些證據，調整證物清單、提供證物補充）
//      → civil.json 六個階段（全程 F13 程序提醒；提出管理員證詞時證人具結作證）
//      → 辯論終結 → 同一頁顯示簡易回饋報告
// 證物清單、階段推進、程序提醒次數、流程結束都由程式決定；AI 只負責說話與判斷提醒。

import { useRef, useState, type ReactNode } from 'react';
import { ChatTemplate } from '../../../shared/templates';
import {
  Button,
  Card,
  Composer,
  FeedbackReportView,
  HintButton,
  List,
  ListItem,
  MyMessage,
  Notice,
  NpcMessage,
  Suggestions,
  SummaryCard,
  Term,
  Typing,
} from '../../../shared/components';
import { ai } from '../../../shared/lib/aiClient';
import { recordEvent } from '../../../shared/lib/learningEvents';
import { moduleTagOf } from '../../../app/groups';
import type {
  CaseFile,
  CourtSpec,
  CourtSpeaker,
  CourtTurn,
  Evidence,
  FeedbackReport,
  ProcedureWarning,
} from '../../../shared/types';
import civilSpecJson from '../../../shared/content/court_specs/civil.json';
import caseJson from '../../../shared/content/cases/CASE-RENT-001.json';
import guideJson from '../data/stageGuide.json';
import { ProcedureAlert } from '../components/ProcedureAlert';
import { EMPTY_STATS, STUCK_LIMIT, addTurn, skillsFrom, topWarning, type ProcedureStats } from '../lib/procedure';
import '../group5.css';

interface StageGuide {
  example: string;
  suggestions: string[];
  hints: [string, string, string];
}

interface GuideFile {
  stages: StageGuide[];
  evidence_purposes: Record<string, string>;
  evidence_keywords: Record<string, string[]>;
  not_in_case_words: string[];
  prep: { ask: string; suggestions: string[] };
  witness: { evidence_id: string; name: string; oath_line: string; testimony: string };
}

const SPEC = civilSpecJson as CourtSpec;
const CASE = caseJson as CaseFile;
const GUIDE = guideJson as unknown as GuideFile;
const CASE_ID = 'CASE-RENT-001';
const MODULE_TAG = moduleTagOf('F11');
const TRANSCRIPT_KEY = 'tsj.court.transcript';
const NET_ERROR = '連線有點問題，請再試一次。';
const PREP_STAGE_ID = 'PREP';

/** 說話者 → 畫面稱呼與頭像字 */
const SPEAKERS: Partial<Record<CourtSpeaker, { name: string; avatar: string }>> = {
  judge: { name: '審判長', avatar: '審' },
  clerk: { name: '書記官', avatar: '書' },
  opponent: { name: '被告（房東陳先生）', avatar: '房' },
  witness: { name: GUIDE.witness.name, avatar: '證' },
  system: { name: '系統', avatar: '系' },
};

type Phase = 'intro' | 'prep' | 'court' | 'ended' | 'report';

/** 對話區的一則項目 */
type ChatItem =
  | { kind: 'turn'; turn: CourtTurn; showName: boolean }
  | { kind: 'warning'; warning: ProcedureWarning; example: string }
  | { kind: 'summary'; title: string; points: string[] }
  | { kind: 'stuck'; goal: string; userCan: string }
  | { kind: 'notice'; text: string; tone: 'success' | 'error' | 'info' };

/** 證據名稱與關鍵字比對（程式判斷，不用 AI） */
function evidenceMentioned(text: string, ev: Evidence): boolean {
  const words = [ev.title, ...(GUIDE.evidence_keywords[ev.id] ?? [])];
  return words.some((w) => text.includes(w));
}

function purposeOf(ev: Evidence): string {
  return GUIDE.evidence_purposes[ev.id] ?? ev.description;
}

export function CourtPage() {
  const [phase, setPhase] = useState<Phase>('intro');
  const [prepDone, setPrepDone] = useState(false);
  const [owned, setOwned] = useState<string[]>([]);
  const [stageIndex, setStageIndex] = useState(0);
  const [items, setItems] = useState<ChatItem[]>([]);
  const [history, setHistory] = useState<CourtTurn[]>([]);
  const [busy, setBusy] = useState(false);
  const [stats, setStats] = useState<ProcedureStats>(EMPTY_STATS);
  const [stuckCount, setStuckCount] = useState(0);
  const [showEvidence, setShowEvidence] = useState(false);
  const [witnessDone, setWitnessDone] = useState(false);
  const [report, setReport] = useState<FeedbackReport | null>(null);
  const spokenRef = useRef<Set<string>>(new Set());

  const stage = SPEC.stages[stageIndex];
  const guide = GUIDE.stages[stageIndex] ?? GUIDE.stages[GUIDE.stages.length - 1];
  const isLastStage = stageIndex === SPEC.stages.length - 1;
  const ownedEvidence = CASE.evidence.filter((ev) => owned.includes(ev.id));
  const supplement = CASE.evidence.filter((ev) => !owned.includes(ev.id));

  function addItems(...next: ChatItem[]) {
    setItems((prev) => [...prev, ...next]);
  }

  /** 把發言補上 stage_id（AGENTS.md 第 13.2 節），轉成對話項目；同一角色只有第一則顯示名字 */
  function toTurnItems(turns: { speaker: CourtSpeaker; text: string }[], stageId: string): { list: CourtTurn[]; view: ChatItem[] } {
    const list: CourtTurn[] = turns.map((t) => ({ speaker: t.speaker, text: t.text, stage_id: stageId }));
    const view: ChatItem[] = list.map((turn) => {
      const first = !spokenRef.current.has(turn.speaker);
      spokenRef.current.add(turn.speaker);
      return { kind: 'turn', turn, showName: first };
    });
    return { list, view };
  }

  // ---------------- 開庭前準備：書記官問證據 ----------------

  function startPrep() {
    setPhase('prep');
    const ask = toTurnItems([{ speaker: 'clerk', text: GUIDE.prep.ask }], PREP_STAGE_ID);
    setItems(ask.view);
    recordEvent({ group: 'group5', feature: 'F11', case_id: CASE_ID, event: 'started' });
  }

  function answerPrep(text: string) {
    const message = text.trim();
    if (!message || prepDone) return;
    const mine: CourtTurn = { speaker: 'plaintiff', text: message, stage_id: PREP_STAGE_ID };

    // 程式比對：說到哪些證據，就登記哪些
    const matched = CASE.evidence.filter((ev) => evidenceMentioned(message, ev));
    const unknown = GUIDE.not_in_case_words.filter((w) => message.includes(w));
    const rest = CASE.evidence.filter((ev) => !matched.includes(ev));

    const lines: string[] = [];
    if (matched.length > 0) {
      lines.push(`好，已登記你要提出的證物：${matched.map((ev) => ev.title).join('、')}。`);
    } else {
      lines.push('我沒有對到你提到的證物。先不用擔心，下方「證物補充」列出了本案可能用得到的證據。');
    }
    if (unknown.length > 0) {
      lines.push(`你提到的「${unknown.join('、')}」不在本案資料裡，開庭時不能提出。`);
    }
    if (rest.length > 0) {
      lines.push(`另外整理了 ${rest.length} 項你沒提到、但可能用得到的證物，放在「證物補充」，按「加入證物清單」就能在開庭時使用。`);
    }

    const reply = toTurnItems([{ speaker: 'clerk', text: lines.join('') }], PREP_STAGE_ID);
    setOwned(matched.map((ev) => ev.id));
    setHistory([mine, ...reply.list]);
    addItems({ kind: 'turn', turn: mine, showName: false }, ...reply.view);
    setPrepDone(true);
    recordEvent({
      group: 'group5',
      feature: 'F11',
      case_id: CASE_ID,
      event: 'step_completed',
      detail: { stage_id: PREP_STAGE_ID, evidence_ids: matched.map((ev) => ev.id) },
    });
  }

  /** 證物補充：加入證物清單 */
  function addEvidence(ev: Evidence) {
    if (owned.includes(ev.id)) return;
    setOwned((prev) => [...prev, ev.id]);
    addItems({ kind: 'notice', tone: 'success', text: `已加入證物清單：${ev.title}` });
  }

  // ---------------- 開庭 ----------------

  /** 只有第一個階段用空白訊息取得開場 */
  async function startCourt() {
    setBusy(true);
    try {
      const res = await ai.courtTurn({
        case_id: CASE_ID,
        spec_id: 'civil',
        stage_id: SPEC.stages[0].id,
        user_role: 'plaintiff',
        message: '',
        history,
        evidence_ids: owned,
      });
      const opening = toTurnItems(res.turns, SPEC.stages[0].id);
      setHistory((prev) => [...prev, ...opening.list]);
      addItems({ kind: 'summary', title: '「開庭前準備」學到了', points: prepPoints(owned.length) }, ...opening.view);
      setPhase('court');
    } catch {
      addItems({ kind: 'notice', tone: 'error', text: NET_ERROR });
    } finally {
      setBusy(false);
    }
  }

  /** 程式判斷的程序提醒：提出沒有登記的證物（不呼叫 AI） */
  function localEvidenceCheck(message: string): ProcedureWarning | null {
    const wantsToSubmit = /提出|證據|證物|證明/.test(message);
    if (!wantsToSubmit) return null;
    const missing = supplement.find((ev) => evidenceMentioned(message, ev));
    if (!missing) return null;
    return {
      code: 'UNKNOWN_EVIDENCE',
      message: `你的證物清單裡沒有「${missing.title}」`,
      explain: '沒有登記的證物，開庭時不能拿出來用。可以先按「提出證據」，在「證物補充」把它加入證物清單，再提出一次。',
    };
  }

  /** 使用者發言 → （程式檢查）→ ai.courtTurn → F13 程序提醒 → 顯示回應 → 依 next_stage_id 推進 */
  async function send(text: string, callWitness = false) {
    const message = text.trim();
    if (!message || busy || phase !== 'court') return;
    setShowEvidence(false);

    const mine: CourtTurn = { speaker: 'plaintiff', text: message, stage_id: stage.id };
    const sent = [...history, mine];
    setHistory(sent);

    const local = localEvidenceCheck(message);
    if (local) {
      setStats(addTurn(stats, local.code));
      addItems({ kind: 'turn', turn: mine, showName: false }, { kind: 'warning', warning: local, example: guide.example });
      return;
    }

    addItems({ kind: 'turn', turn: mine, showName: false });
    setBusy(true);

    try {
      const res = await ai.courtTurn({
        case_id: CASE_ID,
        spec_id: 'civil',
        stage_id: stage.id,
        user_role: 'plaintiff',
        message,
        history: sent,
        evidence_ids: owned,
      });

      const warning = res.warning;
      const newStats = addTurn(stats, warning ? warning.code : null);
      setStats(newStats);
      const warningItems: ChatItem[] = warning ? [{ kind: 'warning', warning, example: guide.example }] : [];

      // 證人：提出管理員證詞、而且沒有程序提醒時，由程式安排證人具結作證
      const witness =
        callWitness && !warning && !witnessDone
          ? toTurnItems(
              [
                { speaker: 'judge', text: GUIDE.witness.oath_line },
                { speaker: 'witness', text: GUIDE.witness.testimony },
              ],
              stage.id,
            )
          : { list: [], view: [] };
      if (witness.list.length > 0) setWitnessDone(true);

      const nextIndex = res.next_stage_id ? SPEC.stages.findIndex((s) => s.id === res.next_stage_id) : -1;

      if (nextIndex === stageIndex + 1) {
        // 推進：最後一則就是下一階段的開場。順序：本階段回應 → 證人 → 本階段小結 → 下一階段開場
        const nextStage = SPEC.stages[nextIndex];
        const own = toTurnItems(res.turns.slice(0, -1), stage.id);
        const opening = toTurnItems(res.turns.slice(-1), nextStage.id);
        addItems(
          ...warningItems,
          ...own.view,
          ...witness.view,
          { kind: 'summary', title: `「${stage.name}」學到了`, points: [stage.teaching_note] },
          ...opening.view,
        );
        setHistory([...sent, ...own.list, ...witness.list, ...opening.list]);
        setStageIndex(nextIndex);
        setStuckCount(0);
        recordEvent({ group: 'group5', feature: 'F11', case_id: CASE_ID, event: 'step_completed', detail: { stage_id: stage.id } });
        return;
      }

      const own = toTurnItems(res.turns, stage.id);
      const transcript = [...sent, ...own.list, ...witness.list];
      setHistory(transcript);

      // 最後一個階段：發言一次、而且沒有程序提醒，就算辯論終結（AGENTS.md 第 13.2 節）
      if (isLastStage && !warning) {
        addItems(...own.view, { kind: 'summary', title: `「${stage.name}」學到了`, points: [stage.teaching_note] });
        finishCourt(transcript, newStats);
        return;
      }

      // 同一階段連續 3 次沒有推進 → 提醒卡，不自己跳階段
      const stuck = stuckCount + 1;
      const stuckItems: ChatItem[] =
        stuck >= STUCK_LIMIT ? [{ kind: 'stuck', goal: stage.goal, userCan: stage.user_can.join('、') }] : [];
      setStuckCount(stuck >= STUCK_LIMIT ? 0 : stuck);
      addItems(...warningItems, ...own.view, ...witness.view, ...stuckItems);
    } catch {
      addItems({ kind: 'notice', tone: 'error', text: NET_ERROR });
    } finally {
      setBusy(false);
    }
  }

  /** 「提出證據」：選一項後自動送出發言；管理員證詞會請證人到庭 */
  function submitEvidence(ev: Evidence) {
    void send(`原告提出${ev.title}，${purposeOf(ev)}。`, ev.id === GUIDE.witness.evidence_id);
  }

  /** 辯論終結：存逐字稿給第 7 組 F17 讀，記錄 completed（含程序提醒次數） */
  function finishCourt(transcript: CourtTurn[], finalStats: ProcedureStats) {
    setPhase('ended');
    try {
      sessionStorage.setItem(TRANSCRIPT_KEY, JSON.stringify(transcript.filter((t) => t.stage_id !== PREP_STAGE_ID)));
    } catch {
      // 瀏覽器不能存時不影響流程
    }
    recordEvent({
      group: 'group5',
      feature: 'F11',
      case_id: CASE_ID,
      event: 'completed',
      skills: skillsFrom(finalStats),
      detail: { warnings: finalStats.warnings, evidence_ids: owned },
    });
  }

  /** 同一頁產生簡易回饋報告 */
  async function makeReport() {
    setBusy(true);
    try {
      const res = await ai.feedback({
        case_id: CASE_ID,
        activity: 'single_court',
        participant: 'user',
        transcript: history.filter((t) => t.stage_id !== PREP_STAGE_ID),
      });
      setReport(res);
      setPhase('report');
    } catch {
      addItems({ kind: 'notice', tone: 'error', text: NET_ERROR });
    } finally {
      setBusy(false);
    }
  }

  function restart() {
    spokenRef.current = new Set();
    setPhase('intro');
    setPrepDone(false);
    setOwned([]);
    setStageIndex(0);
    setItems([]);
    setHistory([]);
    setStats(EMPTY_STATS);
    setStuckCount(0);
    setShowEvidence(false);
    setWitnessDone(false);
    setReport(null);
    window.scrollTo({ top: 0 });
  }

  // ---------------- 畫面 ----------------

  const finished = phase === 'ended' || phase === 'report';
  const steps = {
    steps: SPEC.stages.map((s) => s.name),
    current: finished ? SPEC.stages.length : phase === 'court' ? stageIndex : 0,
    label: phase === 'intro' || phase === 'prep' ? '開庭前準備' : undefined,
  };

  let goal;
  if (phase === 'intro') {
    goal = { goal: '以原告身分，依程序走完一次言詞辯論。', progressText: `共 ${SPEC.stages.length} 個階段` };
  } else if (phase === 'prep') {
    goal = {
      goal: '開庭前準備：告訴書記官你手上有哪些證據',
      progressText: `證物清單 ${owned.length}／${CASE.evidence.length} 項`,
      items: CASE.evidence.map((ev) => ({ label: ev.title, done: owned.includes(ev.id) })),
    };
  } else if (finished) {
    goal = { goal: '辯論終結。看看自己的程序表現，再產生回饋報告。', progressText: `程序提醒 ${stats.warnings} 次` };
  } else {
    goal = {
      goal: `${stage.name}：${stage.goal}`,
      progressText: `程序提醒 ${stats.warnings} 次`,
      items: stage.user_can.map((label) => ({ label: `你可以：${label}`, done: false })),
    };
  }

  const inPrep = phase === 'intro' || phase === 'prep';
  const right = (
    <HintButton
      key={inPrep ? PREP_STAGE_ID : stage.id}
      group="group5"
      feature="F11"
      goal={inPrep ? '告訴書記官你手上有哪些證據' : stage.goal}
      progress={inPrep ? '開庭前準備' : `目前在「${stage.name}」階段`}
      caseId={CASE_ID}
      stepId={inPrep ? PREP_STAGE_ID : stage.id}
      preset={
        inPrep
          ? [
              '想想看，從租屋到退租，你手上留下了哪些紀錄？',
              '簽約、付押金、退租那天，各有什麼東西可以證明？有沒有人在場看到？',
              '可以說：「我有租約、押金轉帳紀錄和退租點交照片，管理員王先生也看到點交經過。」',
            ]
          : guide.hints
      }
    />
  );

  let composer: ReactNode;
  if (phase === 'intro') {
    composer = (
      <Button variant="primary" block onClick={startPrep}>
        開始開庭前準備
      </Button>
    );
  } else if (phase === 'prep' && !prepDone) {
    composer = (
      <div className="stack gap-2">
        <Suggestions items={GUIDE.prep.suggestions} onPick={answerPrep} />
        <Composer placeholder="告訴書記官你有哪些證據…" onSend={answerPrep} />
      </div>
    );
  } else if (phase === 'prep') {
    composer = (
      <Button variant="primary" block onClick={startCourt} disabled={busy}>
        {busy ? '處理中…' : '開始開庭'}
      </Button>
    );
  } else if (phase === 'court') {
    const picks = isLastStage ? ['沒有要補充。', guide.example] : guide.suggestions.slice(0, 3);
    composer = (
      <div className="stack gap-2">
        <div className="row gap-2 wrap">
          <Button variant="pill" onClick={() => setShowEvidence((v) => !v)} disabled={busy}>
            {showEvidence ? '收起證據' : '提出證據'}
          </Button>
          <Suggestions items={picks} onPick={(t) => void send(t)} />
        </div>
        <Composer placeholder="輸入你要對法庭說的話…" disabled={busy} onSend={(t) => void send(t)} />
      </div>
    );
  } else if (phase === 'ended') {
    composer = (
      <Button variant="primary" block onClick={makeReport} disabled={busy}>
        {busy ? '處理中…' : '產生回饋報告'}
      </Button>
    );
  } else {
    composer = (
      <Button variant="primary" block onClick={restart}>
        再練習一次
      </Button>
    );
  }

  return (
    <ChatTemplate title="單人模擬法庭" moduleTag={MODULE_TAG} backTo="/g5" right={right} steps={steps} goal={goal} composer={composer}>
      {phase === 'intro' ? <IntroCard /> : null}

      {items.map((item, i) => (
        <ChatItemView key={i} item={item} />
      ))}

      {phase === 'prep' && prepDone ? (
        <>
          <EvidenceListCard title="我的證物" evidence={ownedEvidence} />
          <SupplementCard evidence={supplement} onAdd={addEvidence} />
        </>
      ) : null}

      {showEvidence && phase === 'court' ? (
        <>
          <Card tone="flat">
            <h3 className="t-h3">選一項要提出的證據</h3>
            {ownedEvidence.length === 0 ? (
              <p className="t-small t-muted">你的證物清單是空的，先從下方「證物補充」加入。</p>
            ) : (
              <List>
                {ownedEvidence.map((ev) => (
                  <ListItem key={ev.id} lead="證" title={ev.title} subtitle={purposeOf(ev)} onClick={() => submitEvidence(ev)} />
                ))}
              </List>
            )}
          </Card>
          <SupplementCard evidence={supplement} onAdd={addEvidence} />
        </>
      ) : null}

      {busy && phase !== 'ended' ? <Typing who="審判長" /> : null}
      {busy && phase === 'ended' ? <Notice tone="info" text="AI 教練正在整理回饋…" /> : null}

      {finished ? <ProcedureSummary stats={stats} /> : null}
      {phase === 'report' && report ? <FeedbackReportView report={report} caseTitle={CASE.title} /> : null}
    </ChatTemplate>
  );
}

function prepPoints(count: number): string[] {
  return [
    `開庭前先整理好證物，這次你的證物清單有 ${count} 項。`,
    '沒有登記的證物，開庭時不能拿出來用；真的出庭前，要把證據影本準備好。',
  ];
}

/** 開庭前說明卡 */
function IntroCard() {
  return (
    <Card>
      <h2 className="t-h3">開庭前說明</h2>
      <p className="t-body">你是{CASE.player_role}，要請求房東陳先生返還押金。</p>
      <p className="t-small t-muted">{CASE.summary}</p>
      <p className="t-small">
        開庭前，書記官會先問你手上有哪些證據，幫你整理證物清單。接著依序經過核對身分、<Term>訴之聲明</Term>、
        <Term>爭點</Term>整理、調查證據、<Term>言詞辯論</Term>、辯論終結。
      </p>
      <p className="t-small">要等審判長點到你再發言；說錯程序時，畫面會出現紅色的程序提醒，告訴你為什麼、下一句可以怎麼說。</p>
      <p className="t-caption t-muted">案件改編自公開裁判，人名與金額為虛構，內容待專家審核。</p>
    </Card>
  );
}

/** 我的證物 */
function EvidenceListCard({ title, evidence }: { title: string; evidence: Evidence[] }) {
  return (
    <Card tone="flat">
      <h3 className="t-h3">{title}</h3>
      {evidence.length === 0 ? (
        <p className="t-small t-muted">目前沒有登記證物。</p>
      ) : (
        <ul className="t-small g5-list">
          {evidence.map((ev) => (
            <li key={ev.id}>{ev.title}</li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** 證物補充：你沒提到、但可能用得到的證據 */
function SupplementCard({ evidence, onAdd }: { evidence: Evidence[]; onAdd: (ev: Evidence) => void }) {
  if (evidence.length === 0) return null;
  return (
    <Card tone="accent">
      <h3 className="t-h3">證物補充</h3>
      <p className="t-small">這些是你沒提到、但可能用得到的證據。確定手上有，再加入證物清單。</p>
      {evidence.map((ev) => (
        <div key={ev.id} className="stack gap-2 g5-supplement">
          <span className="t-body t-bold">{ev.title}</span>
          <span className="t-small">{ev.why_useful}</span>
          <span className="t-caption t-muted">怎麼取得：{ev.how_to_obtain}</span>
          <Button variant="secondary" onClick={() => onAdd(ev)}>
            加入證物清單
          </Button>
        </div>
      ))}
    </Card>
  );
}

/** 對話區的一則項目 */
function ChatItemView({ item }: { item: ChatItem }) {
  switch (item.kind) {
    case 'turn': {
      if (item.turn.speaker === 'plaintiff') return <MyMessage text={item.turn.text} />;
      const who = SPEAKERS[item.turn.speaker] ?? { name: item.turn.speaker, avatar: '庭' };
      return <NpcMessage name={item.showName ? who.name : undefined} avatarText={who.avatar} text={item.turn.text} />;
    }
    case 'warning':
      return <ProcedureAlert warning={item.warning} example={item.example} />;
    case 'summary':
      return <SummaryCard title={item.title} points={item.points} />;
    case 'stuck':
      return (
        <Card tone="tint">
          <h3 className="t-h3">這一步還沒完成</h3>
          <p className="t-body">目標：{item.goal}</p>
          <p className="t-small">你可以：{item.userCan}</p>
          <p className="t-small t-muted">不知道怎麼說時，按右上角「需要提示」。</p>
        </Card>
      );
    case 'notice':
      return <Notice tone={item.tone} text={item.text} />;
  }
}

/** F13 程序表現小結（辯論終結後） */
function ProcedureSummary({ stats }: { stats: ProcedureStats }) {
  const top = topWarning(stats);
  const points =
    stats.warnings === 0
      ? ['整場開庭都沒有收到程序提醒，你掌握了發言的時機與方式。', '真的出庭時，也要等審判長點名再發言，回答簡短清楚。']
      : [
          `這次收到 ${stats.warnings} 次程序提醒，最常見的是「${top ?? '其他'}」。`,
          '每個階段開始時先看目標卡，照「你可以」的內容發言，就能少犯錯。',
        ];
  return <SummaryCard title="程序表現小結" points={points} source="civil.json 程序規格（教學簡化，待專家審核）" />;
}

export default CourtPage;
