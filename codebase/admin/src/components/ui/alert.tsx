import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils/cn';

// Status colour is never the only signal: callers pass an icon as the first child and a title.
const alertVariants = cva(
  'grid w-full gap-1 rounded-md border p-4 text-start has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-3 [&>svg]:row-span-2 [&>svg]:size-5',
  {
    variants: {
      variant: {
        info: 'border-info/30 bg-info-bg [&>svg]:text-info',
        success: 'border-success/30 bg-success-bg [&>svg]:text-success',
        warning: 'border-warning/30 bg-warning-bg [&>svg]:text-warning',
        error: 'border-error/30 bg-error-bg [&>svg]:text-error',
      },
    },
    defaultVariants: {
      variant: 'info',
    },
  },
);

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-title"
      className={cn('text-body font-semibold text-heading', className)}
      {...props}
    />
  );
}

function AlertDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        'text-body-sm text-foreground [&_a]:font-semibold [&_a]:text-primary [&_a]:underline [&_p:not(:last-child)]:mb-2',
        className,
      )}
      {...props}
    />
  );
}

export { Alert, AlertTitle, AlertDescription };
