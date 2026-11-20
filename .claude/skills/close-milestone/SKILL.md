---
name: close-milestone
description: Run QA for the current milestone (tests, lint, type-check, build, browser checks), fix issues, then open the next milestone.
disable-model-invocation: true
---

Close the current milestone from `docs/PROGRESS.md`. All of its tasks except the QA task must be `done`. If not, list the missing tasks and stop.

1. Read the milestone file's **QA** section and its **Milestone acceptance** list.
2. Write the tests listed in the QA section, following `docs/engineering/testing.md`.
3. For each app the milestone touched, run from that app's folder:
   `npm run typecheck`, `npm run lint`, `npm test` (if a test script exists), `npm run build`.
   Fix failures at their root cause. Never silence an error with `any`, `@ts-ignore`, eslint-disable or by deleting a test. Re-run only the command that failed.
4. Browser check: start the needed dev servers and walk through each acceptance flow at 360px and desktop widths, using a browser tool if one is available. If none is available, write the flows as a numbered manual checklist for the user.
5. Stop the dev servers.
6. Update `docs/PROGRESS.md`:
   - mark the QA task and the milestone `done`
   - add a one-line milestone summary to the session log
   - set the next milestone as current and copy its task table in, all tasks `pending`
   - set **Next task**.
7. Commit `chore(qa): close <milestone-id> [<milestone-id>]`, then run `git tag <milestone-id lowercase>-done` (e.g. `m0-done`).
8. Reply in at most 10 lines: results per app, what you fixed, anything that needs the user.
