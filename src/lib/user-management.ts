export const USER_ROLES = ['cliente', 'advisor', 'admin'] as const;
export type UserRole = typeof USER_ROLES[number];
export function canManageUsers(role: string) { return role === 'admin'; }
export function assertRoleChange(actorId: string, targetId: string, role: UserRole) {
  if (actorId === targetId && role !== 'admin') throw new Error('No puedes retirar tu propio acceso de administrador.');
}