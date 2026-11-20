# M2: Onboarding, consent & settings

**Goal:** first-time users understand what ThinkInner is, choose a language, say what brings them here, and give versioned consent. They can manage preferences and privacy and request account deletion. Admin actions are audited.

---

### T2.1: Database: consent, audit, onboarding fields

**Apps:** backend · **Read first:** `engineering/data-and-security.md` (Consent, Audit log, Account deletion)

**Do:**
- Migration `consent_and_audit`:
  - `consent_versions`: `key` (`terms` | `privacy` | `private_entries_storage`), `version` (int), `title`, `summary`, `document_path`, `required` (bool), `published_at`; unique (`key`, `version`).
  - `consent_records`: append-only (`user_id`, `key`, `version`, `granted`, `created_at`).
  - `audit_logs`: as described in the data doc, append-only.
  - Add `profiles.onboarding_intents text[]` with allowed values: `understand_feelings`, `manage_stress`, `learn`, `practise`, `find_professional`, `exploring`.
  - RLS: versions readable by everyone; consent records insert/select own; audit logs select for `platform_admin` only, no update/delete.
- Insert version 1 of each consent key in the same migration (`terms` and `privacy` required; `private_entries_storage` optional). This is reference data needed in every environment, so it isn't a seed.

**Done when:** the migration and seed are written.

---

### T2.2: Backend: consent, onboarding, deletion and audit

**Apps:** backend · **Read first:** `engineering/api-conventions.md`

**Do:**
- `modules/audit`: `recordAudit({ actorId, action, targetType, targetId, metadata })` service; `GET /admin/audit-logs` (filters: action, actor, date range; cursor pagination).
- `modules/consent`: `GET /consent/versions` (latest version per key), `GET /me/consents` (current state + history), `POST /me/consents` (`{ key, version, granted }`; rejects outdated versions). Accepting or withdrawing `private_entries_storage` also updates `profiles.save_private_entries`.
- `modules/users`: `POST /users/me/onboarding` (`intents`, `preferredLocale`; requires current required consents, otherwise 422 `CONSENT_REQUIRED`); `GET /users/me` adds `needsConsent: string[]` and `onboardingCompleted`.
- `POST /users/me/deletion-request` (audited). Admin: `GET /admin/deletion-requests`, `POST /admin/users/:id/delete` (service client `auth.admin.deleteUser`, audited, `platform_admin` only).

**Done when:** endpoints exist; every admin action writes an audit entry.

---

### T2.3: Frontend: onboarding flow

**Apps:** frontend · **Read first:** `product/overview.md` (Core journey), `product/safety-and-content.md`, `design/design-system.md`

**Do:**
- `/onboarding`, one step per screen with a progress indicator and back button:
  1. What ThinkInner is and isn't (plain words, a link to urgent help)
  2. Language
  3. What brings you here (multi-select, skippable)
  4. Privacy: required terms and privacy (with links), optional "save my private notes", each with a one-line explanation of why.
- The `(consumer)` layout redirects to `/onboarding` while onboarding isn't complete or `needsConsent` isn't empty (re-consent shows only the privacy step).
- On finish, go to `/home` (a placeholder until M3).

**Done when:** a new user can't reach the app without completing onboarding, and can skip everything optional.

---

### T2.4: Frontend: settings

**Apps:** frontend · **Read first:** `product/safety-and-content.md` (Privacy behaviour)

**Do:**
- `/settings` with sections: Profile (display name), Language, Privacy (toggle "save my private notes", with what turning it off means; consent history list; link to the privacy page), Account (sign out; request deletion with a confirmation dialog explaining what happens next).
- Optimistic updates via TanStack Query, with error rollback.

**Done when:** all settings save, and deletion requests show a clear "request received" state.

---

### T2.5: Admin: deletion requests and audit log

**Apps:** admin · **Read first:** `codebase/admin/CLAUDE.md`

**Do:**
- `features/users`: deletion requests table with a "process deletion" action (typed-confirmation dialog: the admin types the email).
- `features/audit`: read-only audit log table with filters and pagination.
- Sidebar entries: Users, Audit log.

**Done when:** an admin can process a deletion request and see it in the audit log.

---

### T2.6: QA: close M2

Run `/close-milestone`.

**QA, tests to write:**
- backend: consent service (latest version, outdated version rejected, withdraw updates the profile flag), onboarding requires consent (422), deletion request + admin delete (403 for non-admin), audit written on admin actions
- pgTAP: consent records and audit logs aren't readable by other users
- frontend: onboarding gating decision function; settings privacy toggle.

**Milestone acceptance:**
- A new user completes onboarding in 4 steps on a 360px screen.
- Bumping the `privacy` version forces re-consent on the next visit.
- Turning off private notes saves the change and is recorded in consent history.
- An admin processes a deletion request; the audit log shows it.
