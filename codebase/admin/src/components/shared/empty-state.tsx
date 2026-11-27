import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

type EmptyStateProps = {
  title: ReactNode;
  description?: ReactNode;
  className?: string;
};

/** Shown in place of a list or table that has no rows. */
export function EmptyState({ title, description, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center gap-2 px-6 py-12 text-center', className)}>
      <p className="text-h4 font-semibold">{title}</p>
      {description ? (
        <p className="max-w-reading text-body-sm text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}
