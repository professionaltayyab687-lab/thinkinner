import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import {
  DirectoryErrorView,
  DirectoryView,
  fetchProfessionals,
  parseDirectoryFilters,
} from '@/features/professionals';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('professionals');
  return { title: t('title') };
}

export default async function ProfessionalsRoute({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseDirectoryFilters(await searchParams);

  let professionals;
  try {
    professionals = await fetchProfessionals(filters);
  } catch {
    return <DirectoryErrorView />;
  }
  return <DirectoryView filters={filters} professionals={professionals} />;
}
