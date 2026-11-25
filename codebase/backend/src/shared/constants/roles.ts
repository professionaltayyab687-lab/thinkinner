/** Roles of the `user_roles.role` check constraint (identity migration). Keep both in sync. */
export const ROLES = [
  'consumer',
  'professional',
  'institution_admin',
  'moderator',
  'platform_admin',
] as const;

export type Role = (typeof ROLES)[number];

export function isRole(value: unknown): value is Role {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}
