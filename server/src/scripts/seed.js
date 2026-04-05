import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDb } from '../config/db.js';
import { resetDemoDatabase } from '../services/demoSeed.js';

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/finance_dashboard';

async function seed() {
  await connectDb(uri);
  await resetDemoDatabase();
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
