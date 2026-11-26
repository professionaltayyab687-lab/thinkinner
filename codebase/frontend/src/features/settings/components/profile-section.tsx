'use client';

import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUpdateProfile } from '@/features/settings/api/settings';
import { SettingsAlert } from '@/features/settings/components/settings-alert';
import { SettingsSection } from '@/features/settings/components/settings-section';
import { profileFormSchema, type ProfileFormValues } from '@/features/settings/schemas';

export function ProfileSection({ displayName }: { displayName: string | null }) {
  const t = useTranslations('settings');
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const [saved, setSaved] = useState(false);
  const updateProfile = useUpdateProfile();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { displayName: displayName ?? '' },
  });

  function onSubmit(values: ProfileFormValues) {
    setSaved(false);
    // An empty field clears the name.
    const name = values.displayName === '' ? null : values.displayName;
    updateProfile.mutate(
      { displayName: name },
      {
        onSuccess: () => {
          reset({ displayName: name ?? '' });
          setSaved(true);
        },
      },
    );
  }

  return (
    <SettingsSection title={t('profile.title')} description={t('profile.description')}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        {updateProfile.isError ? <SettingsAlert variant="error" title={t('errors.save')} /> : null}
        {saved ? <SettingsAlert variant="success" title={t('profile.saved')} /> : null}
        <div className="flex flex-col gap-2">
          <Label htmlFor={id}>{t('profile.displayName')}</Label>
          <Input
            id={id}
            autoComplete="nickname"
            aria-invalid={errors.displayName ? true : undefined}
            aria-describedby={errors.displayName ? `${hintId} ${errorId}` : hintId}
            {...register('displayName', { onChange: () => setSaved(false) })}
          />
          <p id={hintId} className="text-body-sm text-muted-foreground">
            {t('profile.hint')}
          </p>
          {errors.displayName?.message ? (
            <p id={errorId} className="text-body-sm text-error">
              {t(`profile.errors.${errors.displayName.message}`)}
            </p>
          ) : null}
        </div>
        <Button
          type="submit"
          className="self-stretch sm:self-start"
          loading={updateProfile.isPending}
          disabled={updateProfile.isPending || !isDirty}
        >
          {t('save')}
        </Button>
      </form>
    </SettingsSection>
  );
}
