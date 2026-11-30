-- Content: topics, lessons, exercises, lesson_exercises, lesson_progress, exercise_completions,
-- private_entries (sensitive) and activity_events.

-- 1. topics ------------------------------------------------------------------

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  sort_order integer not null default 0,
  name text not null check (char_length(name) between 1 and 80),
  description text not null default '' check (char_length(description) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index topics_sort_order_idx on public.topics (sort_order);

create trigger set_updated_at before update on public.topics
  for each row execute function public.set_updated_at();

-- 2. lessons -----------------------------------------------------------------
-- Editorial status: draft -> in_review -> published, or archived. The API enforces transitions.

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics (id) on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  title text not null check (char_length(title) between 1 and 160),
  summary text not null default '' check (char_length(summary) <= 500),
  body_md text not null default '' check (char_length(body_md) <= 50000),
  reading_minutes integer not null default 3 check (reading_minutes between 1 and 60),
  status text not null default 'draft' check (status in ('draft', 'in_review', 'published', 'archived')),
  is_demo boolean not null default false,
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  published_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index lessons_topic_id_idx on public.lessons (topic_id);
create index lessons_status_idx on public.lessons (status);
create index lessons_is_demo_idx on public.lessons (is_demo);
create index lessons_reviewed_by_idx on public.lessons (reviewed_by);
create index lessons_published_at_idx on public.lessons (published_at desc);

create trigger set_updated_at before update on public.lessons
  for each row execute function public.set_updated_at();

-- 3. exercises ---------------------------------------------------------------
-- steps is validated per type by the API (Zod); the database only checks it is an array.

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  type text not null check (type in ('breathing', 'grounding', 'reflection', 'thought_record')),
  title text not null check (char_length(title) between 1 and 160),
  summary text not null default '' check (char_length(summary) <= 500),
  duration_minutes integer not null default 5 check (duration_minutes between 1 and 60),
  steps jsonb not null default '[]'::jsonb check (jsonb_typeof(steps) = 'array'),
  status text not null default 'draft' check (status in ('draft', 'in_review', 'published', 'archived')),
  is_demo boolean not null default false,
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  published_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index exercises_type_idx on public.exercises (type);
create index exercises_status_idx on public.exercises (status);
create index exercises_is_demo_idx on public.exercises (is_demo);
create index exercises_reviewed_by_idx on public.exercises (reviewed_by);

create trigger set_updated_at before update on public.exercises
  for each row execute function public.set_updated_at();

-- 4. lesson_exercises --------------------------------------------------------

create table public.lesson_exercises (
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (lesson_id, exercise_id)
);

create index lesson_exercises_exercise_id_idx on public.lesson_exercises (exercise_id);

-- 5. lesson_progress ---------------------------------------------------------

create table public.lesson_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  status text not null check (status in ('started', 'completed')),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id),
  check ((status = 'completed') = (completed_at is not null))
);

create index lesson_progress_lesson_id_idx on public.lesson_progress (lesson_id);

create trigger set_updated_at before update on public.lesson_progress
  for each row execute function public.set_updated_at();

-- 6. exercise_completions ----------------------------------------------------

create table public.exercise_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index exercise_completions_user_completed_idx
  on public.exercise_completions (user_id, completed_at desc);
create index exercise_completions_exercise_id_idx on public.exercise_completions (exercise_id);

-- 7. private_entries (SENSITIVE) ---------------------------------------------
-- Reflections and thought records. Owner-only, stored only when the user opted in
-- (profiles.save_private_entries), hard-deleted on request.

create table public.private_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id uuid references public.exercises (id) on delete set null,
  kind text not null check (kind in ('reflection', 'thought_record')),
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index private_entries_user_created_idx on public.private_entries (user_id, created_at desc);
create index private_entries_exercise_id_idx on public.private_entries (exercise_id);

create trigger set_updated_at before update on public.private_entries
  for each row execute function public.set_updated_at();

-- 8. activity_events ---------------------------------------------------------
-- No free text: type, reference and time only.

create table public.activity_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type in ('lesson_completed', 'exercise_completed')),
  ref_type text not null check (ref_type in ('lesson', 'exercise')),
  ref_id uuid not null,
  created_at timestamptz not null default now()
);

create index activity_events_user_created_idx on public.activity_events (user_id, created_at desc);
create index activity_events_type_idx on public.activity_events (type);

-- 9. RLS ---------------------------------------------------------------------

alter table public.topics enable row level security;
alter table public.lessons enable row level security;
alter table public.exercises enable row level security;
alter table public.lesson_exercises enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.exercise_completions enable row level security;
alter table public.private_entries enable row level security;
alter table public.activity_events enable row level security;

