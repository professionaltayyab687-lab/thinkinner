-- Consent and audit: consent_versions, consent_records, audit_logs, profiles.onboarding_intents.

-- 1. consent_versions --------------------------------------------------------
-- The documents users agree to. A new version of a key means users re-accept it.

create table public.consent_versions (
  id uuid primary key default gen_random_uuid(),
  key text not null check (key in ('terms', 'privacy', 'private_entries_storage')),
  version integer not null check (version > 0),
  title text not null check (char_length(title) between 1 and 200),
  summary text not null check (char_length(summary) between 1 and 1000),
  document_path text not null check (char_length(document_path) between 1 and 300),
  required boolean not null,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (key, version)
);

create trigger set_updated_at before update on public.consent_versions
  for each row execute function public.set_updated_at();

-- 2. consent_records ---------------------------------------------------------
-- Append-only. The current state per user and key is the latest record.

create table public.consent_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  key text not null,
  version integer not null,
  granted boolean not null,
  created_at timestamptz not null default now(),
  foreign key (key, version) references public.consent_versions (key, version) on delete restrict
);

-- Latest record per user and key; also covers the user_id foreign key.
create index consent_records_user_key_created_idx
  on public.consent_records (user_id, key, created_at desc);
create index consent_records_key_version_idx on public.consent_records (key, version);

-- 3. audit_logs --------------------------------------------------------------
-- Append-only record of admin and system actions. Metadata never holds sensitive content.
-- actor_id is null for system actions, and kept null if the actor's account is deleted.

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users (id) on delete set null,
  action text not null check (action ~ '^[a-z_]+\.[a-z_]+$'),
  target_type text not null check (char_length(target_type) between 1 and 64),
  target_id uuid,
  metadata jsonb not null default '{}'::jsonb check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now()
);

create index audit_logs_actor_id_idx on public.audit_logs (actor_id);
create index audit_logs_action_idx on public.audit_logs (action);
create index audit_logs_target_idx on public.audit_logs (target_type, target_id);
create index audit_logs_created_at_idx on public.audit_logs (created_at desc);

-- 4. profiles.onboarding_intents ---------------------------------------------

alter table public.profiles
  add column onboarding_intents text[] not null default '{}'
  check (
    onboarding_intents <@ array[
      'understand_feelings',
      'manage_stress',
      'learn',
      'practise',
      'find_professional',
      'exploring'
    ]::text[]
  );

-- 5. RLS ---------------------------------------------------------------------

alter table public.consent_versions enable row level security;
alter table public.consent_records enable row level security;
alter table public.audit_logs enable row level security;

-- consent_versions: public reference data, readable by everyone. Changes come from migrations.

create policy consent_versions_select_all on public.consent_versions
  for select to anon, authenticated
  using (true);

-- consent_records: users read and add their own records. No update or delete (append-only);
-- deleting the auth user cascades.

create policy consent_records_select_own on public.consent_records
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy consent_records_insert_own on public.consent_records
  for insert to authenticated
  with check (user_id = (select auth.uid()));

-- audit_logs: platform admins read. Entries are written by the audit service with the service
-- client, so users cannot write or forge them. No update or delete policies.

create policy audit_logs_select_platform_admin on public.audit_logs
  for select to authenticated
  using ((select public.has_role('platform_admin')));

-- 6. Grants ------------------------------------------------------------------

grant select on public.consent_versions to anon, authenticated;
grant select, insert, update on public.consent_versions to service_role;

grant select, insert on public.consent_records to authenticated;
grant select, insert on public.consent_records to service_role;

grant select on public.audit_logs to authenticated;
grant select, insert on public.audit_logs to service_role;

grant update (onboarding_intents) on public.profiles to authenticated;

-- 7. Reference data ----------------------------------------------------------
-- Version 1 of each consent document. Needed in every environment, so it lives here, not in seeds.

insert into public.consent_versions (key, version, title, summary, document_path, required)
values
  (
    'terms',
    1,
    'Terms of use',
    'The rules for using ThinkInner. ThinkInner offers self-help and a way to reach professionals; it is not emergency care.',
    '/legal/terms',
    true
  ),
  (
    'privacy',
    1,
    'Privacy policy',
    'What we collect, why, who can see it, and how you can ask us to delete your account.',
    '/legal/privacy',
    true
  ),
  (
    'private_entries_storage',
    1,
    'Saving your private entries',
    'Lets ThinkInner store your check-in notes and reflections so you can see them later. Only you can read them, and you can delete them at any time.',
    '/legal/private-entries',
    false
  );
