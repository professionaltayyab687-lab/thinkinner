import type { z } from 'zod';

import type { consentHistoryItemSchema, consentOverviewSchema } from '@/features/settings/schemas';

export type ConsentOverview = z.infer<typeof consentOverviewSchema>;
export type ConsentHistoryItem = z.infer<typeof consentHistoryItemSchema>;
