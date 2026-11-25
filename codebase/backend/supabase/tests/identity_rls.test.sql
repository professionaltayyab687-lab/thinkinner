-- RLS for profiles and user_roles: a user sees and changes only their own rows.
-- Run with `npx supabase test db` (local stack). Everything is rolled back.

begin;

create extension if not exists pgtap with schema extensions;

select plan(9);

-- Two users; the signup trigger creates their profiles and consumer roles.
insert into auth.users (id, email)
values
  ('11111111-1111-4111-8111-111111111111', 'rls-a@example.test'),
  ('22222222-2222-4222-8222-222222222222', 'rls-b@example.test');

select is(
  (select count(*)::int from public.profiles
    where id in ('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222')),
  2,
  'signup trigger created both profiles'
);

-- Act as user A.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}',
  true
);

select results_eq(
  $$select id from public.profiles$$,
  $$values ('11111111-1111-4111-8111-111111111111'::uuid)$$,
  'user sees only their own profile'
);

select is_empty(
  $$select 1 from public.profiles where id = '22222222-2222-4222-8222-222222222222'$$,
  'user cannot read another user''s profile'
);

select results_eq(
  $$select user_id, role from public.user_roles$$,
  $$values ('11111111-1111-4111-8111-111111111111'::uuid, 'consumer'::text)$$,
  'user sees only their own roles'
);

select is_empty(
  $$select 1 from public.user_roles where user_id = '22222222-2222-4222-8222-222222222222'$$,
  'user cannot read another user''s roles'
);

select is_empty(
  $$update public.profiles set display_name = 'Changed'
    where id = '22222222-2222-4222-8222-222222222222' returning id$$,
  'user cannot update another user''s profile'
);

select isnt_empty(
  $$update public.profiles set display_name = 'Mine'
    where id = '11111111-1111-4111-8111-111111111111' returning id$$,
  'user can update their own profile'
);

select throws_ok(
  $$insert into public.user_roles (user_id, role)
    values ('11111111-1111-4111-8111-111111111111', 'platform_admin')$$,
  '42501',
  null,
  'user cannot grant themselves a role'
);

select throws_ok(
  $$update public.profiles set created_at = now()
    where id = '11111111-1111-4111-8111-111111111111'$$,
  '42501',
  null,
  'user cannot change server-managed columns'
);

select * from finish();

rollback;
