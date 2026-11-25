import type { PostgrestError } from '@supabase/supabase-js';
import { type AppError, ConflictError, InternalError, NotFoundError } from './app-error.js';

/**
 * Maps a PostgREST/Postgres error to an AppError. Used by repositories only.
 * RLS denials become NotFound so callers cannot tell that a row exists.
 */
export function toAppError(error: PostgrestError): AppError {
  switch (error.code) {
    case '23505':
      return new ConflictError();
    case 'PGRST116':
    case '42501':
      return new NotFoundError();
    default:
      return new InternalError(error);
  }
}
