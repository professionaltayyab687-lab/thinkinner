import { readFile } from 'node:fs/promises';
import path from 'node:path';

export type LegalDocumentSlug = 'privacy' | 'terms';

/** Reads a draft legal document from `src/content/legal/<slug>.md`. Server only; cached at build time. */
export async function loadLegalDocument(slug: LegalDocumentSlug): Promise<string> {
  'use cache';
  return readFile(path.join(process.cwd(), 'src', 'content', 'legal', `${slug}.md`), 'utf8');
}
