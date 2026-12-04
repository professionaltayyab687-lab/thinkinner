'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { CircleCheckIcon } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';

import { LocalDateTime } from '@/components/shared/local-date-time';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useRequestBooking } from '@/features/bookings/api/bookings';
import { groupByDay } from '@/features/bookings/lib/bookings';
import { BOOKING_MESSAGE_MAX, bookingMessageSchema } from '@/features/bookings/schemas';
import type { BookingMessageValues } from '@/features/bookings/types';
import { useUserTimeZone } from '@/hooks/use-user-time-zone';
import { isApiError } from '@/lib/api';

type Slot = { id: string; startsAt: string; endsAt: string };

type Offer = { professionalName: string; feePkr: number | null };

function SlotPicker({ slots, onChoose }: { slots: Slot[]; onChoose: (slot: Slot) => void }) {
  const t = useTranslations('bookings.request');
  const format = useFormatter();
  const timeZone = useUserTimeZone();

  if (slots.length === 0) return <p className="text-body text-muted-foreground">{t('noTimes')}</p>;
  if (!timeZone) return <Skeleton className="h-32 w-full" />;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-body-sm text-muted-foreground">{t('timeZone', { timeZone })}</p>
      {groupByDay(slots, timeZone).map((group) => {
        const day = format.dateTime(new Date(group.startsAt), {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          timeZone,
        });
        return (
          <div key={group.day} className="flex flex-col gap-2">
            <h3 className="text-h4 font-semibold text-heading">{day}</h3>
            <ul className="flex flex-wrap gap-2">
              {group.slots.map((slot) => {
                const time = format.dateTime(new Date(slot.startsAt), {
                  hour: 'numeric',
                  minute: '2-digit',
                  timeZone,
                });
                return (
                  <li key={slot.id}>
                    <Button
                      variant="secondary"
                      aria-label={t('chooseTime', { time, day })}
                      onClick={() => onChoose(slot)}
                    >
                      {time}
                    </Button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function ReviewForm({
  professionalName,
  feePkr,
  slot,
  onBack,
  onSent,
  onSlotGone,
}: Offer & { slot: Slot; onBack: () => void; onSent: () => void; onSlotGone: () => void }) {
  const t = useTranslations('bookings.request');
  const request = useRequestBooking();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BookingMessageValues>({
    resolver: zodResolver(bookingMessageSchema),
    defaultValues: { message: '' },
  });

  const submit = handleSubmit(({ message }) => {
    request.mutate(
      { slotId: slot.id, message: message.trim() || null },
      {
        onSuccess: onSent,
        onError: (error) => {
          // Taken by someone else, or the profile is no longer listed.
          if (isApiError(error) && (error.code === 'CONFLICT' || error.code === 'NOT_FOUND')) {
            onSlotGone();
          }
        },
      },
    );
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <dl className="flex flex-col gap-3 text-body">
        <div>
          <dt className="text-label font-semibold text-heading">{t('when')}</dt>
          <dd>
            <LocalDateTime iso={slot.startsAt} />
          </dd>
        </div>
        <div>
          <dt className="text-label font-semibold text-heading">{t('fee')}</dt>
          <dd className="tabular-nums">
            {feePkr === null ? t('feeOnRequest') : t('feeAmount', { fee: feePkr })}
          </dd>
        </div>
      </dl>
      <p className="text-body">{t('noPayment', { name: professionalName })}</p>
      <div className="flex flex-col gap-2">
        <Label htmlFor="booking-message">{t('messageLabel')}</Label>
        <p id="booking-message-note" className="text-body-sm text-muted-foreground">
          {t('messageNote', { name: professionalName })}
        </p>
        <Textarea
          id="booking-message"
          maxLength={BOOKING_MESSAGE_MAX}
          aria-describedby="booking-message-note"
          aria-invalid={errors.message ? true : undefined}
          {...register('message')}
        />
        {errors.message ? (
          <p role="alert" className="text-body-sm text-error">
            {t('messageTooLong', { max: BOOKING_MESSAGE_MAX })}
          </p>
        ) : null}
      </div>
      {request.isError ? (
        <Alert variant="error" role="alert">
          <AlertDescription>{t('error')}</AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={request.isPending}>
          {t('send')}
        </Button>
        <Button type="button" variant="secondary" onClick={onBack} disabled={request.isPending}>
          {t('changeTime')}
        </Button>
      </div>
    </form>
  );
}

/** Choose a time, review, send, confirmation. */
export function BookingRequestFlow({ professionalName, feePkr, slots }: Offer & { slots: Slot[] }) {
  const t = useTranslations('bookings.request');
  const router = useRouter();
  const [slot, setSlot] = useState<Slot | null>(null);
  const [sent, setSent] = useState(false);
  const [slotGone, setSlotGone] = useState(false);

  return (
    <section aria-labelledby="booking-title" className="flex flex-col gap-4">
      <h2 id="booking-title" className="text-h3 font-semibold text-heading lg:text-h3-desktop">
        {sent ? t('sentTitle') : slot ? t('reviewTitle') : t('title')}
      </h2>
      {sent ? (
        <>
          <Alert variant="success" role="status">
            <CircleCheckIcon aria-hidden="true" />
            <AlertTitle>{t('sent', { name: professionalName })}</AlertTitle>
            <AlertDescription>{t('sentDescription')}</AlertDescription>
          </Alert>
          <div>
            <Button asChild>
              <Link href="/bookings">{t('viewBookings')}</Link>
            </Button>
          </div>
        </>
      ) : slot ? (
        <ReviewForm
          professionalName={professionalName}
          feePkr={feePkr}
          slot={slot}
          onBack={() => setSlot(null)}
          onSent={() => setSent(true)}
          onSlotGone={() => {
            setSlot(null);
            setSlotGone(true);
            router.refresh();
          }}
        />
      ) : (
        <>
          {slotGone ? (
            <Alert variant="warning" role="alert">
              <AlertDescription>{t('slotGone')}</AlertDescription>
            </Alert>
          ) : null}
          <SlotPicker
            slots={slots}
            onChoose={(chosen) => {
              setSlotGone(false);
              setSlot(chosen);
            }}
          />
        </>
      )}
    </section>
  );
}
