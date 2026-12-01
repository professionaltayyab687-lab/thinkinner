import { z } from 'zod';

const periodCountsSchema = z.object({
  since: z.string(),
  lessonsCompleted: z.number(),
  exercisesPractised: z.number(),
  checkins: z.number(),
});

export const journeySuggestionSchema = z.object({
  kind: z.enum(['lesson', 'exercise', 'topic']),
  id: z.uuid(),
  slug: z.string(),
  title: z.string(),
  reason: z.enum(['checkin_tag', 'intent', 'default']),
  basis: z.string().nullable(),
});

export const journeyActivitySchema = z.object({
  id: z.uuid(),
  type: z.string(),
  refId: z.uuid(),
  slug: z.string().nullable(),
  title: z.string().nullable(),
  createdAt: z.string(),
});

/** `GET /me/journey`. */
export const journeySchema = z.object({
  week: periodCountsSchema,
  month: periodCountsSchema,
  recentActivity: z.array(journeyActivitySchema),
  privateEntriesCount: z.number(),
  suggestions: z.array(journeySuggestionSchema),
});
