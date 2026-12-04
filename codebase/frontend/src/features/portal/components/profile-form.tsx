'use client';

import { useId, useState, type ComponentProps, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { GENDERS, LANGUAGES, SESSION_FORMATS, SPECIALTIES } from '@/constants/professionals';
import { useOwnProfile, useSaveProfile } from '@/features/portal/api/portal';
import { LoadError } from '@/features/portal/components/load-error';
import { isReadyToSubmit, toFormValues, toProfileUpdate } from '@/features/portal/lib/profile';
import { profileFormSchema } from '@/features/portal/schemas';
import type { OwnProfile, ProfileFormValues } from '@/features/portal/types';

type FieldProps = {
  label: string;
  hint?: string;
  /** A key under `portal.validation`. */
  error?: string | undefined;
  children: (props: {
    id: string;
    'aria-invalid': true | undefined;
    'aria-describedby': string | undefined;
  }) => ReactNode;
};

function Field({ label, hint, error, children }: FieldProps) {
  const t = useTranslations('portal.validation');
  const id = useId();
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null]
    .filter(Boolean)
    .join(' ');
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy || undefined,
      })}
      {hint ? (
        <p id={`${id}-hint`} className="text-body-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-body-sm text-error">
          {t(error)}
        </p>
      ) : null}
    </div>
  );
}

type CheckboxGroupProps = {
  legend: string;
  options: { value: string; label: string }[];
  inputProps: ComponentProps<'input'>;
  /** A key under `portal.validation`. */
  error?: string | undefined;
};

function CheckboxGroup({ legend, options, inputProps, error }: CheckboxGroupProps) {
  const t = useTranslations('portal.validation');
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 text-body-sm font-semibold text-heading">{legend}</legend>
      <div className="flex flex-wrap gap-x-5">
        {options.map((option) => (
          <label key={option.value} className="flex min-h-11 items-center gap-2 text-body">
            <input
              type="checkbox"
              value={option.value}
              className="size-5 accent-primary"
              {...inputProps}
            />
            {option.label}
          </label>
        ))}
      </div>
      {error ? <p className="text-body-sm text-error">{t(error)}</p> : null}
    </fieldset>
  );
}

/** The fixed list plus anything already saved, so editing never silently drops a value. */
function withSaved(list: readonly string[], saved: string[]) {
  return [...new Set([...list, ...saved])].map((value) => ({ value, label: value }));
}

function ProfileFields({ profile }: { profile: OwnProfile }) {
  const t = useTranslations('portal.profile');
  const tProfessionals = useTranslations('professionals');
  const save = useSaveProfile();
  const [notice, setNotice] = useState<'saved' | 'submitted' | 'incomplete' | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: toFormValues(profile),
  });
  const canSubmit =
    profile.verificationStatus === 'invited' || profile.verificationStatus === 'rejected';

  function onSave(values: ProfileFormValues, submit: boolean) {
    setNotice(null);
    save.reset();
    if (submit && !isReadyToSubmit(values)) {
      setNotice('incomplete');
      return;
    }
    save.mutate(
      { update: toProfileUpdate(values), submit },
      {
        onSuccess: (saved) => {
          reset(toFormValues(saved));
          setNotice(submit ? 'submitted' : 'saved');
        },
      },
    );
  }

  return (
    <form
      onSubmit={handleSubmit((values) => onSave(values, false))}
      noValidate
      className="flex max-w-reading flex-col gap-5"
    >
      <Field label={t('displayName')} error={errors.displayName?.message}>
        {(props) => <Input {...props} {...register('displayName')} />}
      </Field>
      <Field label={t('title')} hint={t('titleHint')} error={errors.title?.message}>
        {(props) => <Input {...props} {...register('title')} />}
      </Field>
      <Field label={t('bio')} hint={t('bioHint')} error={errors.bio?.message}>
        {(props) => <Textarea {...props} {...register('bio')} />}
      </Field>
      <Field label={t('approach')} error={errors.approach?.message}>
        {(props) => <Textarea {...props} {...register('approach')} />}
      </Field>
      <CheckboxGroup
        legend={t('specialties')}
        options={withSaved(SPECIALTIES, profile.specialties)}
        inputProps={register('specialties')}
        error={errors.specialties?.message}
      />
      <CheckboxGroup
        legend={t('languages')}
        options={withSaved(LANGUAGES, profile.languages)}
        inputProps={register('languages')}
        error={errors.languages?.message}
      />
      <CheckboxGroup
        legend={t('sessionFormats')}
        options={SESSION_FORMATS.map((value) => ({
          value,
          label: tProfessionals(`formats.${value}`),
        }))}
        inputProps={register('sessionFormats')}
      />
      <Field label={t('gender')}>
        {(props) => (
          <NativeSelect {...props} {...register('gender')}>
            {GENDERS.map((gender) => (
              <option key={gender} value={gender}>
                {t(`genders.${gender}`)}
              </option>
            ))}
          </NativeSelect>
        )}
      </Field>
      <Field label={t('city')} error={errors.city?.message}>
        {(props) => <Input {...props} {...register('city')} />}
      </Field>
      <Field label={t('fee')} hint={t('feeHint')} error={errors.feePkr?.message}>
        {(props) => <Input {...props} inputMode="numeric" {...register('feePkr')} />}
      </Field>
      <Field label={t('sessionMinutes')} error={errors.sessionMinutes?.message}>
        {(props) => <Input {...props} inputMode="numeric" {...register('sessionMinutes')} />}
      </Field>
      <Field label={t('cancellationPolicy')} error={errors.cancellationPolicy?.message}>
        {(props) => <Textarea {...props} {...register('cancellationPolicy')} />}
      </Field>

      {notice === 'saved' || notice === 'submitted' ? (
        <Alert variant="success" role="status">
          <AlertDescription>{t(notice)}</AlertDescription>
        </Alert>
      ) : null}
      {notice === 'incomplete' || save.isError ? (
        <Alert variant="error" role="alert">
          <AlertDescription>{t(save.isError ? 'saveError' : 'incomplete')}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        {canSubmit ? (
          <>
            <Button
              type="button"
              loading={save.isPending}
              disabled={save.isPending}
              onClick={() => void handleSubmit((values) => onSave(values, true))()}
            >
              {t('saveAndSubmit')}
            </Button>
            <Button type="submit" variant="secondary" disabled={save.isPending}>
              {t('save')}
            </Button>
          </>
        ) : (
          <Button type="submit" loading={save.isPending} disabled={save.isPending}>
            {t('save')}
          </Button>
        )}
      </div>
    </form>
  );
}

export function ProfileSetup() {
  const t = useTranslations('portal.profile');
  const profile = useOwnProfile();
  if (profile.isPending) return <Skeleton className="h-64 w-full" />;
  if (!profile.data) {
    return <LoadError message={t('loadError')} onRetry={() => void profile.refetch()} />;
  }
  return <ProfileFields profile={profile.data} />;
}
