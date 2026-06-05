// @TASK BE-SERVER - Express 부트스트랩 (CORS, 라우트 마운트, 자동 시드)
// @SPEC docs/features/membership-demo/API_SPEC.md#데모-공통-규약
import express from 'express';
import cors from 'cors';
import { PORT } from './config.js';
import { dbInfo } from './db/index.js';
import { seedIfEmpty } from './db/seed.js';
import { ok } from './util.js';
import { authRouter } from './routes/auth.js';
import { membersRouter } from './routes/members.js';
import { adminRouter } from './routes/admin.js';
import { contentRouter } from './routes/content.js';
import { godomallRouter } from './godomall-mock/route.js';

// DB 부재 시 자동 시드.
const seedResult = seedIfEmpty();

const app = express();
// 데모 편의: 로컬 모든 포트(5173/5174 등 드리프트) 허용 — 포트 브리틀니스 제거.
app.use(cors({ origin: /^http:\/\/(localhost|127\.0\.0\.1):\d+$/, credentials: true }));
app.use(express.json());

// 헬스 체크.
app.get('/health', (_req, res) => ok(res, { status: 'up', db: dbInfo.path }));

// 라우트 마운트.
app.use('/auth', authRouter);
app.use('/members', membersRouter);
app.use('/admin', adminRouter);
app.use('/content', contentRouter);
app.use('/godomall-mock', godomallRouter);

// 404.
app.use((_req, res) => {
  res.status(404).json({ ok: false, error: { code: 'NOT_FOUND', message: '존재하지 않는 엔드포인트.' } });
});

// 에러 핸들러.
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[server error]', err);
  res.status(500).json({ ok: false, error: { code: 'INTERNAL', message: String(err) } });
});

// Serverless(Vercel)에서는 listen 하지 않고 Express app 핸들러만 export.
export default app;

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`[membership-demo backend] listening on http://localhost:${PORT}`);
    console.log(`[db] ${dbInfo.path} (fresh=${dbInfo.isFreshDb}, seeded=${seedResult.seeded})`);
    console.log('[cors] allow any localhost origin');
  });
}
