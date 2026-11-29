import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';

import { defaultLocale, isLocale, LOCALE_COOKIE, namespaces, type Locale } from '@/i18n/config';
import { getServerCurrentUser } from '@/features/auth/server';
import { getServerAccessToken } from '@/lib/api/server';

async function loadMessages(locale: Locale): Promise<Record<string, unknown>> {
  const entries = await Promise.all(
    namespaces.map(async (namespace) => {
      const file: { default: unknown } = await import(`./messages/${locale}/${namespace}.json`);
      return [namespace, file.default] as const;
    }),
  );
  return Object.fromEntries(entries);
}

/** The signed-in user's saved locale, or null when signed out or the profile can't be loaded. */
async function profileLocale(): Promise<Locale | null> {
  if (!(await getServerAccessToken())) return null;
  try {
    return (await getServerCurrentUser()).preferredLocale;
  } catch {
    // An expired session or an unreachable API must not break rendering; fall back to the cookie.
    return null;
  }
}

/** Profile preference (signed in), then the `locale` cookie, then `en` (decisions.md D-007). */
async function resolveLocale(): Promise<Locale> {
  const fromProfile = await profileLocale();
  if (fromProfile) return fromProfile;
  const fromCookie = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(fromCookie) ? fromCookie : defaultLocale;
}

export default getRequestConfig(async () => {
  const locale = await resolveLocale();
  return {
    locale,
    messages: await loadMessages(locale),
  };
});
