/** @vitest-environment jsdom */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { authKeys, type CurrentUser } from '@/features/auth';
import type { ConsentOverview } from '@/features/settings/types';

const api = vi.hoisted(() => ({ apiFetch: vi.fn() }));

vi.mock('@/lib/api', () => ({ apiFetch: api.apiFetch }));

const { settingsKeys, useSetPrivateEntries } = await import('@/features/settings/api/settings');

// Only the fields the mutation reads or writes matter here.
const user = { id: 'u1', savePrivateEntries: false } as unknown as CurrentUser;

const overview: ConsentOverview = {
  current: [
    {
      key: 'private_entries_storage',
      required: false,
      latestVersion: 1,
      recordedVersion: 1,
      granted: false,
      recordedAt: '2026-11-26T10:00:00.000Z',
      isCurrent: false,
    },
  ],
  history: [],
};

let queryClient: QueryClient;

function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  vi.resetAllMocks();
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity }, mutations: { retry: false } },
  });
  queryClient.setQueryData(authKeys.me(), user);
  queryClient.setQueryData(settingsKeys.consents(), overview);
  // Refetches after the mutation settles return whatever is cached.
  vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue();
});

describe('useSetPrivateEntries (settings privacy toggle)', () => {
  it('records the private_entries_storage consent at the given version', async () => {
    api.apiFetch.mockResolvedValue({});
    const { result } = renderHook(() => useSetPrivateEntries(), { wrapper });

    await act(() => result.current.mutateAsync({ version: 1, granted: true }));

    expect(api.apiFetch).toHaveBeenCalledWith('/me/consents', {
      method: 'POST',
      body: { key: 'private_entries_storage', version: 1, granted: true },
    });
  });

  it('updates the profile flag and consent state before the server answers', async () => {
    let resolve: (value: unknown) => void = () => undefined;
    api.apiFetch.mockReturnValue(new Promise((r) => (resolve = r)));
    const { result } = renderHook(() => useSetPrivateEntries(), { wrapper });

    act(() => result.current.mutate({ version: 1, granted: true }));

    await waitFor(() =>
      expect(queryClient.getQueryData<CurrentUser>(authKeys.me())?.savePrivateEntries).toBe(true),
    );
    expect(
      queryClient.getQueryData<ConsentOverview>(settingsKeys.consents())?.current[0]?.granted,
    ).toBe(true);

    resolve({});
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
  });

  it('rolls both back when saving fails', async () => {
    api.apiFetch.mockRejectedValue(new Error('network'));
    const { result } = renderHook(() => useSetPrivateEntries(), { wrapper });

    act(() => result.current.mutate({ version: 1, granted: true }));

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(queryClient.getQueryData<CurrentUser>(authKeys.me())?.savePrivateEntries).toBe(false);
    expect(queryClient.getQueryData(settingsKeys.consents())).toEqual(overview);
  });
});
