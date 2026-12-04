'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * The browser's time zone, or null while rendering on the server and during hydration. next-intl
 * would otherwise format with the server's zone, so pass this as `timeZone` when showing times.
 */
export function useUserTimeZone(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => null,
  );
}
