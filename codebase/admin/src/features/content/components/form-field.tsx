import type { ReactNode } from 'react';

import { Label } from '@/components/ui/label';

type FormFieldProps = {
  id: string;
  label: ReactNode;
  error?: string | undefined;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
};

/** Label, control, hint and error message. Give the control `aria-describedby={describedBy(id, error)}`. */
export function FormField({ id, label, error, hint, children, className }: FormFieldProps) {
  return (
    <div className={className ?? 'flex flex-col gap-2'}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-caption text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-body-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
