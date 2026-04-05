import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

export function authenticate(required = true) {
  return async (req, res, next) => {
    const header = req.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : null;

    if (!token) {
      if (required) return next(new ApiError(401, 'Authentication required'));
      req.user = null;
      return next();
    }

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.sub).select('+passwordHash');
      if (!user || !user.isActive) {
        return next(new ApiError(401, 'Invalid or inactive user'));
      }
      req.user = user;
      req.tokenPayload = payload;
      next();
    } catch {
      next(new ApiError(401, 'Invalid or expired token'));
    }
  };
}
