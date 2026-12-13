/* =========================================================
   共用資料格式（契約）。七組之間傳資料一律用這些型別。
   規則：任何人都不能自己改這個檔案。需要新增欄位，先告訴組長，
   由組長統一修改並通知全組。
   ========================================================= */

export type GroupId = 'group1' | 'group2' | 'group3' | 'group4' | 'group5' | 'group6' | 'group7';

export type FeatureId =
  | 'F01' | 'F02' | 'F03' | 'F04' | 'F05' | 'F06' | 'F07' | 'F08' | 'F09' | 'F10'
  | 'F11' | 'F12' | 'F13' | 'F14' | 'F15' | 'F16' | 'F17' | 'F18' | 'F19' | 'F20';

/** AI 回應的來源：live = 真的 Gemini；mock = 固定回應；fallback = Gemini 失敗後自動改用固定回應 */
export type AiSource = 'live' | 'mock' | 'fallback';

/* ---------------- 案件（content/cases/*.json） ---------------- */

export interface CaseFile {
  case_id: string;                 // 例：CASE-RENT-001
  title: string;                   // 例：租屋押金糾紛
  court_type: 'civil' | 'criminal';
  difficulty: 'novice' | 'intermediate' | 'challenge';
  review_status: 'draft' | 'reviewed' | 'published';
  source: {
    case_no: string;               // 改編來源的裁判字號（尚未選定寫「待補」）
    judgment_date: string;
    adaptations: string;           // 改編了哪些地方
    note: string;
  };
  summary: string;                 // 案情摘要（給玩家看）
  player_role: string;             // 玩家扮演的身分
  characters: RoleCard[];          // 角色卡
  evidence: Evidence[];
  undisputed_facts: string[];      // 雙方沒有爭執的事實（F08 標準答案）
  issues: string[];                // 爭點（F08 標準答案）
  timeline: TimelineEvent[];       // 正確時間線（F07 標準答案）
}

export interface Evidence {
  id: string;                      // 例：EV-01
  type: 'contract' | 'transfer' | 'photo' | 'message' | 'testimony' | 'document' | 'video';
  title: string;
  description: string;
  holder: string;                  // 誰持有：player（玩家自己）或角色 id 或 official（需正式程序）
  how_to_obtain: string;           // 真實情況下怎麼取得
  why_useful: string;              // 為什麼有用（小結卡用）
  start_found?: boolean;           // 一開始就在證據背包裡
}

export interface TimelineEvent {
  id: string;
  date: string;                    // 例：2025-02-01
  event: string;
  evidence_ids: string[];
}

/* ---------------- 角色卡（NPC） ---------------- */

export interface RoleCard {
  id: string;                      // 例：manager
  name: string;                    // 例：王先生
  title: string;                   // 例：大樓管理員
  avatar_text: string;             // 頭像上的一個字，例：管
  side: 'neutral' | 'opponent' | 'ally' | 'court';
  persona: string;                 // 個性與立場
  speaking_style: string;          // 說話風格
  topics: Topic[];                 // 這個角色能談的話題
  off_topic_line: string;          // 離題時把人拉回來的話
  must_not: string[];              // 絕對不能做的事
}

export interface Topic {
  id: string;
  label: string;                   // 給 AI 判斷用的話題說明
  keywords: string[];              // 固定回應模式用的關鍵字比對
  example_questions: string[];     // 也用來產生「建議問題」按鈕
  reply_facts: string[];           // 這個話題允許說出的事實（AI 只能講這些）
  mock_reply: string;              // 固定回應模式的回答
  gives_evidence_id?: string;      // 問到這個話題會取得的證據
  requires_evidence_ids?: string[];// 必須先找到這些證據，才會給
  locked_reply?: string;           // 條件不符時的回答
}

/* ---------------- NPC 對話 API：POST /api/ai/npc ---------------- */

export interface ChatTurn {
  speaker: 'user' | 'npc' | 'system';
  text: string;
  character_id?: string;
}

export interface NpcChatRequest {
  case_id: string;
  character_id: string;
  step_id: string;
  message: string;
  history: ChatTurn[];             // 最多帶最近 10 則
  found_evidence_ids: string[];
}

export interface NpcChatResponse {
  reply: string;
  matched_topic_id: string | null;
  off_topic: boolean;
  evidence_given_id: string | null; // 由程式判斷，不是 AI 決定
  suggestions: string[];            // 最多 3 個建議問題
  source: AiSource;
}

/* ---------------- 模擬法庭 API：POST /api/ai/court ---------------- */

export type CourtSpeaker =
  | 'judge' | 'clerk' | 'opponent' | 'witness' | 'mediator' | 'lay_judge' | 'pro_judge'
  | 'user' | 'plaintiff' | 'defendant' | 'party' | 'system';

export interface CourtTurn {
  speaker: CourtSpeaker;
  text: string;
  stage_id: string;
}

export interface ProcedureWarning {
  code: 'SPEAK_WITHOUT_PERMISSION' | 'OFF_ISSUE' | 'UNKNOWN_EVIDENCE' | 'WRONG_STAGE' | 'IMPROPER_ADDRESS' | 'EMOTIONAL';
  message: string;                 // 一句話提醒
  explain: string;                 // 為什麼（教學說明）
}

export interface CourtTurnRequest {
  case_id: string;
  spec_id: string;                 // 例：civil（對應 content/court_specs/civil.json）
  stage_id: string;
  user_role: 'plaintiff' | 'defendant' | 'lay_judge' | 'party';
  message: string;                 // 使用者這次的發言（空字串 = 請審判長開場或推進）
  history: CourtTurn[];
  evidence_ids: string[];          // 使用者手上的證據
}

