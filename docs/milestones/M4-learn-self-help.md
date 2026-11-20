# M4: Learn & self-help

**Goal:** users can browse topics, read short lessons and practise guided exercises, and their progress is saved. Admins can create, review and publish content.

---

### T4.1: Database: content, exercises, progress, events

**Apps:** backend · **Read first:** `engineering/data-and-security.md`, `product/safety-and-content.md` (Content workflow)

**Do:**
- Migration `content`:
  - `topics` (`slug`, `sort_order`) + `topic_translations` (`topic_id`, `locale`, `name`, `description`).
  - `lessons`: `topic_id`, `slug`, `locale`, `title`, `summary`, `body_md`, `reading_minutes`, `status` (`draft` | `in_review` | `published` | `archived`), `is_demo`, `reviewed_by`, `reviewed_at`, `published_at`, `deleted_at`, timestamps; unique (`slug`, `locale`).
  - `exercises`: `slug`, `locale`, `type` (`breathing` | `grounding` | `reflection` | `thought_record`), `title`, `summary`, `duration_minutes`, `steps jsonb` (validated by the API), the same status, demo and review columns.
  - `lesson_exercises` link table.
  - `lesson_progress` (`user_id`, `lesson_id`, `status` `started` | `completed`, `completed_at`; pk `user_id` + `lesson_id`).
  - `exercise_completions` (`user_id`, `exercise_id`, `completed_at`).
  - `private_entries` (`user_id`, `exercise_id`, `kind` `reflection` | `thought_record`, `content jsonb`, timestamps): **sensitive**.
  - `activity_events` (`user_id`, `type`, `ref_type`, `ref_id`, `created_at`); no free text.
- RLS: published, non-deleted content readable by `anon` and `authenticated`; content writes for `platform_admin`; progress, completions, private entries and events are owner-only.

**Done when:** the migration is written with indexes and policies.

---

### T4.2: Backend: content, exercises and progress APIs

**Apps:** backend · **Read first:** `engineering/api-conventions.md`, `codebase/backend/CLAUDE.md`

**Do:**
- Public: `GET /topics?locale`, `GET /lessons?topic&locale&q&cursor`, `GET /lessons/:slug?locale`, `GET /exercises?type&locale`, `GET /exercises/:slug?locale`. Fall back to English when a translation is missing, and say so in the response (`meta.fallbackLocale`).
- Me: `PUT /me/lessons/:lessonId/progress` (`started` | `completed`), `POST /me/exercises/:exerciseId/completions`, `GET|POST /me/private-entries`, `DELETE /me/private-entries/:id`. Creating a private entry returns 422 `PRIVATE_ENTRIES_DISABLED` if the user hasn't opted in.
- Progress actions record `activity_events` (`lesson_completed`, `exercise_completed`).
- Admin (`platform_admin`): CRUD for lessons and exercises, plus `POST /admin/lessons/:id/submit|publish|archive` (same for exercises). Publishing records the reviewer and writes an audit entry. Validate `steps` per exercise type with Zod.

**Done when:** endpoints exist with validation, the editorial state machine and auditing.

---

### T4.3: Admin: content management

**Apps:** admin · **Read first:** `codebase/admin/CLAUDE.md`, `product/safety-and-content.md` (Content workflow)

**Do:**
- `features/content`: lessons and exercises lists (filters: status, topic, locale, demo), editor forms (markdown body with a preview, metadata, linked exercises; step editor for exercises), status actions with confirmation, and a DEMO toggle.
- Show editorial status prominently; published items show reviewer and date.

**Done when:** an admin can draft, submit, publish and archive a lesson and an exercise.

---

### T4.4: Frontend: Learn

**Apps:** frontend · **Read first:** `design/design-system.md`, `product/safety-and-content.md`

**Do:**
- Install `react-markdown` (no raw HTML).
- `/learn`: topic grid and search. `/learn/[topic]`: lesson list with reading time and completion state. `/learn/lesson/[slug]`: lesson at reading width, a "Mark as complete" action, linked exercises, a DEMO badge when relevant, and a translation-fallback notice.
- Server components fetch public content; user progress is fetched client-side with TanStack Query.

**Done when:** a user can browse, read and complete a lesson in all three languages (with fallback).

---

### T4.5: Frontend: Tools (self-help exercises)

**Apps:** frontend · **Read first:** `product/safety-and-content.md` (Privacy behaviour, Voice), `design/design-system.md` (Motion)

**Do:**
- `/tools` list. `/tools/[slug]` renders by type:
  - **Breathing:** paced visual guide (a static, step-based version when reduced motion is on), duration choice, pause and stop.
  - **Grounding (5-4-3-2-1):** one step per screen.
  - **Reflection:** guided prompts; saving is offered only if private notes are on, otherwise a note explains how to turn it on.
  - **Thought record:** situation, thought, feeling, evidence for/against, balanced thought; same saving rule.
- Every exercise has exit and pause controls, a time estimate, and an `UrgentHelpLink`. Completion is recorded. No streaks.
- Saved entries are listed under My Journey (M5) with a delete action.

**Done when:** all four exercise types work on a 360px screen.

---

### T4.6: Demo content seed

**Apps:** backend · **Read first:** `product/safety-and-content.md` (Content workflow, Voice)

**Do:**
- `supabase/seeds/02_demo_content.sql`: 4 topics (stress, academic pressure, sleep, loneliness) with translations, 2 short lessons per topic in English, 1 lesson in Urdu and in Roman Urdu, and one exercise of each type. Everything `is_demo = true` and `published`.
- Content is general psychoeducation and coping skills only: no diagnosis, no medication, no clinical claims.

**Done when:** after a reset or seed, Learn and Tools show demo content.

---

### T4.7: QA: close M4

Run `/close-milestone`.

**QA, tests to write:**
- backend: editorial state machine (allowed and blocked transitions), private entries rejected when opted out, locale fallback, admin routes reject non-admins
- pgTAP: private entries and progress are owner-only; drafts are invisible to `anon`
- frontend: exercise step navigation; saving disabled when opted out.

**Milestone acceptance:**
- Admin publishes a new lesson and it appears in Learn; archiving hides it.
- A user completes a lesson and each exercise type; completions persist after reload.
- With private notes off, no reflection text is sent to the API.
