'use client';

import { useCallback, useTransition } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { signOut } from '@/features/auth/actions';

/** Signs out after dropping cached personal data. */
export function useSignOut() {
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();

  const run = useCallback(() => {
    startTransition(async () => {
      queryClient.clear();
      await signOut();
    });
  }, [queryClient]);

  return { signOut: run, isPending };
}
