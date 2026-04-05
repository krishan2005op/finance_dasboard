import { Router } from 'express';
import * as users from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { PERMISSIONS } from '../constants/roles.js';
import {
  createUserRules,
  listUsersQuery,
  updateUserRules,
  userIdParam,
} from '../validators/userValidators.js';

const router = Router();

router.use(authenticate(true), requirePermission(PERMISSIONS.MANAGE_USERS));

router.get('/', listUsersQuery, validate, users.listUsers);
router.get('/:id', userIdParam, validate, users.getUser);
router.post('/', createUserRules, validate, users.createUser);
router.patch('/:id', updateUserRules, validate, users.updateUser);
router.delete('/:id', userIdParam, validate, users.deleteUser);

export default router;
