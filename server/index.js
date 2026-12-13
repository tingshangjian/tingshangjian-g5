/* 後端入口。開發時由 npm run dev 啟動（埠號 8787），前端透過 /api 呼叫。
   各組需要新的後端接口時，在 server/routes/ 新增檔案，並在下方登記，
   檔名用「組別-功能」，例如 g7-teacher.js。 */
import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { aiMode } from './gemini.js';
import npc from './routes/npc.js';
import court from './routes/court.js';
import feedback from './routes/feedback.js';
import hint from './routes/hint.js';
import explain from './routes/explain.js';
import stt from './routes/stt.js';

const app = express();
app.use(express.json({ limit: '20mb' }));

app.get('/api/health', (_req, res) =>
  res.json({ ok: true, ai_mode: aiMode(), model: process.env.GEMINI_MODEL ?? null, has_key: Boolean(process.env.GEMINI_API_KEY) }),
);
app.post('/api/ai/npc', npc);
app.post('/api/ai/court', court);
app.post('/api/ai/feedback', feedback);
app.post('/api/ai/hint', hint);
app.post('/api/ai/explain', explain);
app.post('/api/stt', stt);

app.use('/api', (_req, res) => res.status(404).json({ error: { code: 'NOT_FOUND', message: '找不到這個接口' } }));

// 正式環境：由後端直接提供編譯好的前端（npm run build 之後）
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

// 統一錯誤格式：{ error: { code, message } }
app.use((err, _req, res, _next) => {
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: { code: err.code ?? 'SERVER_ERROR', message: err.message ?? '伺服器錯誤' } });
});

const port = Number(process.env.PORT ?? 8787);
app.listen(port, () => console.log(`[庭上見] 後端已啟動 http://localhost:${port}（AI 模式：${aiMode()}）`));
