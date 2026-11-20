# M3: App shell, landing, languages & help

**Goal:** the product feels like a real product: navigation, a home screen, a public landing site, three languages with correct RTL, and an always-available urgent help page.

---

### T3.1: Languages: Urdu and Roman Urdu

**Apps:** frontend · **Read first:** `engineering/architecture.md` (Languages), `decisions.md` (D-007, D-009), `design/design-system.md` (Typography)

**Do:**
- Add `ur` and `ur-Latn` message files for every namespace. Write natural drafts (conversational, not formal or literal). List every translated namespace in `src/i18n/translation-status.md` as `draft, needs native review`.
- Locale resolution: profile preference (signed in) → `locale` cookie → `en`. Set `<html lang dir>`; `dir="rtl"` only for `ur`.
- Load the Urdu fonts with `next/font/google` only when the locale is `ur`.
- `LanguageSwitcher` component (English / اردو / Roman Urdu, each label in its own language). It saves to the profile when signed in, otherwise to the cookie.
- RTL: use logical CSS properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`) everywhere; mirror directional icons (arrows, chevrons) in RTL.

**Done when:** switching language changes all UI text and direction without a reload loop.

---

### T3.2: Consumer app shell

**Apps:** frontend · **Read first:** `design/design-system.md` (Navigation)

**Do:**
- `(consumer)` layout: mobile bottom navigation (Home, Learn, Tools, Journey, More) and desktop top navigation. "More" opens a sheet with Professionals, Bookings, Settings, Urgent help, Language and Sign out.
- Header with the wordmark and account menu. Skip-to-content link.
- Placeholder pages for routes built later (Learn, Tools, Journey, Professionals, Bookings), each with an honest empty state.

**Done when:** every nav destination is reachable on mobile and desktop by keyboard.

---

### T3.3: Home

**Apps:** frontend, backend (if needed) · **Read first:** `product/overview.md` (Core journey), `product/safety-and-content.md` (Voice)

**Do:**
- `/home`: greeting with the display name; **one** primary next action; a small check-in entry; an urgent help link.
- The next action comes from `features/home/lib/next-action.ts`, a pure function over the user's intents and (later) progress. For now: an intent-based suggestion pointing to Learn or Tools. M4 and M5 extend it.

**Done when:** home shows one clear next step that matches the user's onboarding intents.

---

### T3.4: Marketing pages

**Apps:** frontend · **Read first:** `product/overview.md`, `product/safety-and-content.md`, `design/design-system.md`

**Do:**
- `/` landing: restrained hero with one value proposition and a primary CTA; "How it works" (3 steps); what ThinkInner is and isn't; privacy promise in plain words; "Verified professionals" teaser; final CTA.
- `/about`; `/privacy` and `/terms` as clearly marked drafts ("Draft: pending legal review") rendered from markdown files in `src/content/legal/`.
- Public header and footer (links: About, Privacy, Terms, Urgent help, language switcher).
- Metadata (title, description, Open Graph) via the Next.js metadata API. Browser titles must never reveal wellbeing content.

**Done when:** the landing page reads well at 360px and desktop, in all three languages.

---

### T3.5: Urgent help page

**Apps:** frontend · **Read first:** `product/safety-and-content.md` (Crisis and urgent help)

**Do:**
- `src/config/urgent-help.ts`: a typed list of entries (`name`, `phone`, `hours`, `coverage`, `verified`, `verifiedAt`). Add the shape only; leave it empty unless verified data is provided. Don't invent numbers.
- `/help`: public. Always shows the general emergency guidance; lists only `verified: true` entries; when there are none, says that verified local helplines will be added.
- Link it from the footer, the More sheet, home, and a reusable `UrgentHelpLink` component (for check-in and exercise screens later).

**Done when:** `/help` works signed out, and no unverified number can ever render.

---

### T3.6: QA: close M3

Run `/close-milestone`.

**QA, tests to write:**
- frontend: locale resolution function; `next-action` function; urgent help filters out unverified entries; LanguageSwitcher sets `dir` correctly
- e2e: signed-out landing → help page; signed-in navigation through every tab on a mobile viewport.

**Milestone acceptance:**
- No horizontal scrolling at 360px, 768px or desktop on any page.
- Urdu renders right-to-left with Urdu fonts; Roman Urdu stays left-to-right with Inter.
- Keyboard-only navigation reaches every nav item, with a visible focus ring.
