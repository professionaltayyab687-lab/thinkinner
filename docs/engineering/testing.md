# Testing

Tests are written and run in `/close-milestone`, not during tasks. Each milestone's **QA** section lists what to cover.

## Tools

| App | Unit / integration | End-to-end |
|---|---|---|
| backend | Vitest + Supertest | n/a |
| frontend | Vitest + Testing Library (jsdom) | Playwright (`tests/e2e`) |
| admin | Vitest + Testing Library (jsdom) | Playwright (`tests/e2e`) |
| database | pgTAP (`backend/supabase/tests`) | n/a |

## What to test

- **Backend services:** business rules and state transitions (e.g. booking lifecycle, consent versioning). Mock the repository layer.
- **Backend routes:** with Supertest against `app`, cover the success case, a validation error, unauthenticated (401) and forbidden (403) for each protected route.
- **Permission-negative tests:** a user can't read or change another user's data; a consumer can't call admin routes; a professional sees only their own requests.
- **RLS:** pgTAP tests for every owner-only table.
- **Frontend:** form validation, important conditional UI (e.g. onboarding gating), and the API client's error handling. Don't test framework behaviour or styling.
- **E2E:** only the milestone's acceptance flows (a happy path each).

## Rules

- Test files sit next to the code (`bookings.service.test.ts`) or under `tests/` for integration and e2e.
- Tests are deterministic: no real network, no shared mutable state, fixed dates via fake timers.
- Never delete or weaken a test to make it pass. Fix the code, or record a follow-up if the test is wrong.
- Coverage isn't a target in itself; critical paths and permission rules must be covered.
