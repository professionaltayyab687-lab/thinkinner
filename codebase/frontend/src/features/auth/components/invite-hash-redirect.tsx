'use client';

import { useEffect } from 'react';

import { ACCEPT_INVITE_PATH, isInviteHash } from '@/features/auth/lib/invite-link';

/**
 * Invite emails redirect to the Supabase Site URL (the landing page) with the session in the URL
 * fragment, which only the browser sees. This sends it on to the invite page.
 */
export function InviteHashRedirect() {
  useEffect(() => {
    const { hash } = window.location;
    if (isInviteHash(hash)) window.location.replace(`${ACCEPT_INVITE_PATH}${hash}`);
  }, []);
  return null;
}
