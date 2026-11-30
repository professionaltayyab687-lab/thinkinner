import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'error';

const TONE_CLASSES: Record<StatusTone, string> = {
  neutral: 'border-border bg-muted text-muted-foreground',
  info: 'border-info bg-info-bg text-info',
  success: 'border-success bg-success-bg text-success',
  warning: 'border-warning bg-warning-bg text-warning',
  error: 'border-error bg-error-bg text-error',
};

type StatusBadgeProps = { tone: StatusTone; children: ReactNode; className?: string };

/** Small label for a record's state (editorial status, DEMO, verification). */
export function StatusBadge({ tone, children, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-xs border px-2 py-0.5 text-caption font-semibold whitespace-nowrap',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
