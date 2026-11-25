-- Identity: profiles, roles, has_role() and the signup trigger.

-- 1. profiles ----------------------------------------------------------------
-- One row per auth user, keyed by the auth user id.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 80),
  preferred_locale text not null default 'en' check (preferred_locale in ('en', 'ur', 'ur-Latn')),
  save_private_entries boolean not null default false,
  onboarding_completed_at timestamptz,
  deletion_requested_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Admins list pending deletion requests.
create index profiles_deletion_requested_at_idx
  on public.profiles (deletion_requested_at)
  where deletion_requested_at is not null;

create trigger set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- 2. user_roles --------------------------------------------------------------
-- A user can hold several roles; one row per (user, role).

create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (
    role in ('consumer', 'professional', 'institution_admin', 'moderator', 'platform_admin')
  ),
  granted_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, role)
);

-- user_id is covered by the primary key.
create index user_roles_role_idx on public.user_roles (role);
create index user_roles_granted_by_idx on public.user_roles (granted_by);

-- 3. has_role() --------------------------------------------------------------
-- Security definer so RLS policies can check roles without user_roles' own RLS getting in the way.

create function public.has_role(role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = $1
  );
$$;

-- 4. Signup trigger ----------------------------------------------------------
-- Every new auth user gets a profile and the consumer role.

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text := nullif(left(btrim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), 80), '');
begin
  insert into public.profiles (id, display_name)
  values (new.id, v_display_name);

  insert into public.user_roles (user_id, role)
  values (new.id, 'consumer');

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5. RLS ---------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;

-- profiles: owners read and update their own row; platform admins read all.
-- No insert or delete policies: the trigger creates rows, and deleting the auth user cascades.

create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

create policy profiles_select_platform_admin on public.profiles
  for select to authenticated
  using ((select public.has_role('platform_admin')));

create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- user_roles: users read their own roles. Changes go through the service client in admin routes.

create policy user_roles_select_own on public.user_roles
  for select to authenticated
  using (user_id = (select auth.uid()));

-- 6. Grants ------------------------------------------------------------------
-- Users may update only the columns they own; id and timestamps stay server-managed.

grant select on public.profiles to authenticated;
grant update (
  display_name,
  preferred_locale,
  save_private_entries,
  onboarding_completed_at,
  deletion_requested_at
) on public.profiles to authenticated;

grant select on public.user_roles to authenticated;

grant select, insert, update, delete on public.profiles to service_role;
grant select, insert, update, delete on public.user_roles to service_role;

-- RLS policies call has_role() as the requesting user.
grant execute on function public.has_role(text) to authenticated;
