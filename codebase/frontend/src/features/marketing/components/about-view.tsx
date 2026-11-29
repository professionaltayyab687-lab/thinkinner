import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { PageHeader } from '@/components/layout/page-header';
import { Button } from '@/components/ui/button';
import { REGISTER_PATH } from '@/config/routes';

const SECTIONS = ['why', 'how', 'boundaries', 'who'] as const;

/** Public about page. */
export async function AboutView() {
  const t = await getTranslations('marketing.about');

  return (
    <Container className="pb-12 lg:pb-16">
      <div className="mx-auto flex max-w-reading flex-col gap-8">
        <PageHeader title={t('title')} description={t('description')} />
        {SECTIONS.map((key) => (
          <section key={key} className="flex flex-col gap-2">
            <h2 className="text-h3 font-semibold lg:text-h3-desktop">{t(`${key}.title`)}</h2>
            <p className="text-body">{t(`${key}.body`)}</p>
          </section>
        ))}
        <Button asChild className="self-start">
          <Link href={REGISTER_PATH}>{t('cta')}</Link>
        </Button>
      </div>
    </Container>
  );
}
