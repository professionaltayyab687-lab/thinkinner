import { PhoneIcon, TriangleAlertIcon } from 'lucide-react';
import { getFormatter, getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { verifiedUrgentHelpEntries } from '@/config/urgent-help';

/** Public urgent help: general emergency guidance (always) and verified helplines only. */
export async function UrgentHelpView() {
  const t = await getTranslations('urgentHelp');
  const format = await getFormatter();
  const entries = verifiedUrgentHelpEntries();

  return (
    <Container className="pb-12 lg:pb-16">
      <div className="mx-auto flex max-w-reading flex-col gap-8">
        <PageHeader title={t('title')} description={t('description')} />

        <section
          aria-labelledby="emergency-title"
          className="flex gap-3 rounded-md border border-border bg-card p-4 md:p-5"
        >
          <TriangleAlertIcon className="size-6 shrink-0 text-primary" aria-hidden="true" />
          <div className="flex flex-col gap-2">
            <h2 id="emergency-title" className="text-h4 font-semibold text-heading">
              {t('emergency.title')}
            </h2>
            <p className="text-body">{t('emergency.body')}</p>
          </div>
        </section>

        <section aria-labelledby="helplines-title" className="flex flex-col gap-4">
          <h2 id="helplines-title" className="text-h3 font-semibold lg:text-h3-desktop">
            {t('helplines.title')}
          </h2>
          {entries.length === 0 ? (
            <p className="text-body text-muted-foreground">{t('helplines.empty')}</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {entries.map((entry) => (
                <li
                  key={`${entry.name}-${entry.phone}`}
                  className="flex flex-col gap-1 rounded-md border border-border bg-card p-4"
                >
                  <h3 className="text-h4 font-semibold text-heading">{entry.name}</h3>
                  <a
                    href={`tel:${entry.phone.replace(/[^\d+]/g, '')}`}
                    aria-label={t('helplines.call', { name: entry.name, phone: entry.phone })}
                    className="flex items-center gap-2 text-body font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    <PhoneIcon className="size-4" aria-hidden="true" />
                    {entry.phone}
                  </a>
                  <p className="text-body-sm text-muted-foreground">{t('helplines.hours', { hours: entry.hours })}</p>
                  <p className="text-body-sm text-muted-foreground">
                    {t('helplines.coverage', { coverage: entry.coverage })}
                  </p>
                  {entry.verifiedAt !== null && (
                    <p className="text-body-sm text-muted-foreground">
                      {t('helplines.verifiedAt', {
                        date: format.dateTime(new Date(entry.verifiedAt), { dateStyle: 'medium' }),
                      })}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <p className="text-body-sm text-muted-foreground">{t('notEmergency')}</p>
      </div>
    </Container>
  );
}
