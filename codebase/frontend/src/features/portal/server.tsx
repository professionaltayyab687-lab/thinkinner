// Server components only (they read the Supabase cookies). Not exported from `index.ts`.
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import { DEFAULT_SIGNED_IN_PATH, LOGIN_PATH } from '@/config/routes';
import type { CurrentUser } from '@/features/auth';
import { getServerCurrentUser } from '@/features/auth/server';
import { PortalHeader } from '@/features/portal/components/portal-header';
import { isApiError } from '@/lib/api';

async function loadCurrentUser(): Promise<CurrentUser> {
  try {
    return await getServerCurrentUser();
  } catch (error) {
    if (isApiError(error) && error.status === 401) {
      redirect(`${LOGIN_PATH}?${new URLSearchParams({ next: '/professional' }).toString()}`);
    }
    throw error;
  }
}

/**
 * Lets only the `professional` role into the portal (the API enforces it too) and renders its
 * header. Render inside `<Suspense>`.
 */
export async function PortalGate({ children }: { children: ReactNode }) {
  const user = await loadCurrentUser();
  if (!user.roles.includes('professional')) redirect(DEFAULT_SIGNED_IN_PATH);
  return (
    <>
      <PortalHeader showConsumerLink={user.roles.includes('consumer')} />
      {children}
    </>
  );
}
