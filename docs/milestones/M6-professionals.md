# M6: Professionals & booking requests

**Goal:** admins invite and verify professionals; users find verified professionals by what matters to them and send a booking request; professionals manage their profile, availability and requests. No payments or video yet (`decisions.md` D-014, D-015).

---

### T6.1: Database: professionals, availability, bookings

**Apps:** backend · **Read first:** `engineering/data-and-security.md`

**Do:**
- Migration `professionals` (enable `btree_gist`):
  - `professional_profiles`: `user_id` (pk), `display_name`, `title`, `professional_type` (`clinical_psychologist` | `counsellor` | `psychiatrist`), `bio`, `approach`, `specialties text[]`, `languages text[]`, `gender` (`female` | `male` | `unspecified`), `session_formats text[]`, `fee_pkr int null`, `session_minutes int default 50`, `cancellation_policy`, `city`, `verification_status` (`invited` | `pending` | `verified` | `rejected` | `suspended`), `verified_at`, `verified_by`, `is_demo`, timestamps.
  - `credential_reviews` (`professional_id`, `reviewer_id`, `decision`, `internal_notes`, `created_at`): admin-only.
  - `availability_slots` (`professional_id`, `starts_at`, `ends_at`, `status` `open` | `held` | `booked` | `cancelled`) with an exclusion constraint preventing overlapping slots per professional.
  - `booking_requests` (`consumer_id`, `professional_id`, `slot_id`, `status` `requested` | `confirmed` | `declined` | `cancelled_by_user` | `cancelled_by_professional` | `completed`, `message` (personal, nullable, 500 characters), `decided_at`, timestamps); partial unique index on `slot_id` where status is `requested` or `confirmed`.
  - `request_booking(slot_id uuid, message text)`: a security definer function that atomically checks the slot is open, the professional is verified and it isn't self-booking, then inserts the request and sets the slot to `held`.
- RLS: verified profiles and their open future slots are public; professionals manage their own profile and slots; bookings visible to the consumer and the professional involved; admins read all.

**Done when:** the migration is written with the constraint, index, function and policies.

---

### T6.2: Backend: professionals and verification

**Apps:** backend · **Read first:** `engineering/api-conventions.md`, `engineering/architecture.md` (Database access)

**Do:**
- Public: `GET /professionals` (filters: `type`, `specialty`, `language`, `gender`, `maxFee`, `availableWithinDays`; verified only), `GET /professionals/:id` (profile + open slots for the next 14 days).
- Professional: `GET|PATCH /me/professional-profile`, `POST /me/professional-profile/submit` (`invited` → `pending`), `GET|POST /me/availability`, `DELETE /me/availability/:id` (only `open` slots).
- Admin: `POST /admin/professionals/invite` (`email`, `displayName`; service client `auth.admin.inviteUserByEmail`, grants the `professional` role, creates an `invited` profile), `GET /admin/professionals?status`, `POST /admin/professionals/:id/verify|reject|suspend` (with a `credential_reviews` row and an audit entry).

**Done when:** endpoints exist; only `verified` profiles are ever public.

---

### T6.3: Backend: booking requests

**Apps:** backend · **Read first:** `engineering/api-conventions.md`

**Do:**
- `POST /booking-requests` (calls `request_booking`; 409 if the slot was just taken), `GET /me/bookings`, `POST /booking-requests/:id/cancel` (consumer).
- Professional: `GET /me/professional/requests?status`, `POST /booking-requests/:id/confirm|decline|complete`.
- One state-machine module defines allowed transitions and updates slot status (declined or cancelled → slot `open`; confirmed → `booked`).
- Record activity events (`booking_requested`, `booking_confirmed`). Never expose consumer details beyond display name and message to the professional.

**Done when:** the lifecycle works by design, with ownership checks on every action.

---

### T6.4: Admin: professionals

**Apps:** admin · **Read first:** `codebase/admin/CLAUDE.md`

**Do:**
- `features/professionals`: list by status, an invite form, and a review page (profile details, verify / reject / suspend with internal notes, review history).
- Sidebar entry: Professionals (with a pending count).

**Done when:** an admin can invite, review and verify a professional.

---

### T6.5: Frontend: directory and booking requests

**Apps:** frontend · **Read first:** `design/design-system.md` (Cards: professional), `product/safety-and-content.md`

**Do:**
- `/professionals`: filters (type, specialty, language, gender preference incl. female-only, fee, availability), cards with verified badge, type, languages, fee (or "Fee on request") and next availability; a DEMO badge when relevant.
- `/professionals/[id]`: full profile, cancellation policy, slots grouped by day.
- Request flow: choose slot → review (date and time in the user's timezone, fee, "No payment is taken now. [Name] will confirm or decline your request.") → optional message with a privacy note → submit → confirmation.
- `/bookings`: the user's requests with status and a cancel action.

**Done when:** a user can find a professional and send, view and cancel a request.

---

### T6.6: Frontend: professional portal

**Apps:** frontend · **Read first:** `engineering/architecture.md` (Frontend route map)

**Do:**
- Invite acceptance: the Supabase invite link → set password → `/professional/profile` setup form → submit for verification. A banner shows the verification status.
- `/professional/availability`: add slots (date, start time, duration; quick repeat for the same weekday over N weeks), list upcoming, remove open ones.
- `/professional/requests`: pending requests (confirm / decline), upcoming confirmed sessions, mark completed.
- Professional pages use a simple layout with a link back to the consumer app if they also hold the consumer role.

**Done when:** an invited professional can go from invite to receiving and confirming a request.

---

### T6.7: Demo professionals seed

**Apps:** backend

**Do:**
- `supabase/seeds/03_demo_professionals.sql`: 6 demo professionals (mixed types, genders and languages, Lahore and online), `verified` and `is_demo = true`, with open slots over the next 14 days. Use obviously fictional names and the `example.com` domain for any email.

**Done when:** the directory shows demo professionals after seeding.

---

### T6.8: QA: close M6 and Increment 1

Run `/close-milestone`.

**QA, tests to write:**
- backend: booking state machine; concurrent request on the same slot → one 409; a professional can't act on another's request; unverified profiles never listed; invite requires `platform_admin`
- pgTAP: bookings visible only to the two parties and admins
- e2e: user requests a slot → professional confirms → user sees it confirmed.

**Milestone acceptance:**
- The full Increment 1 journey works end to end: register → onboarding → home → lesson → exercise → check-in → journey → professional → booking request → professional confirms.
- Write `docs/increment-1-demo.md`: a 10-step demo script for the founder review, plus a known-limitations list.
