import 'dotenv/config';
import app from './app.js';
import { connectDb } from './config/db.js';
import { ensureDemoData } from './services/demoSeed.js';

const PORT = process.env.PORT || 5000;
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/finance_dashboard';

if (!process.env.JWT_SECRET) {
  console.warn('Warning: JWT_SECRET is not set; using insecure default for dev only');
  process.env.JWT_SECRET = 'dev-only-change-me';
}

async function main() {
  await connectDb(uri);
  if (process.env.NODE_ENV !== 'production') {
    await ensureDemoData();
  }
  app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
    console.log(`Docs: http://localhost:${PORT}/api/docs`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
