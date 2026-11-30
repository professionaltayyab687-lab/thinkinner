import Link from 'next/link';
import Form from 'next/form';
import { SearchIcon } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

/** Title search; submits `?q=` to `/learn` (works without JavaScript). */
export async function LessonSearch({ q }: { q: string | undefined }) {
  const t = await getTranslations('learn.search');
  return (
    <Form action="/learn" role="search" className="flex flex-col gap-2">
      <Label htmlFor="lesson-search">{t('label')}</Label>
      <div className="flex gap-2">
        <Input
          id="lesson-search"
          name="q"
          type="search"
          defaultValue={q}
          maxLength={100}
          placeholder={t('placeholder')}
          autoComplete="off"
        />
        <Button type="submit" variant="secondary">
          <SearchIcon aria-hidden="true" />
          {t('submit')}
        </Button>
      </div>
      {q ? (
        <div>
          <Button asChild variant="link">
            <Link href="/learn">{t('clear')}</Link>
          </Button>
        </div>
      ) : null}
    </Form>
  );
}
