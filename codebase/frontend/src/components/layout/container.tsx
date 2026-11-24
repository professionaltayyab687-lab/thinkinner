import * as React from 'react';

import { cn } from '@/lib/utils/cn';

/** Page content width (1200px) with the design-system gutters. */
export function Container({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn('mx-auto w-full max-w-content px-4 md:px-6 lg:px-8 xl:px-12', className)}
      {...props}
    />
  );
}
