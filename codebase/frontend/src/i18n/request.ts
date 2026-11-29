import { getRequestConfig } from 'next-intl/server';

import { locale, namespaces } from '@/i18n/config';

async function loadMessages(): Promise<Record<string, unknown>> {
  const entries = await Promise.all(
    namespaces.map(async (namespace) => {
      const file: { default: unknown } = await import(`./messages/en/${namespace}.json`);
      return [namespace, file.default] as const;
    }),
  );
  return Object.fromEntries(entries);
}

export default getRequestConfig(async () => ({
  locale,
  messages: await loadMessages(),
}));
