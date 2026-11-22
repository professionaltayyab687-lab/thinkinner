type LoggedError = { type?: string; message: string; stack?: string; code?: string };

function readString(source: object, key: string): string | undefined {
  const value: unknown = Reflect.get(source, key);
  return typeof value === 'string' ? value : undefined;
}

/**
 * Keeps only known-safe fields. Pino's default serializer copies every property of the error,
 * and database errors carry row values in theirs (e.g. `details`).
 */
export function serializeError(err: unknown): LoggedError {
  if (typeof err !== 'object' || err === null) return { message: 'Non-error value thrown' };

  return {
    type: readString(err, 'type') ?? readString(err, 'name'),
    message: readString(err, 'message') ?? 'Unknown error',
    stack: readString(err, 'stack'),
    code: readString(err, 'code'),
  };
}

type LoggedRequest = { id: unknown; method: string; path: string };

/** Path only: query strings can hold personal data, and headers hold tokens. */
export function serializeRequest(req: { id: unknown; method: string; url: string }): LoggedRequest {
  return { id: req.id, method: req.method, path: req.url.split('?', 1)[0] ?? '' };
}

export function serializeResponse(res: { statusCode: number | null }): {
  statusCode: number | null;
} {
  return { statusCode: res.statusCode };
}
