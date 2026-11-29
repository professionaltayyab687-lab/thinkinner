import Markdown, { type Components } from 'react-markdown';
import { FileWarningIcon } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { Container } from '@/components/layout/container';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { loadLegalDocument, type LegalDocumentSlug } from '@/features/marketing/lib/legal';

/** Maps markdown elements to design-system typography. */
const MARKDOWN_COMPONENTS: Components = {
  h1: ({ children }) => <h1 className="text-h1 font-semibold lg:text-h1-desktop">{children}</h1>,
  h2: ({ children }) => (
    <h2 className="mt-4 text-h3 font-semibold lg:text-h3-desktop">{children}</h2>
  ),
  h3: ({ children }) => <h3 className="mt-2 text-h4 font-semibold">{children}</h3>,
  p: ({ children }) => <p className="text-body">{children}</p>,
  ul: ({ children }) => <ul className="flex list-disc flex-col gap-2 ps-6 text-body">{children}</ul>,
  ol: ({ children }) => (
    <ol className="flex list-decimal flex-col gap-2 ps-6 text-body">{children}</ol>
  ),
  em: ({ children }) => <em className="text-muted-foreground">{children}</em>,
  strong: ({ children }) => <strong className="font-semibold text-heading">{children}</strong>,
  a: ({ children, href }) => (
    <a href={href} className="font-semibold text-primary underline underline-offset-4">
      {children}
    </a>
  ),
};

/** A draft legal page rendered from `src/content/legal/<slug>.md`, marked as pending legal review. */
export async function LegalDocument({ slug }: { slug: LegalDocumentSlug }) {
  const [source, t] = await Promise.all([loadLegalDocument(slug), getTranslations('marketing.legal')]);

  return (
    <Container className="py-8 lg:py-12">
      <article className="mx-auto flex max-w-reading flex-col gap-4">
        <Alert variant="warning">
          <FileWarningIcon aria-hidden="true" />
          <AlertTitle>{t('draftTitle')}</AlertTitle>
          <AlertDescription>{t('draftBody')}</AlertDescription>
        </Alert>
        <Markdown components={MARKDOWN_COMPONENTS}>{source}</Markdown>
      </article>
    </Container>
  );
}
