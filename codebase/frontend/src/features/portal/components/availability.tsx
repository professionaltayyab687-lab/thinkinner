'use client';

import { useId, useState } from 'react';
import { CalendarIcon } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';

import { ConfirmDeleteButton } from '@/components/shared/confirm-delete-button';
import { EmptyState } from '@/components/shared/empty-state';
import { LocalDateTime } from '@/components/shared/local-date-time';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Skeleton } from '@/components/ui/skeleton';
import { useAddSlots, useOwnSlots, useRemoveSlot } from '@/features/portal/api/portal';
import { LoadError } from '@/features/portal/components/load-error';
import { buildWeeklySlots, slotRangeProblem } from '@/features/portal/lib/slots';
import { MAX_REPEAT_WEEKS, slotFormSchema } from '@/features/portal/schemas';
import type { OwnSlot, SlotFormValues } from '@/features/portal/types';

const DURATIONS = [30, 45, 50, 60, 90] as const;

function AddSlotForm() {
  const t = useTranslations('portal.availability');
  const id = useId();
  const add = useAddSlots();
  const [problem, setProblem] = useState<'past' | 'tooFar' | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SlotFormValues>({
    resolver: zodResolver(slotFormSchema),
    defaultValues: { date: '', time: '', durationMinutes: '50', weeks: '1' },
  });

  function onSubmit(values: SlotFormValues) {
    add.reset();
    const slots = buildWeeklySlots({
      date: values.date,
      time: values.time,
      durationMinutes: Number(values.durationMinutes),
      weeks: Number(values.weeks),
    });
    const found = slotRangeProblem(slots);
    setProblem(found);
    if (!found) add.mutate(slots);
  }

  const errorKey =
    errors.date?.message ?? errors.time?.message ?? errors.weeks?.message ?? problem;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4 rounded-md border border-border bg-card p-4"
    >
      <h2 className="text-h4 font-semibold text-heading">{t('addTitle')}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-date`}>{t('date')}</Label>
          <Input id={`${id}-date`} type="date" {...register('date')} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-time`}>{t('time')}</Label>
          <Input id={`${id}-time`} type="time" {...register('time')} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-duration`}>{t('duration')}</Label>
          <NativeSelect id={`${id}-duration`} {...register('durationMinutes')}>
            {DURATIONS.map((minutes) => (
              <option key={minutes} value={minutes}>
                {t('minutes', { minutes })}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-weeks`}>{t('weeks')}</Label>
          <Input
            id={`${id}-weeks`}
            type="number"
            min={1}
            max={MAX_REPEAT_WEEKS}
            {...register('weeks')}
          />
        </div>
      </div>
      <p className="text-body-sm text-muted-foreground">{t('hint')}</p>

      {errorKey ? (
        <Alert variant="error" role="alert">
          <AlertDescription>
            {t(`errors.${errorKey}`, { max: MAX_REPEAT_WEEKS })}
          </AlertDescription>
        </Alert>
      ) : null}
      {add.data ? (
        <Alert variant={add.data.failed ? 'warning' : 'success'} role="status">
          <AlertDescription>
            {t('result', { added: add.data.added, failed: add.data.failed })}
          </AlertDescription>
        </Alert>
      ) : null}

      <Button
        type="submit"
        className="self-stretch sm:self-start"
        loading={add.isPending}
        disabled={add.isPending}
      >
        {t('add')}
      </Button>
    </form>
  );
}

function SlotItem({ slot }: { slot: OwnSlot }) {
  const t = useTranslations('portal.availability');
  const remove = useRemoveSlot();
  return (
    <li className="flex items-center justify-between gap-3 px-4 py-3">
      <div className="flex flex-col gap-1">
        <p className="text-body">
          <LocalDateTime iso={slot.startsAt} /> – <LocalDateTime iso={slot.endsAt} />
        </p>
        <p className="text-body-sm text-muted-foreground">{t(`slotStatus.${slot.status}`)}</p>
      </div>
      {slot.status === 'open' ? (
        <ConfirmDeleteButton
          label={t('remove.label')}
          title={t('remove.title')}
          description={t('remove.description')}
          confirmLabel={t('remove.confirm')}
          errorMessage={t('remove.error')}
          onConfirm={() => remove.mutateAsync(slot.id)}
        />
      ) : null}
    </li>
  );
}

function SlotList() {
  const t = useTranslations('portal.availability');
  const slots = useOwnSlots();

  if (slots.isPending) return <Skeleton className="h-32 w-full" />;
  if (!slots.data) {
    return <LoadError message={t('loadError')} onRetry={() => void slots.refetch()} />;
  }
  if (slots.data.length === 0) {
    return (
      <EmptyState
        icon={CalendarIcon}
        title={t('empty.title')}
        description={t('empty.description')}
      />
    );
  }
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-h4 font-semibold text-heading">{t('upcoming')}</h2>
      <ul className="flex flex-col divide-y divide-border rounded-md border border-border bg-card">
        {slots.data.map((slot) => (
          <SlotItem key={slot.id} slot={slot} />
        ))}
      </ul>
    </section>
  );
}

export function Availability() {
  return (
    <div className="flex flex-col gap-6">
      <AddSlotForm />
      <SlotList />
    </div>
  );
}
