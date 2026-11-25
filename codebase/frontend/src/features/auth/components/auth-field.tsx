'use client';

import { useId, type ComponentProps } from 'react';
import type { FieldError } from 'react-hook-form';
import { useTranslations } from 'next-intl';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type AuthFieldProps = ComponentProps<typeof Input> & {
  label: string;
  error?: FieldError;
  hint?: string;
};

/** Labelled input with an inline error; `error.message` is a key under `auth.validation`. */
export function AuthField({ label, error, hint, ...inputProps }: AuthFieldProps) {
  const t = useTranslations('auth.validation');
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ');

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...inputProps}
      />
      {hint ? (
        <p id={hintId} className="text-body-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error?.message ? (
        <p id={errorId} className="text-body-sm text-error">
          {t(error.message)}
        </p>
      ) : null}
    </div>
  );
}
