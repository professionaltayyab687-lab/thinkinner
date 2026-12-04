# Increment 1 demo (core consumer journey)

For the founder review. All lessons, exercises and professionals marked **DEMO** are example content.

## Before the demo

1. Start the three apps (`npm run dev` in `codebase/backend`, `codebase/frontend`, `codebase/admin`).
2. Have a platform admin account: register in the app, then in `codebase/backend` run `npm run grant-role -- <email> platform_admin`.
3. Prepare a test professional. Demo professionals can't sign in, so invite one from the admin app (Professionals → Invite) using an email you can open. With Supabase's default email, delivery may only work for project team members. The Supabase **Site URL** must be the frontend (`http://localhost:3000`).
4. As that professional: open the invite, set a password, complete the profile, submit it. Verify it in the admin app, then add a few times under Availability.

## 10-step script

Use two browser profiles: one for the user, one for the professional.

| # | Who | Do | Point out |
|---|---|---|---|
| 1 | Visitor | Open the landing page, then **Urgent help** | Help is reachable without an account; what ThinkInner is and isn't |
| 2 | User | Register and sign in | |
| 3 | User | Complete onboarding: about, intents, privacy | Consent is explicit; saving private notes is optional and off by default |
| 4 | User | Home | One suggested next step based on the chosen intents |
| 5 | User | Learn → a topic → a lesson → **Mark as complete** | Reading time, DEMO notice |
| 6 | User | Tools → slow breathing or a reflection | Pause and exit are always there; with private notes off nothing written is sent |
| 7 | User | Check in (every step can be skipped) | One suggestion, with a link to urgent help |
| 8 | User | Journey | Descriptive summary, no scores or streaks; history can be deleted |
| 9 | User | Professionals → filter → open the test professional → choose a time → send a request | Verified badge; no payment is taken; the message privacy note |
| 10 | Professional, then user | Professional: Requests → **Confirm**. User: Bookings | The request shows as **Confirmed**; the professional sees only a display name and message |

Optional: show the admin app (verification with internal notes, content publishing workflow, audit log).

## Known limitations

**Not in this increment**
- No payments, video or in-app session; booking is a request and a reply (D-014, D-015).
- No email or push notifications or reminders for booking changes.
- No AI guide, community or screenings.
- English only.

**Before any public launch**
- Email confirmation is off and auth emails use Supabase defaults; no Google sign-in (D-017, D-018).
- No verified crisis helpline numbers yet, so Urgent help shows general guidance only.
- Content is demo content with no clinical review. Privacy and terms are drafts without legal review.
- Real professionals are not onboarded; professionals accept no terms when accepting an invite.
- The database is on a development Supabase project.

**Rough edges**
- The landing page still labels professionals "Coming soon", and the "Finding a professional" suggestion on Home points to Learn.
- A professional who signs in again lands on Home and reaches the portal from the account menu.
- The portal does not offer cancelling an already confirmed session.
- Editing a verified profile goes live without a new review.
- Requests sent to demo professionals can never be confirmed.
- The directory shows up to 100 professionals; learn and tools lists up to 100 items.
