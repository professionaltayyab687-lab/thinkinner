import { cva } from 'class-variance-authority';

// Kept apart from button.tsx so that file exports only components (fast refresh).
export const buttonVariants = cva(
  'relative inline-flex shrink-0 items-center justify-center gap-2 rounded-sm border border-transparent text-button font-semibold whitespace-nowrap transition-colors duration-150 ease-standard select-none disabled:pointer-events-none disabled:text-disabled aria-busy:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*="size-"])]:size-5',
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active disabled:bg-muted',
        secondary:
          'border-primary bg-card text-primary hover:bg-accent active:bg-secondary disabled:border-border',
        ghost: 'text-foreground hover:bg-accent active:bg-secondary',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/90 disabled:bg-muted',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'min-h-11 px-5 py-3',
        icon: 'size-11',
      },
    },
    compoundVariants: [{ variant: 'link', className: 'min-h-11 px-0' }],
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  },
);
