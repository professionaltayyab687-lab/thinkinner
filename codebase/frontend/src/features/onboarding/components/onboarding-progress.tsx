import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils/cn';

export function OnboardingProgress({ current, total }: { current: number; total: number }) {
  const t = useTranslations('onboarding');
  return (
    <div className="flex flex-1 flex-col gap-2">
      <p className="text-label font-semibold text-muted-foreground tabular-nums">
        {t('progress', { current, total })}
      </p>
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={cn('h-1 flex-1 rounded-xs', index < current ? 'bg-primary' : 'bg-muted')}
          />
        ))}
      </div>
    </div>
  );
}
