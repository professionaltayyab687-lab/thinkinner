-- RLS for consent_records and audit_logs: a user sees only their own consent records, only
-- platform admins read audit logs, and nobody but service_role writes audit entries.
-- Run with `npx supabase test db` (local stack). Everything is rolled back.

begin;

create extension if not exists pgtap with schema extensions;

select plan(9);

insert into auth.users (id, email)
values
  ('11111111-1111-4111-8111-111111111111', 'rls-a@example.test'),
  ('22222222-2222-4222-8222-222222222222', 'rls-b@example.test'),
  ('33333333-3333-4333-8333-333333333333', 'rls-admin@example.test');

insert into public.user_roles (user_id, role)
values ('33333333-3333-4333-8333-333333333333', 'platform_admin');

insert into public.consent_records (user_id, key, version, granted)
values
  ('11111111-1111-4111-8111-111111111111', 'privacy', 1, true),
  ('22222222-2222-4222-8222-222222222222', 'privacy', 1, true);

insert into public.audit_logs (actor_id, action, target_type, target_id)
values (
  '22222222-2222-4222-8222-222222222222',
  'user.deletion_requested',
  'user',
  '22222222-2222-4222-8222-222222222222'
);

-- Act as user A.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}',
  true
);

select results_eq(
  $$select user_id from public.consent_records$$,
  $$values ('11111111-1111-4111-8111-111111111111'::uuid)$$,
  'user sees only their own consent records'
);

select is_empty(
  $$select 1 from public.consent_records
    where user_id = '22222222-2222-4222-8222-222222222222'$$,
  'user cannot read another user''s consent records'
);

select throws_ok(
  $$insert into public.consent_records (user_id, key, version, granted)
    values ('22222222-2222-4222-8222-222222222222', 'terms', 1, true)$$,
  '42501',
  null,
  'user cannot record consent for another user'
);

select lives_ok(
  $$insert into public.consent_records (user_id, key, version, granted)
    values ('11111111-1111-4111-8111-111111111111', 'terms', 1, true)$$,
  'user can record their own consent'
);

select throws_ok(
  $$update public.consent_records set granted = false
    where user_id = '11111111-1111-4111-8111-111111111111'$$,
  '42501',
  null,
  'consent history cannot be changed'
);

select is_empty(
  $$select 1 from public.audit_logs$$,
  'user cannot read audit logs, even about themselves'
);

select throws_ok(
  $$insert into public.audit_logs (actor_id, action, target_type)
    values ('11111111-1111-4111-8111-111111111111', 'user.deleted', 'user')$$,
  '42501',
  null,
  'user cannot write audit entries'
);

-- Act as the platform admin.
select set_config(
  'request.jwt.claims',
  '{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated"}',
  true
);

select is(
  (select count(*)::int from public.audit_logs
    where actor_id = '22222222-2222-4222-8222-222222222222'),
  1,
  'platform admin reads audit logs'
);

select is_empty(
  $$select 1 from public.consent_records
    where user_id = '22222222-2222-4222-8222-222222222222'$$,
  'platform admin does not read other users'' consent records'
);

select * from finish();

rollback;
