import { FinancialRecord } from '../models/FinancialRecord.js';
import { ROLES } from '../constants/roles.js';

function baseMatchForUser(user, queryUserId) {
  const match = { deletedAt: null };
  if (user.role === ROLES.ADMIN && queryUserId) {
    match.owner = queryUserId;
  } else if (user.role === ROLES.ADMIN && !queryUserId) {
    // all records
  } else {
    match.owner = user._id;
  }
  return match;
}

export async function buildSummary(user, options = {}) {
  const { queryUserId, from, to, recentLimit = 10 } = options;
  const match = baseMatchForUser(user, queryUserId);

  if (from || to) {
    match.date = {};
    if (from) match.date.$gte = new Date(from);
    if (to) match.date.$lte = new Date(to);
  }

  const pipeline = [{ $match: match }];

  const [agg] = await FinancialRecord.aggregate([
    ...pipeline,
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: '$type',
              total: { $sum: '$amount' },
            },
          },
        ],
        byCategory: [
          {
            $group: {
              _id: { category: '$category', type: '$type' },
              total: { $sum: '$amount' },
            },
          },
        ],
        recent: [
          { $sort: { date: -1, createdAt: -1 } },
          { $limit: recentLimit },
          {
            $project: {
              amount: 1,
              type: 1,
              category: 1,
              date: 1,
              notes: 1,
            },
          },
        ],
        monthlyTrend: [
          {
            $group: {
              _id: {
                y: { $year: '$date' },
                m: { $month: '$date' },
              },
              income: {
                $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] },
              },
              expense: {
                $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] },
              },
            },
          },
          { $sort: { '_id.y': 1, '_id.m': 1 } },
          { $limit: 24 },
        ],
        weeklyTrend: [
          {
            $group: {
              _id: {
                y: { $year: '$date' },
                w: { $week: '$date' },
              },
              income: {
                $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] },
              },
              expense: {
                $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] },
              },
            },
          },
          { $sort: { '_id.y': 1, '_id.w': 1 } },
          { $limit: 52 },
        ],
      },
    },
  ]);

  const incomeEntry = agg.totals.find((t) => t._id === 'income');
  const expenseEntry = agg.totals.find((t) => t._id === 'expense');
  const totalIncome = incomeEntry?.total ?? 0;
  const totalExpenses = expenseEntry?.total ?? 0;

  const categoryMap = {};
  for (const row of agg.byCategory) {
    const cat = row._id.category;
    if (!categoryMap[cat]) categoryMap[cat] = { income: 0, expense: 0 };
    categoryMap[cat][row._id.type] = row.total;
  }
  const categoryTotals = Object.entries(categoryMap).map(([category, v]) => ({
    category,
    income: v.income,
    expense: v.expense,
    net: v.income - v.expense,
  }));

  return {
    totalIncome,
    totalExpenses,
    netBalance: totalIncome - totalExpenses,
    categoryTotals,
    recentActivity: agg.recent,
    monthlyTrend: agg.monthlyTrend.map((r) => ({
      year: r._id.y,
      month: r._id.m,
      income: r.income,
      expense: r.expense,
      net: r.income - r.expense,
    })),
    weeklyTrend: agg.weeklyTrend.map((r) => ({
      year: r._id.y,
      week: r._id.w,
      income: r.income,
      expense: r.expense,
      net: r.income - r.expense,
    })),
  };
}
