# Safety and content rules

These rules apply to every user-facing string, page and feature. They aren't optional polish.

## Claims we never make

- That anything on ThinkInner **diagnoses**, **treats** or **cures** a condition.
- That help is available **24/7** or that anyone is **monitoring** users.
- That a professional is verified unless their status is `verified`.
- That data is "100% private", "fully anonymous" or "completely secure".
- Guaranteed outcomes ("you will feel better", "your healing is guaranteed").

## Crisis and urgent help

- An **Urgent help** page is public (no login), linked from the footer, the app navigation ("More") and every check-in and exercise screen.
- Content comes from a config file with a `verified` flag per entry. Entries with `verified: false` are **not shown**. Until verified numbers exist, the page shows only the general guidance below.
- General guidance (always shown): "If you may be in immediate danger, contact local emergency services or go to the nearest emergency department."
- Never paywall, gate behind login, or hide crisis information behind extra steps.
- No automated "risk detection" in Increment 1. Free-text check-in notes are not analysed.

## Privacy behaviour

- Saving private text (check-in notes, reflections, thought records) is **opt-in** and can be turned off; turning it off stops future saving. Deletion is a separate, explicit action.
- Explain why before asking anything sensitive, and allow skipping wherever possible.
- Notification and page titles must not reveal wellbeing content (e.g. no "Your anxiety check-in" in a browser tab).

## Voice

Warm, plain, calm and respectful. Pakistani conversational English; Urdu and Roman Urdu that sound natural, not formal or machine-translated. Direct without being harsh. Use British English spelling in UI copy (e.g. "programme", "practise" as a verb).

Do not assume religion, gender roles, family support or a particular background.

| Context | Use | Avoid |
|---|---|---|
| Welcome | "Start with what feels useful today." | "Transform your life instantly!" |
| Check-in | "How has today been for you?" | "Why are you feeling negative?" |
| Exercise | "Try one small step. You can stop whenever you need." | "Just stop overthinking." |
| Returning | "Welcome back. Continue whenever you're ready." | "You broke your streak." |
| Progress | "You've practised this skill three times this week." | "You're finally fixing yourself." |
| Booking | "Your request has been sent to [name]." | "Your healing journey starts now." |
| Error | "We couldn't save this. Check your connection and try again." | "Oops! Something went wrong." |
| Empty state | Explain why it's empty, offer one next step | Guilt, or a blank screen |

## Content workflow

- Lessons and exercises have an editorial status: `draft` → `in_review` → `published` (or `archived`).
- Only `published` content is shown to users. Record the reviewer and review date when publishing.
- Seed and demo content is marked **DEMO** in its title or a visible badge and must not be presented as clinically reviewed.
- Launch topics: stress, academic pressure, coping with anxiety, sleep habits, emotional regulation, self-esteem, relationships, boundaries, loneliness, family pressure, grief basics, seeking help. Addiction, trauma, postpartum and complex conditions are out of scope until a specialist reviews them.

## Imagery

No stock photos of people holding their heads or meditating, no brains, lotuses, leaves or hearts as icons. Use Lucide outline icons and sparse geometric illustration.
