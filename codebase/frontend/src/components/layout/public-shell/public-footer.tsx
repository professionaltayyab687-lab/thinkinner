import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { ABOUT_PATH, PRIVACY_PATH, TERMS_PATH, URGENT_HELP_PATH } from '@/config/routes';

const FOOTER_LINKS = [
  { key: 'about', href: ABOUT_PATH },
  { key: 'privacy', href: PRIVACY_PATH },
  { key: 'terms', href: TERMS_PATH },
  { key: 'urgentHelp', href: URGENT_HELP_PATH },
] as const;

/** Footer for public pages: links, emergency guidance and copyright. */
export async function PublicFooter() {
  const t = await getTranslations('marketing.footer');
  const tCommon = await getTranslations('common');

  return (
    <footer className="border-t border-border bg-card py-10 lg:py-12">
      <Container className="flex flex-col gap-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-1">
            <span className="text-h4 font-semibold text-heading">{tCommon('appName')}</span>
            <span className="text-body-sm text-muted-foreground">{t('tagline')}</span>
          </div>
          <nav aria-label={t('label')}>
            <ul className="flex flex-wrap gap-x-2 gap-y-1">
              {FOOTER_LINKS.map(({ key, href }) => (
                <li key={key}>
                  <Link
                    href={href}
                    className="flex min-h-11 items-center rounded-sm px-2 text-body-sm font-semibold text-primary hover:bg-accent"
                  >
                    {t(key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="max-w-reading text-body-sm text-muted-foreground">{t('disclaimer')}</p>
        <p className="text-caption text-muted-foreground">
          {t('copyright')}
        </p>
      </Container>
    </footer>
  );
}
