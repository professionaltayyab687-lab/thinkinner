import type * as React from 'react';

import { cn } from '@/lib/utils/cn';

type ChoiceOptionProps = Omit<React.ComponentProps<'input'>, 'type' | 'id'> & {
  id: string;
  type: 'checkbox' | 'radio';
  label: React.ReactNode;
  description?: React.ReactNode;
  /** Shown below the label, outside the clickable area (e.g. a link to a document). */
  extra?: React.ReactNode;
  /** Error message; linked to the input with `aria-describedby`. */
  error?: React.ReactNode;
};

/** A full-width row with a native checkbox or radio; the whole label is the hit area (44px+). */
export function ChoiceOption({
  id,
  label,
  description,
  extra,
  error,
  className,
  ...inputProps
}: ChoiceOptionProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div
      className={cn(
        'rounded-sm border border-border bg-card transition-colors duration-150 ease-standard has-checked:border-primary has-checked:bg-accent',
        error && 'border-error',
        className,
      )}
    >
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 p-4">
        <input
          id={id}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className="mt-0.5 size-6 shrink-0 cursor-pointer accent-primary"
          {...inputProps}
        />
        <span className="flex flex-col gap-1">
          <span className="text-body font-semibold text-heading">{label}</span>
          {description ? (
            <span id={descriptionId} className="text-body-sm text-muted-foreground">
              {description}
            </span>
          ) : null}
        </span>
      </label>
      {extra || error ? (
        <div className="flex flex-col gap-2 px-4 pb-4">
          {extra}
          {error ? (
            <p id={errorId} className="text-body-sm text-error">
              {error}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
