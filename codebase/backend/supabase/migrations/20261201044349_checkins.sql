-- M5 check-ins: checkins (the note is SENSITIVE) and the checkin_completed activity event.

-- 1. checkins ----------------------------------------------------------------
-- Feelings and tags come from fixed lists of neutral words (no scores, no diagnosis).
-- The note is stored only when the user opted in (profiles.save_private_entries);
-- the insert policy enforces that. Rows are hard-deleted on request.

create table public.checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  feeling text not null check (
    feeling in ('calm', 'okay', 'tired', 'stressed', 'anxious', 'low', 'overwhelmed', 'hopeful')
  ),
  intensity smallint check (intensity between 1 and 5),
  tags text[] not null default '{}' check (
    cardinality(tags) <= 8
    and tags <@ array['studies', 'family', 'sleep', 'relationships', 'work', 'health', 'money', 'other']::text[]
  ),
  note text check (char_length(note) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index checkins_user_created_idx on public.checkins (user_id, created_at desc);

create trigger set_updated_at before update on public.checkins
  for each row execute function public.set_updated_at();

-- 2. activity_events: allow checkin_completed ---------------------------------

alter table public.activity_events drop constraint activity_events_type_check;
alter table public.activity_events add constraint activity_events_type_check
  check (type in ('lesson_completed', 'exercise_completed', 'checkin_completed'));

alter table public.activity_events drop constraint activity_events_ref_type_check;
alter table public.activity_events add constraint activity_events_ref_type_check
  check (ref_type in ('lesson', 'exercise', 'checkin'));

-- 3. RLS ---------------------------------------------------------------------
-- Owner-only. A note can be inserted only with the opt-in, so the database refuses
-- storing it even if the API check is bypassed. No update policy (check-ins are not edited).

alter table public.checkins enable row level security;

create policy checkins_select_own on public.checkins
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy checkins_insert_own on public.checkins
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (
      note is null
      or exists (
        select 1 from public.profiles p
        where p.id = (select auth.uid()) and p.save_private_entries
      )
    )
  );

create policy checkins_delete_own on public.checkins
  for delete to authenticated
  using (user_id = (select auth.uid()));

-- 4. Grants ------------------------------------------------------------------

grant select, insert, delete on public.checkins to authenticated;
grant select, insert, update, delete on public.checkins to service_role;
