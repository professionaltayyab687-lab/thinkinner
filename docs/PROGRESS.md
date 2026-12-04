# Progress

**Increment:** 1 (core consumer journey)
**Current milestone:** none (Increment 1 closed with M6; no later milestone is defined yet)
**Next task:** none (plan the next step: auth hardening, then Increment 2)

Status values: `pending` · `in progress` · `done` · `blocked`

## Milestones

| ID | Name | Status |
|---|---|---|
| M0 | Foundation & tooling | done |
| M1 | Identity & access | done |
| M2 | Onboarding, consent & settings | done |
| M3 | App shell, landing & help | done |
| M4 | Learn & self-help | done |
| M5 | Check-ins & My Journey | done |
| M6 | Professionals & booking requests | done |

## Current milestone tasks (M6)

| Task | Title | Status |
|---|---|---|
| T6.1 | Database: professionals, availability, bookings | done |
| T6.2 | Backend: professionals and verification | done |
| T6.3 | Backend: booking requests | done |
| T6.4 | Admin: professionals | done |
| T6.5 | Frontend: directory and booking requests | done |
| T6.6 | Frontend: professional portal | done |
| T6.7 | Demo professionals seed | done |
| T6.8 | QA: close M6 and Increment 1 | done |

## In-progress notes

(none)

## Assumptions made (review with the founder or developer)

