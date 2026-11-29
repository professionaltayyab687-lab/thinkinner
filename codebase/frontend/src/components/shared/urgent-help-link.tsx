import Link from 'next/link';
import { LifeBuoyIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { URGENT_HELP_PATH } from '@/config/routes';
import { cn } from '@/lib/utils/cn';

/** "Need help right now?" line with a link to `/help`. For home, check-in and exercise screens. */
export function UrgentHelpLink({ className }: { className?: string }) {
  const t = useTranslations('urgentHelp.link');

  return (
    <p className={cn('flex flex-wrap items-center gap-2 text-body text-muted-foreground', className)}>
      <LifeBuoyIcon className="size-5 text-primary" aria-hidden="true" />
      {t('text')}
      <Button asChild variant="link">
        <Link href={URGENT_HELP_PATH}>{t('label')}</Link>
      </Button>
    </p>
  );
}
