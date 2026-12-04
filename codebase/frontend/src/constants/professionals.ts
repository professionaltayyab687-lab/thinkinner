/** Mirrors the API values (backend `professionals.types.ts`). */
export const PROFESSIONAL_TYPES = ['clinical_psychologist', 'counsellor', 'psychiatrist'] as const;
export const GENDERS = ['female', 'male', 'unspecified'] as const;
export const SESSION_FORMATS = ['online', 'in_person'] as const;

/**
 * Specialties and languages are stored as free text and the directory filters match them exactly,
 * so profile editing and demo data must use these spellings.
 */
export const SPECIALTIES = [
  'Stress',
  'Anxiety',
  'Academic pressure',
  'Sleep',
  'Self-esteem',
  'Relationships',
  'Family pressure',
  'Loneliness',
  'Grief',
] as const;
export const LANGUAGES = [
  'English',
  'Urdu',
  'Punjabi',
  'Sindhi',
  'Pashto',
  'Balochi',
  'Saraiki',
] as const;
