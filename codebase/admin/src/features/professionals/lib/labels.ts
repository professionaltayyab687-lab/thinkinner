import type { StatusTone } from '@/components/shared/status-badge';
import type {
  AdminProfessional,
  VerificationAction,
  VerificationStatus,
} from '@/features/professionals/types';

export const VERIFICATION_LABEL: Record<VerificationStatus, string> = {
  invited: 'Invited',
  pending: 'Pending review',
  verified: 'Verified',
  rejected: 'Rejected',
  suspended: 'Suspended',
};

export const VERIFICATION_TONE: Record<VerificationStatus, StatusTone> = {
  invited: 'neutral',
  pending: 'warning',
  verified: 'success',
  rejected: 'error',
  suspended: 'error',
};

export const PROFESSIONAL_TYPE_LABEL: Record<AdminProfessional['professionalType'], string> = {
  clinical_psychologist: 'Clinical psychologist',
  counsellor: 'Counsellor',
  psychiatrist: 'Psychiatrist',
};

export const GENDER_LABEL: Record<AdminProfessional['gender'], string> = {
  female: 'Female',
  male: 'Male',
  unspecified: 'Not specified',
};

export const SESSION_FORMAT_LABEL: Record<AdminProfessional['sessionFormats'][number], string> = {
  online: 'Online',
  in_person: 'In person',
};

/** Actions the API accepts from each status (it enforces the same rules). */
export const ACTIONS_BY_STATUS: Record<VerificationStatus, readonly VerificationAction[]> = {
  invited: [],
  pending: ['verify', 'reject'],
  verified: ['suspend'],
  rejected: [],
  suspended: ['verify'],
};
