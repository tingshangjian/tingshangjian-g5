// F13 的程式規則：提醒種類、卡住判斷、程序提醒次數與分數。
// 這些「結果」都由程式決定，不交給 AI（AGENTS.md 第 1 節第 8 條）。

import type { ProcedureWarning } from '../../../shared/types';

type WarningCode = ProcedureWarning['code'];

/** 提醒種類 → 中文名稱（code 與 types.ts、server/routes/court.js 一致） */
export const WARNING_LABELS: Record<WarningCode, string> = {
  SPEAK_WITHOUT_PERMISSION: '未經許可發言',
  OFF_ISSUE: '與爭點無關',
  UNKNOWN_EVIDENCE: '引用不存在的證物',
  WRONG_STAGE: '不符合目前階段',
  IMPROPER_ADDRESS: '稱謂不當',
  EMOTIONAL: '情緒性發言',
};

/** 同一階段連續幾次沒有推進，就顯示提醒卡（AGENTS.md 第 13.2 節） */
export const STUCK_LIMIT = 3;

export interface ProcedureStats {
  /** 程序提醒總次數（報告與「程序小幫手」徽章會用到） */
  warnings: number;
  /** 使用者發言總次數 */
  userTurns: number;
  /** 沒有收到程序提醒的發言次數 */
  cleanTurns: number;
  /** 各提醒種類出現幾次 */
  byCode: Partial<Record<WarningCode, number>>;
}

export const EMPTY_STATS: ProcedureStats = { warnings: 0, userTurns: 0, cleanTurns: 0, byCode: {} };

/** 使用者每發言一次就呼叫一次，回傳新的統計 */
export function addTurn(stats: ProcedureStats, warningCode: WarningCode | null): ProcedureStats {
  if (!warningCode) {
    return { ...stats, userTurns: stats.userTurns + 1, cleanTurns: stats.cleanTurns + 1 };
  }
  return {
    warnings: stats.warnings + 1,
    userTurns: stats.userTurns + 1,
    cleanTurns: stats.cleanTurns,
    byCode: { ...stats.byCode, [warningCode]: (stats.byCode[warningCode] ?? 0) + 1 },
  };
}

/** recordEvent 的 skills（0–1）。process：每次提醒扣 0.1，最低 0.3；expression：沒被提醒的發言比例 */
export function skillsFrom(stats: ProcedureStats): { process: number; expression: number } {
  const process = Math.max(0.3, 1 - stats.warnings * 0.1);
  const expression = stats.userTurns === 0 ? 0 : stats.cleanTurns / stats.userTurns;
  return { process: round2(process), expression: round2(expression) };
}

/** 最常出現的提醒種類（小結卡用），沒有提醒時回傳 null */
export function topWarning(stats: ProcedureStats): string | null {
  const entries = (Object.keys(stats.byCode) as WarningCode[])
    .map((code) => [code, stats.byCode[code] ?? 0] as const)
    .sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return null;
  return WARNING_LABELS[entries[0][0]];
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
