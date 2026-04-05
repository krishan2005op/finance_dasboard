import { body, param, query } from 'express-validator';
import { roleValues } from '../constants/roles.js';

export const createUserRules = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('name').trim().notEmpty(),
  body('role').optional().isIn(roleValues()),
  body('isActive').optional().isBoolean(),
];

export const updateUserRules = [
  param('id').isMongoId(),
  body('name').optional().trim().notEmpty(),
  body('role').optional().isIn(roleValues()),
  body('isActive').optional().isBoolean(),
  body('password').optional().isLength({ min: 8 }),
];

export const userIdParam = [param('id').isMongoId()];

export const listUsersQuery = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('isActive').optional().isIn(['true', 'false']),
  query('role').optional().isIn(roleValues()),
];
