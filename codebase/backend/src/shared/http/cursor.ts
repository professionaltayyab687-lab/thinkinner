import { z } from 'zod';
import { ValidationError } from '../errors/app-error.js';

/** Keyset position: the sort timestamp and id of the last row of a page. */
export type CursorPosition = { at: string; id: string };

const positionSchema = z.object({ at: z.iso.datetime({ offset: true }), id: z.uuid() });

/** Opaque cursor for `meta.nextCursor` (base64url JSON). */
export function encodeCursor(position: CursorPosition): string {
  return Buffer.from(JSON.stringify(position)).toString('base64url');
}

/** Decodes a cursor from the query; a tampered or malformed one is a 400. */
export function decodeCursor(cursor: string): CursorPosition {
  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
  } catch {
    parsed = null;
  }
  const result = positionSchema.safeParse(parsed);
  if (!result.success) {
    throw new ValidationError(undefined, [{ path: 'cursor', message: 'Invalid cursor' }]);
  }
  return result.data;
}

/**
 * Splits `limit + 1` fetched rows into a page and the next cursor. Repositories fetch one extra
 * row so they know whether another page exists.
 */
export function toPage<T>(
  rows: T[],
  limit: number,
  positionOf: (row: T) => CursorPosition,
): { items: T[]; nextCursor: string | null } {
  const items = rows.slice(0, limit);
  const last = items.at(-1);
  const nextCursor = rows.length > limit && last ? encodeCursor(positionOf(last)) : null;
  return { items, nextCursor };
}
