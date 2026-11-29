'use client';

import { useLocale, useTranslations } from 'next-intl';

import { useChangeLocale } from '@/hooks/use-change-locale';
import { directionFor, isLocale, locales } from '@/i18n/config';
import { cn } from '@/lib/utils/cn';

/**
 * Compact language picker (English / اردو / Roman Urdu, each name in its own language).
 * Saves to the profile when signed in, otherwise to the `locale` cookie.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations('common');
  const current = useLocale();
  const { change, isPending, isError } = useChangeLocale();

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor="language-switcher" className="sr-only">
        {t('language.label')}
      </label>
      <select
        id="language-switcher"
        value={current}
        disabled={isPending}
        aria-describedby={isError ? 'language-switcher-error' : undefined}
        onChange={(event) => {
          const next = event.target.value;
          if (isLocale(next) && next !== current) change(next);
        }}
        className="min-h-11 rounded-sm border border-input bg-card ps-3 pe-8 text-body-sm text-foreground disabled:opacity-60"
      >
        {locales.map((locale) => (
          <option key={locale} value={locale} lang={locale} dir={directionFor(locale)}>
            {t(`language.options.${locale}`)}
          </option>
        ))}
      </select>
      {isError ? (
        <p id="language-switcher-error" role="alert" className="text-caption text-error">
          {t('language.error')}
        </p>
      ) : null}
    </div>
  );
}
