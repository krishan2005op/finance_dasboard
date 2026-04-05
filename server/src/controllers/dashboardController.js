import mongoose from 'mongoose';
import { buildSummary } from '../services/dashboardService.js';
import { ROLES } from '../constants/roles.js';
import { ApiError } from '../utils/ApiError.js';

export async function summary(req, res, next) {
  try {
    let queryUserId;
    if (req.query.userId && req.user.role === ROLES.ADMIN) {
      if (!mongoose.Types.ObjectId.isValid(req.query.userId)) {
        throw new ApiError(400, 'Invalid userId');
      }
      queryUserId = req.query.userId;
    }

    const data = await buildSummary(req.user, {
      queryUserId,
      from: req.query.from,
      to: req.query.to,
      recentLimit: Math.min(50, Math.max(1, parseInt(req.query.recentLimit, 10) || 10)),
    });

    res.json({ success: true, data });
  } catch (e) {
    next(e);
  }
}
