import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { BookingRequestFlow } from '@/features/bookings';
import {
  DirectoryErrorView,
  fetchProfessional,
  ProfessionalProfileView,
} from '@/features/professionals';

// Generic title: tab titles must not reveal who someone is looking at.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('professionals.profile');
  return { title: t('metaTitle') };
}

export default async function ProfessionalRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let professional;
  try {
    professional = await fetchProfessional(id);
  } catch {
    return <DirectoryErrorView />;
  }
  if (!professional) notFound();

  return (
    <ProfessionalProfileView
      professional={professional}
      booking={
        <BookingRequestFlow
          key={professional.id}
          professionalName={professional.displayName}
          feePkr={professional.feePkr}
          slots={professional.slots}
        />
      }
    />
  );
}
