import { PROFILE_LOCALES, type ProfileLocale } from '@/constants/profile';

// Locale is not in the URL (decisions.md D-007). Resolution: profile preference (signed in),
// then the `locale` cookie, then `en` (see `i18n/request.ts`).
export const locales = PROFILE_LOCALES;
export type Locale = ProfileLocale;
export const defaultLocale: Locale = 'en';

/** Cookie holding the chosen locale (signed out, and as a fallback when signed in). */
export const LOCALE_COOKIE = 'locale';
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** Message namespaces; each is `messages/<locale>/<namespace>.json`. */
export const namespaces = ['common', 'landing', 'auth', 'onboarding', 'settings'] as const;

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

/** Only Urdu script is right to left; Roman Urdu is left to right. */
export function directionFor(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'ur' ? 'rtl' : 'ltr';
}
