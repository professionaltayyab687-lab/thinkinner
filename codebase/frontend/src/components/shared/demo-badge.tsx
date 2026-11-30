import { FlaskConicalIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils/cn';

/** Marks seed or demo content so it is never mistaken for reviewed material. */
export function DemoBadge({ className }: { className?: string }) {
  const t = useTranslations('common.demo');
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-xs border border-info bg-info-bg px-2 py-0.5 text-caption font-semibold text-info',
        className,
      )}
      title={t('label')}
    >
      <FlaskConicalIcon className="size-4" aria-hidden="true" />
      {t('badge')}
    </span>
  );
}
