-- M6 professionals: professional_profiles, credential_reviews, availability_slots,
-- booking_requests, request_booking() and the booking → slot status sync trigger.
-- Booking messages are PERSONAL: visible only to the consumer, the professional involved and admins.

create extension if not exists btree_gist with schema extensions;

-- 1. professional_profiles ---------------------------------------------------
-- One row per professional, keyed by their auth user. Created by an admin invite (service role);
-- verification fields are changed only by admins (no column grant to authenticated).

create table public.professional_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 120),
  title text check (char_length(title) <= 120),
  professional_type text not null check (
    professional_type in ('clinical_psychologist', 'counsellor', 'psychiatrist')
  ),
  bio text check (char_length(bio) <= 3000),
  approach text check (char_length(approach) <= 2000),
  specialties text[] not null default '{}' check (cardinality(specialties) <= 15),
  languages text[] not null default '{}' check (cardinality(languages) <= 10),
  gender text not null default 'unspecified' check (gender in ('female', 'male', 'unspecified')),
  session_formats text[] not null default '{}' check (
    session_formats <@ array['online', 'in_person']::text[]
  ),
  fee_pkr int check (fee_pkr >= 0),
  session_minutes int not null default 50 check (session_minutes between 15 and 180),
  cancellation_policy text check (char_length(cancellation_policy) <= 1000),
  city text check (char_length(city) <= 80),
  verification_status text not null default 'invited' check (
    verification_status in ('invited', 'pending', 'verified', 'rejected', 'suspended')
  ),
  verified_at timestamptz,
  verified_by uuid references auth.users (id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index professional_profiles_status_idx on public.professional_profiles (verification_status);
create index professional_profiles_verified_by_idx on public.professional_profiles (verified_by);
create index professional_profiles_type_idx on public.professional_profiles (professional_type);

create trigger set_updated_at before update on public.professional_profiles
  for each row execute function public.set_updated_at();

-- 2. credential_reviews ------------------------------------------------------
-- Admin-only, append-only history of verification decisions. internal_notes never leave admin.

create table public.credential_reviews (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references public.professional_profiles (user_id) on delete cascade,
  reviewer_id uuid references auth.users (id) on delete set null,
  decision text not null check (decision in ('verified', 'rejected', 'suspended')),
  internal_notes text check (char_length(internal_notes) <= 2000),
  created_at timestamptz not null default now()
);

create index credential_reviews_professional_idx
  on public.credential_reviews (professional_id, created_at desc);
create index credential_reviews_reviewer_idx on public.credential_reviews (reviewer_id);

-- 3. availability_slots ------------------------------------------------------
-- Non-cancelled slots of one professional may not overlap.
-- held / booked are set only by request_booking() and the booking sync trigger.

create table public.availability_slots (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references public.professional_profiles (user_id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'open' check (status in ('open', 'held', 'booked', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at),
  -- Target of the composite FK from booking_requests (slot belongs to the booked professional).
  unique (id, professional_id),
  constraint availability_slots_no_overlap exclude using gist (
    professional_id with =,
    tstzrange(starts_at, ends_at) with &&
  ) where (status <> 'cancelled')
);

create index availability_slots_professional_starts_idx
  on public.availability_slots (professional_id, starts_at);
create index availability_slots_status_starts_idx on public.availability_slots (status, starts_at);

create trigger set_updated_at before update on public.availability_slots
  for each row execute function public.set_updated_at();

-- 4. booking_requests --------------------------------------------------------
-- Inserted only through request_booking(). One active (requested/confirmed) request per slot.
-- Slot FK is "no action" so a slot with booking history can't be deleted on its own, while
-- deleting the professional (cascade on both FKs) still works.

create table public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  consumer_id uuid not null references auth.users (id) on delete cascade,
  professional_id uuid not null references public.professional_profiles (user_id) on delete cascade,
  slot_id uuid not null,
  status text not null default 'requested' check (
    status in (
      'requested', 'confirmed', 'declined', 'cancelled_by_user', 'cancelled_by_professional', 'completed'
    )
  ),
  message text check (char_length(message) between 1 and 500),
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (slot_id, professional_id)
    references public.availability_slots (id, professional_id) on delete no action
);

create unique index booking_requests_active_slot_uidx
  on public.booking_requests (slot_id) where status in ('requested', 'confirmed');
create index booking_requests_slot_idx on public.booking_requests (slot_id);
create index booking_requests_consumer_idx on public.booking_requests (consumer_id, created_at desc);
create index booking_requests_professional_idx
  on public.booking_requests (professional_id, status, created_at desc);

create trigger set_updated_at before update on public.booking_requests
  for each row execute function public.set_updated_at();

-- 5. request_booking() -------------------------------------------------------
-- Atomic: locks the slot, checks it is open and in the future, the professional is verified and
-- the caller is not booking themselves; inserts the request and holds the slot.
-- Errors (SQLSTATE P0001, message is the code the API maps): not_authenticated, slot_unavailable,
-- professional_not_verified, self_booking.

create function public.request_booking(slot_id uuid, message text)
returns public.booking_requests
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_slot public.availability_slots;
  v_booking public.booking_requests;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = 'P0001';
  end if;

  select s.* into v_slot
  from public.availability_slots s
  where s.id = request_booking.slot_id
  for update;

  if not found or v_slot.status <> 'open' or v_slot.starts_at <= now() then
    raise exception 'slot_unavailable' using errcode = 'P0001';
  end if;

  if v_slot.professional_id = v_uid then
    raise exception 'self_booking' using errcode = 'P0001';
  end if;

  if not exists (
    select 1 from public.professional_profiles p
    where p.user_id = v_slot.professional_id and p.verification_status = 'verified'
  ) then
    raise exception 'professional_not_verified' using errcode = 'P0001';
  end if;

  insert into public.booking_requests (consumer_id, professional_id, slot_id, message)
  values (v_uid, v_slot.professional_id, v_slot.id, nullif(btrim(request_booking.message), ''))
  returning * into v_booking;

  update public.availability_slots set status = 'held' where id = v_slot.id;

  return v_booking;
end;
$$;

-- 6. Booking → slot sync -----------------------------------------------------
-- Keeps the slot in step when a request changes status, including when the consumer cancels
-- (consumers cannot update slots themselves): confirmed → booked; declined/cancelled → open again
-- if the slot was held or booked. Status transition rules live in the bookings service (T6.3).

create function public.sync_slot_on_booking_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = old.status then
    return new;
  end if;

  if new.status = 'confirmed' then
    update public.availability_slots set status = 'booked'
    where id = new.slot_id and status = 'held';
  elsif new.status in ('declined', 'cancelled_by_user', 'cancelled_by_professional') then
    update public.availability_slots set status = 'open'
    where id = new.slot_id and status in ('held', 'booked');
  end if;

  return new;
end;
$$;

create trigger sync_slot_on_booking_status after update of status on public.booking_requests
  for each row execute function public.sync_slot_on_booking_status();

-- 7. RLS ---------------------------------------------------------------------

alter table public.professional_profiles enable row level security;
alter table public.credential_reviews enable row level security;
alter table public.availability_slots enable row level security;
alter table public.booking_requests enable row level security;

-- professional_profiles: verified are public; professionals see and edit their own; admins read all.
-- Inserts and verification changes go through the admin API (service role).

create policy professional_profiles_select_verified on public.professional_profiles
  for select to anon, authenticated
  using (verification_status = 'verified');

create policy professional_profiles_select_own on public.professional_profiles
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy professional_profiles_select_admin on public.professional_profiles
  for select to authenticated
  using ((select public.has_role('platform_admin')));

create policy professional_profiles_update_own on public.professional_profiles
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- credential_reviews: platform admins only.

create policy credential_reviews_select_admin on public.credential_reviews
  for select to authenticated
  using ((select public.has_role('platform_admin')));

create policy credential_reviews_insert_admin on public.credential_reviews
  for insert to authenticated
  with check ((select public.has_role('platform_admin')) and reviewer_id = (select auth.uid()));

-- availability_slots: open future slots of verified professionals are public; professionals manage
-- their own open/cancelled slots; consumers see slots of their own bookings; admins read all.

create policy availability_slots_select_public on public.availability_slots
  for select to anon, authenticated
  using (
    status = 'open'
    and starts_at > now()
    and exists (
      select 1 from public.professional_profiles p
      where p.user_id = availability_slots.professional_id and p.verification_status = 'verified'
    )
  );

create policy availability_slots_select_own on public.availability_slots
  for select to authenticated
  using (professional_id = (select auth.uid()));

create policy availability_slots_select_booked_by_me on public.availability_slots
  for select to authenticated
  using (
    exists (
      select 1 from public.booking_requests b
      where b.slot_id = availability_slots.id and b.consumer_id = (select auth.uid())
    )
  );

create policy availability_slots_select_admin on public.availability_slots
  for select to authenticated
  using ((select public.has_role('platform_admin')));

create policy availability_slots_insert_own on public.availability_slots
  for insert to authenticated
  with check (
    professional_id = (select auth.uid())
    and status in ('open', 'cancelled')
  );

create policy availability_slots_update_own on public.availability_slots
  for update to authenticated
  using (professional_id = (select auth.uid()) and status in ('open', 'cancelled'))
  with check (professional_id = (select auth.uid()) and status in ('open', 'cancelled'));

create policy availability_slots_delete_own on public.availability_slots
  for delete to authenticated
  using (professional_id = (select auth.uid()) and status in ('open', 'cancelled'));

-- booking_requests: the consumer and the professional involved; admins read all.
-- No insert policy (request_booking() only). Consumers may only cancel; professionals decide.

create policy booking_requests_select_involved on public.booking_requests
  for select to authenticated
  using (
    consumer_id = (select auth.uid())
    or professional_id = (select auth.uid())
  );

create policy booking_requests_select_admin on public.booking_requests
  for select to authenticated
  using ((select public.has_role('platform_admin')));

create policy booking_requests_update_consumer on public.booking_requests
  for update to authenticated
  using (consumer_id = (select auth.uid()))
  with check (consumer_id = (select auth.uid()) and status = 'cancelled_by_user');

create policy booking_requests_update_professional on public.booking_requests
  for update to authenticated
  using (professional_id = (select auth.uid()))
  with check (
    professional_id = (select auth.uid())
    and status in ('confirmed', 'declined', 'cancelled_by_professional', 'completed')
  );

-- 8. Grants ------------------------------------------------------------------

grant select on public.professional_profiles to anon, authenticated;
grant update (
  display_name, title, bio, approach, specialties, languages, gender, session_formats,
  fee_pkr, session_minutes, cancellation_policy, city
) on public.professional_profiles to authenticated;
grant select, insert, update, delete on public.professional_profiles to service_role;

grant select, insert on public.credential_reviews to authenticated;
grant select, insert, update, delete on public.credential_reviews to service_role;

grant select on public.availability_slots to anon;
grant select, insert, delete on public.availability_slots to authenticated;
grant update (starts_at, ends_at, status) on public.availability_slots to authenticated;
grant select, insert, update, delete on public.availability_slots to service_role;

grant select on public.booking_requests to authenticated;
grant update (status, decided_at) on public.booking_requests to authenticated;
grant select, insert, update, delete on public.booking_requests to service_role;

grant execute on function public.request_booking(uuid, text) to authenticated;
