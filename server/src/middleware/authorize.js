import { permissionsForRole } from '../constants/roles.js';
import { ApiError } from '../utils/ApiError.js';

export function requirePermission(...permissions) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required'));
    }
    const granted = permissionsForRole(req.user.role);
    const ok = permissions.every((p) => granted.includes(p));
    if (!ok) {
      return next(new ApiError(403, 'Insufficient permissions for this action'));
    }
    next();
  };
}
