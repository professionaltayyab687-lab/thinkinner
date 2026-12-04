import type { z } from 'zod';

import type {
  incomingRequestSchema,
  ownProfileSchema,
  ownSlotSchema,
  profileFormSchema,
  slotFormSchema,
} from '@/features/portal/schemas';

export type OwnProfile = z.infer<typeof ownProfileSchema>;
export type OwnSlot = z.infer<typeof ownSlotSchema>;
export type IncomingRequest = z.infer<typeof incomingRequestSchema>;
export type ProfileFormValues = z.infer<typeof profileFormSchema>;
export type SlotFormValues = z.infer<typeof slotFormSchema>;
export type RequestAction = 'confirm' | 'decline' | 'complete';
