'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils/cn';

const ITEMS = [
  { key: 'requests', href: '/professional/requests' },
  { key: 'availability', href: '/professional/availability' },
  { key: 'profile', href: '/professional/profile' },
] as const;

export function PortalNav() {
  const t = useTranslations('portal.nav');
  const pathname = usePathname();
  return (
    <nav aria-label={t('label')}>
      <ul className="flex flex-wrap gap-1">
        {ITEMS.map(({ key, href }) => {
          const active = pathname === href;
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center rounded-sm px-3 text-button font-semibold hover:bg-accent',
                  active ? 'text-primary underline underline-offset-8' : 'text-muted-foreground',
                )}
              >
                {t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
