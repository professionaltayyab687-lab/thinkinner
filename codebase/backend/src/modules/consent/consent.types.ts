/** Keys of the `consent_versions.key` check constraint (consent_and_audit migration). */
export const CONSENT_KEYS = ['terms', 'privacy', 'private_entries_storage'] as const;

export type ConsentKey = (typeof CONSENT_KEYS)[number];

export type ConsentVersion = {
  key: ConsentKey;
  version: number;
  title: string;
  summary: string;
  documentPath: string;
  required: boolean;
  publishedAt: string;
};

export type ConsentRecord = {
  id: string;
  key: ConsentKey;
  version: number;
  granted: boolean;
  createdAt: string;
};

/** Current state of one key: the latest published version against the caller's latest record. */
export type ConsentState = {
  key: ConsentKey;
  required: boolean;
  latestVersion: number;
  /** Version of the caller's latest record for this key, null when they never decided. */
  recordedVersion: number | null;
  granted: boolean;
  recordedAt: string | null;
  /** Granted for the latest version. */
  isCurrent: boolean;
};

export type ConsentOverview = { current: ConsentState[]; history: ConsentRecord[] };

export type ConsentDecision = { key: ConsentKey; version: number; granted: boolean };
