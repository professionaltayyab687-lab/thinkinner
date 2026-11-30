/** `aria-describedby` for a control: its hint and error ids, when shown. */
export function describedBy(id: string, error: string | undefined, hasHint = false): string | undefined {
  const ids = [hasHint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean);
  return ids.length > 0 ? ids.join(' ') : undefined;
}
