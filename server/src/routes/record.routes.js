import { Router } from 'express';
import * as records from '../controllers/recordController.js';
import { authenticate } from '../middleware/auth.js';
import { requirePermission } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { PERMISSIONS } from '../constants/roles.js';
import {
  createRecordRules,
  listRecordsQuery,
  recordIdParam,
  updateRecordRules,
} from '../validators/recordValidators.js';

const router = Router();

router.use(authenticate(true));

router.get(
  '/',
  requirePermission(PERMISSIONS.RECORDS_READ),
  listRecordsQuery,
  validate,
  records.listRecords
);
router.get(
  '/:id',
  requirePermission(PERMISSIONS.RECORDS_READ),
  recordIdParam,
  validate,
  records.getRecord
);
router.post(
  '/',
  requirePermission(PERMISSIONS.RECORDS_WRITE),
  createRecordRules,
  validate,
  records.createRecord
);
router.patch(
  '/:id',
  requirePermission(PERMISSIONS.RECORDS_WRITE),
  updateRecordRules,
  validate,
  records.updateRecord
);
router.delete(
  '/:id',
  requirePermission(PERMISSIONS.RECORDS_WRITE),
  recordIdParam,
  validate,
  records.deleteRecord
);
router.delete(
  '/:id/permanent',
  requirePermission(PERMISSIONS.RECORDS_WRITE),
  recordIdParam,
  validate,
  records.hardDeleteRecord
);

export default router;
