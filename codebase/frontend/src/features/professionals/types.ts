import type { z } from 'zod';

import type {
  professionalDetailSchema,
  professionalListItemSchema,
  slotSchema,
} from '@/features/professionals/schemas';

export type ProfessionalListItem = z.infer<typeof professionalListItemSchema>;
export type ProfessionalDetail = z.infer<typeof professionalDetailSchema>;
export type Slot = z.infer<typeof slotSchema>;