- T0.1: frontend/admin `.env.example` list the API URL and Supabase URL/anon key the upcoming core tasks will use (no env is read in code yet).
- T0.1: frontend `@types/node` bumped from ^20 to ^22 (vitest peer requirement; matches engines node >=22).
- T0.1: `test` scripts use `vitest run --passWithNoTests` so they succeed until tests exist. Admin `typecheck` is `tsc -b` (its tsconfigs already set noEmit).
- T0.1: frontend/admin have their own `.prettierrc.json` (same options + tailwind plugin) because the plugin must resolve from the app's node_modules.
- T0.2: `cn()` registers the custom token names (text sizes, shadows, containers, easings) with tailwind-merge so `text-h1` is not dropped next to a text colour; update both `cn.ts` files when tokens of those kinds are added.
- T0.2: admin imports `@fontsource-variable/inter/wght.css` (explicit CSS path, so TypeScript resolves it through `vite/client`). Urdu fonts in the frontend are left for the i18n work; their tokens fall back until then.
- T0.3: `API_PUBLIC_URL` and the three Supabase variables are required (no defaults), so the backend does not start without them.
- T0.3: the request id is set by its own middleware before helmet, so malformed-JSON responses carry one; the rest follows the listed order, with the global rate limit after request logging. Requests that fail JSON parsing, and CORS preflights, get no request log line.
- T0.3: global rate limit is 300 requests per 15 minutes per IP, in memory (per process).
- T0.3: oversized or unreadable bodies return 400 `VALIDATION_ERROR` (the conventions have no 413/415 code). Incoming `x-request-id` is accepted only if it matches `[A-Za-z0-9_-]{1,64}`.
- T0.3: logged errors keep only type, message, stack and code, because database errors carry row values in other fields.
- T0.4: Supabase CLI v3 targets the local database by default and no longer lists `--linked`, so `db:push` and `db:types` use `--remote` (the linked project) instead of the flags in the milestone file.
- T0.4: the baseline revokes default privileges on tables, sequences and functions from `anon`, `authenticated` and `service_role` (and `EXECUTE` from `PUBLIC`); each later migration must grant explicitly (rule added to `engineering/data-and-security.md`).
- T0.5: shadcn init (radix base, `nova` preset, RTL on) was kept only for `components.json` and the components; its colour variables, Geist font and `cn` npm package were removed. `components.json` points `utils` at `@/lib/utils/cn`. `tw-animate-css` (added by shadcn for Dialog animations) is kept and imported in `globals.css`; the `shadcn/tailwind.css` import was dropped, so components use `data-[state=open]:` variants.
- T0.5: Button variants are `primary` (default), `secondary`, `ghost`, `destructive`, `link`; sizes `default` (min 44px) and `icon`. `loading` shows a spinner and keeps the width. Alert variants are status-based: `info`, `success`, `warning`, `error`.
- T0.5: `apiFetch<T>(path, { schema?, token?, ... })` returns `data`; `apiFetchList<T>` returns `{ data, meta }`. Without a `schema` the payload is unchecked. Network failures become `ApiError` `NETWORK_ERROR` (status 0); bad envelopes become `INVALID_RESPONSE`. Tokens: server code passes `token`; the browser registers a provider with `setBrowserTokenProvider` (M1).
- T0.5: `.env.example` renames `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. `env.ts` throws when a value is missing, so `.env.local` must exist before `dev`/`build`.
- T0.5: only `en` messages exist (namespaces `common`, `landing`), per the task; `ur` and `ur-Latn` files and `translation-status.md` come with the languages work. The landing button links to `/register`, which exists from M1.
- T0.4: the Supabase project `thinkinner` (Sydney) is the linked dev project, although the CLI labels its target "production"; the baseline is applied there and `database.ts` is generated from it. Not checked: that `.env` points to the same project.
- T0.6: shadcn `init` was not run; `components.json` was written by hand (same settings as the frontend, `rsc: false`, `rtl: false`) so `globals.css` stays untouched. The frontend ui components were copied (Dialog's close label is plain English); `dropdown-menu` and `table` came from `shadcn add` and were restyled to tokens (`data-[state=open]:` variants, `tw-animate-css` imported in `globals.css`). `.env.example` renames `VITE_SUPABASE_ANON_KEY` to `VITE_SUPABASE_PUBLISHABLE_KEY`; `env.ts` throws at startup when a value is missing.
- T0.6: the sidebar shows from `lg` (1024px); below it a top bar opens the same nav in a Radix Dialog drawer. Nav items live in `components/layout/nav-items.ts`. The route error page shows only a request id or status, never the error message. `RouterProvider` is imported from `react-router` (not `react-router/dom`).
- T0.7: backend tests get fixed env values from `vitest.config.ts` (`test.env`), so no real `.env` is needed. Frontend uses `vitest.config.mts` (ESM); admin tests run through `vite.config.ts`. `apiFetch` tests sit next to the client (`src/lib/api/api-fetch.test.ts`) in both apps.
- T0.7: admin `buttonVariants` moved to `components/ui/button-variants.ts` (oxlint only-export-components); admin `vite.config.ts` uses `import.meta.dirname`.
- T0.7: browser checks: desktop landing, admin dashboard and admin 404 looked right; 360px and the tablet drawer were not checked (the browser window could not be resized; the user will check). The landing hydration warning came from a browser extension attribute (`cz-shortcut-listen`), not app code.
- T1.1: `display_name` is 1–80 characters or null; the signup trigger trims `raw_user_meta_data.display_name`, cuts it to 80 and stores null when empty. Locale is not taken from signup metadata.
- T1.1: users get column-level `update` on `profiles` (display_name, preferred_locale, save_private_entries, onboarding_completed_at, deletion_requested_at); id and timestamps are server-managed. `service_role` gets full table access to both tables; `has_role` is executable by `authenticated` only.
- T1.1: extra indexes: `user_roles(role)`, `user_roles(granted_by)`, partial index on `profiles.deletion_requested_at`.
- T1.2: tokens are verified with one shared `verifierClient` (publishable key) so the JWKS is cached; claims must have a UUID `sub` and `role: authenticated`. A Supabase network failure during verification returns 503, any other failure 401. Roles are read with the user-scoped client (RLS), and unknown role values are dropped.
- T1.2: `optionalAuth` passes requests without an Authorization header, but rejects an invalid token with 401. `getRequestContext(req)` (from `modules/auth`) builds the service context.
- T1.2: the authenticated router applies `authenticate` to everything after the public routes, so an unknown `/api/v1` path without a token gets 401, not 404.
- T1.2: `PATCH /users/me` needs at least one field; `displayName` is trimmed, 1–80 characters, `null` clears it. Response of both endpoints: profile fields (camelCase) plus `roles`.
- T1.2: `grant-role` runs with `tsx`, finds the user by email through the admin API (paginated `listUsers`), and upserts the role with `granted_by` null. DB errors: 23505 → 409, PGRST116/42501 → 404, other → 500 (`shared/errors/db-error.ts`).
- T1.3: the bundled Next docs (`node_modules/next/dist/docs`) could not be read (permission denied), so `src/proxy.ts` follows the Next 16 convention from memory: named `proxy` export plus `config.matcher`. Check it runs in M1 QA.
- T1.3: protected paths are listed by first segment in `config/routes.ts` (consumer routes plus `/professional`); the proxy only checks "signed in". Role checks for `/professional` and the onboarding gate come later. `/reset-password` and `/auth/callback` stay reachable when signed in (the reset link starts a recovery session).
- T1.3: sign-in, sign-up, reset request and password update run in the browser Supabase client; sign-out is a server action (`features/auth/actions.ts`) and the button clears the Query cache first. Email links go to `/auth/callback?next=…` (PKCE `code` or `token_hash` + `type`); a failed link redirects to `/login?error=link`. `next` is checked by `safeNextPath` (same-site paths only).
- T1.3: passwords are 8–72 characters in the forms. Register always shows "check your email" (Supabase returns no error for an existing email); forgot password always shows "if an account exists", except for network and rate-limit errors. `email_not_confirmed` is shown, as it only appears after a correct password.
- T1.3: `/home` is a placeholder protected page (greeting from `useCurrentUser()` plus sign-out) until M3. `auth` messages exist only in `en`, like the other namespaces. The auth layout uses Tailwind's default `max-w-md` for the form column (the design system defines no form width).
- T1.3: the browser token provider is registered at module load in `providers/auth-sync.tsx`; `AuthSync` clears the Query cache on `SIGNED_OUT` and invalidates on `SIGNED_IN`. Server code uses `lib/api/server.ts` (`serverApiFetch`), which is not exported from `lib/api/index.ts`.
- T1.4: admin login is email and password only (no register or forgot password; admins reset through the consumer app). The session is kept in localStorage by `supabase-js` (`lib/supabase/client.ts`, which also registers the API token provider). `AuthProvider` sits inside `QueryProvider` and clears the cache on sign-out, invalidates on sign-in.
- T1.4: `RequireRole` (`app/routes/require-role.tsx`) wraps `AdminLayout`: signed out goes to `/login?next=…`, a 401 from `/users/me` signs out, other errors show a retry card, a user without `platform_admin`/`moderator` goes to `/access-denied`, which signs them out. `/login` and `/access-denied` sit outside the guard. The `me` query key includes the user id.
- T1.4: the sidebar footer shows display name (falls back to email) and the highest admin role (platform admin first). Auth messages are plain English in code (admin has no i18n).

- T1.5: the proxy's redirect decision moved into the pure `decideAuthRedirect()` in `frontend/src/config/routes.ts` so it can be unit-tested; `proxy.ts` only builds the URL and copies cookies.
- T1.5: frontend "login form validation" is tested at the schema level (`loginSchema`, error keys), so the frontend needs no Testing Library yet. Admin got `@testing-library/react` and `jsdom` (approved list) for the `RequireRole` test, which sets `@vitest-environment jsdom` per file.
- T1.5: with `cacheComponents` on, `/login`, `/register` and `/reset-password` failed to prerender (they read `searchParams`/cookies outside Suspense). The title card now renders statically and the form streams in a `<Suspense>` with `AuthFormSkeleton` (Partial Prerender). The build lists the proxy, which confirms the T1.3 `proxy.ts` convention.
- T1.5: browser checks were not run (user's instruction); the user walks the M1 checklist. The pgTAP RLS test was not run: Docker is not installed, so the local Supabase stack is unavailable.
- T1.5: backend tests mock `integrations/supabase/index.js` (getClaims plus a small fake query builder in `tests/fixtures/fake-supabase.ts`). `health.test.ts` now checks 404 on a path outside `/api/v1`, since unknown `/api/v1` paths return 401 without a token (T1.2); the 401 case is in `auth.test.ts`.
- T2.1: `consent_records` and `audit_logs` are append-only, so they have no `updated_at`. `consent_records (key, version)` references `consent_versions` (on delete restrict). Neither table gets update/delete grants, even for `service_role`.
- T2.1: audit entries are inserted only by `service_role` (the audit service uses the service client), so users can't forge entries; `actor_id` is nullable (system actions, `on delete set null`), `target_id` is a nullable uuid, `action` must look like `domain.verb`, `metadata` must be a JSON object.
- T2.1: `consent_versions` is readable by `anon` and `authenticated` without a `published_at` filter. Version 1 `document_path`s are `/legal/terms`, `/legal/privacy`, `/legal/private-entries` (pages don't exist yet); titles and summaries are English-only placeholder copy for the founder to review.
- T2.1: `onboarding_intents` is `text[] not null default '{}'` with a subset check; users get column-level update on it.
- T2.2: `GET /consent/versions` sits on the authenticated router (onboarding runs after sign-up); it returns the latest *published* version per key. `POST /me/consents` returns 201 with the new record; a version other than the latest is 422 `UNPROCESSABLE`. Withdrawing a required consent is allowed and puts the key back in `needsConsent`.
- T2.2: `savePrivateEntries` was removed from `PATCH /users/me`; it changes only through the `private_entries_storage` consent, written by the consent repository (users already depends on consent, so no import cycle). Record insert and flag update are two writes, not one transaction.
- T2.2: new error code `CONSENT_REQUIRED` (422), added to api-conventions. Every profile response (`GET`/`PATCH /users/me`, onboarding, deletion request) carries `onboardingIntents`, `onboardingCompleted` and `needsConsent`.
- T2.2: onboarding accepts an empty `intents` list (skipped question), drops duplicates, and keeps the first `onboardingCompletedAt` when repeated. Deletion request is idempotent: a second call writes no audit entry.
- T2.2: all three admin endpoints need `platform_admin` (RLS shows other profiles and audit logs only to them); `/admin` as a whole needs `platform_admin` or `moderator`. Admins cannot delete their own account, and only accounts with a pending request can be deleted (else 422). Audit entries are written after the action succeeds; list reads are not audited.
- T2.2: `recordAudit` uses the service client also from the user's deletion-request route (audit inserts are service-role only by design, T2.1). Cursors are base64url JSON `{at, id}` keyset positions (`shared/http/cursor.ts`); audit logs newest first, deletion requests oldest first. Deletion requests show user id and display name only (no email).
- T2.3: `/onboarding` lives in its own `(onboarding)` route group (not `(consumer)`), so the gate cannot loop. `(consumer)/layout.tsx` wraps pages in `<Suspense>` + `OnboardingGate` (server, `features/onboarding/server.tsx`, not exported from `index.ts`), which redirects while `onboardingCompleted` is false or `needsConsent` is non-empty. The gate runs when the layout renders on the server (first load, refresh), not on client navigation within the app.
- T2.3: re-consent shows only the privacy step with the required keys in `needsConsent` (the optional private-notes choice is not shown again). Full onboarding records all three keys (optional one granted or not), then calls `POST /users/me/onboarding`. Consents are posted one by one before onboarding; a retry after a partial failure appends duplicate records (history is append-only). `UNPROCESSABLE`/`CONSENT_REQUIRED` show a "terms changed, reload" message.
- T2.3: the language step offers en, ur and ur-Latn and saves the choice to the profile, but the UI stays English (only `en` messages exist); a note says so. Language names are shown in their own script.
- T2.3: consent labels and "why" lines come from i18n (`onboarding.privacy.items.<key>`), not from the DB title/summary; the "read" link uses `documentPath`. Intent and consent message keys use the API values (snake_case) so they map directly.
- T2.3: the urgent help link points to `/urgent-help` (`URGENT_HELP_PATH`), which comes with T3.5; the step also shows the always-on general guidance sentence. Options use native checkboxes/radios (`accent-primary`, whole row clickable) instead of a new shadcn Checkbox.
- T2.3: shared `PROFILE_LOCALES`/`ONBOARDING_INTENTS` moved to `src/constants/profile.ts`; `currentUserSchema` gained `onboardingIntents`, `onboardingCompleted`, `needsConsent`; `CONSENT_REQUIRED` added to frontend `API_ERROR_CODES`.
- T2.4: `/settings` is a client page (`features/settings`) fed by the cached `useCurrentUser()` plus `GET /me/consents`; four cards: Profile (name form, empty clears it), Language (saves on change), Privacy (private-notes checkbox, consent history, link to `PRIVACY_PATH` `/legal/privacy`), Account (sign out, deletion dialog; once requested, a "request received" alert with the date replaces the button; no cancel endpoint exists).
- T2.4: optimistic updates for name, language and private notes (profile cache and consent overview), rolled back on error and invalidated on settle; deletion waits for the server. The private-notes toggle records `private_entries_storage` with the latest version from the overview, so it is disabled until that loads. `ChoiceOption` is now exported from the onboarding `index.ts` for reuse.
- T2.4: dates use next-intl `format.dateTime` (`dateStyle: medium`) with no `timeZone` configured, so next-intl may warn and use the runtime zone; set one (e.g. `Asia/Karachi`) in `i18n/request.ts` if it does.
- T2.5: the typed confirmation needs the account email, so `GET /admin/deletion-requests` now returns `email` (one `auth.admin.getUserById` per row, service client; null when missing). Rows without an email can't be processed in the UI. The match is case-insensitive and trimmed.
- T2.5: the deletion-requests list lives at `/users` ("Users" in the sidebar) and the audit log at `/audit-log`; both nav entries show only to `platform_admin` (`NavItem.roles`), as both endpoints need that role. Moderators reaching the URL see a "no access" error from the 403.
- T2.5: pagination is "First page" / "Next page" with the cursor in the URL (`useCursorParam`); there is no "previous page" (keyset cursors only go forward; browser back works). Audit filters (action, actor id, from/to dates) live in the URL; dates are local calendar days sent as ISO start/end of day. Changing filters drops the cursor.
- T2.5: the audit log shows actor and target as short ids (full id on hover) and metadata as key/value pairs; the API returns no names. A successful deletion invalidates the users and audit queries and shows a success alert linking to the audit log.
- T2.5: shared `DataTable`, `ConfirmDialog` (optional typed confirmation) and `EmptyState` added in `components/shared`; `formatDateTime`/`shortId` in `lib/utils/format.ts` (`en-GB`, local zone).
- T2.6: backend typecheck/build failed because `getRequestContext(req: Request)` rejected handlers typed with parsed queries (`limit: number`); it now takes `Pick<Request, 'auth' | 'db'>`. The tests didn't catch it because vitest doesn't type-check.
- T2.6: frontend got `@testing-library/react` and `jsdom` (approved list, as in admin). `vitest.config.mts` sets fixed `NEXT_PUBLIC_*` test values, so modules that import `config/env` load in tests. The settings privacy toggle is tested through `useSetPrivateEntries` (request body, optimistic update, rollback), not by rendering the section (that would need next-intl set up in tests).
- T2.6: admin has no `@testing-library/jest-dom`, so DOM checks use plain properties (`toHaveProperty('disabled', …)`).
- T2.6: browser checks not run (user's instruction); the M2 checklist is in the close-out message. `consent_audit_rls.test.sql` (pgTAP) was written but not run (no Docker).

- T3.1 (D-019): the platform is English only. The Urdu/Roman Urdu build (commit `908040d`) was removed: `ur`/`ur-Latn` messages, `translation-status.md`, locale cookie and resolver, `changeLocale` action, `LanguageSwitcher`, Radix direction provider, Urdu fonts and CSS (both apps), shadcn `rtl` (now `false`). next-intl stays with `en` messages; `i18n/config.ts` exports `locale = 'en'` and the root layout is static again (no root `<Suspense>`).
- T3.1 (D-019): the onboarding language step and the settings Language section are gone (onboarding is about → intents → privacy). The API no longer accepts or returns `preferredLocale` (`PATCH /users/me` takes only `displayName`; an unknown field alone gives 400); frontend and admin `currentUserSchema` dropped it. Migration `20261129045228_drop_preferred_locale` drops `profiles.preferred_locale` (D-020; its check constraint and column grant go with it). Pushed to the dev project and `database.ts` regenerated on 2026-11-29. `getServerCurrentUser` (cached `GET /users/me`, `features/auth/server.ts`) is kept for the onboarding gate.
- T3.2: the shell (`components/layout/consumer-shell`) renders `<main id="main-content">`, so consumer pages now use a `div` root. It sits outside the onboarding `<Suspense>`, so it is part of the static shell; a not-yet-onboarded user may see the header briefly before the redirect.
- T3.2: desktop top nav shows Home, Learn, Tools, Journey, Professionals, Bookings; Settings and Sign out are in the account menu; an "Urgent help" link is in the header on all sizes. Mobile: bottom nav (Home, Learn, Tools, Journey, More); "More" is a Dialog styled as a bottom sheet (Professionals, Bookings, Settings, Urgent help, Sign out).
- T3.2: `components/ui/dropdown-menu.tsx` written by hand on `radix-ui` (no shadcn CLI run). Sign-out logic moved into `useSignOut()` (auth feature). Shell strings and placeholder copy live in a new `shell` namespace. `EmptyState` added in `components/shared`.
- T3.1 (D-019): older assumptions above that mention the language step, Urdu fonts or `ur`/`ur-Latn` (T0.2, T0.5, T1.1, T2.3, T2.4) describe history, not the current code. Professionals' spoken `languages` (M6) are unaffected.
- T3.3: `/home` is a server component (`features/home/HomeView`) fed by `getServerCurrentUser()` inside the consumer layout's `<Suspense>` (same cached call as `OnboardingGate`), so it renders per request.
- T3.3: `nextAction({ intents })` picks by fixed priority: learn → practise → manage_stress → understand_feelings → find_professional → exploring; no intents gives "explore". Tools for practise/manage_stress, Learn otherwise; `find_professional` points to Learn until the directory (M6). Each suggestion has its own copy in the `home` namespace.
- T3.3: the check-in entry is a non-interactive card ("coming soon") until M5 adds `/check-in`. The urgent help link uses `URGENT_HELP_PATH` directly; T3.5 swaps in `UrgentHelpLink`.
- T3.4: `(marketing)/layout.tsx` adds `PublicHeader` (wordmark, Urgent help, Sign in, Get started from `sm`) and `PublicFooter` (About, Privacy, Terms, Urgent help, emergency sentence); the auth pages keep their own layout. Landing sections live in `features/marketing` (`landing` namespace); about and legal strings in a new `marketing` namespace.
- T3.4: `/privacy` and `/terms` render `src/content/legal/*.md` with `react-markdown` (approved list, now installed) under a "Draft: pending legal review" alert; the file is read in a `'use cache'` function (Cache Components). Draft copy is placeholder for legal review. `consent_versions.document_path` values (`/legal/terms`, `/legal/privacy`, `/legal/private-entries`) redirect (temporary) to `/terms` / `/privacy` in `next.config.ts`; `PRIVACY_PATH` is now `/privacy`, plus `TERMS_PATH`, `ABOUT_PATH`, `REGISTER_PATH`.
- T3.4: root metadata has a title template (`%s · ThinkInner`) and Open Graph defaults; marketing pages set generic titles. Footer copyright has no year (`new Date()` during prerender is flagged by Cache Components). The "Verified professionals" teaser is a static card marked "Coming soon" until M6.
- T3.5: the urgent help route is `/help` (task wording); `URGENT_HELP_PATH` changed from `/urgent-help`, so the existing header, footer, More sheet, landing and onboarding links follow it.
- T3.5: an entry renders only when `verified: true` **and** `verifiedAt` is set; `URGENT_HELP_ENTRIES` stays empty until the founder provides verified numbers. Messages live in a new `urgentHelp` namespace; home now uses the shared `UrgentHelpLink`.
- T3.6: e2e specs are written and wired (`npm run test:e2e`, Playwright config at 360px mobile and desktop) but not run here; browsers need `npx playwright install chromium` once, and the signed-in spec skips unless `E2E_USER_EMAIL`/`E2E_USER_PASSWORD` point to an onboarded test account.
- T4.1: topics have no status and are always public; slugs are lowercase kebab-case. `lesson_exercises` has a `sort_order` and is public only when both sides are published. Lessons and exercises have no delete policy (soft delete via `deleted_at`).
- T4.1: `private_entries` insert policy also requires `profiles.save_private_entries`, so the database refuses storage when opted out; no update policy (entries are not edited). `exercise_id` is nullable (`on delete set null`).
- T4.1: `activity_events.type` allows only `lesson_completed` and `exercise_completed`; M5 widens the check. Admin content writes go through the user-scoped client (platform_admin RLS policies), not the service client.
- T4.2: public catalogue routes (`/topics`, `/topics/:slug`, `/lessons`, `/lessons/:slug`, `/exercises`, `/exercises/:slug`) read with a new shared `anonClient`, so drafts never show even to a signed-in admin. `GET /topics/:slug` added for the topic page. Lessons and exercises list oldest-published first; unknown `?topic` gives 404.
- T4.2: editorial actions: submit (draft→in_review), publish (in_review→published, sets reviewer, reviewed_at, published_at), archive (draft/in_review/published→archived), restore (archived→draft, extra action so archived content can be edited again). Edits only in draft/in_review; soft delete (`DELETE /admin/lessons/:id`) only when not published. Every create, update, action and delete is audited (`lesson.published` etc.). Updates are guarded by the expected status (409 on a concurrent change).
- T4.2: exercise `type` cannot change after creation; steps: breathing = 2–8 phases `{phase, seconds, instruction}`, grounding = 1–10 `{title, instruction, count?}`, reflection = 1–10 `{prompt, hint?}`, thought record = exactly the six fields `situation, thought, feeling, evidenceFor, evidenceAgainst, balancedThought` once each `{field, prompt, hint?}`.
- T4.2: extra `/me` reads for the apps: `GET /me/lesson-progress` (all rows) and `GET /me/exercise-completions` (count and last time per exercise). Completing a lesson is never undone by `started`; `lesson_completed` is recorded once, `exercise_completed` on every completion. Private entries: reflection `{answers:[{prompt, answer}]}`, thought record (six string fields), at least one non-empty answer; a linked exercise must be published and of the matching type. New error code `PRIVATE_ENTRIES_DISABLED` (422); FK violation 23503 now maps to 422.
- T4.3: markdown preview is a small built-in renderer (headings, paragraphs, lists, bold, italic; React text only) because `react-markdown` is approved for the frontend only. The consumer app renders the full markdown.
- T4.3: routes `/content/lessons(/new|/:id)` and `/content/exercises(/new|/:id)`, nav items for platform admins only. Publish, archive and delete use `ConfirmDialog`; submit and restore run directly. Status actions are disabled while the form has unsaved changes. Read-only form (with a note) for published and archived items.
- T4.3: linked exercises are picked from the first 100 admin exercises (any status) by ticking, in tick order. The reviewer shows as a short user id (no user lookup endpoint yet). Shared `StatusBadge` (components/shared) and `NativeSelect` (components/ui) added.
- T4.4: `react-markdown` was already installed (T3.4). Lessons render with `skipHtml` and images dropped (text-only lessons for now). Public content is fetched in server components with no token; progress (`GET /me/lesson-progress`) and completion (`PUT`, optimistic) run client-side with TanStack Query.
- T4.4: search submits `?q=` with `next/form` (works without JavaScript) and lists up to 100 matches; topic pages list up to 100 lessons (no pagination yet). Page titles are generic ("Learn", "Lesson") so a browser tab never shows what someone is reading. Opening a lesson does not record `started`; only completion is shown.
- T4.4: DEMO lessons also show an info alert: "Example content for testing. It has not been reviewed by a professional."
- T4.5: the feature folder is `features/self-help` (existing placeholder) with the `tools` message namespace. Pause hides the content but keeps it mounted, so nothing typed is lost. Breathing Stop returns to the duration choice without recording a completion; the timer finishing records it. The circle grows/shrinks with fixed scale classes and a 1s linear transition (no arbitrary values); reduced motion shows phase name and countdown only.
- T4.5: writing stays in component state and is sent only when private notes are on and the user presses Save (at least one non-empty answer); with notes off a note links to Settings and nothing is sent. Finishing records a completion with no text. Practised count uses the voice guide wording ("You've practised this 3 times"), no streaks. Saved entries in My Journey (list and delete) remain for M5.
- T4.6: seed ids use fixed UUID prefixes (topics `a0…`, exercises `b0…`, lessons `c0…`); `published_at` is `now()` at seeding, so lessons in a topic list in id order. No `01_` seed exists yet; the file keeps the `02_` number from the task.
- T4.7: M4 was done in one session at the user's request (overriding "one task per session"); each task still has its own commit.
- T4.7: the `content` migration was pushed to the dev project and `database.ts` regenerated on 2026-11-30 (with approval); the DEMO seed was loaded into the dev project with `supabase db push --remote --include-seed` (with approval). A smoke read through the services returned 4 topics, 2 stress lessons with a linked exercise, and one exercise per type.
- T4.7: the consumer shell wraps `ConsumerHeader` and `BottomNav` in `<Suspense>` (they read the pathname, which dynamic routes like `/learn/[topic]` only know at request time); the header fallback keeps the wordmark and the Urgent help link.
- T4.7: the ILIKE escape is shared (`shared/utils/ilike.ts`); admin `parseBlocks` and `describedBy` moved to `features/content/lib` (fast-refresh lint); admin forms use `useWatch`. The fake Supabase fixture now supports `is`, `ilike`, `maybeSingle`, `delete`, `upsert` and per-operation results.
- T4.7: pgTAP `content_rls.test.sql` (drafts hidden from anon/consumers, owner-only progress/completions/private entries, opt-in insert rule, admins cannot read private entries) was run on 2026-11-30 against the dev project (Docker is not installed, and `supabase test db --remote` still needs it), through `supabase db query --remote -f`, with each file wrapped so its pgTAP output is collected and the run ends in an exception that aborts the transaction (nothing committed; checked afterwards). Results: content 16/16, identity 9/9, consent/audit 9/9. Two anon assertions now expect 42501 (anon has no grant on private_entries/lesson_progress), and catalogue assertions are limited to the test's own `rls-` rows so they pass on a seeded database. Browser checks were skipped (user preference); manual checklist below.
- T5.1: `checkins` stores `feeling` (8 words) and `tags` (8 values, at most 8) with check constraints, optional `intensity` 1–5 and `note` (1–2000 chars). The insert policy refuses a non-null note unless `profiles.save_private_entries` is on (same DB-level guard as private entries). No update policy (check-ins are not edited). The same migration widens `activity_events` checks to allow `checkin_completed` / ref type `checkin` for T5.2.
- T5.2: `POST /me/checkins` requires `feeling`; `intensity` (1–5), `tags` (unique) and `note` are optional, and an empty note counts as none. The response is the check-in plus `noteSaved` (true only when a note was sent and private notes are on). `GET /me/checkins?from&to` (`from` inclusive, `to` exclusive, newest first, cursor pagination); `DELETE /me/checkins/:id` hard-deletes (404 for other users' ids).
- T5.2: `GET /me/journey` periods follow Pakistan time (UTC+5): the week starts Monday 00:00, the month on the 1st; each period returns `since`, `lessonsCompleted`, `exercisesPractised`, `checkins`. Lessons and exercises are counted from activity events, check-ins from the `checkins` table, so a deleted check-in no longer counts. Recent activity drops events of deleted check-ins (events are append-only) and has `title`/`slug` null for check-ins and removed content.
- T5.2: suggestion rules live in `progress/progress.journey.ts`, in priority order: latest check-in tags (topic's first uncompleted lesson, else the topic; health/other point to an exercise), onboarding intents (topic; `practise` points to an exercise; `find_professional` has no rule yet), then slow breathing as the default. Each suggestion carries `reason` and `basis` so the UI can explain it. Rules point to the demo seed slugs; a slug with no published content is skipped.
- T5.2 (decided with the user): `feeling` is optional so every step can be skipped (migration `checkins_optional_feeling`). A check-in needs at least a feeling, a tag or a note, and intensity needs a feeling (DB checks and Zod refinements). If the note was the only input and private notes are off, nothing is stored: 422 `PRIVATE_ENTRIES_DISABLED`.
- T5.2: `progress` and `checkins` import each other (journey reads check-ins; check-ins record activity). Both uses happen inside functions, so the ESM cycle is safe.
- T5.3: skipping a step clears its answer; skipping the feeling also skips intensity. If nothing is left to store (all skipped, or only a note with private notes off) the confirmation shows without calling the API. The note step always appears; with notes off it explains how to turn them on and links to Settings (leaving loses the draft).
- T5.3: the confirmation shows the first `GET /me/journey` suggestion (fetched fresh after the check-in invalidates the journey), else a link to Tools. The journey query, schema and `suggestionHref` live in `features/journey` for T5.4 to reuse.
- T5.3: the home check-in card now links to `/check-in` (wording updated, no more "coming soon").
- T5.4: nothing set lessons to `started` before, so opening a lesson with no progress now marks it started (`useStartLesson`, once per mount); "unfinished" = the most recently updated `started` lesson that is still published. Home resolves its slug from `GET /lessons?limit=100` (only when a started lesson exists).
- T5.4: home's next step is computed on the server (`features/home/api/next-action-inputs.ts`): unfinished lesson → first journey suggestion with reason `checkin_tag` → intents. Each input falls back to none if its API call fails. Server fetchers live in `features/learn/server.ts` and `features/journey/server.ts`, outside the client-imported indexes.
- T5.4: `/journey` composes three feature parts: `JourneyOverview` (journey: week/month counts in words, only non-zero lines, suggestions with their reason, recent activity), `CheckinHistory` (checkins: feeling with the intensity word, tags, note; delete) and `PrivateEntryList` (self-help: view in a dialog, delete). Lists page 20 at a time with "Show more". Deletes use a shared `ConfirmDeleteButton` and refresh the journey.
- T6.1: `professional_profiles` rows are created only by the admin API (service role); professionals can update their own profile fields but not `verification_status`, `verified_*` or `is_demo` (column grants).
- T6.1: `session_formats` limited to `online` | `in_person`; specialties and languages are free text (max 15 / 10 items). Text length limits added on profile fields.
- T6.1: an `after update of status` trigger on `booking_requests` syncs the slot (confirmed → booked; declined/cancelled → open), so consumer cancellations need no service client. Transition rules stay in the T6.3 service.
- T6.1: professionals can insert/update/delete only `open` or `cancelled` slots; `held`/`booked` change only via `request_booking()` and the trigger. Slot FK from bookings is composite `(slot_id, professional_id)` and `no action`, so slots with booking history can't be deleted.
- T6.1: `request_booking()` raises `P0001` with message `not_authenticated` | `slot_unavailable` | `professional_not_verified` | `self_booking` for the API to map.
- T6.1: verified profiles are fully readable by anon (incl. `verified_by`); the API returns only DTO fields.
- T6.2: the invite body also takes `professionalType` (the column is required and professionals have no grant to set it). No `redirectTo` on the invite: it uses the Supabase Site URL until auth hardening.
- T6.2: inviting an email that already has an account reuses that account (role granted, profile created); a second profile is a 409.
- T6.2: transitions: submit `invited`|`rejected` → `pending` (needs bio, a language and a session format); verify `pending`|`suspended` → `verified`; reject `pending` → `rejected`; suspend `verified` → `suspended`. Optional `notes` go to `credential_reviews` only. Admins can't review their own profile.
- T6.2: profile edits by a verified professional go live without re-review.
- T6.2: directory sorts by profile `created_at`; `specialty`/`language` filters are exact (case-sensitive) array matches; `maxFee` excludes profiles without a fee.
- T6.2: `GET /me/availability?from&to` defaults to now → +60 days (max 92); slots last 15–240 min, up to 180 days ahead, one slot per POST. Deleting an open slot with booking history cancels it instead.
- T6.3: transitions (`bookings.state.ts`): consumer cancel `requested`|`confirmed` → `cancelled_by_user`; professional confirm `requested` → `confirmed`, decline `requested` → `declined` or `confirmed` → `cancelled_by_professional`, complete `confirmed` → `completed`. Confirm/cancel only before the slot starts, complete only after; decline any time. Confirming needs a verified profile. Slot status follows via the T6.1 trigger.
- T6.3: `booking_confirmed` is recorded in the consumer's journey (service client, from the professional's route); new migration extends the activity_events checks (`booking_request` ref type). Booking events are not shown in the journey's recent activity yet.
- T6.3: the professional sees only the consumer's display name and message (no consumer id); the consumer sees the professional's name, title and type even after the profile is no longer verified (both read with the service client on `requireRole` routes).
- T6.3: `request_booking` errors: `slot_unavailable` (or a lost race) → 409, `professional_not_verified` → 404, `self_booking` → 422. Lists are newest request first with an optional `status` filter.
- T6.4: the review page needed history, so the backend gained `GET /admin/professionals/:id` (profile plus up to 100 reviews) and `GET /admin/professionals/pending-count` (platform admin only).
- T6.4: admin routes `/professionals` (status filter in the URL, invite dialog) and `/professionals/:id`; sidebar entry for platform admins with the pending count. Internal notes are optional for all three actions, and each action asks for confirmation. Reviewers show as short user ids. `FormField`/`describedBy` are now exported from the content feature.
- T6.5: `GET /professionals` items gained `nextAvailableAt` (small backend change): the soonest open slot within the 14 days the profile page shows. The availability filter offers 7 or 14 days only.
- T6.5: specialties and languages are fixed lists in `frontend/src/constants/professionals.ts`, used by the filters; T6.6 profile editing and the T6.7 seed must use the same spellings.
- T6.5: fee filter options are up to PKR 3,000 / 5,000 / 8,000 (the API excludes profiles without a fee); the directory shows up to 100 results.
- T6.5: booking times are formatted with the browser's time zone (`useUserTimeZone`); the picked slot is not kept in the URL.
- T6.6: the invite email redirects to the Supabase Site URL (T6.2 sends no `redirectTo`) with the session in the URL fragment; the marketing layout forwards `type=invite` and `otp_expired` fragments to the new `/accept-invite` page, which starts the session and sets the password. The page also accepts a session from `/auth/callback?next=/accept-invite`. The Site URL must be the frontend origin.
- T6.6: `/professional` redirects to `/professional/requests`; the portal has its own header outside the consumer shell and onboarding gate; the account menu shows "Professional portal" to professionals. One profile form with fixed specialty/language lists; "Save and submit" shows while invited or rejected.
- T6.6: slots can be added and are listed up to 90 days ahead, weekly repeat 1–12 weeks, one request per slot (refused ones are counted and reported). Cancelling an already confirmed session is not offered (the API allows it).
- T6.7: demo professionals are inserted straight into `auth.users` (fixed `d0…` ids, `example.com` emails, no password, so nobody can sign in). Slots cover days 1–14 from the seeding date in Pakistan time; running the seed again adds later days. Loaded into the dev project on 2026-12-04 (with approval).
- T6.8: the new database types made the exercise `steps` column non-null, which broke the backend typecheck; `toJson` now returns `NonNullable<Json>`. The fake Supabase fixture gained `in`, `contains` and `neq`.
- T6.8: concurrent requests for one slot are tested with a mocked `request_booking`; the real guard is the row lock and unique index in the database.
- T6.8: browser checks and e2e were not run (user preference; e2e also needs test accounts). `professionals_rls.test.sql` was run afterwards on the dev project (see the session log).

## Follow-ups / tech debt

- T6.8: run `booking-lifecycle.spec.ts` with `E2E_USER_*`, `E2E_PRO_EMAIL`, `E2E_PRO_PASSWORD`, `E2E_PRO_ID`.
- T6.8: no test for `nextAvailableAt`.

- T6.7: requests to demo professionals can't be confirmed (no sign-in); the M6 demo script and e2e need an invited test professional.

- T6.6: a professional signing in again lands on `/home` (onboarding first if not done) and reaches the portal from the account menu; decide whether professionals should go straight to `/professional`.
- T6.6: professionals accept no terms or consents when accepting an invite; add if the founder or legal review requires it.
- T6.6: let professionals cancel a confirmed session in the portal.
- T6.6: check the invite flow with a real email (default Supabase email may only deliver to project team members, D-017).

- T5.4: `shell.placeholders.journey` messages and the `journey` `PlaceholderKey` are no longer used; remove them. `useSavePrivateEntry` could also refresh the journey (`privateEntriesCount`).
- T5.4: next-intl has no `timeZone` configured; dates render in the browser's zone (journey lists are client-only, so no hydration mismatch). Consider setting `Asia/Karachi`.
- T5.4: home resolves an unfinished lesson's slug by listing up to 100 lessons; add slug/title to `GET /me/lesson-progress` if the catalogue grows.
- T5.3: the frontend maps unknown API codes (e.g. `PRIVATE_ENTRIES_DISABLED`) to `INTERNAL_ERROR`; the check-in flow avoids that case, but consider adding domain codes to `API_ERROR_CODES`.
- T5.2: suggestion rules use fixed content slugs (`stress`, `sleep`, `slow-breathing`…). When real content replaces the demo seed, check the slugs or move the mapping to content metadata (e.g. topic tags).
- T5.2: activity events of deleted check-ins stay in `activity_events` (no delete policy). They are hidden in the journey; consider deleting them along with the check-in (policy or trigger) for full removal.
- M4: My Journey (M5) should list saved private entries with a delete action (`GET`/`DELETE /me/private-entries` exist).
- M4: Learn topic pages and search show up to 100 lessons and Tools up to 100 exercises (no pagination UI yet).
- M4: admin shows the reviewer as a short user id; add a name lookup when an admin users list exists.
- M4: manual checklist (360px and desktop): (1) admin creates a lesson, submits, publishes; it appears in Learn; archive hides it; (2) a user completes a lesson and each exercise type, reloads, and sees "Completed" / "You've practised this"; (3) with private notes off, finish a reflection and check the network tab: no `/me/private-entries` request; (4) breathing with reduced motion on shows the countdown, not the circle.

- **Auth hardening, end of Increment 1 (D-017, D-018):** one step after M6, before launch:
  - domain + custom SMTP in Supabase (e.g. Resend); edit the confirm/reset email templates
  - turn *Confirm email* back on; retest register → confirm → login (`RegisterForm` already handles both cases)
  - test forgot/reset password end to end (pages exist since T1.3, untested with real email)
  - "resend confirmation email" on login (`email_not_confirmed`) and after register
  - Google sign-in (Supabase OAuth provider, callback through `/auth/callback`, button on login/register, admin unchanged)
  - redirect allow-list for production URLs; min password length 8 in hosted settings

- Backend: Prettier reports existing files as unformatted ( `app.ts`, `env.ts`, users module, `database.ts`, `health.test.ts`); run `npm run format` in one chore commit.
- Admin `currentUserSchema` doesn't have the T2.2 fields yet (`onboardingIntents`, `onboardingCompleted`, `needsConsent`); add them in T2.5 if admin needs them (extra fields are ignored by Zod).
- `/urgent-help` page linked from onboarding, shell and marketing pages doesn't exist yet (T3.5).
- Audit log: show actor/target names or emails instead of short ids once an admin users lookup exists.
- Consider updating `consent_versions.document_path` to `/privacy` and `/terms` in a later migration and dropping the `/legal/*` redirects (T3.4).
- Legal drafts in `src/content/legal/` need real contact details, providers, dates and legal review before launch (T3.4).
- Run `npx supabase test db` once Docker (local Supabase stack) is available; `supabase/tests/identity_rls.test.sql` and `consent_audit_rls.test.sql` have never run. Consider a CI job for pgTAP.
- Frontend: `/home` is listed as static (○) in the build; it is protected only by the proxy and client-side `useCurrentUser()`. Fine for a placeholder; real consumer pages must fetch per-request data inside Suspense.

- Set `tailwindStylesheet` in frontend/admin Prettier config (the token stylesheet now exists: `src/styles/globals.css`), so class sorting knows custom tokens.
- Backend: add the user id to request logs now that `req.auth` exists (pino-http `customProps`).
- Backend: set Express `trust proxy` when hosting is chosen; behind a proxy the rate limit otherwise sees one IP.
- Backend: `.gitkeep` files in `shared/middlewares`, `shared/validation`, `integrations/supabase` and `supabase/migrations` are no longer needed.
- Backend: integrations should wrap Zod failures on third-party responses; a raw `ZodError` is returned as a 400.
- `.claude/settings.json` asks before `npx supabase db push`, but that rule does not match `npm run db:push`; add a matching rule.
- `db:types` overwrites `database.ts` even when the command fails (shell redirect); restore it with git in that case.
- Frontend: Dialog's close label uses `common.close`, so `components/ui/dialog.tsx` depends on next-intl; keep that in mind if ui components get unit tests.
- `supabase/config.toml` (local stack) has a 6-character password minimum and no email confirmation; review in M1 together with the hosted Auth settings.
- Admin: root `tsconfig.json` has no `paths`, so `shadcn add` writes to a literal `@/` folder; add `compilerOptions.paths` there (or move files after each add). It also adds the `cn` npm package, which must be removed.
- Admin: `src/lib/utils/cn.ts`, `lib/api` and the ui components duplicate the frontend; keep both copies in sync until a shared package is worth it.
- Backend: `tsconfig.json` includes only `src`, so `tests/` is not type-checked (frontend/admin tests are); add a `tsconfig` for tests (or include them with `noEmit` typecheck).
- Admin: `currentUserSchema` is duplicated from the frontend; keep in sync.
- Admin: production bundle main chunk is now ~514 kB (was ~743 kB in M1) (Vite warns above 500 kB); split vendor chunks or lazy-load more when features land.
- Admin: `lib/api/api-fetch.test.ts` duplicates the frontend test; keep in sync with the client.
- Backend: `scripts/` is outside `tsconfig` (`rootDir: src`) and the `lint` script, so `grant-role.ts` is not type-checked or linted; cover it with the tests tsconfig follow-up.
- Supabase Auth settings (hosted): add `http://localhost:3000/auth/callback` (and later prod URLs) to the redirect allow-list and set minimum password length to 8. Email confirmation is off for now (D-017).
- T3.3: `CurrentUserGreeting`, `SignOutButton` (if unused elsewhere) and `auth.greeting` messages are no longer used by home; remove them.
- `URGENT_HELP_PATH` is `/urgent-help` but T3.5 specifies `/help`; align the constant (and onboarding links) in T3.5.
- T6.1: professionals can't see consumer names on their bookings via RLS (profiles are owner-only); T6.3 needs a narrow read (service client or a definer function).
- T6.1: a consumer can't see a professional's profile once it is no longer verified (e.g. suspended with an active booking); decide in T6.3.
- T6.2: admin emails are fetched per row via the auth admin API.
- T6.2: specialty/language values are free text; consider fixed lists (or case-insensitive matching) before the directory filters are built in T6.5.
- T6.3: no reminders/notifications on booking changes yet; journey UI may want to show booking events later.
- T6.5: `PlaceholderPage` and `shell.placeholders` are no longer used by any route; remove them.
- T6.5: home's `find_professional` suggestion still points to Learn and the landing professionals teaser says "Coming soon"; update both.
- T6.5: older date displays use next-intl without a `timeZone`, which likely passes the server's zone to the client; check and reuse `useUserTimeZone`.

## Waiting on the founder

These block later work, not M0.

- Verified crisis helpline numbers and emergency wording for Pakistan (needed to show numbers in T3.5)
- A named clinical advisor to review lessons, exercises and safety wording before public launch
- Real professionals to onboard (M6 uses demo data until then)
- AI provider and monthly AI budget (Increment 2)
- Moderation owner (blocks community)
- Payment and video provider choice (Increment 2+)
- Logo files (SVG); a text logo is used until then
- A domain and email provider for auth emails (confirmation, password reset); see D-017

## Session log (newest first, one line each)
- 2026-12-04: pgTAP `professionals_rls.test.sql` run against the dev project with approval (16/16), rolled back; checked that no test rows were left.
- 2026-12-04: M6 and Increment 1 closed (T6.8): backend (161 tests), frontend (101) and admin (46) pass typecheck, lint, tests and build; added booking and professional permission tests, portal/directory helper tests, review panel test, booking e2e spec, professionals pgTAP and `docs/increment-1-demo.md`; fixed a backend type error; browser checks left to the user.
- 2026-12-04: T6.7 done: `supabase/seeds/03_demo_professionals.sql` (6 verified DEMO professionals, roles, open slots over 14 days); loaded into the dev project.
- 2026-12-04: T6.6 done: `/accept-invite`, professional portal (role gate, status banner, profile and submit, availability with weekly repeat, requests confirm/decline/complete).
- 2026-12-04: T6.5 done: `/professionals` (filters, cards, verified/DEMO badges), `/professionals/[id]` (profile, slots by day, request flow), `/bookings` (status, cancel); `nextAvailableAt` added to the directory API.
- 2026-12-04: T6.4 done: admin `features/professionals` (list by status, invite dialog, review page with verify/reject/suspend, notes and history), sidebar entry with pending count; backend detail and pending-count endpoints.
- 2026-12-03: T6.3 done: `bookings` module (request, my bookings, cancel; professional requests list and confirm/decline/complete via one state machine), booking activity events migration.
- 2026-12-03: T6.2 done: `professionals` module (public directory and profile, own profile/submit/availability, admin invite/list/verify/reject/suspend with credential reviews and audit).
- 2026-12-03: T6.1 done: `professionals` migration (profiles, credential_reviews, availability_slots with no-overlap exclusion, booking_requests with active-slot unique index, `request_booking()`, slot sync trigger, RLS, grants); pushed to the dev project, types regenerated.

- 2026-12-01: pgTAP `checkins_rls.test.sql` run against the dev project (11/11), same rollback-only method as M4; no test rows left behind.
- 2026-12-01: M5 closed (T5.5): backend (129 tests) and frontend (90) pass typecheck, lint, tests and build; added check-in route tests (note discarded when opted out, owner-only list/delete, 401/400/404), journey period and suggestion-rule tests, `checkins_rls` pgTAP, next-action priority and check-in skip-path tests; admin untouched; browser checks left to the user.
- 2026-12-01: T5.4 done: `/journey` (descriptive week/month summary, suggestions, recent activity, check-in history and saved entries with view/delete), lessons marked started on open, home next step: unfinished lesson → check-in suggestion → intents.
- 2026-12-01: T5.3 done: `/check-in` flow (feeling, intensity, topics, note gated by private notes; every step skippable), confirmation with one journey suggestion and urgent help link, `features/journey` query and suggestion links, home card links to the check-in.
- 2026-12-01: T5.2 fix: check-in `feeling` made optional (migration with not-empty and intensity-needs-feeling checks), API validation and service updated to match.
- 2026-12-01: `checkins` and `checkins_optional_feeling` migrations pushed to the dev project by the user; regenerated `database.ts` matches the committed one.
- 2026-12-01: T5.2 done: `checkins` module (create with note opt-in, list by date range, delete, `checkin_completed` event) and `GET /me/journey` (week/month counts in Pakistan time, recent activity with titles, private entries count, up to 3 rule-based suggestions in `progress.journey.ts`).
- 2026-12-01: T5.1 done: `checkins` migration (fixed feelings/tags, optional intensity and sensitive note, owner-only RLS with opt-in guard on notes, `(user_id, created_at desc)` index) and `checkin_completed` activity type.
- 2026-11-30: pgTAP RLS tests run against the dev project (content 16/16, identity 9/9, consent/audit 9/9), all rolled back; fixed two anon assertions and scoped catalogue checks to test rows.
- 2026-11-30: M4 closed (T4.7): backend (108 tests), frontend (77) and admin (40) pass typecheck, lint, tests and build; added editorial state machine, admin-route, private-entry opt-out and progress tests, content pgTAP, step navigation and saving-rule tests; fixed shell Suspense for dynamic routes, an escaping bug in exercise search and lint issues; seed loaded in dev; browser checks left to the user.
- 2026-11-30: T4.6 done: `supabase/seeds/02_demo_content.sql`: 4 topics (stress, academic pressure, sleep habits, loneliness), 8 short lessons, one exercise per type, lesson-exercise links; all `is_demo` and published, fixed ids, idempotent.
- 2026-11-30: T4.5 done: `features/self-help`: `/tools` list (type, time, DEMO, practised count) and `/tools/[slug]` runner with breathing (duration choice, paced circle or reduced-motion countdown, pause, stop), grounding (one step per screen), reflection and thought record (save only with private notes on), exit/pause controls, urgent help link; completion recorded; `tools` namespace.
- 2026-11-30: T4.4 done: `features/learn`: `/learn` (topic grid and title search), `/learn/[topic]` (lessons with reading time and completion), `/learn/lesson/[slug]` (markdown at reading width, Mark as complete, linked exercises, DEMO badge); `learn` namespace; shared `DemoBadge`.
- 2026-11-30: T4.3 done: admin `features/content`: lessons and exercises lists (status, topic/type, demo, title filters in the URL), editors with markdown preview, linked exercises and per-type step editor, editorial actions with confirmation, DEMO toggle, reviewer and dates; nav entries.
- 2026-11-30: T4.2 done: content (topics, lessons, editorial state machine), exercises (per-type step schemas) and progress (lesson progress, completions, private entries, activity events) modules; public, `/me` and `/admin` routes; migration pushed and types regenerated.
- 2026-11-30: T4.1 done: `content` migration (topics, lessons, exercises, lesson_exercises, lesson_progress, exercise_completions, private_entries, activity_events; RLS, grants); not pushed yet.
- 2026-11-29: M3 closed (T3.6): backend (64 tests), frontend (64) and admin (34) pass typecheck, lint, tests and build; added urgent-help filter test, Playwright config and e2e specs (landing → help; signed-in mobile nav, needs `E2E_USER_EMAIL`/`E2E_USER_PASSWORD`); fixed missing `'use client'` in `useSignOut` that broke the build; e2e run and browser checks left to the user.
- 2026-11-29: T3.5 done: `config/urgent-help.ts` (typed entries, empty, `verifiedUrgentHelpEntries` filter), public `/help` with general emergency guidance and verified-only helplines, shared `UrgentHelpLink` (used on home), route moved to `/help`.
- 2026-11-29: T3.4 done: public header and footer, landing (hero, how it works, is/isn't, privacy, professionals teaser, final CTA), `/about`, draft `/privacy` and `/terms` from markdown, title template and Open Graph, `/legal/*` redirects.
- 2026-11-29: T3.3 done: home with greeting, one intent-based next action (`features/home/lib/next-action.ts`), check-in entry card and urgent help link.
- 2026-11-29: T3.2 done: consumer shell (header with wordmark, urgent help link and account menu; desktop top nav; mobile bottom nav with More sheet; skip link), placeholder pages for Learn, Tools, Journey, Professionals, Bookings with empty states.
- 2026-11-29: D-020: migration `drop_preferred_locale` drops `profiles.preferred_locale`; pushed to the dev project, types regenerated.
- 2026-11-29: D-019 English only: removed Urdu/Roman Urdu messages, locale switching, RTL and Urdu fonts (frontend, admin), the onboarding language step and settings Language section, and `preferredLocale` from the API; docs (decisions, architecture, design system, M1–M4, product) updated. DB column kept.
- 2026-11-29: T3.1 done: `ur` and `ur-Latn` drafts for all namespaces, locale resolution (profile → cookie → en), `<html lang dir>`, Urdu fonts for `ur` only, `LanguageSwitcher` and `changeLocale` action; settings/onboarding switch language live.
- 2026-11-27: M2 closed (T2.6): backend (64 tests), frontend (58) and admin (34) pass typecheck, lint, tests and build; added consent/onboarding/deletion/admin/audit tests, consent and audit pgTAP, onboarding gating and privacy-toggle tests; fixed `getRequestContext` typing; pgTAP and browser checks left to the user.
- 2026-11-27: T2.5 done: admin `/users` deletion requests with typed-email "process deletion" dialog, `/audit-log` with URL filters and cursor pagination, shared DataTable/ConfirmDialog/EmptyState, platform-admin nav entries; backend list now returns email.
- 2026-11-26: T2.4 done: `/settings` with profile, language, privacy (private notes toggle, consent history) and account (sign out, deletion request dialog) sections; optimistic updates with rollback.
- 2026-11-26: T2.3 done: `/onboarding` flow (about, language, intents, privacy; re-consent shows privacy only), onboarding gate in the `(consumer)` layout, `onboarding` messages.
- 2026-11-26: T2.2 done: audit module (`recordAudit`, `GET /admin/audit-logs`), consent module (versions, own consents, record), onboarding, deletion request, admin deletion-requests list and audited account delete; cursor pagination helper.
- 2026-11-26: T2.1 done: `consent_and_audit` migration (consent_versions with v1 reference rows, consent_records, audit_logs, profiles.onboarding_intents, RLS, grants); not pushed yet.
- 2026-11-25: M1 closed (T1.5): backend (32 tests), frontend (45) and admin (24) pass typecheck, lint, tests and build; fixed auth pages prerender under Cache Components; pgTAP and browser checks left to the user.
- 2026-11-25: T1.4 done: admin Supabase auth client, `AuthProvider`, login and access-not-allowed pages, `RequireRole` guard on the admin layout, token in API client, sidebar footer with name, role and sign out.
- 2026-11-25: T1.3 done: Supabase server/browser clients, request proxy, auth pages (login, register, forgot/reset password), `/auth/callback`, sign-out action, token in API client, `useCurrentUser()`, placeholder `/home`.
- 2026-11-25: T1.2 done: auth module (`authenticate`, `optionalAuth`, `requireRole`, `req.auth`/`req.db`), users module (`GET`/`PATCH /users/me`), `grant-role` script, public/authenticated routers.
- 2026-11-25: T1.1 done: `identity` migration (profiles, user_roles, has_role, signup trigger, RLS, grants); pushed to the dev project; generated types match.
- 2026-11-24: M0 closed (T0.7): backend, frontend and admin pass typecheck, lint, tests and build; tests for errorHandler, validate, health and apiFetch added.
- 2026-11-24: T0.6 done: admin env, shadcn components (plus dropdown-menu, table), API client, Query providers, router with AdminLayout (sidebar/drawer), lazy Dashboard, NotFound and error boundary.
- 2026-11-24: T0.5 done: frontend env, shadcn components restyled to tokens, API client, Query and next-intl providers, Container/PageHeader, landing page through i18n.
- 2026-11-22: T0.4 done: Supabase CLI and db scripts, typed user and service clients, baseline migration applied to the dev project, types generated.
- 2026-11-22: T0.3 done: backend env, logging, errors, middlewares, HTTP helpers, health endpoint and graceful shutdown.
- 2026-11-22: T0.2 done: design tokens in both apps, Inter in admin, `cn()` helper, placeholder pages use token sizes.
- 2026-11-20: T0.1 done: git init, editor/node/prettier config, lint/typecheck/format/test scripts in all apps, removed old root folders.
- 2026-11-20: docs and project instructions set up.
