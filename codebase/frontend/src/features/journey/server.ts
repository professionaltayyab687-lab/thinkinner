// Server only (reads the Supabase cookies). Not exported from `index.ts`, so client code never
// pulls in server-only modules.
import { journeySchema } from '@/features/journey/schemas';
import type { Journey } from '@/features/journey/types';
import { serverApiFetch } from '@/lib/api/server';

/** The caller's journey (`GET /me/journey`): counts, recent activity and suggestions. */
export function fetchMyJourney(): Promise<Journey> {
  return serverApiFetch('/me/journey', { schema: journeySchema });
}
