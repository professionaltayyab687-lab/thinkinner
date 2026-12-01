import { z } from 'zod';
import type { UserScopedClient } from '../../integrations/supabase/index.js';
import { NotFoundError } from '../../shared/errors/app-error.js';
import { toAppError } from '../../shared/errors/db-error.js';
import type { CursorPosition } from '../../shared/http/cursor.js';
import {
  CHECKIN_FEELINGS,
  CHECKIN_TAGS,
  type Checkin,
  type CheckinFilters,
  type CheckinInput,
} from './checkins.types.js';

// Every query runs on the caller's user-scoped client and filters on the caller's id; RLS limits
// `checkins` to its owner as well. The note is SENSITIVE: never log it.

type Db = UserScopedClient;

const CHECKIN_COLUMNS = 'id, feeling, intensity, tags, note, created_at';

const checkinRowSchema = z.object({
  id: z.string(),
  feeling: z.enum(CHECKIN_FEELINGS).nullable(),
  intensity: z.number().nullable(),
  tags: z.array(z.enum(CHECKIN_TAGS)),
  note: z.string().nullable(),
  created_at: z.string(),
});

function toCheckin(row: unknown): Checkin {
  const r = checkinRowSchema.parse(row);
  return {
    id: r.id,
    feeling: r.feeling,
    intensity: r.intensity,
    tags: r.tags,
    note: r.note,
    createdAt: r.created_at,
  };
}

/** RLS also refuses a non-null note unless the caller's profile has saving turned on. */
export async function insertCheckin(db: Db, userId: string, input: CheckinInput): Promise<Checkin> {
  const { data, error } = await db
    .from('checkins')
    .insert({
      user_id: userId,
      feeling: input.feeling,
      intensity: input.intensity,
      tags: input.tags,
      note: input.note,
    })
    .select(CHECKIN_COLUMNS)
    .single();
  if (error) throw toAppError(error);
  return toCheckin(data);
}

/** Newest first. `from` is inclusive, `to` exclusive. */
export async function listCheckins(
  db: Db,
  userId: string,
  filters: CheckinFilters,
  page: { limit: number; after: CursorPosition | null },
): Promise<Checkin[]> {
  let query = db.from('checkins').select(CHECKIN_COLUMNS).eq('user_id', userId);
  if (filters.from) query = query.gte('created_at', filters.from);
  if (filters.to) query = query.lt('created_at', filters.to);
  if (page.after) {
    // Values come from a validated cursor (ISO timestamp, UUID), so they are safe in the filter.
    const { at, id } = page.after;
    query = query.or(`created_at.lt."${at}",and(created_at.eq."${at}",id.lt.${id})`);
  }
  const { data, error } = await query
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(page.limit + 1);
  if (error) throw toAppError(error);
  return z.array(z.unknown()).parse(data).map(toCheckin);
}

export async function findLatestCheckin(db: Db, userId: string): Promise<Checkin | null> {
  const { data, error } = await db
    .from('checkins')
    .select(CHECKIN_COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw toAppError(error);
  return data ? toCheckin(data) : null;
}

/** Creation times since `since` (inclusive), capped; enough for weekly and monthly counts. */
export async function listCheckinTimesSince(
  db: Db,
  userId: string,
  since: string,
): Promise<string[]> {
  const { data, error } = await db
    .from('checkins')
    .select('created_at')
    .eq('user_id', userId)
    .gte('created_at', since)
    .limit(2000);
  if (error) throw toAppError(error);
  return z
    .array(z.object({ created_at: z.string() }))
    .parse(data)
    .map((r) => r.created_at);
}

/** Which of `ids` still exist (deleted check-ins drop out of the journey). */
export async function listExistingCheckinIds(
  db: Db,
  userId: string,
  ids: string[],
): Promise<string[]> {
  if (ids.length === 0) return [];
  const { data, error } = await db
    .from('checkins')
    .select('id')
    .eq('user_id', userId)
    .in('id', ids);
  if (error) throw toAppError(error);
  return z
    .array(z.object({ id: z.string() }))
    .parse(data)
    .map((r) => r.id);
}

/** Hard delete. 404 when the check-in does not exist or belongs to someone else. */
export async function deleteCheckin(db: Db, userId: string, id: string): Promise<void> {
  const { data, error } = await db
    .from('checkins')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
    .select('id');
  if (error) throw toAppError(error);
  if (z.array(z.unknown()).parse(data).length === 0) throw new NotFoundError();
}
