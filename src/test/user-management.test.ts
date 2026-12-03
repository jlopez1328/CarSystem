import { describe, expect, it } from 'vitest';
import { canManageUsers, assertRoleChange } from '@/lib/user-management';
describe('User permissions', () => {
  it('allows only administrators to manage registered users', () => {
    expect(canManageUsers('admin')).toBe(true);
    expect(canManageUsers('advisor')).toBe(false);
    expect(canManageUsers('guest')).toBe(false);
  });
  it('prevents an administrator from removing their own access', () => {
    expect(() => assertRoleChange('self', 'self', 'cliente')).toThrow();
    expect(() => assertRoleChange('self', 'self', 'advisor')).toThrow();
  });
  it('allows assigning advisor permissions to another registered user', () => {
    expect(() => assertRoleChange('admin-id', 'customer-id', 'advisor')).not.toThrow();
  });
});