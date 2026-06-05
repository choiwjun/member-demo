// Vercel serverless entry — wraps the Express app, strips the /api prefix so the
// app sees its real routes (/auth, /members, /admin, /content, /godomall-mock, /health).
// On Vercel the app does NOT call app.listen (guarded by process.env.VERCEL); we invoke it as a handler.
import app from '../app/backend/src/server.js';

export default function handler(req: { url?: string }, res: unknown) {
  if (typeof req.url === 'string') {
    req.url = req.url.replace(/^\/api(?=\/|$)/, '') || '/';
  }
  return (app as unknown as (req: unknown, res: unknown) => unknown)(req, res);
}
