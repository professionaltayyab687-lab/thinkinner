import type { DirectoryFilters } from '@/features/professionals/lib/filters';
import {
  professionalDetailSchema,
  professionalListItemSchema,
} from '@/features/professionals/schemas';
import type { ProfessionalDetail, ProfessionalListItem } from '@/features/professionals/types';
import { apiFetch, apiFetchList, isApiError } from '@/lib/api';

// Public directory reads for server components. No token: the API lists verified profiles only.

/** Up to 100 verified professionals matching the filters. */
export async function fetchProfessionals(
  filters: DirectoryFilters,
): Promise<ProfessionalListItem[]> {
  const { data } = await apiFetchList('/professionals', {
    schema: professionalListItemSchema,
    query: { ...filters, limit: 100 },
    token: null,
  });
  return data;
}

/** The verified profile with its open slots, or null when there is none. */
export async function fetchProfessional(id: string): Promise<ProfessionalDetail | null> {
  try {
    return await apiFetch(`/professionals/${encodeURIComponent(id)}`, {
      schema: professionalDetailSchema,
      token: null,
    });
  } catch (error) {
    if (isApiError(error) && (error.code === 'NOT_FOUND' || error.code === 'VALIDATION_ERROR')) {
      return null;
    }
    throw error;
  }
}
