/* 後端唯一呼叫 Gemini 的地方。各組不准在別的地方直接呼叫 Gemini。 */
import { GoogleGenAI } from '@google/genai';

let client = null;

/** 目前 AI 模式：live（呼叫 Gemini）或 mock（固定回應） */
export function aiMode() {
  return String(process.env.AI_MODE || 'mock').toLowerCase() === 'live' ? 'live' : 'mock';
}

function getClient() {
  if (!process.env.GEMINI_API_KEY) throw new Error('沒有設定 GEMINI_API_KEY');
  client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`AI 回應超過 ${ms / 1000} 秒`)), ms)),
  ]);
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    const m = text.match(/\{[\s\S]*\}/);
    if (m) return JSON.parse(m[0]);
    throw new Error('AI 回應不是 JSON');
  }
}

/**
 * 呼叫 Gemini。
 * @param {object} o
 * @param {string} o.system   系統指示（角色、規則）
 * @param {string|object[]} o.contents  使用者內容
 * @param {boolean} [o.json]  要求回傳 JSON
 * @param {number} [o.temperature]
 */
export async function generate({ system, contents, json = false, temperature = 0.7, timeoutMs = 25000 }) {
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const res = await withTimeout(
    getClient().models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: system,
        temperature,
        ...(json ? { responseMimeType: 'application/json' } : {}),
      },
    }),
    timeoutMs,
  );
  const text = (res.text ?? '').trim();
  return json ? parseJson(text) : text;
}

/**
 * 依模式執行：mock 直接回固定回應；live 呼叫 Gemini，失敗就自動改用固定回應。
 * 回傳值會加上 source: 'live' | 'mock' | 'fallback'，畫面可以據此顯示「範例資料」。
 */
export async function withFallback(liveFn, mockFn) {
  if (aiMode() !== 'live') return { ...(await mockFn()), source: 'mock' };
  try {
    return { ...(await liveFn()), source: 'live' };
  } catch (e) {
    console.warn('[AI 失敗，改用固定回應]', e.message);
    return { ...(await mockFn()), source: 'fallback' };
  }
}

/** 把對話紀錄整理成文字，放進提示詞 */
export function historyText(history = [], nameOf = (s) => s) {
  return history
    .slice(-10)
    .map((t) => `${nameOf(t.speaker)}：${t.text}`)
    .join('\n');
}
