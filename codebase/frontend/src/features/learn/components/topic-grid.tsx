import Link from 'next/link';
import { ArrowRightIcon } from 'lucide-react';

import { Card } from '@/components/ui/card';
import type { Topic } from '@/features/learn/types';

export function TopicGrid({ topics }: { topics: Topic[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {topics.map((topic) => (
        <li key={topic.id} className="flex">
          <Card className="relative flex-1 gap-2 transition-shadow duration-150 ease-standard hover:shadow-dialog focus-within:ring-2 focus-within:ring-ring">
            <h3 className="flex items-center justify-between gap-2 text-h4 font-semibold text-heading">
              <Link href={`/learn/${topic.slug}`} className="outline-none after:absolute after:inset-0">
                {topic.name}
              </Link>
              <ArrowRightIcon className="size-5 text-primary" aria-hidden="true" />
            </h3>
            {topic.description ? (
              <p className="text-body-sm text-muted-foreground">{topic.description}</p>
            ) : null}
          </Card>
        </li>
      ))}
    </ul>
  );
}
