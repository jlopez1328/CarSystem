export type AccessRole = 'admin' | 'advisor' | 'guest';
export const canManageProducts = (role: AccessRole) => role === 'admin';
export const canViewAdvisor = (role: AccessRole) => role === 'admin' || role === 'advisor';
export const canViewDashboard = (role: AccessRole) => role === 'admin';