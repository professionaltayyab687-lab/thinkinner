# M5: Check-ins & My Journey

**Goal:** users can check in on how they're doing in under a minute, get one helpful next step, and see their own journey with no scores.

---

### T5.1: Database: check-ins

**Apps:** backend · **Read first:** `engineering/data-and-security.md` (Data classification)

**Do:**
- Migration `checkins`: `checkins` (`user_id`, `feeling` from a fixed list of neutral words, e.g. `calm` `okay` `tired` `stressed` `anxious` `low` `overwhelmed` `hopeful`; optional `intensity` 1–5; `tags text[]` from a fixed list, e.g. `studies` `family` `sleep` `relationships` `work` `health` `money` `other`; `note` (sensitive, nullable); `created_at`).
- RLS owner-only. Index `(user_id, created_at desc)`.

**Done when:** the migration is written.

---

### T5.2: Backend: check-ins and journey

**Apps:** backend · **Read first:** `engineering/api-conventions.md`

**Do:**
- `modules/checkins`: `POST /me/checkins` (the note is discarded unless `save_private_entries` is on; the response says whether it was saved), `GET /me/checkins?from&to&cursor`, `DELETE /me/checkins/:id`. Record a `checkin_completed` activity event.
- `modules/progress`: `GET /me/journey`: counts for this week and month (lessons completed, exercises practised, check-ins), recent activity (last 10 events with titles), saved private entries count, and up to 3 suggestions from simple, explainable rules (tags → topic lesson or exercise; intents → topic). Put the rules in a pure function with a comment explaining each one.

**Done when:** endpoints exist and the suggestion rules are documented in code.

---

### T5.3: Frontend: check-in flow

**Apps:** frontend · **Read first:** `product/safety-and-content.md`, `design/design-system.md`

**Do:**
- `/check-in`, one question per screen, every step skippable: feeling → intensity → what it's about (tags) → optional note (enabled only if private notes are on; otherwise it explains how to turn them on).
- Confirmation screen: a calm acknowledgement plus **one** suggested next step (from the journey suggestions) and an `UrgentHelpLink`.
- No interpretation of feelings, no scores, no "you seem…" language.

**Done when:** a check-in takes under a minute on mobile.

---

### T5.4: Frontend: My Journey and home update

**Apps:** frontend · **Read first:** `product/overview.md` (Principles), `product/safety-and-content.md` (Voice)

**Do:**
- `/journey`: descriptive summary ("You practised 3 times this week"), recent activity, check-in history (list, delete each), saved private entries (view, delete each), suggestions. Friendly empty states.
- Extend `next-action.ts` on home: continue an unfinished lesson → suggestion from the latest check-in → intent-based fallback.

**Done when:** the journey reflects real activity, and home suggests a sensible next step.

---

### T5.5: QA: close M5

Run `/close-milestone`.

**QA, tests to write:**
- backend: note discarded when opted out; suggestion rules; journey counts by period; checkins owner-only (403/404 for other users' ids)
- pgTAP: checkins owner-only
- frontend: `next-action` priority order; check-in skip paths.

**Milestone acceptance:**
- Check-in → suggestion → exercise → journey shows both activities.
- Deleting a check-in or private entry removes it everywhere.
- No screen shows a score or a diagnosis-like statement.
