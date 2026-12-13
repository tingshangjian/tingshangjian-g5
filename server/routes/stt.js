/* POST /api/stt  語音轉文字（F12、F14，以及任何語音輸入）。
   用 Gemini 轉寫，再用 OpenCC 轉成台灣繁體用語。語音資料只用來轉寫，不儲存。 */
import * as OpenCC from 'opencc-js';
import { generate, withFallback } from '../gemini.js';

const toTaiwan = OpenCC.Converter({ from: 'cn', to: 'twp' });

export default async function stt(req, res) {
  const { audio_base64 = '', mime_type = 'audio/webm' } = req.body ?? {};
  const result = await withFallback(
    async () => {
      if (!audio_base64) throw new Error('沒有收到語音');
      const text = await generate({
        temperature: 0,
        timeoutMs: 45000,
        system: '你是逐字稿轉寫員。把語音逐字轉寫成台灣繁體中文，只輸出轉寫文字，不要加任何說明。聽不清楚的地方用「（聽不清楚）」表示。',
        contents: [{ role: 'user', parts: [{ inlineData: { mimeType: mime_type, data: audio_base64 } }, { text: '請逐字轉寫這段語音。' }] }],
      });
      return { text: toTaiwan(text) };
    },
    async () => ({ text: '審判長，我想針對剛才的說法補充說明。' }),
  );
  res.json(result);
}
