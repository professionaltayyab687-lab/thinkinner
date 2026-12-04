import type { OwnProfile, ProfileFormValues } from '@/features/portal/types';

export function toFormValues(p: OwnProfile): ProfileFormValues {
  return {
    displayName: p.displayName,
    title: p.title ?? '',
    bio: p.bio ?? '',
    approach: p.approach ?? '',
    specialties: p.specialties,
    languages: p.languages,
    gender: p.gender,
    sessionFormats: p.sessionFormats,
    feePkr: p.feePkr === null ? '' : String(p.feePkr),
    sessionMinutes: String(p.sessionMinutes),
    cancellationPolicy: p.cancellationPolicy ?? '',
    city: p.city ?? '',
  };
}

/** Body of `PATCH /me/professional-profile`; the API turns empty text into null. */
export function toProfileUpdate(values: ProfileFormValues) {
  return {
    ...values,
    feePkr: values.feePkr === '' ? null : Number(values.feePkr),
    sessionMinutes: Number(values.sessionMinutes),
  };
}

/** The API needs these before a profile can be sent for review. */
export function isReadyToSubmit(values: ProfileFormValues): boolean {
  return (
    values.bio.trim() !== '' && values.languages.length > 0 && values.sessionFormats.length > 0
  );
}
