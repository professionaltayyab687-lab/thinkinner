# Product overview

## One sentence

A Pakistan-first digital wellbeing platform that helps people understand themselves, manage everyday psychological challenges, build healthier habits and reach trusted human support.

Tagline: **Understand yourself. Build within.**

## What it is, and what it is not

- **It is** a guided journey: check in → useful next step → learn or practise → optional verified human support → come back.
- **It is not** a therapy directory, a meditation app, a generic chatbot, a diagnosis tool or a crisis service.

## First users (beachhead)

- University students and young adults (**18+ only**), Lahore first, open across Pakistan.
- Common needs: academic pressure, family expectations, relationships, loneliness, stress and anxiety-like feelings, the move into work.
- Main barriers: stigma, fear of judgement, cost, not knowing whom to trust, not knowing whether a problem is "serious enough".

## Roles

| Role | Who | Where they work |
|---|---|---|
| `consumer` | Students and general users | `frontend` consumer app |
| `professional` | Verified psychologists, counsellors, psychiatrists | `frontend` professional portal (`/professional`) |
| `institution_admin` | University or employer programme staff | `frontend` institution portal (later increment) |
| `moderator` | Community and content moderators | `admin` |
| `platform_admin` | Ivoro / founder operators | `admin` |

A user can hold more than one role.

## Core journey (Increment 1)

1. Land on the site and understand what ThinkInner is and isn't.
2. Register, choose a language, say what brings them here, accept privacy terms.
3. Home shows **one** useful next action, not a dashboard full of cards.
4. Learn (short lessons by topic) and practise (breathing, grounding, reflection, thought record).
5. Check in on how they're doing. Saving private notes is opt-in.
6. My Journey shows what they've learned and practised. No scores.
7. Find a verified professional and send a booking request.
8. Urgent help information is reachable from every screen, signed in or not.

## Product principles

- Mobile-first, from 360px wide to desktop.
- Short, focused flows. No infinite feeds, no streaks, no guilt.
- Privacy is visible: users see and control what is stored.
- Honest boundaries: never claim diagnosis, treatment, outcomes or round-the-clock monitoring.
- Culturally natural: English, Urdu and Roman Urdu as real options, not an afterthought.
- One dominant action per screen.

## Must never become

A diagnosis machine, a fake 24/7 crisis service, an unmoderated community, a data-selling business, or an engagement system that exploits vulnerability.

## North-star metric

**Monthly Meaningful Wellbeing Users (MMWU):** users who, in a month, complete a check-in, an exercise or programme step, or attend a session, *and* return for another one. Track activity as events (see `engineering/data-and-security.md`), never time spent in distress.

## Business model (context only)

Year 1 revenue focus: university pilot programmes first, then commission on professional sessions, then a low-priced optional premium tier. Crisis information is never paywalled. No advertising based on wellbeing data. Pricing and payments are **not** built in Increment 1.
