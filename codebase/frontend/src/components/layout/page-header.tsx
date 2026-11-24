import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

type PageHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  /** Buttons or links shown at the end (below the text on mobile). */
  actions?: ReactNode;
  className?: string;
};

/** The page's single h1 with optional supporting text and actions. */
export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
  return (
    <header
      className={cn(
        'flex flex-col gap-4 py-6 md:flex-row md:items-end md:justify-between lg:py-8',
        className,
      )}
    >
      <div className="flex flex-col gap-2">
        <h1 className="text-h1 font-semibold lg:text-h1-desktop">{title}</h1>
        {description ? (
          <p className="max-w-reading text-body-lg text-muted-foreground lg:text-body-lg-desktop">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </header>
  );
}
