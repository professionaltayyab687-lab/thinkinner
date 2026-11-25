// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RequireRole } from '@/app/routes/require-role';
import { ADMIN_ROLES } from '@/features/auth/lib/roles';
import { ApiError } from '@/lib/api/api-error';

const mocks = vi.hoisted(() => ({
  useAuth: vi.fn(),
  useCurrentUser: vi.fn(),
  signOut: vi.fn(),
}));

vi.mock('@/config/env', () => ({
  env: {
    apiUrl: 'http://api.test/api/v1',
    supabaseUrl: 'http://supabase.test',
    supabasePublishableKey: 'test-key',
  },
}));

vi.mock('@/app/providers/auth-provider', () => ({ useAuth: mocks.useAuth }));

vi.mock('@/features/auth', async () => {
  const roles = await vi.importActual<typeof import('@/features/auth/lib/roles')>(
    '@/features/auth/lib/roles',
  );
  return { hasAnyRole: roles.hasAnyRole, useCurrentUser: mocks.useCurrentUser };
});

function LocationProbe() {
  const location = useLocation();
  return <p data-testid="location">{`${location.pathname}${location.search}`}</p>;
}

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<LocationProbe />} />
        <Route path="/access-denied" element={<LocationProbe />} />
        <Route
          path="*"
          element={
            <RequireRole allow={ADMIN_ROLES}>
              <p>Admin area</p>
            </RequireRole>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

function signedInWith(roles: string[]) {
  mocks.useAuth.mockReturnValue({ status: 'signedIn', signOut: mocks.signOut });
  mocks.useCurrentUser.mockReturnValue({
    isPending: false,
    isError: false,
    error: null,
    data: { roles },
    refetch: vi.fn(),
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.signOut.mockResolvedValue(undefined);
});

afterEach(() => {
  cleanup();
});

describe('RequireRole', () => {
  it('sends a consumer to access denied', () => {
    signedInWith(['consumer']);

    renderAt('/users');

    expect(screen.queryByText('Admin area')).toBeNull();
    expect(screen.getByTestId('location').textContent).toBe('/access-denied');
  });

  it.each([['platform_admin'], ['moderator']])('lets a %s in', (role) => {
    signedInWith(['consumer', role]);

    renderAt('/users');

    expect(screen.getByText('Admin area')).toBeTruthy();
  });

  it('sends signed-out users to login with next', () => {
    mocks.useAuth.mockReturnValue({ status: 'signedOut', signOut: mocks.signOut });
    mocks.useCurrentUser.mockReturnValue({ isPending: true, isError: false, error: null });

    renderAt('/users?page=2');

    expect(screen.getByTestId('location').textContent).toBe(
      `/login?next=${encodeURIComponent('/users?page=2')}`,
    );
  });

  it('signs out when the API rejects the token', () => {
    mocks.useAuth.mockReturnValue({ status: 'signedIn', signOut: mocks.signOut });
    mocks.useCurrentUser.mockReturnValue({
      isPending: false,
      isError: true,
      error: new ApiError({ code: 'UNAUTHENTICATED', status: 401, message: 'Sign in' }),
    });

    renderAt('/users');

    expect(screen.queryByText('Admin area')).toBeNull();
    expect(mocks.signOut).toHaveBeenCalled();
  });
});
