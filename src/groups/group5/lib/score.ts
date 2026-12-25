// 演練結束後的「依回答狀況評分」（程式規則，不靠 AI）。
// 用在 AI 不是 live 模式時（mock 或 fallback），讓分數真的依使用者這一場的發言計算。
// 四項評分規準與權重照 src/shared/content/rubric.json：程序 30、爭點 25、證據 25、邏輯 20。
// 規則是教學初版（draft），待需求訪談後由法律系所師生協助調整。

import type { CourtTurn, FeedbackReport, ProcedureWarning } from '../../../shared/types';
import type { ProcedureStats } from './procedure';

type Role = 'plaintiff' | 'defendant';
type WarningCode = ProcedureWarning['code'];

export interface ScoreInput {
  role: Role;
  caseId: string;
  transcript: CourtTurn[];
  stats: ProcedureStats;
  /** 開庭時提出過的證物（id） */
  submittedEvidence: string[];
  /** 證物清單有幾項 */
  ownedCount: number;
}

/** 爭點相關的字：兩個爭點各一組 */
const ISSUE_WORDS: string[][] = [
  ['損壞', '耗損', '污漬', '釘孔', '冷氣', '牆'],
  ['押金', '扣', '修理費', '估價', '金額', '費用'],
];
/** 說理、回應對方的連接詞 */
const REASON_WORDS = ['因為', '所以', '證明', '依', '根據', '但是', '可是', '原告說', '被告說', '對方'];

function count(stats: ProcedureStats, code: WarningCode): number {
  return stats.byCode[code] ?? 0;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function buildLocalReport(input: ScoreInput): FeedbackReport {
  const { role, caseId, transcript, stats, submittedEvidence, ownedCount } = input;
  const mine = transcript.filter((t) => t.speaker === role && t.stage_id !== 'PREP');
  const said = (stageIds: string[]) => mine.filter((t) => stageIds.includes(t.stage_id)).map((t) => t.text).join('');

  // 1. 程序正確度（30）：每次程序提醒扣 5 分，最低 6 分
  const procedure = clamp(30 - stats.warnings * 5, 6, 30);
  const procedureComment =
    stats.warnings === 0
      ? '每個階段都在正確時機做正確的事，沒有收到程序提醒。'
      : `收到 ${stats.warnings} 次程序提醒，下次先看目標卡的「你可以」再發言。`;

  // 2. 爭點掌握（25）：爭點整理、言詞辯論時有沒有講到兩個爭點；情緒性、離題發言扣分
  const issueText = said(['ISSUE_SORTING', 'ORAL_ARGUMENT', 'CLOSING']);
  const issueHits = ISSUE_WORDS.filter((group) => group.some((w) => issueText.includes(w))).length;
  const issueMinus = (count(stats, 'EMOTIONAL') + count(stats, 'OFF_ISSUE')) * 5;
  const issues = clamp(7 + issueHits * 9 - issueMinus, 3, 25);
  const issueComment =
    issueHits === 2
      ? '有抓到兩個爭點：損壞的原因，以及能不能扣押金、扣多少。'
      : issueHits === 1
        ? '只講到其中一個爭點，另一個爭點（損壞原因／修理費金額）也要說明。'
        : '爭點整理和辯論時還沒有講到核心爭點：損壞是誰造成的、押金能不能扣。';

  // 3. 證據運用（25）：提出幾項證據、有沒有說明「證明什麼」；引用不存在的證物扣分
  const evidenceText = said(['EVIDENCE', 'ORAL_ARGUMENT']);
  const explained = /證明/.test(evidenceText);
  const usedCount = new Set(submittedEvidence).size;
  const evidenceMinus = count(stats, 'UNKNOWN_EVIDENCE') * 5;
  const evidence = clamp(usedCount * 7 + (explained ? 4 : 0) - evidenceMinus, 0, 25);
  let evidenceComment: string;
  if (usedCount === 0) {
    evidenceComment = '開庭時沒有提出任何證據，主張就缺少支持。調查證據階段要按「提出證據」。';
  } else if (!explained) {
    evidenceComment = `提出了 ${usedCount} 項證據，但要說明每項證據「證明什麼」。`;
  } else if (ownedCount > usedCount) {
    evidenceComment = `只提出 ${usedCount} 項證據，證物清單還有 ${ownedCount - usedCount} 項沒用到；能互相補強的證據可以一起提出。`;
  } else {
    evidenceComment = `提出了 ${usedCount} 項證據，也說明了每項要證明什麼。`;
  }

  // 4. 表達邏輯（20）：發言是否完整（不只一兩個字）、辯論時有沒有說理並回應對方
  const fullTurns = mine.filter((t) => t.text.trim().length >= 8).length;
  const fullRatio = mine.length === 0 ? 0 : fullTurns / mine.length;
  const argText = said(['ORAL_ARGUMENT']);
  const reasoned = REASON_WORDS.some((w) => argText.includes(w));
  const logic = clamp(fullRatio * 12 + (reasoned ? 8 : 0), 0, 20);
  const logicComment = reasoned
    ? '辯論時有說明理由、連結證據，前後說法一致。'
    : '辯論時可以用「因為……所以……」說明理由，並回應對方剛剛的說法。';

  const total = procedure + issues + evidence + logic;

  // 做得好、可以改進：依各項得分比例挑
  const items = [
    { key: 'procedure' as const, label: '程序正確度', weight: 30, score: procedure, comment: procedureComment },
    { key: 'issues' as const, label: '爭點掌握', weight: 25, score: issues, comment: issueComment },
    { key: 'evidence' as const, label: '證據運用', weight: 25, score: evidence, comment: evidenceComment },
    { key: 'logic' as const, label: '表達邏輯', weight: 20, score: logic, comment: logicComment },
  ];
  const sorted = [...items].sort((a, b) => b.score / b.weight - a.score / a.weight);
  const strengths = sorted.filter((i) => i.score / i.weight >= 0.7).map((i) => i.comment);
  const improvements = sorted
    .filter((i) => i.score / i.weight < 0.7)
    .reverse()
    .map((i) => i.comment);
  if (strengths.length === 0) strengths.push(mine.length > 0 ? '有完整走完一次開庭流程。' : '有進入開庭流程。');
  if (improvements.length === 0) improvements.push(role === 'defendant' ? '可以再練習原告模式，從另一方的角度看同一個案件。' : '可以再練習被告模式，從另一方的角度看同一個案件。');

  const summary =
    total >= 80 ? '表現很好！程序、爭點和證據都掌握得不錯。' : total >= 60 ? '大致掌握開庭流程，證據和說理還可以更具體。' : '先熟悉每個階段要做什麼，再練習一次會更好。';

  return {
    report_id: `R-G5-${Date.now()}`,
    case_id: caseId,
    activity: 'single_court',
    participant: role,
    total,
    scores: items.map((i) => ({ ...i, max: i.weight })),
    strengths,
    improvements,
    references: ['民事訴訟法第 277 條（舉證責任，教學簡化）'],
    summary,
    created_at: new Date().toISOString(),
    source: 'mock',
  };
}
