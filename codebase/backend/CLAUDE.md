# Backend (Express 5 + TypeScript + Supabase)

Read with the root `CLAUDE.md`. API rules: `docs/engineering/api-conventions.md`. Data rules: `docs/engineering/data-and-security.md`.

## Basics

- ESM with `"module": "nodenext"`: relative imports **must** end in `.js` (`import { app } from './app.js'`), even from `.ts` files.
- Express 5: a rejected promise in a handler goes to the error middleware automatically. Don't wrap handlers in try/catch just to call `next(err)`.
- Env comes only from `src/config/env.ts`. Never read `process.env` elsewhere.
- Log with the request logger (`req.log`) or `src/shared/logger`. No `console.*`.

## Layout

```
src/
  app.ts, server.ts      Express app and process entry
  config/                env and app config
  routes/index.ts        mounts module routers under /api/v1 (public and authenticated)
  modules/<name>/        one folder per domain (see anatomy)
  shared/                errors, middlewares, http helpers, logger, types (incl. database.ts), utils, validation
  integrations/          supabase clients; later ai, email, video, payments adapters
  jobs/                  scheduled or background tasks (later)
supabase/
  migrations/            SQL migrations (schema + RLS)
  seeds/                 synthetic demo data, numbered: 01_…, 02_…
  tests/                 pgTAP RLS tests
scripts/                 one-off admin scripts (e.g. grant-role)
tests/                   integration tests and fixtures
```

## Module anatomy

```
modules/bookings/
  bookings.routes.ts       Router: auth guards + validate(schema) + controller handlers
  bookings.controller.ts   HTTP only: read validated input, call the service, send the response
  bookings.service.ts      business rules and state transitions; no Express types
  bookings.repository.ts   Supabase queries; snake_case ↔ camelCase mapping; returns domain types
  bookings.schemas.ts      Zod schemas for params, query, body; response DTO types
  bookings.types.ts        domain types
  index.ts                 public exports: router, and service functions other modules may use
```

- Flow is one-way: routes → controller → service → repository. Controllers never touch the database; repositories never contain business rules.
- Services take a context object, not `req`: `type RequestContext = { userId: string; roles: Role[]; db: UserScopedClient }`.
- Other modules import only from `modules/<name>/index.ts`, and call services, not repositories.
- Repositories map database errors to `AppError`s: unique violation `23505` → `ConflictError`; no rows (`PGRST116`) → `NotFoundError`; RLS denial → `NotFoundError` (don't reveal that the row exists).

## Supabase clients

- `ctx.db` (user-scoped, RLS applies) for anything done on behalf of the user.
- `serviceClient` only inside repository functions named `…AsService`, called from routes guarded by `requireRole`. Write a one-line comment saying why RLS bypass is needed.
- Types come from `src/shared/types/database.ts`. Regenerate with `npm run db:types` after migrations; never edit it by hand except as a flagged stopgap.

## Adding a module (checklist)

1. Create the files from the anatomy above (only the ones needed).
2. Zod schemas for every input; response DTOs in camelCase.
3. Mount the router in `src/routes/index.ts` (public or authenticated router).
4. Audit admin actions through the `audit` module.
5. Record activity events for user actions that count toward the journey.
6. Add the module to the table in `docs/engineering/architecture.md` if it's new.

## Database work

- New migration: `npm run db:new -- <snake_case_name>`, then write SQL. Include RLS enable and policies in the same file.
- `npm run db:push` and `npm run db:types` are run by the user (they need approval); say so in your final message.
- Seeds are synthetic, idempotent (`on conflict do nothing`) and marked demo.
