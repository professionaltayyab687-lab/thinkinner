import { z } from 'zod';

/** `?limit=&cursor=` (api-conventions: default 20, maximum 100). Spread into query schemas. */
export const paginationQueryShape = {
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().min(1).max(500).optional(),
};

export type PageRequest = { limit: number; cursor?: string | undefined };
