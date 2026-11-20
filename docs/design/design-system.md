# Design system ("Quiet Clarity", brand v1.0)

The source of truth for styling in `frontend` and `admin`. Use these tokens; don't invent colours, sizes, radii or shadows. If a screen needs something new, add a named token here first.

## Direction

Warm, editorial, human-tech. Deep ink for clarity, grounded teal for actions, warm paper for breathing room, soft mint for supportive surfaces, muted brass for rare emphasis. Most screens are mainly neutral (65–75%); teal marks actions and key states, not every card.

**Light theme only in Increment 1.** Dark mode is deferred (`decisions.md` D-008).

## Tokens: paste into each app's `src/styles/globals.css`

Token names follow shadcn/ui conventions (`primary`, `muted`, `border`...) so shadcn components pick up the brand automatically. Brand-only extras are added on top.

```css
@import "tailwindcss";

@theme {
  /* shadcn-compatible semantic colours */
  --color-background: #F7F6F2;        /* warm paper: page canvas */
  --color-foreground: #263B49;        /* body text */
  --color-card: #FFFFFF;
  --color-card-foreground: #263B49;
  --color-popover: #FFFFFF;
  --color-popover-foreground: #263B49;
  --color-primary: #245B59;           /* grounded teal: primary actions, links */
  --color-primary-foreground: #FFFFFF;
  --color-secondary: #DDEBE7;         /* soft supportive panel */
  --color-secondary-foreground: #182B3A;
  --color-muted: #ECEFED;
  --color-muted-foreground: #52616B;  /* secondary text; passes AA on white and paper */
  --color-accent: #EFF5F2;            /* hover/selected backgrounds */
  --color-accent-foreground: #182B3A;
  --color-destructive: #A33137;
  --color-destructive-foreground: #FFFFFF;
  --color-border: #D9E0DF;
  --color-input: #D9E0DF;
  --color-ring: #245C82;

  /* brand extras */
  --color-heading: #182B3A;           /* deep ink: headings, strongest text */
  --color-primary-hover: #1E4D4B;
  --color-primary-active: #173F3E;
  --color-mint: #A9C9BE;              /* decorative only, never text */
  --color-brass: #A66F32;             /* rare emphasis; large text or icons only */
  --color-brass-light: #F2E6D4;
  --color-divider: #ECEFED;
  --color-disabled: #7B858A;          /* disabled text and controls only */
  --color-placeholder: #687780;       /* placeholders and large metadata only */

  /* status: always pair with an icon or label */
  --color-success: #21664B;
  --color-success-bg: #E5F2EA;
  --color-warning: #805316;
  --color-warning-bg: #F8EEDB;
  --color-error: #A33137;
  --color-error-bg: #F9E8E8;
  --color-info: #245C82;
  --color-info-bg: #E7F0F7;

  /* typography */
  --font-sans: var(--font-inter), system-ui, sans-serif;
  --font-urdu: "Noto Nastaliq Urdu", "Noto Naskh Arabic", serif;  /* Urdu reading content */
  --font-urdu-ui: "Noto Naskh Arabic", system-ui, serif;          /* Urdu controls, nav, buttons */

  /* type scale: mobile default, -desktop variants from lg: */
  --text-display: 2.25rem;         --text-display--line-height: 2.75rem;
  --text-display-desktop: 3rem;    --text-display-desktop--line-height: 3.5rem;
  --text-h1: 1.875rem;             --text-h1--line-height: 2.375rem;
  --text-h1-desktop: 2.25rem;      --text-h1-desktop--line-height: 2.75rem;
  --text-h2: 1.5rem;               --text-h2--line-height: 2rem;
  --text-h2-desktop: 1.75rem;      --text-h2-desktop--line-height: 2.25rem;
  --text-h3: 1.25rem;              --text-h3--line-height: 1.75rem;
  --text-h3-desktop: 1.375rem;     --text-h3-desktop--line-height: 1.875rem;
  --text-h4: 1.125rem;             --text-h4--line-height: 1.625rem;
  --text-body-lg: 1.0625rem;       --text-body-lg--line-height: 1.6875rem;
  --text-body-lg-desktop: 1.125rem; --text-body-lg-desktop--line-height: 1.75rem;
  --text-body: 1rem;               --text-body--line-height: 1.5rem;
  --text-body-sm: 0.875rem;        --text-body-sm--line-height: 1.3125rem;
  --text-caption: 0.75rem;         --text-caption--line-height: 1.125rem;
  --text-label: 0.8125rem;         --text-label--line-height: 1.125rem;
  --text-button: 0.9375rem;        --text-button--line-height: 1.25rem;

  /* radius */
  --radius-xs: 4px;   /* tags */
  --radius-sm: 8px;   /* inputs, buttons, small cards */
  --radius-md: 12px;  /* cards, menus */
  --radius-lg: 16px;  /* feature cards, dialogs */
  --radius-xl: 24px;  /* hero panels, sparingly */

  /* elevation */
  --shadow-card: 0 2px 10px rgba(24, 43, 58, 0.06);
  --shadow-dialog: 0 12px 36px rgba(16, 29, 39, 0.18);

  /* layout widths: max-w-content, max-w-reading */
  --container-content: 75rem;  /* 1200px */
  --container-reading: 45rem;  /* 720px */

  /* motion */
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-exit: cubic-bezier(0.4, 0, 1, 1);
}

@layer base {
  html { @apply bg-background text-foreground font-sans antialiased; }
  h1, h2, h3, h4 { @apply text-heading; }
  :focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
  [lang="ur"] { font-family: var(--font-urdu); }
  [lang="ur"] :is(button, input, select, nav, label) { font-family: var(--font-urdu-ui); }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; scroll-behavior: auto !important; }
  }
}
```

