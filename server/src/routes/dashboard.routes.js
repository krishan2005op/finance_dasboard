import { Router } from 'express';
import * as dashboard from '../controllers/dashboardController.js';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { PERMISSIONS } from '../constants/roles.js';
import { summaryQuery } from '../validators/dashboardValidators.js';

const router = Router();

router.use(authenticate(true), requirePermission(PERMISSIONS.DASHBOARD_READ));

router.get('/summary', summaryQuery, validate, dashboard.summary);

export default router;
