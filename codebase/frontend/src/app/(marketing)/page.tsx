import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { LanguageSwitcher } from '@/components/shared/language-switcher';
import { Button } from '@/components/ui/button';

export default async function HomePage() {
  const t = await getTranslations('landing');

  return (
    <main className="flex flex-1 items-center py-16 lg:py-20">
      <Container className="flex flex-col items-center gap-6 text-center">
        <h1 className="text-display font-semibold lg:text-display-desktop">{t('hero.title')}</h1>
        <p className="max-w-reading text-body-lg text-muted-foreground lg:text-body-lg-desktop">
          {t('hero.tagline')}
        </p>
        <Button asChild>
          <Link href="/register">{t('hero.getStarted')}</Link>
        </Button>
        <LanguageSwitcher />
      </Container>
    </main>
  );
}
