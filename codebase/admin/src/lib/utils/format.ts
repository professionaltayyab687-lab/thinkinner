const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

/** Date and time in the admin's local zone; falls back to the raw value if it does not parse. */
export function formatDateTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateTimeFormat.format(date);
}

/** First 8 characters of a UUID, for compact table cells (show the full value in a `title`). */
export function shortId(id: string): string {
  return id.slice(0, 8);
}
