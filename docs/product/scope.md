# Scope and increments

We build in increments. Each increment ends with a working, demoable product that the founder reviews. What we learn reshapes the next increment. Within an increment, work is split into milestones (M) and tasks (T).

## Increment 1: core consumer journey (current)

**Goal:** a real person can sign up, set privacy and language, learn, practise, check in, see their journey, find a verified (demo) professional and send a booking request. Admins can manage content and verify professionals.

| Milestone | Delivers |
|---|---|
| M0 | Tooling, design tokens, backend/frontend/admin foundations, Supabase baseline |
| M1 | Accounts, login, roles, protected routes in all three apps |
| M2 | Onboarding, versioned consent, settings, account deletion request, audit log |
| M3 | App shell and navigation, landing page, English/Urdu/Roman Urdu, urgent help page |
| M4 | Lessons and self-help exercises, progress, admin content workflow |
| M5 | Check-ins and My Journey |
| M6 | Professional profiles and verification, directory, booking requests, professional portal |

## Out of Increment 1

| Feature | Why it waits | Unblocked by |
|---|---|---|
| AI guide | Needs safety design, provider and budget | Founder: provider + budget; clinical review of crisis wording |
| Screening questionnaires (PHQ-9, GAD-7) | Need clinical approval and validated Urdu wording | Named clinical advisor |
| Community | Unsafe without moderators | Named moderation owner and rules |
| Payments, commission, premium tier | Provider and legal review | Founder: payment provider, terms |
| Video or audio sessions | Provider, consent and safety process | Founder: provider choice |
| Institution portal and reports | No pilot institution yet | First university pilot |
| Email and push notifications (beyond auth emails) | Not needed for the first journey | Increment 2 |
| Dark mode | Brand dark palette is incomplete | Design update |
| Native mobile apps | Web must prove demand first | Traction |

## Likely Increment 2 (to be confirmed after the Increment 1 review)

AI guide (bounded), reminders and notifications, real professional onboarding, payment workflow, institution pilot access codes with manual reporting.

## Open questions for the founder

The developer can't decide these. Record answers in `decisions.md`.

1. Which crisis helplines and emergency options will be listed, and who verified them?
2. Who is the clinical advisor, and do they review content before or after the first pilot?
3. Should booking requests show prices before payments exist?
4. Should professionals be invite-only (current assumption) or able to apply?
5. Is Google sign-in wanted in addition to email and password?
6. What should the AI guide be called?
