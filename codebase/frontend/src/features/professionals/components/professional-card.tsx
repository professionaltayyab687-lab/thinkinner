import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { DemoBadge } from '@/components/shared/demo-badge';
import { LocalDateTime } from '@/components/shared/local-date-time';
import { Button } from '@/components/ui/button';
import { Card, CardFooter, CardHeader } from '@/components/ui/card';
import { VerifiedBadge } from '@/features/professionals/components/verified-badge';
import type { ProfessionalListItem } from '@/features/professionals/types';

export function ProfessionalCard({ professional }: { professional: ProfessionalListItem }) {
  const t = useTranslations('professionals');
  const { id, displayName, title, professionalType, languages, feePkr, nextAvailableAt } =
    professional;

  return (
    <Card className="h-full">
      <CardHeader className="gap-2">
        <div className="flex flex-wrap gap-2">
          <VerifiedBadge />
          {professional.isDemo ? <DemoBadge /> : null}
        </div>
        <h2 className="text-h4 font-semibold text-heading">{displayName}</h2>
        <p className="text-body-sm text-muted-foreground">
          {t(`types.${professionalType}`)}
          {title ? ` · ${title}` : null}
        </p>
      </CardHeader>
      <dl className="flex flex-1 flex-col gap-2 text-body-sm">
        <div>
          <dt className="font-semibold text-heading">{t('card.languages')}</dt>
          <dd>{languages.join(', ') || t('card.notListed')}</dd>
        </div>
        <div>
          <dt className="font-semibold text-heading">{t('card.fee')}</dt>
          <dd className="tabular-nums">
            {feePkr === null ? t('feeOnRequest') : t('feeAmount', { fee: feePkr })}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-heading">{t('card.nextAvailable')}</dt>
          <dd>{nextAvailableAt ? <LocalDateTime iso={nextAvailableAt} /> : t('card.noTimes')}</dd>
        </div>
      </dl>
      <CardFooter>
        <Button asChild variant="secondary">
          <Link href={`/professionals/${id}`}>
            {t('card.view')}
            <span className="sr-only">{t('card.viewName', { name: displayName })}</span>
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
