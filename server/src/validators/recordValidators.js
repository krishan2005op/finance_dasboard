import { body, param, query } from 'express-validator';
import { RECORD_TYPES } from '../models/FinancialRecord.js';

export const createRecordRules = [
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be >= 0'),
  body('type').isIn(RECORD_TYPES),
  body('category').trim().notEmpty(),
  body('date').isISO8601(),
  body('notes').optional().isString(),
  body('ownerId').optional().isMongoId(),
];

export const updateRecordRules = [
  param('id').isMongoId(),
  body('amount').optional().isFloat({ min: 0 }),
  body('type').optional().isIn(RECORD_TYPES),
  body('category').optional().trim().notEmpty(),
  body('date').optional().isISO8601(),
  body('notes').optional().isString(),
  body('ownerId').optional().isMongoId(),
];

export const recordIdParam = [param('id').isMongoId()];

export const listRecordsQuery = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('type').optional().isIn(RECORD_TYPES),
  query('category').optional().isString(),
  query('from').optional().isISO8601(),
  query('to').optional().isISO8601(),
  query('search').optional().isString(),
  query('ownerId').optional().isMongoId(),
];
