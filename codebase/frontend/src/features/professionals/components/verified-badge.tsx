import { BadgeCheckIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

/** Only for profiles the API returns publicly, which are all `verified`. */
export function VerifiedBadge() {
  const t = useTranslations('professionals');
  return (
    <span className="inline-flex items-center gap-1 rounded-xs border border-success bg-success-bg px-2 py-0.5 text-caption font-semibold text-success">
      <BadgeCheckIcon className="size-4" aria-hidden="true" />
      {t('verified')}
    </span>
  );
}
