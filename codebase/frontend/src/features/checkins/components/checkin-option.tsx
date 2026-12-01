import type * as React from 'react';

import { cn } from '@/lib/utils/cn';

type CheckinOptionProps = Omit<React.ComponentProps<'input'>, 'type' | 'id'> & {
  id: string;
  type: 'checkbox' | 'radio';
  label: React.ReactNode;
};

/** A compact tile with a native radio or checkbox; the whole tile is the hit area (44px+). */
export function CheckinOption({ id, type, label, className, ...inputProps }: CheckinOptionProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        'flex min-h-12 cursor-pointer items-center gap-3 rounded-sm border border-border bg-card px-4 py-3 transition-colors duration-150 ease-standard has-checked:border-primary has-checked:bg-accent has-focus-visible:outline-2 has-focus-visible:outline-ring',
        className,
      )}
    >
      <input id={id} type={type} className="size-5 shrink-0 cursor-pointer accent-primary" {...inputProps} />
      <span className="text-body font-semibold text-heading">{label}</span>
    </label>
  );
}
