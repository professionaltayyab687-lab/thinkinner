'use server';

import { cookies } from 'next/headers';
import { z } from 'zod';

import { currentUserSchema } from '@/features/auth';
import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE, locales } from '@/i18n/config';
import { serverApiFetch, getServerAccessToken } from '@/lib/api/server';

const localeSchema = z.enum(locales);

export type ChangeLocaleResult = { ok: true } | { ok: false };

/**
 * Saves the chosen locale: always to the `locale` cookie (so it survives sign-out), and to the
 * profile when signed in. The caller refreshes the router so `<html lang dir>` and messages update.
 */
export async function changeLocale(input: unknown): Promise<ChangeLocaleResult> {
  const parsed = localeSchema.safeParse(input);
  if (!parsed.success) return { ok: false };
  const locale = parsed.data;

  if (await getServerAccessToken()) {
    try {
      await serverApiFetch('/users/me', {
        method: 'PATCH',
        body: { preferredLocale: locale },
        schema: currentUserSchema,
      });
    } catch {
      return { ok: false };
    }
  }

  (await cookies()).set(LOCALE_COOKIE, locale, {
    path: '/',
    maxAge: LOCALE_COOKIE_MAX_AGE,
    sameSite: 'lax',
  });
  return { ok: true };
}
