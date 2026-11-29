'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { EllipsisIcon, LogOutIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, type ReactNode } from 'react';

import {
  MORE_NAV,
  PRIMARY_NAV,
  isActivePath,
} from '@/components/layout/consumer-shell/nav-items';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useSignOut } from '@/features/auth';
import { cn } from '@/lib/utils/cn';

const itemClasses =
  'relative flex h-16 w-full flex-col items-center justify-center gap-1 text-label font-semibold transition-colors duration-150 ease-standard';

function ActiveIndicator() {
  return (
    <span aria-hidden="true" className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-primary" />
  );
}

function ItemContent({ icon, label, active }: { icon: ReactNode; label: string; active: boolean }) {
  return (
    <>
      {active ? <ActiveIndicator /> : null}
      {icon}
      <span>{label}</span>
    </>
  );
}

/** Mobile bottom navigation (hidden from `lg`). "More" opens a bottom sheet. */
export function BottomNav() {
  const t = useTranslations('shell');
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const { signOut, isPending } = useSignOut();
  const moreActive = MORE_NAV.some((item) => isActivePath(pathname, item.href));

  return (
    <nav
      aria-label={t('nav.label')}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {PRIMARY_NAV.map(({ key, href, icon: Icon }) => {
          const active = isActivePath(pathname, href);
          return (
            <li key={key}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(itemClasses, active ? 'text-primary' : 'text-muted-foreground')}
              >
                <ItemContent
                  icon={<Icon className="size-6" aria-hidden="true" />}
                  label={t(`nav.${key}`)}
                  active={active}
                />
              </Link>
            </li>
          );
        })}
        <li>
          <Dialog open={moreOpen} onOpenChange={setMoreOpen}>
            <DialogTrigger
              className={cn(itemClasses, moreActive ? 'text-primary' : 'text-muted-foreground')}
            >
              <ItemContent
                icon={<EllipsisIcon className="size-6" aria-hidden="true" />}
                label={t('nav.more')}
                active={moreActive}
              />
            </DialogTrigger>
            <DialogContent
              aria-describedby={undefined}
              className="inset-x-0 top-auto bottom-0 max-w-none translate-y-0 rounded-b-none p-4 data-[state=closed]:zoom-out-100 data-[state=closed]:slide-out-to-bottom data-[state=open]:zoom-in-100 data-[state=open]:slide-in-from-bottom"
            >
              <DialogHeader>
                <DialogTitle>{t('more.title')}</DialogTitle>
              </DialogHeader>
              <ul className="flex flex-col gap-1">
                {MORE_NAV.map(({ key, href, icon: Icon }) => {
                  const active = isActivePath(pathname, href);
                  return (
                    <li key={key}>
                      <Link
                        href={href}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => setMoreOpen(false)}
                        className={cn(
                          'flex min-h-12 items-center gap-3 rounded-sm px-3 text-body font-semibold hover:bg-accent',
                          active ? 'bg-accent text-primary' : 'text-foreground',
                        )}
                      >
                        <Icon className="size-6" aria-hidden="true" />
                        {t(`nav.${key}`)}
                      </Link>
                    </li>
                  );
                })}
                <li className="mt-2 border-t border-divider pt-3">
                  <Button
                    variant="ghost"
                    className="w-full justify-start px-3"
                    onClick={signOut}
                    loading={isPending}
                    disabled={isPending}
                  >
                    <LogOutIcon aria-hidden="true" />
                    {t('account.signOut')}
                  </Button>
                </li>
              </ul>
            </DialogContent>
          </Dialog>
        </li>
      </ul>
    </nav>
  );
}
