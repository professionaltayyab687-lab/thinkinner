import { PrivateEntriesDisabledError } from '../../shared/errors/app-error.js';
import { decodeCursor, toPage } from '../../shared/http/cursor.js';
import type { RequestContext } from '../../shared/types/request-context.js';
import type { PageRequest } from '../../shared/validation/pagination.js';
import { recordActivity } from '../progress/index.js';
import { isPrivateEntriesEnabled } from '../users/index.js';
import {
  deleteCheckin,
  findLatestCheckin,
  insertCheckin,
  listCheckinTimesSince,
  listCheckins,
  listExistingCheckinIds,
} from './checkins.repository.js';
import type { Checkin, CheckinFilters, CheckinInput, CreatedCheckin } from './checkins.types.js';

// Ownership: every function works on ctx.userId only, through the user-scoped client (RLS).
// `progress` imports this module for the journey and this module imports `recordActivity` from
// `progress`; both are used only inside functions, so the import cycle is safe in ESM.

/**
 * Stores a check-in. The note is kept only when the caller has turned on saving private notes;
 * otherwise it is dropped here and never stored (RLS refuses it as well). `noteSaved` tells the
 * client which happened. When the note was the only thing given and it cannot be kept, nothing
 * is stored (422 PRIVATE_ENTRIES_DISABLED), since an empty check-in is not saved.
 */
export async function createCheckin(
  ctx: RequestContext,
  input: CheckinInput,
): Promise<CreatedCheckin> {
  const keepNote = input.note !== null && (await isPrivateEntriesEnabled(ctx));
  if (!keepNote && input.feeling === null && input.tags.length === 0) {
    throw new PrivateEntriesDisabledError();
  }
  const checkin = await insertCheckin(ctx.db, ctx.userId, {
    ...input,
    note: keepNote ? input.note : null,
  });
  await recordActivity(ctx, { type: 'checkin_completed', refType: 'checkin', refId: checkin.id });
  return { ...checkin, noteSaved: keepNote };
}

export async function listCheckinPage(
  ctx: RequestContext,
  filters: CheckinFilters,
  page: PageRequest,
): Promise<{ items: Checkin[]; nextCursor: string | null }> {
  const after = page.cursor ? decodeCursor(page.cursor) : null;
  const rows = await listCheckins(ctx.db, ctx.userId, filters, { limit: page.limit, after });
  return toPage(rows, page.limit, (row) => ({ at: row.createdAt, id: row.id }));
}

/** Hard delete; the check-in then no longer counts or shows in the journey. */
export async function removeCheckin(ctx: RequestContext, id: string): Promise<void> {
  await deleteCheckin(ctx.db, ctx.userId, id);
}

/** The caller's most recent check-in, for journey suggestions. */
export async function getLatestCheckin(ctx: RequestContext): Promise<Checkin | null> {
  return findLatestCheckin(ctx.db, ctx.userId);
}

/** Creation times of the caller's check-ins since `since`, for journey counts. */
export async function getCheckinTimesSince(ctx: RequestContext, since: string): Promise<string[]> {
  return listCheckinTimesSince(ctx.db, ctx.userId, since);
}

/** Which of `ids` the caller still has. */
export async function getExistingCheckinIds(
  ctx: RequestContext,
  ids: string[],
): Promise<Set<string>> {
  return new Set(await listExistingCheckinIds(ctx.db, ctx.userId, ids));
}
