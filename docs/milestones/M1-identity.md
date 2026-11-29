# M1: Identity & access

**Goal:** people can register, sign in and out, and reset their password; every app knows who the user is and what roles they hold; protected routes and endpoints enforce it.

---

### T1.1: Database: profiles and roles

**Apps:** backend · **Read first:** `engineering/data-and-security.md`, `product/overview.md` (Roles)

**Do:**
- Migration `identity`:
  - `profiles`: `id` (pk, references `auth.users` on delete cascade), `display_name`, `preferred_locale` (`en` | `ur` | `ur-Latn`, default `en`; unused since D-019), `save_private_entries` (bool, default false), `onboarding_completed_at`, `deletion_requested_at`, timestamps.
  - `user_roles`: `user_id`, `role` (`consumer` | `professional` | `institution_admin` | `moderator` | `platform_admin`), `granted_by`, `created_at`; primary key (`user_id`, `role`).
  - `public.has_role(role text) returns boolean`: security definer, `set search_path = ''`, reads `user_roles` for `auth.uid()`.
  - Trigger on `auth.users` insert: creates the profile (display name from signup metadata if present) and grants `consumer`.
  - RLS: profiles select/update own row; `platform_admin` can select all. `user_roles`: select own; no user insert/update/delete (role changes go through the service client in admin routes).
- Regenerate types after the user pushes the migration (tell them to run `npm run db:push` then `npm run db:types`; if types are missing, write the types by hand to match and flag it as a follow-up).

**Done when:** the migration is written with policies and the trigger.

---

### T1.2: Backend: authentication and users module

**Apps:** backend · **Read first:** `engineering/architecture.md` (Authentication, Database access), `engineering/api-conventions.md`

**Do:**
- `modules/auth`: `authenticate` middleware (Bearer token → `supabase.auth.getClaims` → `req.auth = { userId, roles, accessToken }`; 401 on failure), `optionalAuth`, `requireRole(...roles)` (403). Add Express `Request` type augmentation in `src/shared/types`. Each request gets a user-scoped Supabase client (`req.db`).
- `modules/users`: `GET /users/me` (profile + roles), `PATCH /users/me` (`displayName`, `savePrivateEntries`; `preferredLocale` removed by D-019).
- `scripts/grant-role.ts` + npm script `grant-role -- <email> <role>` using the service client, so the user can create the first `platform_admin`.
- Mount routes in `src/routes/index.ts`, separating public and authenticated routers.

**Done when:** the endpoints exist with validation; role guard and ownership rules are in place.

---

### T1.3: Frontend: authentication flows

**Apps:** frontend · **Read first:** `codebase/frontend/CLAUDE.md`, `engineering/architecture.md` (Authentication, Frontend route map), `product/safety-and-content.md` (Voice)

**Do:**
- Install `@supabase/ssr` and `@supabase/supabase-js`. Add `src/lib/supabase/server.ts` and `browser.ts`.
- Request proxy (Next 16's replacement for middleware; check the bundled docs): refresh the session; redirect signed-out users away from `(consumer)` and `professional` routes to `/login?next=…`; redirect signed-in users away from `(auth)` pages.
- `features/auth`: register, login, forgot password, reset password forms (react-hook-form + Zod, messages via next-intl), `/auth/callback` route handler, sign-out action.
- The API client attaches the access token (server: from cookies; client: from the Supabase session).
- `useCurrentUser()` hook (TanStack Query, `GET /users/me`).
- Use generic auth errors ("Email or password is incorrect"); never reveal whether an email exists.

**Done when:** register → confirm email → login → protected page → logout works by design.

---

### T1.4: Admin: authentication and role guard

**Apps:** admin · **Read first:** `codebase/admin/CLAUDE.md`, `engineering/architecture.md` (Authentication)

**Do:**
- `features/auth`: login page, `AuthProvider` (Supabase session), sign out.
- After login, load `GET /users/me`. `RequireRole` route guard allows `platform_admin` or `moderator`; anyone else sees an "Access not allowed" page and is signed out.
- The API client attaches the access token.
- Show the user's name and role in the sidebar footer.

**Done when:** only admin roles can reach admin routes.

---

### T1.5: QA: close M1

Run `/close-milestone`.

**QA, tests to write:**
- backend: `authenticate` (missing, invalid, valid token, with the Supabase call mocked), `requireRole`, `GET/PATCH /users/me` (200, 400, 401)
- pgTAP: a user can't read another user's profile or roles
- frontend: login form validation; proxy redirect logic (unit-test the pure function that decides redirects)
- admin: `RequireRole` blocks a consumer.

**Milestone acceptance:**
- A new user can register, confirm, log in, see a protected placeholder page, and log out.
- The user granted `platform_admin` via `grant-role` can log into admin; a consumer can't.
- Calling `/users/me` without a token returns 401 in the documented error format.
