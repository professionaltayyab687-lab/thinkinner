-- DEMO professionals: six fictional, verified profiles with open slots for development and demos.
-- Everything is is_demo = true. No real people, credentials or contact details.
-- The accounts have no password and an example.com email, so nobody can sign in as them.
-- Specialties and languages use the spellings in frontend `constants/professionals.ts`.
-- Idempotent. Running it again later tops up slots for the following 14 days.

-- Auth users ------------------------------------------------------------------
-- The signup trigger creates each profile and the consumer role.
-- The token columns must be '' (not null), or the Auth admin API fails when listing users.

insert into auth.users
  (instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data,
   confirmation_token, recovery_token, email_change, email_change_token_new,
   created_at, updated_at)
select
  '00000000-0000-0000-0000-000000000000', v.id::uuid, 'authenticated', 'authenticated', v.email,
  '{"provider": "email", "providers": ["email"]}'::jsonb,
  jsonb_build_object('display_name', v.display_name),
  '', '', '', '',
  now(), now()
from (values
  ('d0000000-0000-4000-8000-000000000001', 'demo.sample@example.com', 'Dr. Sana Sample'),
  ('d0000000-0000-4000-8000-000000000002', 'demo.placeholder@example.com', 'Bilal Placeholder'),
  ('d0000000-0000-4000-8000-000000000003', 'demo.example@example.com', 'Dr. Hamza Example'),
  ('d0000000-0000-4000-8000-000000000004', 'demo.testwala@example.com', 'Mehwish Testwala'),
  ('d0000000-0000-4000-8000-000000000005', 'demo.namoona@example.com', 'Usman Namoona'),
  ('d0000000-0000-4000-8000-000000000006', 'demo.farzi@example.com', 'Dr. Areeba Farzi')
) as v (id, email, display_name)
on conflict do nothing;

insert into public.user_roles (user_id, role)
select u.id, 'professional'
from auth.users u
where u.id::text like 'd0000000-0000-4000-8000-%'
on conflict do nothing;

-- Profiles --------------------------------------------------------------------
-- created_at is staggered so the directory order is stable.

insert into public.professional_profiles
  (user_id, display_name, title, professional_type, bio, approach, specialties, languages, gender,
   session_formats, fee_pkr, session_minutes, cancellation_policy, city,
   verification_status, verified_at, is_demo, created_at)
values
  ('d0000000-0000-4000-8000-000000000001', 'Dr. Sana Sample', 'Clinical psychologist',
   'clinical_psychologist',
   'A demo profile for testing. Dr. Sample is not a real person.',
   'Sessions start with what is on your mind and move at your pace, with small things to try between them.',
   array['Stress', 'Anxiety', 'Self-esteem'], array['English', 'Urdu'], 'female',
   array['online', 'in_person'], 6000, 50,
   'Please cancel at least 24 hours before your session.', 'Lahore',
   'verified', now(), true, now() - interval '6 minutes'),
  ('d0000000-0000-4000-8000-000000000002', 'Bilal Placeholder', 'Student counsellor',
   'counsellor',
   'A demo profile for testing. Bilal Placeholder is not a real person.',
   'Practical, conversational sessions about study, family expectations and daily routines.',
   array['Academic pressure', 'Stress', 'Family pressure'], array['Urdu', 'Punjabi', 'English'], 'male',
   array['online'], 2500, 45,
   'Please cancel at least 12 hours before your session.', null,
   'verified', now(), true, now() - interval '5 minutes'),
  ('d0000000-0000-4000-8000-000000000003', 'Dr. Hamza Example', 'Consultant psychiatrist',
   'psychiatrist',
   'A demo profile for testing. Dr. Example is not a real person.',
   'A first session to understand your history and concerns, then a shared decision about next steps.',
   array['Anxiety', 'Sleep', 'Grief'], array['English', 'Urdu', 'Pashto'], 'male',
   array['in_person'], 8000, 30,
   'Please cancel at least 24 hours before your session.', 'Lahore',
   'verified', now(), true, now() - interval '4 minutes'),
  ('d0000000-0000-4000-8000-000000000004', 'Mehwish Testwala', 'Family and relationship counsellor',
   'counsellor',
   'A demo profile for testing. Mehwish Testwala is not a real person.',
   'Space to talk through relationships and family life without judgement.',
   array['Relationships', 'Family pressure', 'Loneliness'], array['Urdu', 'Sindhi'], 'female',
   array['online'], 3000, 50,
   'Please cancel at least 24 hours before your session.', null,
   'verified', now(), true, now() - interval '3 minutes'),
  ('d0000000-0000-4000-8000-000000000005', 'Usman Namoona', 'Clinical psychologist',
   'clinical_psychologist',
   'A demo profile for testing. Usman Namoona is not a real person.',
   'Structured sessions with clear goals that you choose together.',
   array['Grief', 'Stress', 'Self-esteem'], array['English', 'Urdu', 'Saraiki'], 'male',
   array['online', 'in_person'], 5000, 50,
   'Please cancel at least 24 hours before your session.', 'Lahore',
   'verified', now(), true, now() - interval '2 minutes'),
  ('d0000000-0000-4000-8000-000000000006', 'Dr. Areeba Farzi', 'Psychiatrist',
   'psychiatrist',
   'A demo profile for testing. Dr. Farzi is not a real person.',
   'Unhurried online appointments with time for your questions.',
   array['Sleep', 'Anxiety', 'Loneliness'], array['English', 'Urdu', 'Balochi'], 'female',
   array['online'], 7000, 30,
   'Please cancel at least 24 hours before your session.', null,
   'verified', now(), true, now() - interval '1 minute')
on conflict do nothing;

-- Open slots ------------------------------------------------------------------
-- Days 1 to 14 from today in Pakistan time. Each professional has two times on every other day.
-- Slots that overlap an existing one are skipped by the no-overlap constraint.

insert into public.availability_slots (professional_id, starts_at, ends_at)
select
  p.user_id,
  s.starts_at,
  s.starts_at + make_interval(mins => p.session_minutes)
from (
  select user_id, session_minutes, right(user_id::text, 1)::int as n
  from public.professional_profiles
  where is_demo and user_id::text like 'd0000000-0000-4000-8000-%'
) p
cross join generate_series(1, 14) as d (day_offset)
cross join (values (time '11:00'), (time '17:00')) as t (local_time)
cross join lateral (
  select (
    ((now() at time zone 'Asia/Karachi')::date + d.day_offset) + t.local_time
    + make_interval(hours => p.n % 3)
  ) at time zone 'Asia/Karachi' as starts_at
) s
where (d.day_offset + p.n) % 2 = 0
on conflict do nothing;
