import { z } from 'zod';

import { env } from '@/config/env';
import { ApiError, toApiErrorCode } from '@/lib/api/api-error';
import { resolveToken } from '@/lib/api/token';

type QueryValue = string | number | boolean | null | undefined;

export type ApiFetchOptions<T> = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  /** Serialised as JSON. */
  body?: unknown;
  /** Appended as query parameters; null and undefined values are skipped. */
  query?: Record<string, QueryValue>;
  /** Validates `data`. Without it the payload is returned unchecked as `T`. */
  schema?: z.ZodType<T>;
  /**
   * Access token. Omit it in the browser to use the registered provider;
   * pass it on the server (read from Supabase cookies), or `null` to send none.
   */
  token?: string | null;
  signal?: AbortSignal;
  headers?: Record<string, string>;
};

export type ListMeta = { nextCursor: string | null; limit: number };

const listMetaSchema = z.object({ nextCursor: z.string().nullable(), limit: z.number() });

const successSchema = z.object({ data: z.unknown(), meta: z.unknown().optional() });

const errorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.array(z.object({ path: z.string(), message: z.string() })).optional(),
    requestId: z.string().optional(),
  }),
});

function buildUrl(path: string, query: ApiFetchOptions<unknown>['query']): string {
  const url = new URL(`${env.apiUrl}${path.startsWith('/') ? path : `/${path}`}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== null && value !== undefined) url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function request(
  path: string,
  options: ApiFetchOptions<unknown>,
): Promise<{ status: number; body: unknown }> {
  const token = await resolveToken(options.token);
  const headers: Record<string, string> = { Accept: 'application/json', ...options.headers };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
      cache: 'no-store',
    });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') throw cause;
    throw new ApiError({ code: 'NETWORK_ERROR', status: 0, message: 'Network request failed' });
  }

  const requestId = response.headers.get('x-request-id') ?? undefined;
  if (response.status === 204) return { status: 204, body: undefined };

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new ApiError({
      code: 'INVALID_RESPONSE',
      status: response.status,
      message: 'Response body is not JSON',
      requestId,
    });
  }

  if (!response.ok) {
    const parsed = errorSchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError({
        code: 'INVALID_RESPONSE',
        status: response.status,
        message: 'Error response has an unexpected shape',
        requestId,
      });
    }
    const { code, message, details } = parsed.data.error;
    throw new ApiError({
      code: toApiErrorCode(code),
      status: response.status,
      message,
      requestId: parsed.data.error.requestId ?? requestId,
      details,
    });
  }

  return { status: response.status, body };
}

function parseData<T>(value: unknown, schema: z.ZodType<T> | undefined, status: number): T {
  if (!schema) {
    // Unchecked by design when the caller passes no schema; see ApiFetchOptions.schema.
    return value as T;
  }
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new ApiError({ code: 'INVALID_RESPONSE', status, message: 'Response data failed validation' });
  }
  return parsed.data;
}

function parseEnvelope(body: unknown, status: number): z.infer<typeof successSchema> {
  const parsed = successSchema.safeParse(body);
  if (!parsed.success) {
    throw new ApiError({ code: 'INVALID_RESPONSE', status, message: 'Response has no data envelope' });
  }
  return parsed.data;
}

/** Calls the API (`/api/v1` + path), unwraps `{ data }` and throws `ApiError` on failure. 204 returns `undefined`. */
export async function apiFetch<T>(path: string, options: ApiFetchOptions<T> = {}): Promise<T> {
  const { status, body } = await request(path, options);
  if (status === 204) return parseData<T>(undefined, options.schema, status);
  return parseData(parseEnvelope(body, status).data, options.schema, status);
}

/** Like `apiFetch` for list endpoints: returns `{ data, meta }`. `schema` validates one item. */
export async function apiFetchList<T>(
  path: string,
  options: ApiFetchOptions<T> = {},
): Promise<{ data: T[]; meta: ListMeta }> {
  const { status, body } = await request(path, options);
  const envelope = parseEnvelope(body, status);
  const itemsSchema = options.schema ? z.array(options.schema) : undefined;
  const data = parseData<T[]>(envelope.data, itemsSchema, status);
  const meta = listMetaSchema.safeParse(envelope.meta);
  if (!meta.success) {
    throw new ApiError({ code: 'INVALID_RESPONSE', status, message: 'List response has no meta' });
  }
  return { data, meta: meta.data };
}
