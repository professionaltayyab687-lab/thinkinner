# ThinkInner — project instructions

ThinkInner is a Pakistan-first digital wellbeing platform. It connects self-understanding, guided self-help, verified professional support and (later) a safety-bounded AI guide in one journey. Ivoro builds it for the founder. We build in **increments**; requirements are still evolving, so docs grow with each increment.

## Repository map

- `codebase/backend`: Express 5 + TypeScript API, Supabase (Postgres + Auth). Has its own `CLAUDE.md`.
- `codebase/frontend`: Next.js 16 App Router (consumer app, marketing pages, professional portal). Has its own `CLAUDE.md`.
- `codebase/admin`: React 19 + Vite admin and governance app. Has its own `CLAUDE.md`.
- `docs/`: product, engineering and design docs, milestones, progress. Index: `docs/README.md`.
- PDFs and `founder-questions.md` in this folder are raw source material. Do not open them; `docs/` holds everything needed.

## Session protocol (saves usage; follow strictly)

1. **Start:** read `docs/PROGRESS.md`, then only the current task's section in its milestone file. Open other docs only when the task's **Read first** lists them or a question comes up that they answer.
2. **One task per session.** Never start the next task in the same session.
3. **Targeted reading:** use Glob/Grep to locate code; read only the files you need, once. No folder-wide scans, no re-reading files already read this session.
4. **No verification runs during tasks:** do not run build, lint, tests, type-check, dev servers or browser checks. They run only in `/close-milestone`. Allowed during tasks: installing packages the task names or from the approved list, and CLIs/generators the task names (e.g. `npx shadcn@latest add`, `npx supabase migration new`).
5. **Short output:** no code dumps, no restating plans after doing them. Finish with at most 8 lines: what changed, assumptions made, what the user should look at.
6. **End of task:** update `docs/PROGRESS.md`, commit (see Git), stop.

## When something is unclear

Requirements are intentionally incomplete. Choose the simplest option consistent with the docs, record it under **Assumptions** in `docs/PROGRESS.md`, and continue. Stop and ask only when a choice is hard to reverse: a schema others will depend on, the auth or security model, a dependency outside the approved list, or deleting data or files.

## Non-negotiable engineering rules

Details: `docs/engineering/standards.md`.

- TypeScript strict everywhere. No `any`, no `@ts-ignore`, no non-null `!` without a comment explaining why. Use `unknown` + narrowing.
- Validate every external input with Zod at the boundary: request body/query/params, env vars, third-party responses.
- Frontends never query database tables. All data goes through the Express API (`/api/v1`). The Supabase client in frontends is used for **Auth only**.
- Authorization is enforced on the server (Express middleware + Postgres RLS), never only in the UI.
- Every new table enables RLS and defines its policies in the same migration.
- Never log, return or send to third parties sensitive content (check-in notes, reflections, chats, health data, tokens) unless the task explicitly requires it.
- No secrets in client code. Only `NEXT_PUBLIC_*` / `VITE_*` public values reach browsers.
- No hard-coded user-facing strings in the frontend; use i18n messages. The admin app is English-only.
- Styling uses design tokens only (`docs/design/design-system.md`). No raw hex values, no arbitrary Tailwind values like `p-[13px]`.
- Use only dependencies from the approved list in `docs/engineering/standards.md`. Ask before adding anything else.
- User-facing wording follows `docs/product/safety-and-content.md`: no diagnosis, cure, outcome or 24/7 claims.

## Git

- The repo root is this folder. Work on `main` for now.
- One commit per task, Conventional Commits with the task id, e.g. `feat(backend): add auth middleware [T1.2]`. Types: feat, fix, refactor, chore, docs, test, style.
- Never commit `.env` files, keys or `node_modules`. Never force-push or rewrite history.

## Commands

- `/next-task [task-id]`: implement the next pending task (or the given one).
- `/close-milestone`: QA for the current milestone (tests, lint, types, build, browser checks), then move to the next milestone.
- `/handoff`: save state when stopping in the middle of a task.

## Local ports

frontend 3000 · admin 5173 · backend 4000
