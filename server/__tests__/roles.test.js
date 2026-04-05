import { permissionsForRole, ROLES, PERMISSIONS } from '../src/constants/roles.js';

describe('RBAC matrix', () => {
  it('viewer: dashboard read only', () => {
    expect(permissionsForRole(ROLES.VIEWER)).toEqual([PERMISSIONS.DASHBOARD_READ]);
  });

  it('analyst: dashboard + records read', () => {
    expect(permissionsForRole(ROLES.ANALYST)).toEqual(
      expect.arrayContaining([PERMISSIONS.DASHBOARD_READ, PERMISSIONS.RECORDS_READ])
    );
    expect(permissionsForRole(ROLES.ANALYST)).not.toContain(PERMISSIONS.RECORDS_WRITE);
  });

  it('admin: full permissions', () => {
    const p = permissionsForRole(ROLES.ADMIN);
    expect(p).toContain(PERMISSIONS.MANAGE_USERS);
    expect(p).toContain(PERMISSIONS.RECORDS_WRITE);
  });
});
