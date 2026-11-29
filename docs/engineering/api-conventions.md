# API conventions

Base URL: `/api/v1`. JSON only (`Content-Type: application/json`). Times are ISO 8601 in UTC. IDs are UUIDs.

## Resources and methods

| Action | Method and path | Success |
|---|---|---|
| List | `GET /lessons` | 200 |
| Read one | `GET /lessons/:id` | 200 |
| Create | `POST /booking-requests` | 201 |
| Partial update | `PATCH /users/me` | 200 |
| Delete | `DELETE /checkins/:id` | 204 |
| State change | `POST /booking-requests/:id/cancel` | 200 |

- Plural kebab-case nouns. The caller's own resources go under `/me` (`GET /users/me`, `GET /me/bookings`).
- State transitions are explicit action endpoints, not free-form PATCHes of a `status` field.
- Admin-only endpoints live under `/admin/...` and require `platform_admin` or `moderator`.

## Response shape

Success:

```json
{ "data": { "id": "…", "title": "…" } }
```

Lists:

```json
{ "data": [ … ], "meta": { "nextCursor": "…", "limit": 20 } }
```

Error:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Readable summary", "details": [ { "path": "email", "message": "Invalid email" } ], "requestId": "…" } }
```

`details` appears only for validation errors. `message` never contains stack traces, SQL or internal ids.

## Error codes

| HTTP | `code` | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Zod validation failed |
| 401 | `UNAUTHENTICATED` | Missing, invalid or expired token |
| 403 | `FORBIDDEN` | Signed in but not allowed |
| 404 | `NOT_FOUND` | Doesn't exist, **or** the caller may not know it exists |
| 409 | `CONFLICT` | Duplicate, slot taken, invalid state transition |
| 422 | `UNPROCESSABLE` | Valid shape but breaks a business rule |
| 422 | `CONSENT_REQUIRED` | The caller must first accept the current required consents (`needsConsent` on `GET /users/me`) |
| 429 | `RATE_LIMITED` | Too many requests |
| 500 | `INTERNAL_ERROR` | Unexpected; details are logged, not returned |
| 503 | `SERVICE_UNAVAILABLE` | A dependency (AI, email…) is unavailable |

## Pagination, filtering, sorting

- Cursor pagination: `?limit=20&cursor=<opaque>`. Default limit 20, maximum 100.
- Filters are plain query params: `?topic=stress&type=breathing`. Validate them with a Zod schema.
- Sorting: `?sort=createdAt` or `?sort=-createdAt` for descending, only on allowed fields.

## Validation

- Every route validates `params`, `query` and `body` with a Zod schema through the `validate` middleware.
- Strip unknown fields (Zod's default object parsing). Never spread a request body straight into a database call.
- Limit string lengths (e.g. names 100, notes 2,000 characters).

## Casing

The API uses camelCase; the database uses snake_case. Map between them in the **repository** layer only.

## Auth

- `Authorization: Bearer <supabase access token>` on every non-public route.
- Public routes (e.g. published lessons, verified professionals list, health) are mounted explicitly as public.

## Versioning

Breaking changes go to `/api/v2`. Adding optional fields is not breaking.

## Frontend API client

Each frontend has a single typed client in `src/lib/api`:

- adds the token
- parses `{ data }` / `{ error }`
- throws an `ApiError` carrying `code`, `status` and `requestId`.

Feature code calls typed functions in `features/<name>/api/`, never `fetch` directly.