The admin app uses the same file. Its Inter font comes from `@fontsource-variable/inter`, so set `--font-inter: "Inter Variable"` in admin's `:root`. The frontend loads Inter with `next/font` (variable `--font-inter`) and Urdu fonts with `next/font/google` (`Noto_Nastaliq_Urdu`, `Noto_Naskh_Arabic`), loaded only when the locale is `ur`.

## Colour rules

- Body text uses `text-foreground`, headings `text-heading`, secondary text `text-muted-foreground`.
- Never use `mint` or `brass` for small text. `placeholder` is only for placeholders and text 18px or larger.
- Never use colour alone for status: add an icon (Lucide) and a label.
- `destructive` and `error` are only for errors and irreversible actions, never for marketing emphasis.

## Typography

- Inter for English and Roman Urdu. Urdu script uses Nastaliq for reading and Naskh for UI controls (`decisions.md` D-009).
- Use the scale above: `text-h1 lg:text-h1-desktop`. Body copy is never smaller than `text-body-sm` for essential content.
- Sentence case for headings and buttons. All caps only for tiny overlines.
- Long-form reading content uses `max-w-reading` (720px).
- Use tabular numerals (`tabular-nums`) for prices, dates and counts.
- Urdu needs taller line-height: add `leading-loose` on Urdu content blocks.

## Spacing and layout

- Use Tailwind's default 4px-based spacing scale. Common steps: 1 (4px), 2 (8px), 3 (12px), 4 (16px), 5 (20px), 6 (24px), 8 (32px), 10 (40px), 12 (48px), 16 (64px), 20 (80px).
- Page gutters: 16px mobile (`px-4`), 24px tablet (`md:px-6`), 32–48px desktop (`lg:px-8 xl:px-12`). Page content uses `max-w-content mx-auto` (1200px).
- Card padding: 16px mobile, 20px tablet, 24px desktop.
- Breakpoints: Tailwind defaults (`sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536). Design mobile first.

## Components

Built on shadcn/ui (Radix primitives), restyled with the tokens above. Live in `src/components/ui`.

| Component | Rules |
|---|---|
| Button | Variants: `primary` (teal fill), `secondary` (white with teal border and text), `ghost`, `destructive`, `link`. Min height 44px, radius `sm`, `text-button` semibold. One primary per view. Loading state shows a spinner and keeps the width. |
| Input / Textarea / Select | Height 48px (textarea min 112px), radius `sm`, 1px `border-input`. Label above (`text-label` semibold), help text below. Error: icon + text linked by `aria-describedby`; keep the user's input. |
| Checkbox / Radio / Switch | 24px visual size, 44px hit area. |
| Card | `bg-card`, radius `md`, `shadow-card` or a border, not both. |
| Dialog | Radius `lg`, `shadow-dialog`, title, close button, Escape closes, focus trapped. Only for focused decisions. |
| Alert | Persistent message needing attention: title, explanation, next step, status colour + icon. |
| Toast | Brief, non-critical confirmations only. Never for safety information. |
| Empty state | Says why it's empty plus one useful next action. No guilt. |
| Skeleton | Matches the final layout; skip it for waits under about 300ms. |

## Navigation

- **Consumer, mobile:** bottom navigation with at most 5 items, labels always visible: Home, Learn, Tools, Journey, More. "More" holds Professionals, Bookings, Settings, Urgent help.
- **Consumer, desktop:** top navigation with the same destinations.
- **Admin:** left sidebar on desktop, collapsible drawer on tablet.
- Active state: teal label and icon plus an indicator, never colour alone.
- Privacy, Help and Settings are always easy to find.

## Icons and imagery

- Lucide outline icons, 24px default (20px compact, 16px inline). Icon-only buttons need an `aria-label`.
- No emoji in the UI. No stock photos of distress or meditation. Illustration is sparse and geometric.
- Logo: use the text wordmark "ThinkInner" in `text-heading` semibold until the SVG artwork arrives.

## Motion

Durations 120ms (hover/press), 180ms (small transitions), 240ms (drawers/dialogs) with `ease-standard`. No looping, bouncing or attention-grabbing animation. The UI must make sense with motion disabled.
