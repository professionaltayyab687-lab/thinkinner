/** Locales of the `profiles.preferred_locale` check constraint (identity migration). */
export const LOCALES = ['en', 'ur', 'ur-Latn'] as const;

export type Locale = (typeof LOCALES)[number];
