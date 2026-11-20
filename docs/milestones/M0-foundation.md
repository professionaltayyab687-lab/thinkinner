# M0: Foundation & tooling

**Goal:** all three apps share tooling, design tokens and a clean core (config, errors, logging, API clients, i18n base) so features can be added without rework.

---

### T0.1: Repository, tooling and scripts

**Apps:** all · **Read first:** `engineering/standards.md` (Scripts, Git)

**Do:**
- If the repo root (this folder) isn't a git repo, run `git init -b main`.
- If the old empty folders `backend/`, `frontend/`, `admin/` exist at the repo root (outside `codebase/`) and contain only `.gitkeep` files, delete them.
- Root: `.editorconfig` (2 spaces, LF, UTF-8, final newline), `.nvmrc` with `22`, `.vscode/extensions.json` recommending ESLint, Prettier, Tailwind CSS IntelliSense and the Oxc extension.
- `codebase/.prettierrc.json` (semi, singleQuote, trailingComma all, printWidth 100) and `codebase/.prettierignore`.
- In each app, install `prettier` (plus `prettier-plugin-tailwindcss` in frontend and admin) and add the scripts `typecheck`, `format`, `lint` (backend: install `oxlint`) and `test` (`vitest run`; install `vitest` as a dev dependency).
- Add `"engines": { "node": ">=22" }` to each `package.json`.
- Add `.env.example` to frontend and admin (backend already has one), listing the variables used so far.

**Done when:** every app has the scripts dev, build, lint, typecheck, format, test. First commit is made.

---

### T0.2: Design tokens and fonts

**Apps:** frontend, admin · **Read first:** `design/design-system.md`

**Do:**
- Replace `src/styles/globals.css` in both apps with the token file from the design system doc.
- frontend: keep Inter through `next/font` as `--font-inter` in the root layout.
- admin: install `@fontsource-variable/inter`, import it in `main.tsx`, set `--font-inter` in `:root`.
- Install `clsx` and `tailwind-merge` in both apps; add `cn()` in `src/lib/utils/cn.ts`.

**Done when:** both apps use only the tokens; `cn()` exists in both.

---

### T0.3: Backend core

**Apps:** backend · **Read first:** `engineering/api-conventions.md`, `engineering/data-and-security.md` (Logging), `codebase/backend/CLAUDE.md`

**Do:**
- Env (`src/config/env.ts`): add `LOG_LEVEL`, `API_PUBLIC_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` (rename the old service-role variable). Fail fast with a readable message. Update `.env.example`.
- Logging (`src/shared/logger`): pino + pino-http with the redact list, a request id per request (accept an incoming `x-request-id` header, or generate one) returned in the `x-request-id` header, `pino-pretty` only in development.
- Errors (`src/shared/errors`): `AppError` base (status, code, message, details) and the subclasses for each code in the API conventions.
- Middlewares (`src/shared/middlewares`): `validate({ params, query, body })` with Zod (parsed values replace the originals), `notFoundHandler`, `errorHandler` (maps AppError and Zod errors; unknown errors become 500 and are logged), global `rateLimit`.
- HTTP helpers (`src/shared/http`): `sendData`, `sendList`, `sendCreated`, `sendNoContent`.
- `app.ts`: helmet, CORS from env, JSON body limit 100kb, request logging, routes, 404, error handler, in that order. `server.ts`: graceful shutdown on SIGINT/SIGTERM.
- `GET /api/v1/health` returns `{ data: { status: "ok", time } }`.

**Done when:** the core is in place and documented by its folder names; no module code yet.

---

### T0.4: Supabase setup and database baseline

**Apps:** backend · **Read first:** `engineering/data-and-security.md` (Database conventions, Migrations), `engineering/architecture.md` (Database access)

**Do:**
- Install the `supabase` CLI as a dev dependency. Add scripts: `db:new` (`supabase migration new`), `db:push` (`supabase db push`), `db:types` (`supabase gen types typescript --linked > src/shared/types/database.ts`).
- Tell the user, in your final message, the exact steps for **them** to run: create a Supabase dev project, `npx supabase login`, `npx supabase link --project-ref <ref>`, and fill in `.env`.
- Migration `baseline`: create the `public.set_updated_at()` trigger function. Revoke default privileges where Supabase allows, so new tables aren't readable before policies exist.
- `src/integrations/supabase`: `createUserClient(accessToken)` (publishable key + `Authorization` header, no session persistence) and `serviceClient` (secret key, server only), both typed with `Database`. Add a short file comment explaining when the service client is allowed.

**Done when:** the migration file exists, the clients compile in principle, and the user has clear instructions. Don't push the migration yourself.

---

### T0.5: Frontend core

**Apps:** frontend · **Read first:** `codebase/frontend/CLAUDE.md`, `engineering/api-conventions.md` (Frontend API client), `design/design-system.md` (Components)

**Do:**
- `src/config/env.ts`: Zod-validated `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- shadcn/ui: run `npx shadcn@latest init`, keeping our `globals.css` tokens (remove any colour variables or `.dark` block it adds). Add `button`, `input`, `label`, `textarea`, `card`, `alert`, `dialog`, `skeleton`. Restyle Button variants to match the design system.
- `src/lib/api`: `apiFetch<T>()` that parses the response envelope and throws `ApiError`, with a token-provider hook-in point (tokens are added in M1).
- `@tanstack/react-query` with `src/providers/query-provider.tsx`; `src/providers/app-providers.tsx` wraps everything.
- i18n base: install `next-intl`, set it up without locale routing (see `decisions.md` D-007) with `en` only for now, messages in `src/i18n/messages/en/*.json` split by feature namespace. Move the existing page text into messages.
- Layout primitives in `src/components/layout`: `Container` (content width + gutters), `PageHeader`.

**Done when:** the placeholder landing page renders through `next-intl`, using tokens and shadcn Button.

---

### T0.6: Admin core

**Apps:** admin · **Read first:** `codebase/admin/CLAUDE.md`, `engineering/api-conventions.md` (Frontend API client), `design/design-system.md` (Components, Navigation)

**Do:**
- `src/config/env.ts`: Zod-validated `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.
- shadcn/ui for Vite: init keeping our tokens; add the same components as the frontend plus `dropdown-menu` and `table`.
- Router: `createBrowserRouter` in `src/app/routes/router.tsx`, with an `AdminLayout` (sidebar on desktop, drawer on tablet), a lazily loaded Dashboard placeholder, a NotFound page and a route error boundary.
- `src/lib/api` (same contract as the frontend client), `QueryProvider`, `AppProviders`.

**Done when:** admin shows the layout with a sidebar and a Dashboard placeholder.

---

### T0.7: QA: close M0

Run `/close-milestone`.

**QA, tests to write:**
- backend: `errorHandler` (AppError, Zod error, unknown error), `validate` middleware, `GET /health` via Supertest
- frontend and admin: `apiFetch` success and error parsing.

**Milestone acceptance:**
- All three apps start with `npm run dev`; `/api/v1/health` returns ok.
- Landing page and admin layout render with brand tokens at 360px and desktop widths.
- typecheck, lint and build pass in all three apps.
