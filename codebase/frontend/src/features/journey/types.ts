import type { z } from 'zod';

import type { journeySchema, journeySuggestionSchema } from '@/features/journey/schemas';

export type Journey = z.infer<typeof journeySchema>;
export type JourneySuggestion = z.infer<typeof journeySuggestionSchema>;
