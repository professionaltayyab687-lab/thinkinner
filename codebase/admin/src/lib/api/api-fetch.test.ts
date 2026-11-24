import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { ApiError, apiFetch, apiFetchList } from '@/lib/api';

vi.mock('@/config/env', () => ({
  env: {
    apiUrl: 'http://api.test/api/v1',
    supabaseUrl: 'http://supabase.test',
    supabasePublishableKey: 'test-key',
  },
}));

const fetchMock = vi.fn<typeof fetch>();

function jsonResponse(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

async function caught(promise: Promise<unknown>): Promise<ApiError> {
  const error = await promise.then(
    () => undefined,
    (reason: unknown) => reason,
  );
  if (!(error instanceof ApiError)) throw new Error('Expected an ApiError');
  return error;
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe('apiFetch', () => {
  it('builds the URL, sends the token and unwraps data', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: { id: 'a1' } }));

    const data = await apiFetch('/items', {
      query: { limit: 5, cursor: undefined },
      token: 'tok',
      schema: z.object({ id: z.string() }),
    });

    expect(data).toEqual({ id: 'a1' });
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe('http://api.test/api/v1/items?limit=5');
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer tok');
  });

  it('returns undefined for 204', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(apiFetch('/items/a1', { method: 'DELETE', token: null })).resolves.toBeUndefined();
  });

  it('throws ApiError with code, status, requestId and details from the error envelope', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(400, {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'The request is not valid',
          details: [{ path: 'email', message: 'Invalid email' }],
          requestId: 'req-1',
        },
      }),
    );

    const error = await caught(apiFetch('/items', { token: null }));

    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.status).toBe(400);
    expect(error.requestId).toBe('req-1');
    expect(error.details).toEqual([{ path: 'email', message: 'Invalid email' }]);
  });

  it('maps unknown error codes to INTERNAL_ERROR', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(500, { error: { code: 'SOMETHING_NEW', message: 'x' } }, { 'x-request-id': 'r2' }),
    );

    const error = await caught(apiFetch('/items', { token: null }));

    expect(error.code).toBe('INTERNAL_ERROR');
    expect(error.requestId).toBe('r2');
  });

  it('reports INVALID_RESPONSE for bodies that are not a valid envelope', async () => {
    fetchMock.mockResolvedValue(new Response('<html>', { status: 502 }));
    expect((await caught(apiFetch('/items', { token: null }))).code).toBe('INVALID_RESPONSE');

    fetchMock.mockResolvedValue(jsonResponse(200, { data: { id: 1 } }));
    const schemaError = await caught(
      apiFetch('/items', { token: null, schema: z.object({ id: z.string() }) }),
    );
    expect(schemaError.code).toBe('INVALID_RESPONSE');
  });

  it('reports NETWORK_ERROR when fetch fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));

    const error = await caught(apiFetch('/items', { token: null }));

    expect(error.code).toBe('NETWORK_ERROR');
    expect(error.status).toBe(0);
  });
});

describe('apiFetchList', () => {
  it('returns data and meta', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(200, { data: [{ id: 'a1' }], meta: { nextCursor: null, limit: 20 } }),
    );

    const result = await apiFetchList('/items', {
      token: null,
      schema: z.object({ id: z.string() }),
    });

    expect(result).toEqual({ data: [{ id: 'a1' }], meta: { nextCursor: null, limit: 20 } });
  });

  it('reports INVALID_RESPONSE when meta is missing', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: [] }));

    expect((await caught(apiFetchList('/items', { token: null }))).code).toBe('INVALID_RESPONSE');
  });
});
