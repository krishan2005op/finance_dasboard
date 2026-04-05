import { User } from '../models/User.js';
import { FinancialRecord } from '../models/FinancialRecord.js';
import { ROLES } from '../constants/roles.js';

const DEMO_USERS = [
  {
    email: 'admin@zorvyn.local',
    password: 'Admin123!',
    name: 'Admin User',
    role: ROLES.ADMIN,
  },
  {
    email: 'analyst@zorvyn.local',
    password: 'Analyst123!',
    name: 'Analyst User',
    role: ROLES.ANALYST,
  },
  {
    email: 'viewer@zorvyn.local',
    password: 'Viewer123!',
    name: 'Viewer User',
    role: ROLES.VIEWER,
  },
];

const SAMPLE_ROWS = [
  { amount: 5000, type: 'income', category: 'Salary', daysAgo: 5 },
  { amount: 120, type: 'expense', category: 'Food', daysAgo: 4 },
  { amount: 80, type: 'expense', category: 'Transport', daysAgo: 3 },
  { amount: 200, type: 'income', category: 'Freelance', daysAgo: 2 },
  { amount: 45, type: 'expense', category: 'Food', daysAgo: 1 },
  { amount: 300, type: 'expense', category: 'Utilities', daysAgo: 0 },
];

async function insertSampleRecords(admin, owners) {
  const now = new Date();
  for (const owner of owners) {
    for (const s of SAMPLE_ROWS) {
      const d = new Date(now);
      d.setDate(d.getDate() - s.daysAgo);
      await FinancialRecord.create({
        amount: s.amount,
        type: s.type,
        category: s.category,
        date: d,
        notes: `Sample ${s.type} for ${owner.name}`,
        owner: owner._id,
        createdBy: admin._id,
      });
    }
  }
}

/**
 * Ensures README demo accounts exist (creates any that are missing).
 * Does not change passwords for accounts that already exist.
 */
export async function ensureDemoData() {
  if (process.env.SKIP_DEMO_ACCOUNTS === 'true') return;

  let created = 0;
  for (const d of DEMO_USERS) {
    const exists = await User.findOne({ email: d.email });
    if (exists) continue;
    const passwordHash = await User.hashPassword(d.password);
    await User.create({
      email: d.email,
      passwordHash,
      name: d.name,
      role: d.role,
      isActive: true,
    });
    created += 1;
  }

  if (created > 0) {
    console.log(
      `Demo accounts: created ${created} missing user(s) — admin@zorvyn.local / Admin123!, analyst@zorvyn.local / Analyst123!, viewer@zorvyn.local / Viewer123!`
    );
  }

  const recordCount = await FinancialRecord.countDocuments({ deletedAt: null });
  if (recordCount > 0) return;

  const admin = await User.findOne({ email: 'admin@zorvyn.local' });
  if (!admin) return;

  const owners = await User.find({
    email: { $in: DEMO_USERS.map((u) => u.email) },
  });

  if (owners.length === 0) return;

  await insertSampleRecords(admin, owners);
  console.log('Demo data: inserted sample financial records (database had no records).');
}

/** Wipe users & records, then recreate demo users + samples. */
export async function resetDemoDatabase() {
  await FinancialRecord.deleteMany({});
  await User.deleteMany({});

  const hashes = await Promise.all(DEMO_USERS.map((d) => User.hashPassword(d.password)));

  const users = await User.create(
    DEMO_USERS.map((d, i) => ({
      email: d.email,
      passwordHash: hashes[i],
      name: d.name,
      role: d.role,
      isActive: true,
    }))
  );

  const admin = users.find((u) => u.email === 'admin@zorvyn.local');
  await insertSampleRecords(admin, users);

  console.log('Seed complete. Demo logins:');
  console.log('  admin@zorvyn.local / Admin123!');
  console.log('  analyst@zorvyn.local / Analyst123!');
  console.log('  viewer@zorvyn.local / Viewer123!');
}
