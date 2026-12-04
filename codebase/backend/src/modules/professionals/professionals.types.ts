/** Values of the check constraints in the professionals migration. Keep both in sync. */
export const PROFESSIONAL_TYPES = ['clinical_psychologist', 'counsellor', 'psychiatrist'] as const;
export type ProfessionalType = (typeof PROFESSIONAL_TYPES)[number];

export const GENDERS = ['female', 'male', 'unspecified'] as const;
export type Gender = (typeof GENDERS)[number];

export const SESSION_FORMATS = ['online', 'in_person'] as const;
export type SessionFormat = (typeof SESSION_FORMATS)[number];

export const VERIFICATION_STATUSES = [
  'invited',
  'pending',
  'verified',
  'rejected',
  'suspended',
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const SLOT_STATUSES = ['open', 'held', 'booked', 'cancelled'] as const;
export type SlotStatus = (typeof SLOT_STATUSES)[number];

/** Admin verification actions and the status each one leads to. */
export const VERIFICATION_ACTIONS = ['verify', 'reject', 'suspend'] as const;
export type VerificationAction = (typeof VERIFICATION_ACTIONS)[number];

/** Card in the public directory. */
export type ProfessionalSummary = {
  id: string;
  displayName: string;
  title: string | null;
  professionalType: ProfessionalType;
  specialties: string[];
  languages: string[];
  gender: Gender;
  sessionFormats: SessionFormat[];
  feePkr: number | null;
  sessionMinutes: number;
  city: string | null;
  isDemo: boolean;
};

/** Who a booking is with, as the consumer sees it. */
export type ProfessionalRef = {
  id: string;
  displayName: string;
  title: string | null;
  professionalType: ProfessionalType;
};

export type PublicSlot = { id: string; startsAt: string; endsAt: string };

/** Directory card plus the soonest open slot in the public window (null when there is none). */
export type ProfessionalListItem = ProfessionalSummary & { nextAvailableAt: string | null };

/** Public profile page: the card, the long texts and open slots. */
export type ProfessionalDetail = ProfessionalSummary & {
  bio: string | null;
  approach: string | null;
  cancellationPolicy: string | null;
  slots: PublicSlot[];
};

/** Full row as the owner and admins see it. */
export type ProfessionalProfile = Omit<ProfessionalDetail, 'slots'> & {
  verificationStatus: VerificationStatus;
  verifiedAt: string | null;
  verifiedBy: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminProfessional = ProfessionalProfile & { email: string | null };

/** One verification decision. Admin-only, including the notes. */
export type CredentialReview = {
  id: string;
  reviewerId: string | null;
  decision: VerificationStatus;
  notes: string | null;
  createdAt: string;
};

export type AdminProfessionalDetail = AdminProfessional & { reviews: CredentialReview[] };

export type Slot = PublicSlot & { status: SlotStatus };

export type ProfessionalFilters = {
  type?: ProfessionalType | undefined;
  specialty?: string | undefined;
  language?: string | undefined;
  gender?: Gender | undefined;
  maxFee?: number | undefined;
  /** ISO time: only professionals with an open slot starting before it. */
  availableBefore?: string | undefined;
};

/** Fields a professional may edit (the column grant of the migration). */
export type ProfessionalProfileUpdate = {
  displayName?: string | undefined;
  title?: string | null | undefined;
  bio?: string | null | undefined;
  approach?: string | null | undefined;
  specialties?: string[] | undefined;
  languages?: string[] | undefined;
  gender?: Gender | undefined;
  sessionFormats?: SessionFormat[] | undefined;
  feePkr?: number | null | undefined;
  sessionMinutes?: number | undefined;
  cancellationPolicy?: string | null | undefined;
  city?: string | null | undefined;
};

export type InviteInput = {
  email: string;
  displayName: string;
  professionalType: ProfessionalType;
};
