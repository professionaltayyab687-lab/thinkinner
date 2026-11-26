// Locale is not in the URL (decisions.md D-007). Increment 1 targets en, ur and ur-Latn;
// only en has messages so far. Order of resolution later: profile preference, cookie, default.
export const locales = ['en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

/** Message namespaces; each is `messages/<locale>/<namespace>.json`. */
export const namespaces = ['common', 'landing', 'auth', 'onboarding', 'settings'] as const;
