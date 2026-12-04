'use client';

import Link from 'next/link';
import { CircleAlertIcon, CircleCheckIcon, ClockIcon, InfoIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useOwnProfile } from '@/features/portal/api/portal';

const STYLES = {
  invited: { variant: 'info', icon: InfoIcon },
  pending: { variant: 'info', icon: ClockIcon },
  verified: { variant: 'success', icon: CircleCheckIcon },
  rejected: { variant: 'warning', icon: CircleAlertIcon },
  suspended: { variant: 'warning', icon: CircleAlertIcon },
} as const;

/** The verification status on every portal page. Pages handle their own loading and errors. */
export function StatusBanner() {
  const t = useTranslations('portal.status');
  const profile = useOwnProfile();
  if (!profile.data) return null;

  const status = profile.data.verificationStatus;
  const { variant, icon: Icon } = STYLES[status];
  return (
    <Alert variant={variant} role="status">
      <Icon aria-hidden="true" />
      <AlertTitle>{t(`${status}.title`)}</AlertTitle>
      <AlertDescription>
        {t(`${status}.body`)}
        {status === 'invited' || status === 'rejected' ? (
          <>
            {' '}
            <Link href="/professional/profile">{t('goToProfile')}</Link>
          </>
        ) : null}
      </AlertDescription>
    </Alert>
  );
}
