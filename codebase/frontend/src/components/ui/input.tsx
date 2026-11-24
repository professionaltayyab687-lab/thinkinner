import * as React from 'react';

import { cn } from '@/lib/utils/cn';

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'h-12 w-full min-w-0 rounded-sm border border-input bg-card px-4 text-body text-foreground transition-colors duration-150 ease-standard placeholder:text-placeholder file:me-3 file:border-0 file:bg-transparent file:text-body-sm file:font-semibold disabled:cursor-not-allowed disabled:bg-muted disabled:text-disabled aria-invalid:border-destructive',
        className,
      )}
      {...props}
    />
  );
}

export { Input };
