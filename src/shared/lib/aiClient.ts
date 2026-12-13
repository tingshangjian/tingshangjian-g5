/* 前端呼叫後端 AI 接口的唯一入口。各組不准自己寫 fetch 去打 Gemini。 */
import type {
  NpcChatRequest, NpcChatResponse,
  CourtTurnRequest, CourtTurnResponse,
  FeedbackRequest, FeedbackReport,
  HintRequest, HintResponse,
  ExplainRequest, ExplainResponse,
  SttRequest, SttResponse,
} from '../types';

/** 呼叫後端接口。各組新增自己的後端接口（server/routes/gN-*.js）時，前端也用這個函式呼叫。 */
export async function postJson<T>(path: string, body: unknown, timeoutMs = 30000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let res: Response;
    try {
      res = await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } catch {
      throw new Error(controller.signal.aborted ? '等待太久沒有回應，請再試一次。' : '連不到後端，請確認 npm run dev 還在執行。');
    }
    const data = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    if (!res.ok || data === null) throw new Error(data?.error?.message ?? `請求失敗（${res.status}）`);
    return data as unknown as T;
  } finally {
    clearTimeout(timer);
  }
}

export const ai = {
  npcChat: (req: NpcChatRequest) => postJson<NpcChatResponse>('/api/ai/npc', req, 60000),
  courtTurn: (req: CourtTurnRequest) => postJson<CourtTurnResponse>('/api/ai/court', req),
  feedback: (req: FeedbackRequest) => postJson<FeedbackReport>('/api/ai/feedback', req, 60000),
  hint: (req: HintRequest) => postJson<HintResponse>('/api/ai/hint', req),
  explain: (req: ExplainRequest) => postJson<ExplainResponse>('/api/ai/explain', req),
  stt: (req: SttRequest) => postJson<SttResponse>('/api/stt', req, 60000),
};

/** 把錄好的 Blob 轉成 base64（給 ai.stt 用） */
export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
