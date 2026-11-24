import { getRequestConfig } from 'next-intl/server';

import { defaultLocale, namespaces, type Locale } from '@/i18n/config';

async function loadMessages(locale: Locale): Promise<Record<string, unknown>> {
  const entries = await Promise.all(
    namespaces.map(async (namespace) => {
      const file: { default: unknown } = await import(`./messages/${locale}/${namespace}.json`);
      return [namespace, file.default] as const;
    }),
  );
  return Object.fromEntries(entries);
}

export default getRequestConfig(async () => {
  const locale = defaultLocale;
  return {
    locale,
    messages: await loadMessages(locale),
  };
});
