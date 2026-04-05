export const ROLES = {
  VIEWER: 'viewer',
  ANALYST: 'analyst',
  ADMIN: 'admin',
};

/** Permissions used by authorize middleware */
export const PERMISSIONS = {
  MANAGE_USERS: 'manage_users',
  RECORDS_READ: 'records_read',
  RECORDS_WRITE: 'records_write',
  DASHBOARD_READ: 'dashboard_read',
};

const roleMatrix = {
  [ROLES.VIEWER]: [PERMISSIONS.DASHBOARD_READ],
  [ROLES.ANALYST]: [PERMISSIONS.DASHBOARD_READ, PERMISSIONS.RECORDS_READ],
  [ROLES.ADMIN]: [
    PERMISSIONS.DASHBOARD_READ,
    PERMISSIONS.RECORDS_READ,
    PERMISSIONS.RECORDS_WRITE,
    PERMISSIONS.MANAGE_USERS,
  ],
};

export function permissionsForRole(role) {
  return roleMatrix[role] || [];
}

export function roleValues() {
  return Object.values(ROLES);
}