export interface CourtTurnResponse {
  turns: { speaker: CourtSpeaker; text: string }[];
  warning: ProcedureWarning | null;
  next_stage_id: string | null;    // 只能是規格中的下一階段，否則為 null
  source: AiSource;
}

export interface CourtSpec {
  spec_id: string;
  name: string;
  /** 主持人：民事庭是審判長（judge），調解是調解委員（mediator），國民法官評議是職業法官（pro_judge） */
  host: { speaker: CourtSpeaker; title: string };
  /** 其他由 AI 扮演的角色說明，寫進提示詞，例如「對造：房東陳先生」 */
  ai_roles: string;
  /** 固定回應模式下，主持人收到發言後的回應，例如「好，本院記明筆錄。」 */
  ack_line: string;
  stages: CourtStage[];
}

export interface CourtStage {
  id: string;                      // 例：IDENTITY_CHECK
  name: string;                    // 例：核對身分
  goal: string;                    // 這個階段的目的（顯示在 StepProgress / 目標卡）
  user_can: string[];              // 使用者在這個階段可以做的事
  judge_opening: string;           // 主持人在這個階段的開場（固定回應模式也用）
  teaching_note: string;           // 小結卡的教學說明
  mock_turns?: { speaker: CourtSpeaker; text: string }[]; // 固定回應模式下，主持人回應後再加的發言（例如對造反駁）
}

/* ---------------- 回饋報告 API：POST /api/ai/feedback（F17） ---------------- */

export type RubricKey = 'procedure' | 'issues' | 'evidence' | 'logic';

export interface FeedbackRequest {
  case_id: string;
  activity: 'single_court' | 'duo_court' | 'lay_judge' | 'mediation' | 'investigation';
  participant: 'user' | 'plaintiff' | 'defendant';
  transcript: CourtTurn[];
}

export interface FeedbackReport {
  report_id: string;
  case_id: string;
  activity: FeedbackRequest['activity'];
  participant: FeedbackRequest['participant'];
  total: number;                   // 0–100，由程式加總，不讓 AI 自己算
  scores: {
    key: RubricKey;
    label: string;
    weight: number;                // 30 / 25 / 25 / 20
    score: number;
    max: number;                   // 等於 weight
    comment: string;
  }[];
  strengths: string[];
  improvements: string[];
  references: string[];            // 相關法源或教材（只能引用知識庫內容）
  summary: string;                 // 一句話總評
  created_at: string;
  source: AiSource;
}

/* ---------------- 提示 API：POST /api/ai/hint（F10） ---------------- */

export interface HintRequest {
  feature: FeatureId;
  case_id?: string;
  step_id?: string;
  goal: string;                    // 這一步的目標
  progress: string;                // 使用者目前做到哪裡（一句話）
  level: 1 | 2 | 3;                // 1 方向提示、2 關鍵問題、3 答案解析
}

export interface HintResponse {
  level: 1 | 2 | 3;
  text: string;
  source: AiSource;
}

/* ---------------- 說明 API：POST /api/ai/explain（F03、F05 等） ---------------- */

export interface ExplainRequest {
  kind: 'term' | 'checklist' | 'myth' | 'general';
  input: string;
  context?: string;
  /** 各組事先寫好的內容。固定回應模式或 AI 失敗時，直接回傳這份（demo 最穩定） */
  fallback?: { title: string; text: string; points?: string[] };
}

export interface ExplainResponse {
  title: string;
  text: string;
  points: string[];
  references: string[];
  source: AiSource;
}

/* ---------------- 語音轉文字 API：POST /api/stt（F12、F14） ---------------- */

export interface SttRequest {
  audio_base64: string;
  mime_type: string;               // 例：audio/webm
}

export interface SttResponse {
  text: string;                    // 一律是台灣繁體中文
  source: AiSource;
}

/* ---------------- 學習事件（F19、F20 的資料來源） ---------------- */

export type SkillKey = 'process' | 'concept' | 'evidence' | 'expression';
// process 流程知識、concept 法律觀念、evidence 證據意識、expression 表達能力

export interface LearningEvent {
  id: string;
  group: GroupId;
  feature: FeatureId;
  case_id?: string;
  event: 'started' | 'step_completed' | 'completed' | 'answered' | 'hint_used' | 'report_generated';
  score?: number;                  // 0–1
  skills?: Partial<Record<SkillKey, number>>; // 每項 0–1，F19 雷達圖用
  detail?: Record<string, unknown>;
  ts: string;                      // ISO 時間
}

/* ---------------- 題庫（F04、F18） ---------------- */

export interface Question {
  q_id: string;                    // 例：Q-0001
  feature: 'F04' | 'F18';
  type: 'true_false' | 'single_choice';
  topic: '租賃' | '勞動' | '消費' | '法庭程序' | '其他';
  scenario?: string;
  stem: string;
  options: string[];               // 是非題固定 ['對', '錯']
  answer: number;                  // 正確選項的索引（從 0 開始）
  explanation: string;
  law_ref: string;
  review_status: 'draft' | 'reviewed' | 'published';
}

/* ---------------- 名詞表（F05） ---------------- */

export interface GlossaryTerm {
  term: string;
  aliases: string[];
  short: string;                   // 一句話解釋
  plain: string;                   // 白話說明
  example?: string;
  law_ref?: string;
  review_status: 'draft' | 'reviewed' | 'published';
}

/* ---------------- 評分規準（F17） ---------------- */

export interface Rubric {
  version: string;
  items: { key: RubricKey; label: string; weight: number; description: string }[];
}
