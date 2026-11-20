---
name: next-task
description: Implement the next pending task from docs/PROGRESS.md (or the task id given), then update progress and commit.
argument-hint: [task-id]
disable-model-invocation: true
---

Implement exactly one task.

1. Read `docs/PROGRESS.md`. Task = `$ARGUMENTS` if given, otherwise the first `pending` or `in progress` task in the current milestone. If the task is `blocked`, say why in one line and stop.
2. In the milestone file, read **only that task's section**. Then read the docs in its **Read first** line, and the `CLAUDE.md` of each app the task touches.
3. If the task has notes under "In-progress notes" in `docs/PROGRESS.md`, continue from them.
4. If the task touches more than about 6 files, write a plan of at most 8 bullets, then carry it out without waiting. Wait for approval only for hard-to-reverse choices (see "When something is unclear" in the root `CLAUDE.md`).
5. Implement it following the standards. Stay inside the task's scope; note anything extra you notice under **Follow-ups** instead of doing it.
6. Do not run build, lint, tests, type-check, dev servers or browser checks.
7. Update `docs/PROGRESS.md`:
   - set the task to `done` (or `blocked`, with the reason)
   - add any assumptions and follow-ups
   - add one line to the session log
   - set **Next task**.
8. Commit: `git add -A` then `git commit -m "<type>(<scope>): <summary> [<task-id>]"`.
9. Reply in at most 8 lines: files changed (grouped), assumptions, anything the user must do (e.g. add env values, run a migration). Then stop.
