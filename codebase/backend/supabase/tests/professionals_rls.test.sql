-- RLS for professionals and bookings: only verified profiles and their open future slots are
-- public; bookings are visible to the two parties and platform admins only. Assertions are limited
-- to this file's own rows. Run with `npx supabase test db` (local stack). Everything is rolled back.

begin;

create extension if not exists pgtap with schema extensions;

select plan(16);

insert into auth.users (id, email)
values
  ('11111111-1111-4111-8111-111111111111', 'rls-consumer@example.test'),
  ('22222222-2222-4222-8222-222222222222', 'rls-other@example.test'),
  ('33333333-3333-4333-8333-333333333333', 'rls-admin@example.test'),
  ('44444444-4444-4444-8444-444444444444', 'rls-pro@example.test'),
  ('55555555-5555-4555-8555-555555555555', 'rls-pro-b@example.test');

insert into public.user_roles (user_id, role)
values ('33333333-3333-4333-8333-333333333333', 'platform_admin');

insert into public.professional_profiles
  (user_id, display_name, professional_type, verification_status)
values
  ('44444444-4444-4444-8444-444444444444', 'RLS Verified', 'counsellor', 'verified'),
  ('55555555-5555-4555-8555-555555555555', 'RLS Pending', 'counsellor', 'pending');

insert into public.availability_slots (id, professional_id, starts_at, ends_at, status)
values
  ('eeeeeeee-0000-4000-8000-000000000001', '44444444-4444-4444-8444-444444444444',
    now() + interval '2 days', now() + interval '2 days 1 hour', 'held'),
  ('eeeeeeee-0000-4000-8000-000000000002', '44444444-4444-4444-8444-444444444444',
    now() + interval '3 days', now() + interval '3 days 1 hour', 'open'),
  ('eeeeeeee-0000-4000-8000-000000000003', '55555555-5555-4555-8555-555555555555',
    now() + interval '3 days', now() + interval '3 days 1 hour', 'open');

insert into public.booking_requests (id, consumer_id, professional_id, slot_id, message)
values
  ('ffffffff-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111',
    '44444444-4444-4444-8444-444444444444', 'eeeeeeee-0000-4000-8000-000000000001', 'Private');

-- Anonymous visitor -----------------------------------------------------------

set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select results_eq(
  $$select user_id from public.professional_profiles
    where user_id in ('44444444-4444-4444-8444-444444444444',
                      '55555555-5555-4555-8555-555555555555')$$,
  $$values ('44444444-4444-4444-8444-444444444444'::uuid)$$,
  'anon sees verified profiles only'
);

select results_eq(
  $$select id from public.availability_slots where id::text like 'eeeeeeee-%'$$,
  $$values ('eeeeeeee-0000-4000-8000-000000000002'::uuid)$$,
  'anon sees only open slots of verified professionals'
);

select throws_ok(
  $$select 1 from public.booking_requests$$,
  '42501',
  null,
  'anon cannot read bookings'
);

-- Another consumer ------------------------------------------------------------

reset role;
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub":"22222222-2222-4222-8222-222222222222","role":"authenticated"}',
  true
);

select is_empty(
  $$select 1 from public.booking_requests where id::text like 'ffffffff-%'$$,
  'another user cannot see the booking'
);

select is_empty(
  $$update public.booking_requests set status = 'cancelled_by_user'
    where id = 'ffffffff-0000-4000-8000-000000000001' returning id$$,
  'another user cannot cancel the booking'
);

select throws_ok(
  $$select public.request_booking('eeeeeeee-0000-4000-8000-000000000001', '')$$,
  'P0001',
  'slot_unavailable',
  'a held slot cannot be requested again'
);

-- Another professional --------------------------------------------------------

select set_config(
  'request.jwt.claims',
  '{"sub":"55555555-5555-4555-8555-555555555555","role":"authenticated"}',
  true
);

select is_empty(
  $$select 1 from public.booking_requests where id::text like 'ffffffff-%'$$,
  'another professional cannot see the booking'
);

select is_empty(
  $$update public.booking_requests set status = 'confirmed'
    where id = 'ffffffff-0000-4000-8000-000000000001' returning id$$,
  'another professional cannot confirm the booking'
);

select is_empty(
  $$select 1 from public.credential_reviews$$,
  'a professional cannot read credential reviews'
);

-- The consumer ----------------------------------------------------------------

select set_config(
  'request.jwt.claims',
  '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}',
  true
);

select isnt_empty(
  $$select 1 from public.booking_requests where id = 'ffffffff-0000-4000-8000-000000000001'$$,
  'the consumer sees their booking'
);

select throws_ok(
  $$update public.booking_requests set status = 'confirmed'
    where id = 'ffffffff-0000-4000-8000-000000000001'$$,
  '42501',
  null,
  'the consumer cannot confirm their own booking'
);

select throws_ok(
  $$insert into public.booking_requests (consumer_id, professional_id, slot_id)
    values ('11111111-1111-4111-8111-111111111111', '44444444-4444-4444-8444-444444444444',
      'eeeeeeee-0000-4000-8000-000000000002')$$,
  '42501',
  null,
  'bookings are created only through request_booking()'
);

-- The professional ------------------------------------------------------------

select set_config(
  'request.jwt.claims',
  '{"sub":"44444444-4444-4444-8444-444444444444","role":"authenticated"}',
  true
);

select isnt_empty(
  $$update public.booking_requests set status = 'confirmed'
    where id = 'ffffffff-0000-4000-8000-000000000001' returning id$$,
  'the professional can confirm the request'
);

select results_eq(
  $$select status from public.availability_slots
    where id = 'eeeeeeee-0000-4000-8000-000000000001'$$,
  $$values ('booked'::text)$$,
  'confirming books the slot'
);

select throws_ok(
  $$update public.professional_profiles set verification_status = 'verified'
    where user_id = '44444444-4444-4444-8444-444444444444'$$,
  '42501',
  null,
  'a professional cannot change their verification status'
);

-- Platform admin --------------------------------------------------------------

select set_config(
  'request.jwt.claims',
  '{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated"}',
  true
);

select isnt_empty(
  $$select 1 from public.booking_requests where id = 'ffffffff-0000-4000-8000-000000000001'$$,
  'a platform admin can read the booking'
);

select * from finish();

rollback;
