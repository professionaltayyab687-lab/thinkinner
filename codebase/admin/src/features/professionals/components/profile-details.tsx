import type { ReactNode } from 'react';

import { Card } from '@/components/ui/card';
import {
  GENDER_LABEL,
  PROFESSIONAL_TYPE_LABEL,
  SESSION_FORMAT_LABEL,
} from '@/features/professionals/lib/labels';
import type { AdminProfessional } from '@/features/professionals/types';

const MISSING = 'Not provided';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-caption text-muted-foreground">{label}</dt>
      <dd className="text-body whitespace-pre-line">{children || MISSING}</dd>
    </div>
  );
}

/** Everything the professional entered, as it would be reviewed. */
export function ProfileDetails({ professional: p }: { professional: AdminProfessional }) {
  return (
    <Card>
      <h2 className="text-h3 font-semibold">Profile</h2>
      <dl className="grid gap-4 md:grid-cols-2">
        <Field label="Email">{p.email}</Field>
        <Field label="Type">{PROFESSIONAL_TYPE_LABEL[p.professionalType]}</Field>
        <Field label="Title">{p.title}</Field>
        <Field label="Gender">{GENDER_LABEL[p.gender]}</Field>
        <Field label="Specialties">{p.specialties.join(', ')}</Field>
        <Field label="Languages">{p.languages.join(', ')}</Field>
        <Field label="Session formats">
          {p.sessionFormats.map((format) => SESSION_FORMAT_LABEL[format]).join(', ')}
        </Field>
        <Field label="City">{p.city}</Field>
        <Field label="Fee">
          {p.feePkr === null ? 'On request' : `PKR ${p.feePkr.toLocaleString('en-GB')}`}
        </Field>
        <Field label="Session length">{`${p.sessionMinutes} minutes`}</Field>
      </dl>
      <dl className="flex flex-col gap-4">
        <Field label="Bio">{p.bio}</Field>
        <Field label="Approach">{p.approach}</Field>
        <Field label="Cancellation policy">{p.cancellationPolicy}</Field>
      </dl>
    </Card>
  );
}
