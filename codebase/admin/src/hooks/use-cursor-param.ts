import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

/** The list cursor kept in the `cursor` search param, so page links can be shared. */
export function useCursorParam() {
  const [searchParams, setSearchParams] = useSearchParams();
  const cursor = searchParams.get('cursor') ?? undefined;

  const setCursor = useCallback(
    (next: string | null) => {
      setSearchParams((current) => {
        const params = new URLSearchParams(current);
        if (next) params.set('cursor', next);
        else params.delete('cursor');
        return params;
      });
    },
    [setSearchParams],
  );

  return { cursor, setCursor };
}
