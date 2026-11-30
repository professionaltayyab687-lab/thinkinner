-- Assertions are limited to this file's own `rls-` rows, so they also pass on a seeded database.
-- RLS for content and progress: drafts are invisible to anon and consumers; lesson progress,
-- exercise completions and private entries are owner-only; private entries need the opt-in.
-- Run with `npx supabase test db` (local stack). Everything is rolled back.

begin;

create extension if not exists pgtap with schema extensions;

select plan(16);

insert into auth.users (id, email)
values
  ('11111111-1111-4111-8111-111111111111', 'rls-a@example.test'),
  ('22222222-2222-4222-8222-222222222222', 'rls-b@example.test'),
  ('33333333-3333-4333-8333-333333333333', 'rls-admin@example.test');

insert into public.user_roles (user_id, role)
values ('33333333-3333-4333-8333-333333333333', 'platform_admin');

-- User A has opted in to saving private entries; user B has not.
update public.profiles set save_private_entries = true
where id = '11111111-1111-4111-8111-111111111111';

insert into public.topics (id, slug, name) values ('aaaaaaaa-0000-4000-8000-000000000001', 'rls-topic', 'RLS topic');

insert into public.lessons (id, topic_id, slug, title, status, published_at)
values
  ('cccccccc-0000-4000-8000-000000000001', 'aaaaaaaa-0000-4000-8000-000000000001', 'rls-published', 'Published', 'published', now()),
  ('cccccccc-0000-4000-8000-000000000002', 'aaaaaaaa-0000-4000-8000-000000000001', 'rls-draft', 'Draft', 'draft', null),
  ('cccccccc-0000-4000-8000-000000000003', 'aaaaaaaa-0000-4000-8000-000000000001', 'rls-in-review', 'In review', 'in_review', null);

insert into public.exercises (id, slug, type, title, status, published_at)
values
  ('bbbbbbbb-0000-4000-8000-000000000001', 'rls-reflection', 'reflection', 'Published', 'published', now()),
  ('bbbbbbbb-0000-4000-8000-000000000002', 'rls-draft-exercise', 'reflection', 'Draft', 'draft', null);

insert into public.lesson_progress (user_id, lesson_id, status, completed_at)
values
  ('11111111-1111-4111-8111-111111111111', 'cccccccc-0000-4000-8000-000000000001', 'completed', now()),
  ('22222222-2222-4222-8222-222222222222', 'cccccccc-0000-4000-8000-000000000001', 'completed', now());

insert into public.exercise_completions (user_id, exercise_id)
values
  ('11111111-1111-4111-8111-111111111111', 'bbbbbbbb-0000-4000-8000-000000000001'),
  ('22222222-2222-4222-8222-222222222222', 'bbbbbbbb-0000-4000-8000-000000000001');

insert into public.private_entries (id, user_id, exercise_id, kind, content)
values
  ('eeeeeeee-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 'bbbbbbbb-0000-4000-8000-000000000001', 'reflection', '{"answers":[]}'),
  ('eeeeeeee-0000-4000-8000-000000000002', '22222222-2222-4222-8222-222222222222', 'bbbbbbbb-0000-4000-8000-000000000001', 'reflection', '{"answers":[]}');

-- Anonymous visitor -----------------------------------------------------------

set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select results_eq(
  $$select slug from public.lessons where slug like 'rls-%' order by slug$$,
  $$values ('rls-published'::text)$$,
  'anon sees only published lessons'
);

select results_eq(
  $$select slug from public.exercises where slug like 'rls-%'$$,
  $$values ('rls-reflection'::text)$$,
  'anon sees only published exercises'
);

-- anon has no grant on these tables at all, so the query itself is refused.
select throws_ok(
  $$select 1 from public.private_entries$$,
  '42501',
  null,
  'anon cannot read private entries'
);
select throws_ok(
  $$select 1 from public.lesson_progress$$,
  '42501',
  null,
  'anon cannot read lesson progress'
);

-- User A ----------------------------------------------------------------------

reset role;
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}',
  true
);

select is_empty(
  $$select 1 from public.lessons where status <> 'published'$$,
  'a consumer cannot see drafts or lessons in review'
);

select results_eq(
  $$select user_id from public.lesson_progress$$,
  $$values ('11111111-1111-4111-8111-111111111111'::uuid)$$,
  'user sees only their own lesson progress'
);

select results_eq(
  $$select user_id from public.exercise_completions$$,
  $$values ('11111111-1111-4111-8111-111111111111'::uuid)$$,
  'user sees only their own exercise completions'
);

select results_eq(
  $$select id from public.private_entries$$,
  $$values ('eeeeeeee-0000-4000-8000-000000000001'::uuid)$$,
  'user sees only their own private entries'
);

select throws_ok(
  $$insert into public.private_entries (user_id, kind, content)
    values ('22222222-2222-4222-8222-222222222222', 'reflection', '{"answers":[]}')$$,
  '42501',
  null,
  'user cannot write a private entry for someone else'
);

select lives_ok(
  $$insert into public.private_entries (user_id, kind, content)
    values ('11111111-1111-4111-8111-111111111111', 'reflection', '{"answers":[]}')$$,
  'an opted-in user can save a private entry'
);

select is_empty(
  $$delete from public.private_entries
    where id = 'eeeeeeee-0000-4000-8000-000000000002' returning id$$,
  'user cannot delete another user''s private entry'
);

select throws_ok(
  $$insert into public.lesson_progress (user_id, lesson_id, status)
    values ('22222222-2222-4222-8222-222222222222', 'cccccccc-0000-4000-8000-000000000002', 'started')$$,
  '42501',
  null,
  'user cannot write progress for someone else'
);

select is_empty(
  $$update public.lessons set title = 'Changed' where id = 'cccccccc-0000-4000-8000-000000000001'
    returning id$$,
  'a consumer cannot change lessons'
);

-- User B (not opted in) --------------------------------------------------------

select set_config(
  'request.jwt.claims',
  '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}',
  true
);

select throws_ok(
  $$insert into public.private_entries (user_id, kind, content)
    values ('22222222-2222-4222-8222-222222222222', 'reflection', '{"answers":[]}')$$,
  '42501',
  null,
  'a user who has not opted in cannot save a private entry'
);

-- Platform admin --------------------------------------------------------------

select set_config(
  'request.jwt.claims',
  '{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated"}',
  true
);

select results_eq(
  $$select count(*)::int from public.lessons where topic_id = 'aaaaaaaa-0000-4000-8000-000000000001'$$,
  $$values (3)$$,
  'a platform admin sees every lesson status'
);

select is_empty(
  $$select 1 from public.private_entries$$,
  'a platform admin cannot read private entries'
);

select * from finish();

rollback;
