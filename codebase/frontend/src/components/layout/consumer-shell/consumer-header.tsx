'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LifeBuoyIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Container } from '@/components/layout/container';
import { AccountMenu } from '@/components/layout/consumer-shell/account-menu';
import { DESKTOP_NAV, isActivePath } from '@/components/layout/consumer-shell/nav-items';
import { URGENT_HELP_PATH } from '@/config/routes';
import { cn } from '@/lib/utils/cn';

/** Sticky header: wordmark, desktop top navigation, urgent help link and account menu. */
export function ConsumerHeader() {
  const t = useTranslations('shell');
  const tCommon = useTranslations('common');
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card">
      <Container className="flex min-h-16 items-center gap-4">
        <Link href="/home" className="rounded-sm text-h4 font-semibold text-heading">
          {tCommon('appName')}
        </Link>

        <nav aria-label={t('nav.label')} className="hidden flex-1 lg:block">
          <ul className="flex items-center gap-1">
            {DESKTOP_NAV.map(({ key, href, icon: Icon }) => {
              const active = isActivePath(pathname, href);
              return (
                <li key={key}>
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative flex min-h-11 items-center gap-2 rounded-sm px-3 text-button font-semibold transition-colors duration-150 ease-standard hover:bg-accent',
                      active ? 'text-primary' : 'text-muted-foreground',
                    )}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                    {t(`nav.${key}`)}
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3 -bottom-2.5 h-0.5 rounded-full bg-primary"
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-1 lg:ms-0">
          <Link
            href={URGENT_HELP_PATH}
            className="flex min-h-11 items-center gap-2 rounded-sm px-3 text-button font-semibold text-primary hover:bg-accent"
          >
            <LifeBuoyIcon className="size-5" aria-hidden="true" />
            {t('nav.urgentHelp')}
          </Link>
          <AccountMenu />
        </div>
      </Container>
    </header>
  );
}
