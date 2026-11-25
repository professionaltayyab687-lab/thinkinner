'use client';

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { setBrowserTokenProvider } from '@/lib/api';
import { getSupabaseBrowserClient } from '@/lib/supabase/browser';

// Registered at module load, before any child query runs (child effects run before parent effects).
if (typeof window !== 'undefined') {
  setBrowserTokenProvider(async () => {
    const { data } = await getSupabaseBrowserClient().auth.getSession();
    return data.session?.access_token ?? null;
  });
}

/** Keeps cached API data in step with the Supabase session (also across tabs). */
export function AuthSync() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const { data } = getSupabaseBrowserClient().auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') queryClient.clear();
      if (event === 'SIGNED_IN' || event === 'USER_UPDATED') void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient]);

  return null;
}
