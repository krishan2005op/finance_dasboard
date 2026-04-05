import { body } from 'express-validator';
import { roleValues, ROLES } from '../constants/roles.js';

export const registerRules = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8 }).withMessage('Password min 8 characters'),
  body('name').trim().notEmpty().withMessage('Name required'),
  body('role')
    .optional()
    .isIn(roleValues().filter((r) => r !== ROLES.ADMIN))
    .withMessage('Role must be viewer or analyst for self-registration'),
];

export const loginRules = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
];
