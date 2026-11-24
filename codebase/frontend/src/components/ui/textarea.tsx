import * as React from 'react';

import { cn } from '@/lib/utils/cn';

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'field-sizing-content flex min-h-28 w-full rounded-sm border border-input bg-card px-4 py-3 text-body text-foreground transition-colors duration-150 ease-standard placeholder:text-placeholder disabled:cursor-not-allowed disabled:bg-muted disabled:text-disabled aria-invalid:border-destructive',
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
