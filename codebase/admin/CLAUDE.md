# Admin (React 19 + Vite + React Router + Tailwind 4)

Read with the root `CLAUDE.md`. UI rules: `docs/design/design-system.md`.

## Basics

- Internal tool for `platform_admin` and `moderator`. English only (no i18n), desktop-first, usable from 768px.
- Env values come only from `src/config/env.ts` (`VITE_*`). Nothing secret may be in admin env: it ships to the browser.
- Imports use the `@/` alias.
- Every action is enforced by the backend. UI role checks only hide things; they don't protect anything.

## Layout

```
src/
  app/
    routes/             router.tsx (createBrowserRouter), route guards, lazy route definitions
    providers/          AuthProvider, QueryProvider, AppProviders
    App.tsx
  features/<name>/      pages, components, api, schemas (see anatomy)
  components/ui/        shadcn/ui primitives, restyled to tokens
  components/layout/    AdminLayout, sidebar, page header
  components/shared/    DataTable, ConfirmDialog, EmptyState, StatusBadge
  lib/api/              typed API client (same contract as the frontend)
  lib/supabase/         auth client only
  lib/utils/            cn() and helpers
  config/ · hooks/ · stores/ · types/ · constants/ · styles/ · assets/
```

## Feature anatomy

```
features/content/
  pages/                route-level components (lessons-list-page.tsx, lesson-edit-page.tsx)
  components/
  api/                  query keys, fetchers, TanStack Query hooks
  schemas.ts            Zod form schemas
  types.ts
  routes.tsx            this feature's route objects (lazy), imported by app/routes/router.tsx
  index.ts
```

## Rules

- Routes are lazy-loaded per feature.
- Lists use the shared `DataTable` with cursor pagination and filters kept in the URL search params (so links can be shared and refreshes don't lose state).
- Destructive or irreversible actions (delete, suspend, reject, publish) use `ConfirmDialog`. Account deletion requires typing the email.
- Show who did what and when (reviewer, verified by, published at) wherever the data has it.
- Never show private user content (check-in notes, reflections). Admin APIs don't return it; don't build UI that expects it.
- `stores/` is for small client-only UI state. Server state belongs in TanStack Query.
