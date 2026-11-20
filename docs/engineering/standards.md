# Engineering standards

Strict rules first, then conventions. App-specific rules live in each app's `CLAUDE.md`.

## TypeScript

- `strict: true` in every app. Don't loosen compiler options to make errors go away.
- No `any`, `@ts-ignore` or `@ts-expect-error` without a linked follow-up in `PROGRESS.md`. Use `unknown` and narrow.
- Derive types from Zod schemas (`z.infer`) instead of writing the same shape twice.
- Prefer `type` for object shapes and unions; `interface` only for extension points.
- Functions that cross module boundaries have explicit parameter and return types.
- No enums in TypeScript; use `as const` objects or string-literal unions.

## Code organisation

- **Feature-first:** code lives with the feature or module that owns it. Shared code goes to `shared/` (backend) or `components/`, `lib/`, `hooks/` (frontends) only when two or more features use it.
- A feature or module exposes a public `index.ts`. Other features import only from it, never from its internals.
- One responsibility per file. Aim for files under ~250 lines; split when they grow.
- No barrel files outside a feature's `index.ts` (they slow builds and hide cycles).
- No dead code, no commented-out code, no `console.log` (use the logger in the backend).

## Naming

| Thing | Convention | Example |
|---|---|---|
| Files and folders | kebab-case | `booking-card.tsx`, `bookings.service.ts` |
| React components | PascalCase, named export | `export function BookingCard` |
| Functions, variables | camelCase | `createBookingRequest` |
| Constants | UPPER_SNAKE_CASE | `MAX_NOTE_LENGTH` |
| Types | PascalCase | `BookingStatus` |
| Zod schemas | camelCase + `Schema` | `createBookingSchema` |
| DB tables and columns | snake_case, plural tables | `booking_requests.created_at` |
| JSON fields in the API | camelCase | `createdAt` |
| API paths | kebab-case, plural nouns | `/api/v1/booking-requests` |
| Env vars | UPPER_SNAKE_CASE | `SUPABASE_URL` |

Default exports only where a framework requires them (Next.js `page.tsx`, `layout.tsx`, etc.).

## Errors and validation

- Validate at the boundary with Zod; inside the app, trust typed data.
- Backend: throw typed `AppError`s (`NotFoundError`, `ForbiddenError`, `ValidationError`, `ConflictError`...). Never send raw database errors to clients.
- Frontend: every async UI has loading, empty, error (with retry) and success states.
- Never swallow errors silently. Either handle them meaningfully or let them propagate.

## Security and privacy

- Follow `data-and-security.md` for anything touching personal data.
- Never trust the client: user id, role and ownership come from the verified token and the database.
- Parameterised queries only (the Supabase client does this; never build SQL strings from input).
- Secrets only in env files that are git-ignored; every variable is documented in `.env.example`.

## Accessibility (WCAG 2.2 AA)

- Semantic HTML first; ARIA only when no native element fits.
- Every input has a visible `<label>`; errors are linked with `aria-describedby`.
- Everything is keyboard-reachable with a visible focus ring; dialogs trap focus and close on Escape.
- Touch targets at least 44×44px. Don't rely on colour alone to convey meaning.
- Respect `prefers-reduced-motion`.

## Comments and docs

- Comment **why**, not what. Use JSDoc on exported service functions and non-obvious utilities.
- If code changes a documented behaviour, update the doc in the same commit.

## Approved dependencies

Anything not listed needs approval first. Install only when a task needs it.

| Area | Packages |
|---|---|
| Backend runtime | `express`, `zod`, `@supabase/supabase-js`, `helmet`, `cors`, `express-rate-limit`, `pino`, `pino-http`, `dotenv` |
| Backend dev | `typescript`, `tsx`, `@types/*`, `vitest`, `supertest`, `pino-pretty`, `oxlint`, `prettier`, `supabase` (CLI) |
| Frontend runtime | `next`, `react`, `react-dom`, `@supabase/ssr`, `@supabase/supabase-js`, `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers`, `zod`, `next-intl`, `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority`, `react-markdown`, shadcn/ui components (Radix primitives they bring in) |
| Admin runtime | `react`, `react-dom`, `react-router`, `@supabase/supabase-js`, `@tanstack/react-query`, `react-hook-form`, `@hookform/resolvers`, `zod`, `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority`, shadcn/ui components, `@fontsource-variable/inter` |
| Frontend/admin dev | `tailwindcss`, `@tailwindcss/vite` (admin), `vitest`, `@testing-library/react`, `@testing-library/user-event`, `jsdom`, `@playwright/test`, `prettier`, `prettier-plugin-tailwindcss`, existing lint tooling |

## Scripts every app must have

`dev`, `build`, `start` (backend/frontend) or `preview` (admin), `lint`, `typecheck`, `format`, `test`.

## Git

- Conventional Commits with the task id: `feat(frontend): add login page [T1.3]`.
- One task, one commit. Use `/handoff` for partial work.
- Never commit generated build output, `.env` files or secrets.
