'use client';

import Link from 'next/link';
import { NotebookPenIcon } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';

import { ConfirmDeleteButton } from '@/components/shared/confirm-delete-button';
import { EmptyState } from '@/components/shared/empty-state';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useDeletePrivateEntry, usePrivateEntries } from '@/features/self-help/api/progress';
import { THOUGHT_RECORD_FIELDS } from '@/features/self-help/schemas';
import type { PrivateEntryDetail } from '@/features/self-help/types';

/** Prompt/answer pairs of an entry; empty answers are left out. */
function entryParts(
  entry: PrivateEntryDetail,
  fieldLabel: (field: (typeof THOUGHT_RECORD_FIELDS)[number]) => string,
): { key: string; label: string; text: string }[] {
  if (entry.kind === 'reflection') {
    return entry.content.answers
      .map((a, index) => ({ key: String(index), label: a.prompt, text: a.answer }))
      .filter((part) => part.text.trim().length > 0);
  }
  return THOUGHT_RECORD_FIELDS.map((field) => ({
    key: field,
    label: fieldLabel(field),
    text: entry.content[field],
  })).filter((part) => part.text.trim().length > 0);
}

function PrivateEntryItem({ entry }: { entry: PrivateEntryDetail }) {
  const t = useTranslations('tools.entries');
  const tFields = useTranslations('tools.thoughtRecord.fields');
  const format = useFormatter();
  const remove = useDeletePrivateEntry();
  const date = format.dateTime(new Date(entry.createdAt), { dateStyle: 'medium', timeStyle: 'short' });
  const kind = t(`kinds.${entry.kind}`);

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-body font-semibold text-heading">{kind}</p>
        <p className="text-body-sm text-muted-foreground">{date}</p>
      </div>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="secondary">
            {t('view')}
            <span className="sr-only">{t('viewLabel', { kind, date })}</span>
          </Button>
        </DialogTrigger>
        <DialogContent className="max-h-screen overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{kind}</DialogTitle>
            <DialogDescription>{date}</DialogDescription>
          </DialogHeader>
          <dl className="flex flex-col gap-4">
            {entryParts(entry, (field) => tFields(field)).map((part) => (
              <div key={part.key} className="flex flex-col gap-1">
                <dt className="text-label font-semibold text-muted-foreground">{part.label}</dt>
                <dd className="text-body whitespace-pre-line">{part.text}</dd>
              </div>
            ))}
          </dl>
        </DialogContent>
      </Dialog>
      <ConfirmDeleteButton
        label={t('delete.label', { kind, date })}
        title={t('delete.title')}
        description={t('delete.description')}
        confirmLabel={t('delete.confirm')}
        errorMessage={t('delete.error')}
        onConfirm={() => remove.mutateAsync(entry.id)}
      />
    </li>
  );
}

/** Saved reflections and thought records, each with view and delete. */
export function PrivateEntryList() {
  const t = useTranslations('tools.entries');
  const tCommon = useTranslations('common');
  const entries = usePrivateEntries();
  const items = entries.data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <section aria-labelledby="private-entries-title" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="private-entries-title" className="text-h3 font-semibold text-heading lg:text-h3-desktop">
          {t('title')}
        </h2>
        <p className="max-w-reading text-body text-muted-foreground">{t('description')}</p>
      </div>
      {entries.isPending ? (
        <Skeleton className="h-24 w-full" />
      ) : entries.isError ? (
        <Alert variant="error" role="alert">
          <AlertDescription className="flex flex-col items-start gap-3">
            {t('loadError')}
            <Button variant="secondary" onClick={() => void entries.refetch()}>
              {tCommon('retry')}
            </Button>
          </AlertDescription>
        </Alert>
      ) : items.length === 0 ? (
        <EmptyState
          icon={NotebookPenIcon}
          title={t('empty.title')}
          description={t('empty.description')}
          action={
            <Button asChild variant="secondary">
              <Link href="/tools">{t('empty.cta')}</Link>
            </Button>
          }
        />
      ) : (
        <>
          <ul className="flex flex-col divide-y divide-border rounded-md border border-border bg-card">
            {items.map((entry) => (
              <PrivateEntryItem key={entry.id} entry={entry} />
            ))}
          </ul>
          {entries.hasNextPage ? (
            <div>
              <Button
                variant="secondary"
                onClick={() => void entries.fetchNextPage()}
                loading={entries.isFetchingNextPage}
              >
                {tCommon('showMore')}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}
