import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Also load root .env if server/.env is absent
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  if (!process.env.JWT_SECRET) {
    console.warn('[warn] JWT_SECRET not set; using temporary development fallback secret.');
    process.env.JWT_SECRET = 'dev-only-attendance-secret-change-in-production';
  }

  await connectDB(process.env.MONGODB_URI);
  console.log('[db] Connected to MongoDB');

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`[api] ATTENDANCE server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[fatal] Failed to start server:', err.message);
  process.exit(1);
});
