# Data, privacy and security

## Database conventions

- Postgres on Supabase. Tables live in the `public` schema; Supabase manages `auth.users`.
- Table names are plural snake_case; every table has:
  - `id uuid primary key default gen_random_uuid()`, unless it's a join table or keyed by `user_id`
  - `created_at timestamptz not null default now()`
  - `updated_at timestamptz not null default now()`, maintained by the shared `set_updated_at()` trigger (created in M0).
- Foreign keys always declare `on delete` behaviour explicitly.
- Status-like columns are `text` with a `check` constraint, not Postgres enums (enums are painful to change).
- Index every foreign key and every column used in filters.
- Use soft delete (`deleted_at`) only where history matters (e.g. lessons). Private user entries are hard-deleted on request.

## Migrations

- Create with `npx supabase migration new <snake_case_name>` from `codebase/backend`. Never edit a migration that has been applied; write a new one.
- Each migration contains the tables, indexes, triggers, **RLS enable and policies** together.
- The baseline migration revokes default privileges, so new tables, sequences and functions are closed to the API roles. Each migration **grants explicitly** what its roles need (`anon`, `authenticated`, `service_role`), e.g. `grant select, insert on public.x to authenticated;`, and `grant execute` on functions called by the API or by RLS policies (e.g. `has_role`). Grants open the table; RLS still decides the rows. Trigger functions need no grant.
- After a schema change, regenerate types with `npm run db:types` (set up in T0.4) and commit `src/shared/types/database.ts`.
- Seed data lives in `supabase/seeds/*.sql`. It is synthetic only and clearly marked demo; never real people.
- `db push` and `db reset` require the user's approval (see `.claude/settings.json`).

## Row Level Security

- `alter table … enable row level security;` on every table, no exceptions.
- Write separate policies for `select`, `insert`, `update` and `delete`; don't use one catch-all `for all` policy.
- Owner tables: `using (user_id = auth.uid())` and `with check (user_id = auth.uid())`.
- Role checks use `public.has_role(role text)`, a `security definer` SQL function created in M1. It reads `user_roles` for `auth.uid()`.
- Public catalogue data (published lessons, verified professional profiles) gets an explicit read policy for `anon` and `authenticated`.
- RLS tests (pgTAP in `supabase/tests`) prove that a user can't read another user's rows. Written at milestone close.

## Data classification

| Class | Examples | Rules |
|---|---|---|
| **Sensitive** | check-in notes, reflections, thought records, later AI chats, screening answers, clinical notes | Owner-only RLS. Stored only with the user's opt-in. Never logged, never in analytics, never sent to institutions, never sent to AI without a future explicit consent. |
| **Personal** | name, email, phone, preferences, bookings | Owner plus authorised roles (e.g. the professional on a booking). Minimise fields. |
| **Activity** | `activity_events` (type, reference id, time) | No free text. Used for My Journey and aggregate metrics. |
| **Public catalogue** | published lessons, exercises, verified professional profiles | Readable without login. |

## Logging

- Never log request or response bodies. Log method, path, status, duration, request id and user id.
- The pino `redact` config removes: `req.headers.authorization`, `req.headers.cookie`, `*.password`, `*.token`, `*.note`, `*.content`, `*.body`.
- Errors log the stack on the server; the client gets only the error code and request id.

## Audit log

The `audit_logs` table records sensitive **admin and system actions**:

- columns: `actor_id`, `action`, `target_type`, `target_id`, `metadata jsonb` (no sensitive content), `created_at`
- examples: `lesson.published`, `professional.verified`, `user.role_granted`, `account.deletion_requested`
- write it through the `audit` module service, never directly
- the table is append-only: no update or delete policies.

## Consent

- `consent_versions` defines the documents users agree to (`terms`, `privacy`, `private_entries_storage`), each with a version and publish date.
- `consent_records` is append-only: user, key, version, granted (true/false), time. The current state is the latest record per key.
- When a new version of `terms` or `privacy` is published, users must re-accept on their next visit.

## Account deletion

- Users request deletion in Settings. This sets `profiles.deletion_requested_at` and writes an audit entry.
- In Increment 1, an admin processes the request (deletes the auth user, which cascades). Automatic processing comes later.
- Users can delete their private entries themselves at any time.

## Aggregates for institutions (later increment)

Only counts, never individual rows. Suppress any group smaller than **10** users.
