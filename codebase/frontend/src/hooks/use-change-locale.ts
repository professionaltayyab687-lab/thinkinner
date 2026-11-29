'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { authKeys } from '@/features/auth';
import { changeLocale } from '@/i18n/actions';
import type { Locale } from '@/i18n/config';

/**
 * Switches the UI language: saves it (cookie, plus profile when signed in), then refreshes the
 * server components so the root layout re-renders with the new `lang`, `dir` and messages.
 */
export function useChangeLocale() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();
  const [isError, setIsError] = useState(false);

  function change(locale: Locale) {
    setIsError(false);
    startTransition(async () => {
      const result = await changeLocale(locale);
      if (!result.ok) {
        setIsError(true);
        return;
      }
      await queryClient.invalidateQueries({ queryKey: authKeys.me() });
      router.refresh();
    });
  }

  return { change, isPending, isError };
}
