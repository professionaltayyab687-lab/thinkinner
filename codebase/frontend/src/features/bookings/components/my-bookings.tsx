'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CalendarIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { EmptyState } from '@/components/shared/empty-state';
import { LocalDateTime } from '@/components/shared/local-date-time';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
import { Skeleton } from '@/components/ui/skeleton';
import { useCancelBooking, useMyBookings } from '@/features/bookings/api/bookings';
import { canCancel } from '@/features/bookings/lib/bookings';
import type { Booking } from '@/features/bookings/types';

function CancelBookingButton({ bookingId, name }: { bookingId: string; name: string }) {
  const t = useTranslations('bookings.cancel');
  const cancel = useCancelBooking();
  const [open, setOpen] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) cancel.reset();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="secondary">
          {t('action')}
          <span className="sr-only">{t('actionName', { name })}</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>{t('description', { name })}</DialogDescription>
        </DialogHeader>
        {cancel.isError ? (
          <Alert variant="error" role="alert">
            <AlertDescription>{t('error')}</AlertDescription>
          </Alert>
        ) : null}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">{t('keep')}</Button>
          </DialogClose>
          <Button
            variant="destructive"
            loading={cancel.isPending}
            onClick={() => cancel.mutate(bookingId, { onSuccess: () => setOpen(false) })}
          >
            {t('confirm')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function BookingItem({ booking }: { booking: Booking }) {
  const t = useTranslations('bookings');
  const name = booking.professional?.displayName ?? t('unknownProfessional');

  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="text-h4 font-semibold text-heading">{name}</h2>
        <p className="text-body">
          <LocalDateTime iso={booking.startsAt} />
        </p>
        <p className="text-body-sm font-semibold text-heading">{t(`status.${booking.status}`)}</p>
        {booking.message ? (
          <p className="max-w-reading text-body-sm whitespace-pre-line text-muted-foreground">
            {booking.message}
          </p>
        ) : null}
      </div>
      {canCancel(booking) ? <CancelBookingButton bookingId={booking.id} name={name} /> : null}
    </li>
  );
}

/** The caller's booking requests with their status and a cancel action. */
export function MyBookings() {
  const t = useTranslations('bookings');
  const tCommon = useTranslations('common');
  const bookings = useMyBookings();
  const items = bookings.data?.pages.flatMap((page) => page.data) ?? [];

  if (bookings.isPending) return <Skeleton className="h-32 w-full" />;
  // A failed "show more" keeps the pages already loaded.
  if (bookings.isError && items.length === 0) {
    return (
      <Alert variant="error" role="alert">
        <AlertDescription className="flex flex-col items-start gap-3">
          {t('loadError')}
          <Button variant="secondary" onClick={() => void bookings.refetch()}>
            {tCommon('retry')}
          </Button>
        </AlertDescription>
      </Alert>
    );
  }
  if (items.length === 0) {
    return (
      <EmptyState
        icon={CalendarIcon}
        title={t('empty.title')}
        description={t('empty.description')}
        action={
          <Button asChild variant="secondary">
            <Link href="/professionals">{t('empty.cta')}</Link>
          </Button>
        }
      />
    );
  }
  return (
    <>
      <ul className="flex flex-col divide-y divide-border rounded-md border border-border bg-card">
        {items.map((booking) => (
          <BookingItem key={booking.id} booking={booking} />
        ))}
      </ul>
      {bookings.hasNextPage ? (
        <div>
          <Button
            variant="secondary"
            onClick={() => void bookings.fetchNextPage()}
            loading={bookings.isFetchingNextPage}
          >
            {tCommon('showMore')}
          </Button>
        </div>
      ) : null}
    </>
  );
}
