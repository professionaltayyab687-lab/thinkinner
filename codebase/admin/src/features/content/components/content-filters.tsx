import { useId, useState } from 'react';
import { useSearchParams } from 'react-router';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { useTopics } from '@/features/content/api/content';
import { filtersFromParams, type FilterKey, withFilter } from '@/features/content/lib/filters';
import { STATUS_LABEL, TYPE_LABEL } from '@/features/content/lib/labels';
import { CONTENT_STATUSES, EXERCISE_TYPES } from '@/features/content/schemas';

type ContentFiltersProps = {
  /** Lessons filter by topic; exercises by type. */
  kind: 'lessons' | 'exercises';
};

/** Status, topic or type, demo and title search. Values live in the URL. */
export function ContentFilters({ kind }: ContentFiltersProps) {
  const id = useId();
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = filtersFromParams(searchParams);
  const topics = useTopics();
  const [q, setQ] = useState(filters.q ?? '');

  function set(key: FilterKey, value: string | undefined) {
    setSearchParams((current) => withFilter(current, key, value));
  }

  return (
    <form
      aria-label={`Filter ${kind}`}
      className="grid gap-4 rounded-md border border-border bg-card p-4 md:grid-cols-2 lg:grid-cols-4"
      onSubmit={(event) => {
        event.preventDefault();
        set('q', q.trim() || undefined);
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-status`}>Status</Label>
        <NativeSelect
          id={`${id}-status`}
          value={filters.status ?? ''}
          onChange={(event) => set('status', event.target.value || undefined)}
        >
          <option value="">All statuses</option>
          {CONTENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABEL[status]}
            </option>
          ))}
        </NativeSelect>
      </div>
      {kind === 'lessons' ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-topic`}>Topic</Label>
          <NativeSelect
            id={`${id}-topic`}
            value={filters.topicId ?? ''}
            onChange={(event) => set('topicId', event.target.value || undefined)}
          >
            <option value="">All topics</option>
            {topics.data?.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.name}
              </option>
            ))}
          </NativeSelect>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-type`}>Type</Label>
          <NativeSelect
            id={`${id}-type`}
            value={filters.type ?? ''}
            onChange={(event) => set('type', event.target.value || undefined)}
          >
            <option value="">All types</option>
            {EXERCISE_TYPES.map((type) => (
              <option key={type} value={type}>
                {TYPE_LABEL[type]}
              </option>
            ))}
          </NativeSelect>
        </div>
      )}
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-demo`}>Demo content</Label>
        <NativeSelect
          id={`${id}-demo`}
          value={filters.isDemo === undefined ? '' : String(filters.isDemo)}
          onChange={(event) => set('isDemo', event.target.value || undefined)}
        >
          <option value="">Demo and real</option>
          <option value="true">Demo only</option>
          <option value="false">Real only</option>
        </NativeSelect>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-q`}>Title contains</Label>
        <div className="flex gap-2">
          <Input
            id={`${id}-q`}
            value={q}
            maxLength={100}
            autoComplete="off"
            onChange={(event) => setQ(event.target.value)}
          />
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </div>
      </div>
    </form>
  );
}
