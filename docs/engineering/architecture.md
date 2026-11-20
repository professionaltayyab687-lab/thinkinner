# Architecture

## System overview

```
Browser ──► frontend (Next.js, :3000) ──┐
                                        ├──► backend (Express, :4000, /api/v1) ──► Supabase Postgres (RLS)
Browser ──► admin (React SPA, :5173) ───┘                 │
   │                                                       └──► integrations (AI, email, video, payments: later)
   └──► Supabase Auth (sign-in, sessions, password reset)
```

- **One backend, one database.** All business logic and data access live in `codebase/backend`.
- **Frontends are clients.** `frontend` and `admin` call the API over HTTPS. They talk to Supabase **only for authentication**.
- **Defence in depth:** Express checks role and ownership, and Postgres RLS enforces the same rules again.

## Apps

| App | Responsibility | Notes |
|---|---|---|
| `backend` | REST API, validation, authorization, business rules, DB access, integrations, audit | Modular monolith: one module per domain in `src/modules` |
| `frontend` | Marketing pages, consumer app, professional portal, later institution portal | Next.js App Router, server components by default |
| `admin` | Content workflow, professional verification, users and roles, audit views | Vite SPA, English-only, desktop-first but usable on tablet |

## Authentication

- **Provider:** Supabase Auth with email and password in Increment 1. Auth emails (confirm, reset) are sent by Supabase.
- **frontend:** `@supabase/ssr` keeps the session in cookies. Server code reads the session from cookies; the request proxy refreshes it and protects routes.
- **admin:** `@supabase/supabase-js` keeps the session in the browser.
- **Calling the API:** both apps send `Authorization: Bearer <access_token>`.
- **backend:** an `authenticate` middleware verifies the JWT with Supabase (`supabase.auth.getClaims(token)`, which checks it against the project's signing keys) and sets `req.auth = { userId, roles }`. Roles are loaded from the `user_roles` table. Never trust an unverified token or a role sent by the client.
- **Authorization:** `requireRole(...roles)` middleware for role checks; ownership checks in services (e.g. a booking belongs to `req.auth.userId`).

## Database access from the backend

- **User-scoped client (default):** created per request with the caller's access token, so RLS applies as that user. Use it for everything a user does on their own data.
- **Service client:** uses the service-role key and bypasses RLS. Only allowed in repository functions whose name ends with `AsService` (e.g. `listPendingProfessionalsAsService`), and only behind `requireRole` for admin or system work. Never use it to save time.
- Both clients live in `src/integrations/supabase`. The service key exists only in backend env.

## Backend modules

| Module | Owns |
|---|---|
| `auth` | Token verification middleware, role guards |
| `users` | Profile, preferences, roles, account deletion requests |
| `consent` | Consent versions and user consent records |
| `audit` | Audit log writing and reading |
| `content` | Topics and lessons, editorial workflow |
| `exercises` | Self-help exercises and private entries |
| `progress` | Lesson progress, activity events, My Journey summary |
| `checkins` | Check-ins |
| `professionals` | Professional profiles, verification, availability |
| `bookings` | Booking requests and their lifecycle |
| `ai-guide`, `screenings`, `community`, `institutions`, `notifications` | Later increments; folders exist but stay empty |

A module may call another module's **service**, never its repository. Avoid circular calls; move shared logic to `src/shared`.

## Frontend route map (Increment 1)

| Group / segment | Routes | Access |
|---|---|---|
| `(marketing)` | `/`, `/about`, `/privacy`, `/terms`, `/help` (urgent help) | Public |
| `(auth)` | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback` | Public, redirect if signed in |
| `(consumer)` | `/onboarding`, `/home`, `/learn`, `/learn/[topic]`, `/learn/lesson/[slug]`, `/tools`, `/tools/[slug]`, `/check-in`, `/journey`, `/professionals`, `/professionals/[id]`, `/bookings`, `/settings` | Signed in, onboarding done (except `/onboarding`) |
| `professional` | `/professional`, `/professional/profile`, `/professional/availability`, `/professional/requests` | `professional` role |
| `institution` | later | `institution_admin` role |

## Languages

- Locales: `en` (default), `ur` (Urdu script, RTL), `ur-Latn` (Roman Urdu, LTR).
- Increment 1 has no locale in the URL. The locale comes from the user's saved preference when signed in, otherwise a cookie, otherwise `en`. See `decisions.md` D-007.
- `<html lang dir>` is set from the locale; `dir="rtl"` only for `ur`.

## Environments

| Env | Database | Notes |
|---|---|---|
| Local | Hosted Supabase **dev** project | Migrations live in `backend/supabase/migrations` and are applied with the Supabase CLI. A local Docker stack is optional. |
| Staging / production | Separate Supabase projects | Set up before the first pilot. Hosting not decided yet. |

Env variables are validated at startup with Zod (`backend/src/config/env.ts`, and a `config/env.ts` in each frontend). Each app has a `.env.example` listing every variable.

## Cross-cutting

- **Logging:** structured JSON (pino) with a request id on every line; sensitive fields redacted (see `data-and-security.md`).
- **Errors:** typed `AppError` subclasses, mapped to the error format in `api-conventions.md` by one error-handling middleware.
- **Rate limiting:** global limit plus stricter limits on auth-sensitive and write-heavy routes.
- **Security headers:** `helmet` on the API; CORS allows only the configured origins.