-- topics: public reference data; platform admins write.

create policy topics_select_all on public.topics
  for select to anon, authenticated
  using (true);

create policy topics_insert_platform_admin on public.topics
  for insert to authenticated
  with check ((select public.has_role('platform_admin')));

create policy topics_update_platform_admin on public.topics
  for update to authenticated
  using ((select public.has_role('platform_admin')))
  with check ((select public.has_role('platform_admin')));

-- lessons: published, non-deleted rows are public; platform admins read and write everything.
-- No delete policy: lessons are soft-deleted with deleted_at.

create policy lessons_select_published on public.lessons
  for select to anon, authenticated
  using (status = 'published' and deleted_at is null);

create policy lessons_select_platform_admin on public.lessons
  for select to authenticated
  using ((select public.has_role('platform_admin')));

create policy lessons_insert_platform_admin on public.lessons
  for insert to authenticated
  with check ((select public.has_role('platform_admin')));

create policy lessons_update_platform_admin on public.lessons
  for update to authenticated
  using ((select public.has_role('platform_admin')))
  with check ((select public.has_role('platform_admin')));

-- exercises: same rules as lessons.

create policy exercises_select_published on public.exercises
  for select to anon, authenticated
  using (status = 'published' and deleted_at is null);

create policy exercises_select_platform_admin on public.exercises
  for select to authenticated
  using ((select public.has_role('platform_admin')));

create policy exercises_insert_platform_admin on public.exercises
  for insert to authenticated
  with check ((select public.has_role('platform_admin')));

create policy exercises_update_platform_admin on public.exercises
  for update to authenticated
  using ((select public.has_role('platform_admin')))
  with check ((select public.has_role('platform_admin')));

-- lesson_exercises: links between published lessons and exercises are public;
-- platform admins read and change all links.

create policy lesson_exercises_select_published on public.lesson_exercises
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.lessons l
      where l.id = lesson_id and l.status = 'published' and l.deleted_at is null
    )
    and exists (
      select 1 from public.exercises e
      where e.id = exercise_id and e.status = 'published' and e.deleted_at is null
    )
  );

create policy lesson_exercises_select_platform_admin on public.lesson_exercises
  for select to authenticated
  using ((select public.has_role('platform_admin')));

create policy lesson_exercises_insert_platform_admin on public.lesson_exercises
  for insert to authenticated
  with check ((select public.has_role('platform_admin')));

create policy lesson_exercises_delete_platform_admin on public.lesson_exercises
  for delete to authenticated
  using ((select public.has_role('platform_admin')));

-- lesson_progress: owner-only.

create policy lesson_progress_select_own on public.lesson_progress
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy lesson_progress_insert_own on public.lesson_progress
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy lesson_progress_update_own on public.lesson_progress
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- exercise_completions: owner-only, append-only.

create policy exercise_completions_select_own on public.exercise_completions
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy exercise_completions_insert_own on public.exercise_completions
  for insert to authenticated
  with check (user_id = (select auth.uid()));

-- private_entries: owner-only. Inserts also require the opt-in, so the database refuses
-- storage even if the API check is bypassed. No update policy (entries are not edited).

create policy private_entries_select_own on public.private_entries
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy private_entries_insert_own_opted_in on public.private_entries
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.save_private_entries
    )
  );

create policy private_entries_delete_own on public.private_entries
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- activity_events: owner-only, append-only.

create policy activity_events_select_own on public.activity_events
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy activity_events_insert_own on public.activity_events
  for insert to authenticated
  with check (user_id = (select auth.uid()));

-- 10. Grants -----------------------------------------------------------------

grant select on public.topics to anon, authenticated;
grant insert, update on public.topics to authenticated;

grant select on public.lessons to anon, authenticated;
grant insert, update on public.lessons to authenticated;

grant select on public.exercises to anon, authenticated;
grant insert, update on public.exercises to authenticated;

grant select on public.lesson_exercises to anon, authenticated;
grant insert, delete on public.lesson_exercises to authenticated;

grant select, insert, update on public.lesson_progress to authenticated;
grant select, insert on public.exercise_completions to authenticated;
grant select, insert, delete on public.private_entries to authenticated;
grant select, insert on public.activity_events to authenticated;

grant select, insert, update, delete on
  public.topics,
  public.lessons,
  public.exercises,
  public.lesson_exercises,
  public.lesson_progress,
  public.exercise_completions,
  public.private_entries,
  public.activity_events
to service_role;
