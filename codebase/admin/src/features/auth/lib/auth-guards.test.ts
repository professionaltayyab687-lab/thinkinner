import { describe, expect, it } from 'vitest';

import { adminRoleLabel, hasAnyRole } from '@/features/auth/lib/roles';
import { safeNextPath } from '@/features/auth/lib/safe-next-path';

describe('safeNextPath', () => {
  it('keeps same-site paths', () => {
    expect(safeNextPath('/users?page=2')).toBe('/users?page=2');
  });

  it.each(['https://evil.example', '//evil.example', '/\\evil.example', 'users', '', null, undefined])(
    'falls back for %s',
    (value) => {
      expect(safeNextPath(value)).toBe('/');
    },
  );

  it('never returns to the auth pages', () => {
    expect(safeNextPath('/login')).toBe('/');
    expect(safeNextPath('/login?next=/x')).toBe('/');
    expect(safeNextPath('/access-denied')).toBe('/');
    expect(safeNextPath('/login-history')).toBe('/login-history');
  });
});

describe('hasAnyRole', () => {
  it('needs at least one allowed role', () => {
    expect(hasAnyRole(['consumer'], ['platform_admin', 'moderator'])).toBe(false);
    expect(hasAnyRole(['consumer', 'moderator'], ['platform_admin', 'moderator'])).toBe(true);
    expect(hasAnyRole([], ['platform_admin'])).toBe(false);
  });
});

describe('adminRoleLabel', () => {
  it('shows the highest admin role', () => {
    expect(adminRoleLabel(['moderator', 'platform_admin'])).toBe('Platform admin');
    expect(adminRoleLabel(['moderator'])).toBe('Moderator');
    expect(adminRoleLabel(['consumer'])).toBeNull();
  });
});
