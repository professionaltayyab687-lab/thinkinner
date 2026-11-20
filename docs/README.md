# Docs index

Read only what the current task needs. Each task's **Read first** line names its docs.

| Doc | What it holds | Read when |
|---|---|---|
| `PROGRESS.md` | Current milestone, task status, assumptions, blockers | Start of every session |
| `milestones/M*.md` | Tasks with scope and acceptance criteria | Only the current task's section |
| `product/overview.md` | Vision, users, roles, principles, the core journey | Building any user-facing feature for the first time |
| `product/scope.md` | Increment plan, what's in and out, open founder questions | Planning, or when unsure whether something is in scope |
| `product/safety-and-content.md` | Safety rules, crisis handling, voice and microcopy | Writing any user-facing text, AI, check-ins or help pages |
| `engineering/architecture.md` | Apps, data flow, auth, roles, environments | Cross-app work, auth, new modules |
| `engineering/standards.md` | Coding rules, naming, approved libraries, git | First task in each app; when unsure about a convention |
| `engineering/api-conventions.md` | REST shape, response and error formats, pagination | Any backend endpoint or frontend API call |
| `engineering/data-and-security.md` | Database conventions, RLS, privacy rules, audit | Any migration, table or sensitive data |
| `engineering/testing.md` | What to test and how | Only in `/close-milestone` |
| `design/design-system.md` | Tokens, typography, components, accessibility | Any UI work |
| `decisions.md` | Decision log (why things are the way they are) | Before changing an existing decision |

Each app also has a `CLAUDE.md` with its own conventions: `codebase/backend`, `codebase/frontend`, `codebase/admin`.

## Updating docs

- When a decision changes, update `decisions.md` and the doc it affects in the same commit.
- Keep docs short. Prefer tables and bullet rules over prose.
- New milestones are added as new files. Don't rewrite closed milestones.
