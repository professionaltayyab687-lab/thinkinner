import type { Role } from '@/features/auth/types';

/** Roles allowed into the admin app. The backend enforces every action separately. */
export const ADMIN_ROLES = ['platform_admin', 'moderator'] as const satisfies readonly Role[];

const ROLE_LABELS: Record<Role, string> = {
  consumer: 'Member',
  professional: 'Professional',
  institution_admin: 'Institution admin',
  moderator: 'Moderator',
  platform_admin: 'Platform admin',
};

export function hasAnyRole(userRoles: readonly Role[], allowed: readonly Role[]): boolean {
  return userRoles.some((role) => allowed.includes(role));
}

/** The highest admin role, for display (platform admin first). */
export function adminRoleLabel(userRoles: readonly Role[]): string | null {
  const role = ADMIN_ROLES.find((r) => userRoles.includes(r));
  return role ? ROLE_LABELS[role] : null;
}
