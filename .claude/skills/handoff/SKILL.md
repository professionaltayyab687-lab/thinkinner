---
name: handoff
description: Save the state of an unfinished task so the next session can continue without re-reading code.
disable-model-invocation: true
---

The session is ending before the current task is finished.

1. In `docs/PROGRESS.md`, set the task to `in progress` and write under **In-progress notes** (at most 10 lines):
   - what is done (files created or changed)
   - what remains, as concrete steps
   - decisions made that the next session must keep.
2. Commit `chore(wip): <task-id> partial [<task-id>]`.
3. Reply with one line confirming the handoff.
