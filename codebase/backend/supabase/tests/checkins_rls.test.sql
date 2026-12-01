-- RLS for check-ins: owner-only read and delete, no updates, notes only with the opt-in.
-- Assertions are limited to this file's own rows. Run with `npx supabase test db` (local stack).
-- Everything is rolled back.

begin;

create extension if not exists pgtap with schema extensions;

select plan(11);

insert into auth.users (id, email)
values
  ('11111111-1111-4111-8111-111111111111', 'rls-a@example.test'),
  ('22222222-2222-4222-8222-222222222222', 'rls-b@example.test'),
  ('33333333-3333-4333-8333-333333333333', 'rls-admin@example.test');

insert into public.user_roles (user_id, role)
values ('33333333-3333-4333-8333-333333333333', 'platform_admin');

-- User A has opted in to saving private notes; user B has not.
update public.profiles set save_private_entries = true
where id = '11111111-1111-4111-8111-111111111111';

insert into public.checkins (id, user_id, feeling, tags, note)
values
  ('dddddddd-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 'calm', '{}', 'A note'),
  ('dddddddd-0000-4000-8000-000000000002', '22222222-2222-4222-8222-222222222222', 'tired', '{sleep}', null);

-- Anonymous visitor -----------------------------------------------------------

set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select throws_ok(
  $$select 1 from public.checkins$$,
  '42501',
  null,
  'anon cannot read check-ins'
);

-- User A (opted in) -------------------------------------------------------------

reset role;
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}',
  true
);

select results_eq(
  $$select id from public.checkins where id::text like 'dddddddd-%'$$,
  $$values ('dddddddd-0000-4000-8000-000000000001'::uuid)$$,
  'user sees only their own check-ins'
);

select throws_ok(
  $$insert into public.checkins (user_id, feeling)
    values ('22222222-2222-4222-8222-222222222222', 'okay')$$,
  '42501',
  null,
  'user cannot write a check-in for someone else'
);

select lives_ok(
  $$insert into public.checkins (user_id, feeling, note)
    values ('11111111-1111-4111-8111-111111111111', 'hopeful', 'Kept')$$,
  'an opted-in user can save a check-in with a note'
);

select is_empty(
  $$delete from public.checkins
    where id = 'dddddddd-0000-4000-8000-000000000002' returning id$$,
  'user cannot delete another user''s check-in'
);

select throws_ok(
  $$update public.checkins set feeling = 'low'
    where id = 'dddddddd-0000-4000-8000-000000000001'$$,
  '42501',
  null,
  'check-ins cannot be edited'
);

select isnt_empty(
  $$delete from public.checkins
    where id = 'dddddddd-0000-4000-8000-000000000001' returning id$$,
  'user can delete their own check-in'
);

-- User B (not opted in) --------------------------------------------------------

select set_config(
  'request.jwt.claims',
  '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}',
  true
);

select throws_ok(
  $$insert into public.checkins (user_id, feeling, note)
    values ('22222222-2222-4222-8222-222222222222', 'okay', 'Should not be stored')$$,
  '42501',
  null,
  'a user who has not opted in cannot store a note'
);

select lives_ok(
  $$insert into public.checkins (user_id, feeling)
    values ('22222222-2222-4222-8222-222222222222', 'okay')$$,
  'a user who has not opted in can save a check-in without a note'
);

-- Platform admin --------------------------------------------------------------

select set_config(
  'request.jwt.claims',
  '{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated"}',
  true
);

select is_empty(
  $$select 1 from public.checkins$$,
  'a platform admin cannot read check-ins'
);

select is_empty(
  $$delete from public.checkins
    where id = 'dddddddd-0000-4000-8000-000000000002' returning id$$,
  'a platform admin cannot delete check-ins'
);

select * from finish();

rollback;
