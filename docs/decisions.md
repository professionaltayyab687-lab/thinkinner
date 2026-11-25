# Decision log

Short records of decisions and why. To change one, add a new entry that supersedes it; don't edit history.

| ID | Date | Decision | Why | Revisit when |
|---|---|---|---|---|
| D-001 | 2026-11-18 | Three apps in `codebase/`: `backend` (Express 5 + TS), `frontend` (Next.js 16), `admin` (React + Vite). Separate npm packages, no monorepo tooling yet. | Matches the proposal and keeps each app simple. | Shared code duplication becomes painful (likely shared types/tokens). |
| D-002 | 2026-11-20 | All data access goes through the Express API. Frontends use Supabase only for Auth. | One place for authorization, validation and audit; easier to secure. | Never, without a security review. |
| D-003 | 2026-11-20 | Supabase Auth (email + password). Backend verifies JWTs and loads roles from `user_roles`. | Managed auth with secure sessions; less custom code to get wrong. | Adding Google sign-in or phone OTP. |
| D-004 | 2026-11-20 | Backend uses a per-request user-scoped Supabase client (RLS applies); the service-role client is allowed only in `*AsService` repository functions behind role checks. | Defence in depth: a bug in Express can't leak other users' data. | n/a |
| D-005 | 2026-11-20 | Feature-first folder structure in all apps; modular monolith backend. | Scales by feature; easy for Claude Code to find code. | n/a |
| D-006 | 2026-11-20 | Develop against a hosted Supabase **dev** project; migrations via Supabase CLI. Local Docker stack optional. | Docker on Windows is heavy; hosted dev is simpler. | When CI or multiple developers need isolated databases. |
| D-007 | 2026-11-20 | Locale isn't in the URL in Increment 1 (preference, then cookie, then `en`). Locales `en`, `ur`, `ur-Latn`. | Simpler routing; the app is mostly behind login. | When marketing pages need SEO in Urdu. |
| D-008 | 2026-11-20 | Light theme only; dark mode deferred. | The brand dark palette is incomplete (contrast failures). | Brand guide v1.1 with a complete dark palette. |
| D-009 | 2026-11-20 | Urdu script: Noto Nastaliq Urdu for reading content, Noto Naskh Arabic for UI controls. | Nastaliq is tall and heavy for buttons and inputs. | User testing with Urdu readers. |
| D-010 | 2026-11-20 | Token names follow shadcn/ui conventions; `muted-foreground` is `#52616B`, not the brand's `#687780`. | shadcn components work without restyling; `#687780` fails contrast on warm paper. | Brand guide update. |
| D-011 | 2026-11-20 | British English spelling in UI copy; American spelling in code identifiers. | Matches Pakistani usage; libraries use US spelling. | n/a |
| D-012 | 2026-11-20 | Tests, lint, type-check, builds and browser checks run at milestone close, not per task. | Saves Claude Code usage. | If milestones regularly end with many errors, add type-check per task. |
| D-013 | 2026-11-20 | Status columns are `text` + `check` constraints, not Postgres enums. | Easier to change as requirements evolve. | n/a |
| D-014 | 2026-11-20 | Professionals are invite-only in Increment 1: an admin invites them, they complete a profile, an admin verifies it. | No real professionals yet; keeps verification controlled. | Founder decides on open applications. |
| D-015 | 2026-11-20 | Bookings are **requests** in Increment 1 (no payment, no video). The professional confirms or declines. | Payment and video providers aren't chosen yet. | Increment 2. |
| D-016 | 2026-11-20 | Private text (check-in notes, reflections, thought records) is saved only if the user opts in. | Data minimisation; the proposal requires authorised storage only. | n/a |
| D-017 | 2026-11-25 | Email confirmation is **off** in the hosted dev Supabase project: every sign-up is confirmed and signed in at once. No custom SMTP yet. Auth emails (confirmation, password reset) are handled at the end of Increment 1. | No domain yet; Supabase's default sender only mails org team members, so test sign-ups got no email. | Before launch, once the founder has a domain and email provider: set up custom SMTP, turn confirmation on, retest register and reset. |
| D-018 | 2026-11-25 | All remaining auth work moves to the **end of Increment 1**, as one auth hardening step: auth emails and custom SMTP (D-017), email confirmation, working forgot/reset password emails, resending confirmation or OTP emails, and Google sign-in (new scope; extends D-003). The existing forgot/reset password pages stay in the code but aren't tested until then. Feature milestones M2–M6 come first. | Keep the focus on the product features that come after sign-in; auth emails need a domain the founder hasn't chosen yet. | When M6 is done, or earlier if the founder needs real testers to sign up. |
