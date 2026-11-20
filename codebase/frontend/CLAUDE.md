@AGENTS.md

# Frontend (Next.js 16 App Router + Tailwind 4)

Read with the root `CLAUDE.md`. UI rules: `docs/design/design-system.md`. Wording rules: `docs/product/safety-and-content.md`.

## Basics

- This Next.js version has breaking changes compared with older versions (see `AGENTS.md` above). Before using an API you aren't sure about (proxy/middleware, caching, params, metadata, route handlers), check `node_modules/next/dist/docs/`. Read only the relevant page.
- Server Components by default. Add `'use client'` only on the smallest component that needs state, effects or browser APIs.
- Env values come only from `src/config/env.ts`.
- Imports use the `@/` alias. No deep relative imports (`../../..`).

## Layout

```
src/
  app/                  routing only: page.tsx, layout.tsx, loading.tsx, error.tsx, route handlers
    (marketing)/        public pages
    (auth)/             login, register, password reset, callback
    (consumer)/         signed-in consumer app
    professional/       professional portal (/professional/...)
    institution/        later
  features/<name>/      everything for one feature (see anatomy)
  components/ui/        shadcn/ui primitives, restyled to tokens
  components/layout/    Container, PageHeader, navigation, shells
  components/shared/    cross-feature components (e.g. UrgentHelpLink, EmptyState)
  lib/api/              typed API client (apiFetch, ApiError, server/browser token handling)
  lib/supabase/         Supabase auth clients (server, browser). Auth only, never table queries.
  lib/utils/            cn() and small pure helpers
  i18n/                 next-intl config and messages/<locale>/<namespace>.json
  providers/            QueryProvider, AppProviders
  config/               env.ts, urgent-help.ts, constants
  styles/globals.css    design tokens
```

## Feature anatomy

```
features/learn/
  components/           feature UI (PascalCase exports, kebab-case files)
  api/                  query keys factory, fetchers, TanStack Query hooks (useLessons, useCompleteLesson)
  schemas.ts            Zod schemas (forms, API responses)
  types.ts
  lib/                  pure feature logic (easy to unit test)
  index.ts              public exports
```

- `app/**/page.tsx` stays thin: fetch on the server if needed, then render feature components.
- Features import other features only through their `index.ts`.

## Data

- **Server:** server components call `lib/api` server helpers (the token comes from Supabase cookies).
- **Client:** TanStack Query hooks in `features/<name>/api`. Query keys from a factory (`learnKeys.lesson(slug)`). Mutations invalidate the affected keys. Use optimistic updates only where rollback is simple.
- Never call `fetch` directly in components, and never query Supabase tables.

## Forms

react-hook-form + `zodResolver`. The schema lives in the feature's `schemas.ts`. Show field errors inline, disable submit while pending, keep the user's input on error.

## i18n

- Every user-facing string goes through next-intl: `useTranslations('learn')` / `getTranslations('learn')`.
- One namespace per feature, plus `common`. Keys are camelCase and describe meaning (`emptyState.title`), not position.
- Add every new key to all three locales (`en`, `ur`, `ur-Latn`). Mark non-English additions in `src/i18n/translation-status.md`.
- Use logical spacing (`ms-`, `pe-`, `start-`) so RTL works.

## Styling

Tokens only (see the design system), merged with `cn()`. No inline styles, no arbitrary values, no raw colours. You may edit `components/ui/*` to match the design system; keep their accessibility behaviour.
