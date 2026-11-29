/**
 * Urgent help entries shown on `/help`. Only entries with `verified: true` ever render
 * (`verifiedUrgentHelpEntries`). Add numbers only after the founder has verified them; never guess.
 */
export type UrgentHelpEntry = {
  name: string;
  phone: string;
  /** e.g. "24 hours" or "Mon–Fri, 9am–5pm", as confirmed with the service. */
  hours: string;
  /** Where the service is available, e.g. "Nationwide" or "Lahore". */
  coverage: string;
  verified: boolean;
  /** ISO date (YYYY-MM-DD) the details were last checked. */
  verifiedAt: string | null;
};

/** Empty until verified Pakistan helplines are provided (see PROGRESS.md, "Waiting on the founder"). */
export const URGENT_HELP_ENTRIES: readonly UrgentHelpEntry[] = [];

/** Entries that may be shown: verified and with a verification date. */
export function verifiedUrgentHelpEntries(
  entries: readonly UrgentHelpEntry[] = URGENT_HELP_ENTRIES,
): UrgentHelpEntry[] {
  return entries.filter((entry) => entry.verified === true && entry.verifiedAt !== null);
}
