'use client';

import type { ReactNode } from 'react';
import { Direction } from 'radix-ui';

/** Tells Radix primitives (menus, dialogs, sliders) the reading direction of the current locale. */
export function DirectionProvider({ dir, children }: { dir: 'ltr' | 'rtl'; children: ReactNode }) {
  return <Direction.DirectionProvider dir={dir}>{children}</Direction.DirectionProvider>;
}
