import { query } from 'express-validator';

export const summaryQuery = [
  query('from').optional().isISO8601(),
  query('to').optional().isISO8601(),
  query('userId').optional().isMongoId(),
  query('recentLimit').optional().isInt({ min: 1, max: 50 }),
];
