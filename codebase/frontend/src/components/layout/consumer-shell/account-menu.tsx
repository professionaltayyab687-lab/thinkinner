'use client';

import Link from 'next/link';
import { ChevronDownIcon, CircleUserIcon, LogOutIcon, SettingsIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCurrentUser, useSignOut } from '@/features/auth';

export function AccountMenu() {
  const t = useTranslations('shell.account');
  const { data } = useCurrentUser();
  const { signOut, isPending } = useSignOut();
  const name = data?.displayName ?? null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="px-3" aria-label={t('open')}>
          <CircleUserIcon aria-hidden="true" />
          <span className="hidden max-w-40 truncate lg:inline">{name ?? t('label')}</span>
          <ChevronDownIcon className="hidden size-4 lg:block" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>{name ?? t('label')}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/settings">
            <SettingsIcon aria-hidden="true" />
            {t('settings')}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem disabled={isPending} onSelect={signOut}>
          <LogOutIcon aria-hidden="true" />
          {t('signOut')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
