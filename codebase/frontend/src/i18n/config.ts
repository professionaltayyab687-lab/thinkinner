// ThinkInner is English-only (decisions.md D-019). next-intl stays so user-facing strings live in
// message files, not in components.
export const locale = 'en';

/** Message namespaces; each is `messages/en/<namespace>.json`. */
export const namespaces = ['common', 'landing', 'auth', 'onboarding', 'settings', 'shell', 'home', 'marketing', 'urgentHelp', 'learn', 'tools', 'checkins', 'journey', 'professionals', 'bookings', 'portal'] as const;
