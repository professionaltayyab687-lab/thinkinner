import type { z } from 'zod';

import type {
  adminProfessionalDetailSchema,
  adminProfessionalSchema,
  inviteFormSchema,
  VERIFICATION_STATUSES,
} from '@/features/professionals/schemas';

export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];
export type AdminProfessional = z.infer<typeof adminProfessionalSchema>;
export type AdminProfessionalDetail = z.infer<typeof adminProfessionalDetailSchema>;
export type InviteForm = z.infer<typeof inviteFormSchema>;
export type VerificationAction = 'verify' | 'reject' | 'suspend';
