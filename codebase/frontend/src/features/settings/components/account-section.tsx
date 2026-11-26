'use client';

import { useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { SignOutButton } from '@/features/auth';
import { useRequestDeletion } from '@/features/settings/api/settings';
import { SettingsAlert } from '@/features/settings/components/settings-alert';
import { SettingsSection } from '@/features/settings/components/settings-section';

export function AccountSection({ deletionRequestedAt }: { deletionRequestedAt: string | null }) {
  const t = useTranslations('settings');
  const format = useFormatter();
  const [open, setOpen] = useState(false);
  const requestDeletion = useRequestDeletion();

  function handleOpenChange(next: boolean) {
    // Keep the dialog open while the request is in flight.
    if (requestDeletion.isPending) return;
    setOpen(next);
    if (!next) requestDeletion.reset();
  }

  return (
    <SettingsSection title={t('account.title')}>
      <div className="flex flex-col gap-3">
        <h3 className="text-body font-semibold text-heading">{t('account.signOutTitle')}</h3>
        <div>
          <SignOutButton />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-body font-semibold text-heading">{t('account.deletion.title')}</h3>
        {deletionRequestedAt ? (
          <SettingsAlert variant="success" title={t('account.deletion.received')}>
            {t('account.deletion.receivedText', {
              date: format.dateTime(new Date(deletionRequestedAt), { dateStyle: 'medium' }),
            })}
          </SettingsAlert>
        ) : (
          <>
            <p className="text-body-sm text-muted-foreground">{t('account.deletion.description')}</p>
            <Dialog open={open} onOpenChange={handleOpenChange}>
              <DialogTrigger asChild>
                <Button variant="destructive" className="self-stretch sm:self-start">
                  {t('account.deletion.open')}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t('account.deletion.dialogTitle')}</DialogTitle>
                  <DialogDescription>{t('account.deletion.dialogDescription')}</DialogDescription>
                </DialogHeader>
                <ul className="flex list-disc flex-col gap-2 ps-5 text-body">
                  <li>{t('account.deletion.steps.review')}</li>
                  <li>{t('account.deletion.steps.removed')}</li>
                  <li>{t('account.deletion.steps.final')}</li>
                </ul>
                {requestDeletion.isError ? (
                  <SettingsAlert variant="error" title={t('errors.save')} />
                ) : null}
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="secondary" disabled={requestDeletion.isPending}>
                      {t('account.deletion.cancel')}
                    </Button>
                  </DialogClose>
                  <Button
                    variant="destructive"
                    onClick={() => requestDeletion.mutate(undefined, { onSuccess: () => setOpen(false) })}
                    loading={requestDeletion.isPending}
                    disabled={requestDeletion.isPending}
                  >
                    {t('account.deletion.confirm')}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </>
        )}
      </div>
    </SettingsSection>
  );
}
