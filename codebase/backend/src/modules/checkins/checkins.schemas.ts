import { z } from 'zod';
import { paginationQueryShape } from '../../shared/validation/pagination.js';
import { CHECKIN_FEELINGS, CHECKIN_TAGS } from './checkins.types.js';

export const checkinIdParamsSchema = z.object({ id: z.uuid() });
export type CheckinIdParams = z.infer<typeof checkinIdParamsSchema>;

// Every step is skippable, but a check-in needs at least a feeling, a tag or a note, and
// intensity only goes with a feeling (the database has the same checks).
export const createCheckinBodySchema = z
  .object({
    feeling: z.enum(CHECKIN_FEELINGS).nullable().default(null),
    intensity: z.number().int().min(1).max(5).nullable().default(null),
    tags: z
      .array(z.enum(CHECKIN_TAGS))
      .max(CHECKIN_TAGS.length)
      .default([])
      .refine((tags) => new Set(tags).size === tags.length, 'Each tag can be chosen once'),
    // An empty or whitespace-only note counts as no note.
    note: z
      .string()
      .trim()
      .max(2000)
      .nullable()
      .default(null)
      .transform((note) => (note ? note : null)),
  })
  .refine((b) => b.feeling !== null || b.tags.length > 0 || b.note !== null, {
    message: 'Choose a feeling or a topic, or write a note',
    path: ['feeling'],
  })
  .refine((b) => b.intensity === null || b.feeling !== null, {
    message: 'Intensity needs a feeling',
    path: ['intensity'],
  });
export type CreateCheckinBody = z.infer<typeof createCheckinBodySchema>;

export const listCheckinsQuerySchema = z
  .object({
    from: z.iso.datetime({ offset: true }).optional(),
    to: z.iso.datetime({ offset: true }).optional(),
    ...paginationQueryShape,
  })
  .refine((q) => !q.from || !q.to || Date.parse(q.from) < Date.parse(q.to), {
    message: 'from must be before to',
    path: ['from'],
  });
export type ListCheckinsQuery = z.infer<typeof listCheckinsQuerySchema>;
