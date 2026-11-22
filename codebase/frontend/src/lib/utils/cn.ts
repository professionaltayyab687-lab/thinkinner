import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Custom token names must be registered: otherwise tailwind-merge reads `text-h1` as a colour
// and drops it when combined with e.g. `text-foreground`. Keep in sync with styles/globals.css.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        'display',
        'display-desktop',
        'h1',
        'h1-desktop',
        'h2',
        'h2-desktop',
        'h3',
        'h3-desktop',
        'h4',
        'body-lg',
        'body-lg-desktop',
        'body',
        'body-sm',
        'caption',
        'label',
        'button',
      ],
      shadow: ['card', 'dialog'],
      container: ['content', 'reading'],
      ease: ['standard', 'exit'],
    },
  },
});

/** Joins class names; later Tailwind classes override earlier conflicting ones. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
