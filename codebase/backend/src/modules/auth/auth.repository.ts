import { z } from 'zod';
import type { UserScopedClient } from '../../integrations/supabase/index.js';
import { isRole, type Role } from '../../shared/constants/roles.js';
import { toAppError } from '../../shared/errors/db-error.js';

const roleRowsSchema = z.array(z.object({ role: z.string() }));

/** Roles of the caller. RLS (`user_roles_select_own`) limits rows to the caller's own. */
export async function listOwnRoles(db: UserScopedClient, userId: string): Promise<Role[]> {
  const { data, error } = await db.from('user_roles').select('role').eq('user_id', userId);
  if (error) throw toAppError(error);

  // Unknown values (a role added in SQL but not in ROLES yet) are ignored rather than trusted.
  return roleRowsSchema
    .parse(data)
    .map((row) => row.role)
    .filter(isRole);
}
