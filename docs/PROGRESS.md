# Progress

**Increment:** 1 (core consumer journey)
**Current milestone:** M0, Foundation & tooling (`milestones/M0-foundation.md`)
**Next task:** T0.3

Status values: `pending` Â· `in progress` Â· `done` Â· `blocked`

## Milestones

| ID | Name | Status |
|---|---|---|
| M0 | Foundation & tooling | in progress |
| M1 | Identity & access | pending |
| M2 | Onboarding, consent & settings | pending |
| M3 | App shell, landing, languages & help | pending |
| M4 | Learn & self-help | pending |
| M5 | Check-ins & My Journey | pending |
| M6 | Professionals & booking requests | pending |

## Current milestone tasks (M0)

| Task | Title | Status |
|---|---|---|
| T0.1 | Repository, tooling and scripts | done |
| T0.2 | Design tokens and fonts | done |
| T0.3 | Backend core | pending |
| T0.4 | Supabase setup and database baseline | pending |
| T0.5 | Frontend core | pending |
| T0.6 | Admin core | pending |
| T0.7 | QA: close M0 | pending |

## In-progress notes

(none)

## Assumptions made (review with the founder or developer)

- T0.1: frontend/admin `.env.example` list the API URL and Supabase URL/anon key the upcoming core tasks will use (no env is read in code yet).
- T0.1: frontend `@types/node` bumped from ^20 to ^22 (vitest peer requirement; matches engines node >=22).
- T0.1: `test` scripts use `vitest run --passWithNoTests` so they succeed until tests exist. Admin `typecheck` is `tsc -b` (its tsconfigs already set noEmit).
- T0.1: frontend/admin have their own `.prettierrc.json` (same options + tailwind plugin) because the plugin must resolve from the app's node_modules.
- T0.2: `cn()` registers the custom token names (text sizes, shadows, containers, easings) with tailwind-merge so `text-h1` is not dropped next to a text colour; update both `cn.ts` files when tokens of those kinds are added.
- T0.2: admin imports `@fontsource-variable/inter/wght.css` (explicit CSS path, so TypeScript resolves it through `vite/client`). Urdu fonts in the frontend are left for the i18n work; their tokens fall back until then.

## Follow-ups / tech debt

- Set `tailwindStylesheet` in frontend/admin Prettier config (the token stylesheet now exists: `src/styles/globals.css`), so class sorting knows custom tokens.

## Waiting on the founder

These block later work, not M0.

- Verified crisis helpline numbers and emergency wording for Pakistan (needed to show numbers in T3.5)
- A named clinical advisor to review lessons, exercises and safety wording before public launch
- Real professionals to onboard (M6 uses demo data until then)
- AI provider and monthly AI budget (Increment 2)
- Moderation owner (blocks community)
- Payment and video provider choice (Increment 2+)
- Logo files (SVG); a text logo is used until then

## Session log (newest first, one line each)

- 2026-11-22: T0.2 done: design tokens in both apps, Inter in admin, `cn()` helper, placeholder pages use token sizes.
- 2026-11-20: T0.1 done: git init, editor/node/prettier config, lint/typecheck/format/test scripts in all apps, removed old root folders.
- 2026-11-20: docs and project instructions set up.
