export { authRoutes } from '@/features/auth/routes';
export { authKeys, fetchCurrentUser, useCurrentUser } from '@/features/auth/api/current-user';
export { ADMIN_ROLES, adminRoleLabel, hasAnyRole } from '@/features/auth/lib/roles';
export type { CurrentUser, Role } from '@/features/auth/types';
