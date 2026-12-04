import * as React from 'react';

import { cn } from '@/lib/utils/cn';

/** A styled native `<select>`: accessible and works in forms without JavaScript. */
function NativeSelect({ className, ...props }: React.ComponentProps<'select'>) {
  return (
    <select
      data-slot="native-select"
      className={cn(
        'h-12 w-full min-w-0 rounded-sm border border-input bg-card px-4 text-body text-foreground transition-colors duration-150 ease-standard disabled:cursor-not-allowed disabled:bg-muted disabled:text-disabled',
        className,
      )}
      {...props}
    />
  );
}

export { NativeSelect };
