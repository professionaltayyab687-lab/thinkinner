import * as React from 'react';

import { cn } from '@/lib/utils/cn';

/** Native `<select>` styled like `Input`; keyboard and screen reader behaviour come for free. */
function NativeSelect({ className, ...props }: React.ComponentProps<'select'>) {
  return (
    <select
      data-slot="native-select"
      className={cn(
        'h-12 w-full min-w-0 rounded-sm border border-input bg-card px-4 text-body text-foreground transition-colors duration-150 ease-standard disabled:cursor-not-allowed disabled:bg-muted disabled:text-disabled aria-invalid:border-destructive',
        className,
      )}
      {...props}
    />
  );
}

export { NativeSelect };
