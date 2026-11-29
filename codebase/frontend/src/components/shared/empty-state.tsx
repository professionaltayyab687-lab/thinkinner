import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

type EmptyStateProps = {
  icon: LucideIcon;
  title: ReactNode;
  description: ReactNode;
  /** One useful next action (a button or link). */
  action?: ReactNode;
  className?: string;
};

/** Says why a view is empty and offers one next step. */
export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <section
      className={cn(
        'flex flex-col items-center gap-4 rounded-md border border-border bg-card px-4 py-10 text-center md:px-5 lg:px-6 lg:py-12',
        className,
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <div className="flex max-w-reading flex-col gap-2">
        <h2 className="text-h3 font-semibold lg:text-h3-desktop">{title}</h2>
        <p className="text-body text-muted-foreground">{description}</p>
      </div>
      {action}
    </section>
  );
}
