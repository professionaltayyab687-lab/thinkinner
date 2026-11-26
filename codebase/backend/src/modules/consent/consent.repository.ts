import { z } from 'zod';
import type { UserScopedClient } from '../../integrations/supabase/index.js';
import { toAppError } from '../../shared/errors/db-error.js';
import {
  CONSENT_KEYS,
  type ConsentDecision,
  type ConsentRecord,
  type ConsentVersion,
} from './consent.types.js';

const VERSION_COLUMNS = 'key, version, title, summary, document_path, required, published_at';
const RECORD_COLUMNS = 'id, key, version, granted, created_at';
/** History shown in settings; far more than anyone records by hand. */
const HISTORY_LIMIT = 200;

const versionRowSchema = z.object({
  key: z.enum(CONSENT_KEYS),
  version: z.number().int(),
  title: z.string(),
  summary: z.string(),
  document_path: z.string(),
  required: z.boolean(),
  published_at: z.string(),
});

const recordRowSchema = z.object({
  id: z.string(),
  key: z.enum(CONSENT_KEYS),
  version: z.number().int(),
  granted: z.boolean(),
  created_at: z.string(),
});

function toVersion(row: unknown): ConsentVersion {
  const r = versionRowSchema.parse(row);
  return {
    key: r.key,
    version: r.version,
    title: r.title,
    summary: r.summary,
    documentPath: r.document_path,
    required: r.required,
    publishedAt: r.published_at,
  };
}

function toRecord(row: unknown): ConsentRecord {
  const r = recordRowSchema.parse(row);
  return { id: r.id, key: r.key, version: r.version, granted: r.granted, createdAt: r.created_at };
}

/** Published versions, newest version first within each key. */
export async function listPublishedVersions(db: UserScopedClient): Promise<ConsentVersion[]> {
  const { data, error } = await db
    .from('consent_versions')
    .select(VERSION_COLUMNS)
    .lte('published_at', new Date().toISOString())
    .order('key', { ascending: true })
    .order('version', { ascending: false });
  if (error) throw toAppError(error);
  return z.array(z.unknown()).parse(data).map(toVersion);
}

/** The caller's records, newest first. RLS (`consent_records_select_own`) limits them to the caller. */
export async function listOwnRecords(
  db: UserScopedClient,
  userId: string,
): Promise<ConsentRecord[]> {
  const { data, error } = await db
    .from('consent_records')
    .select(RECORD_COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(HISTORY_LIMIT);
  if (error) throw toAppError(error);
  return z.array(z.unknown()).parse(data).map(toRecord);
}

export async function insertRecord(
  db: UserScopedClient,
  userId: string,
  decision: ConsentDecision,
): Promise<ConsentRecord> {
  const { data, error } = await db
    .from('consent_records')
    .insert({
      user_id: userId,
      key: decision.key,
      version: decision.version,
      granted: decision.granted,
    })
    .select(RECORD_COLUMNS)
    .single();
  if (error) throw toAppError(error);
  return toRecord(data);
}

/**
 * `profiles.save_private_entries` mirrors the `private_entries_storage` consent. It is written here
 * rather than through the users service because users already depends on consent (no cycles).
 */
export async function setSavePrivateEntries(
  db: UserScopedClient,
  userId: string,
  value: boolean,
): Promise<void> {
  const { error } = await db
    .from('profiles')
    .update({ save_private_entries: value })
    .eq('id', userId);
  if (error) throw toAppError(error);
}
