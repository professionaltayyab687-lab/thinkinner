import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeftIcon, UsersIcon } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { DemoBadge } from '@/components/shared/demo-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { DirectoryFiltersForm } from '@/features/professionals/components/directory-filters';
import { ProfessionalCard } from '@/features/professionals/components/professional-card';
import { VerifiedBadge } from '@/features/professionals/components/verified-badge';
import { type DirectoryFilters, hasFilters } from '@/features/professionals/lib/filters';
import type { ProfessionalDetail, ProfessionalListItem } from '@/features/professionals/types';

function Page({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 pb-12 lg:pb-16">
      <Container className="flex flex-col gap-6">{children}</Container>
    </div>
  );
}

/** `/professionals`: filters and the matching verified professionals. */
export async function DirectoryView({
  filters,
  professionals,
}: {
  filters: DirectoryFilters;
  professionals: ProfessionalListItem[];
}) {
  const t = await getTranslations('professionals');
  const filtered = hasFilters(filters);

  return (
    <Page>
      <PageHeader title={t('title')} description={t('description')} />
      <DirectoryFiltersForm filters={filters} />
      {professionals.length > 0 ? (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {professionals.map((professional) => (
            <li key={professional.id}>
              <ProfessionalCard professional={professional} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={UsersIcon}
          title={t(filtered ? 'empty.filteredTitle' : 'empty.title')}
          description={t(filtered ? 'empty.filteredDescription' : 'empty.description')}
          action={
            <Button asChild variant="secondary">
              <Link href={filtered ? '/professionals' : '/home'}>
                {t(filtered ? 'filters.clear' : 'empty.backHome')}
              </Link>
            </Button>
          }
        />
      )}
    </Page>
  );
}

function TextSection({ heading, text }: { heading: string; text: string | null }) {
  if (!text) return null;
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-h3 font-semibold text-heading lg:text-h3-desktop">{heading}</h2>
      <p className="text-body whitespace-pre-line">{text}</p>
    </section>
  );
}

/** `/professionals/[id]`: the full profile; `booking` is the request flow for its open slots. */
export async function ProfessionalProfileView({
  professional,
  booking,
}: {
  professional: ProfessionalDetail;
  booking: ReactNode;
}) {
  const t = await getTranslations('professionals');
  const { gender, feePkr } = professional;
  const facts = [
    { label: t('profile.specialties'), value: professional.specialties.join(', ') },
    { label: t('card.languages'), value: professional.languages.join(', ') },
    {
      label: t('profile.gender'),
      value: gender === 'unspecified' ? '' : t(`profile.genders.${gender}`),
    },
    {
      label: t('profile.formats'),
      value: professional.sessionFormats.map((f) => t(`formats.${f}`)).join(', '),
    },
    { label: t('profile.city'), value: professional.city ?? '' },
    {
      label: t('profile.length'),
      value: t('profile.minutes', { minutes: professional.sessionMinutes }),
    },
    {
      label: t('card.fee'),
      value: feePkr === null ? t('feeOnRequest') : t('feeAmount', { fee: feePkr }),
    },
  ].filter((fact) => fact.value);

  return (
    <Page>
      <div className="mx-auto flex w-full max-w-reading flex-col gap-6 pt-6">
        <div>
          <Button asChild variant="link">
            <Link href="/professionals">
              <ArrowLeftIcon aria-hidden="true" />
              {t('profile.back')}
            </Link>
          </Button>
        </div>
        <header className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <VerifiedBadge />
            {professional.isDemo ? <DemoBadge /> : null}
          </div>
          <h1 className="text-h1 font-semibold text-heading lg:text-h1-desktop">
            {professional.displayName}
          </h1>
          <p className="text-body-lg text-muted-foreground lg:text-body-lg-desktop">
            {t(`types.${professional.professionalType}`)}
            {professional.title ? ` · ${professional.title}` : null}
          </p>
        </header>
        {professional.isDemo ? (
          <Alert variant="info">
            <AlertDescription>{t('demoNote')}</AlertDescription>
          </Alert>
        ) : null}
        <dl className="grid gap-3 text-body sm:grid-cols-2">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-label font-semibold text-heading">{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
        <TextSection heading={t('profile.about')} text={professional.bio} />
        <TextSection heading={t('profile.approach')} text={professional.approach} />
        <TextSection
          heading={t('profile.cancellationPolicy')}
          text={professional.cancellationPolicy}
        />
        {booking}
      </div>
    </Page>
  );
}

/** Shown when the directory cannot be reached. */
export async function DirectoryErrorView() {
  const t = await getTranslations('professionals.errors');
  return (
    <Page>
      <div className="pt-6">
        <Alert variant="error">
          <AlertTitle>{t('loadTitle')}</AlertTitle>
          <AlertDescription>{t('loadDescription')}</AlertDescription>
        </Alert>
      </div>
    </Page>
  );
}
