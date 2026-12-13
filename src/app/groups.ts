/* 七組與二十個功能的總表。路徑（path）是契約，不要改。 */
import type { FeatureId, GroupId } from '../shared/types';

export interface FeatureMeta {
  id: FeatureId;
  name: string;
  /** 這個功能的頁面路徑；嵌在別的頁面裡的元件型功能為 undefined */
  path?: string;
  /** 元件型功能的說明（例如 F10、F13） */
  embeddedIn?: string;
}

export interface GroupMeta {
  id: GroupId;
  no: number;
  name: string;
  base: string;
  flow: string;
  features: FeatureMeta[];
}

export const GROUPS: GroupMeta[] = [
  {
    id: 'group1', no: 1, name: '認識法庭', base: '/g1',
    flow: '看法庭配置 → 了解訴訟流程 → 產生自己的出庭準備清單',
    features: [
      { id: 'F01', name: '互動式法庭導覽', path: '/g1/tour' },
      { id: 'F02', name: '訴訟流程圖解', path: '/g1/flow' },
      { id: 'F03', name: '法庭禮儀與出庭準備清單', path: '/g1/checklist' },
    ],
  },
  {
    id: 'group2', no: 2, name: '法律觀念與題庫', base: '/g2',
    flow: '破解迷思 → 查名詞 → 每日題庫與錯題本',
    features: [
      { id: 'F04', name: '常見法律迷思破解', path: '/g2/myths' },
      { id: 'F05', name: '法律名詞白話辭典', path: '/g2/glossary' },
      { id: 'F18', name: '法律知識王', path: '/g2/quiz' },
    ],
  },
  {
    id: 'group3', no: 3, name: '案件調查', base: '/g3',
    flow: '了解案情 → 找證據 → 整理時間線 → 調查小結（卡關時有三層提示）',
    features: [
      { id: 'F06', name: '故事案件模式', path: '/g3/case' },
      { id: 'F07', name: '證據背包與時間線重建', path: '/g3/timeline' },
      { id: 'F10', name: 'AI 學習助理（三層提示）', embeddedIn: '每個學習頁右上角的「需要提示」按鈕' },
    ],
  },
  {
    id: 'group4', no: 4, name: '開庭前準備與調解', base: '/g4',
    flow: '整理爭點 → 撰寫書狀 → 調解（不一定要打到判決）',
    features: [
      { id: 'F08', name: '爭點整理練習', path: '/g4/issues' },
      { id: 'F09', name: '書狀撰寫練習', path: '/g4/pleading' },
      { id: 'F16', name: '調解情境模擬', path: '/g4/mediation' },
    ],
  },
  {
    id: 'group5', no: 5, name: '單人模擬法庭', base: '/g5',
    flow: '開庭前說明 → 依程序開庭（即時程序提醒）→ 辯論終結與簡易回饋',
    features: [
      { id: 'F11', name: '單人 AI 模擬法庭', path: '/g5/court' },
      { id: 'F13', name: '程序引導與錯誤即時提醒', embeddedIn: 'F11、F12 的開庭頁面' },
    ],
  },
  {
    id: 'group6', no: 6, name: '雙人對練、筆錄、國民法官', base: '/g6',
    flow: '雙人對練或國民法官評議 → 模擬筆錄 → 回饋報告',
    features: [
      { id: 'F12', name: '雙人課堂對練（語音）', path: '/g6/duo' },
      { id: 'F14', name: '語音轉文字與模擬筆錄', path: '/g6/transcript' },
      { id: 'F15', name: '國民法官體驗', path: '/g6/lay-judge' },
    ],
  },
  {
    id: 'group7', no: 7, name: '回饋報告、學習歷程與教師後台', base: '/g7',
    flow: 'AI 回饋報告 → 雷達圖、徽章、學習紀錄 → 教師看班級與學生報告',
    features: [
      { id: 'F17', name: 'AI 學習回饋報告', path: '/g7/report' },
      { id: 'F19', name: '學習歷程與素養雷達圖', path: '/g7/me' },
      { id: 'F20', name: '教師課堂模式與案例審核後台', path: '/g7/teacher' },
    ],
  },
];

/** 企劃書的五大模組。頁面上的模組標籤一律用這個函式產生。 */
export function moduleTagOf(feature: FeatureId): string {
  const n = Number(feature.slice(1));
  if (n <= 5) return 'A 法庭素養';
  if (n <= 10) return 'B 案件調查';
  if (n <= 16) return 'C 模擬法庭';
  if (n <= 19) return 'D 回饋復習';
  return 'E 教學管理';
}

export function groupOf(id: GroupId): GroupMeta {
  const g = GROUPS.find((x) => x.id === id);
  if (!g) throw new Error(`找不到 ${id}`);
  return g;
}
