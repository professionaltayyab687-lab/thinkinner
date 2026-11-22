-- Baseline: closed-by-default privileges and the shared updated_at trigger function.

-- 1. Default privileges ------------------------------------------------------
-- New objects get no Data API access until their migration grants it explicitly, so a table is
-- never reachable before its policies exist. Only objects created by `postgres` (the role that
-- runs migrations) can be covered: Supabase does not let us change the defaults of
-- `supabase_admin`.
-- `service_role` is included so every project behaves the same, whatever its defaults were.

alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated, service_role;

alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated, service_role;

alter default privileges for role postgres in schema public
  revoke execute on functions from anon, authenticated, service_role;

-- Postgres grants EXECUTE to PUBLIC globally; a per-schema revoke cannot remove a global default.
alter default privileges for role postgres
  revoke execute on functions from public;

-- 2. updated_at --------------------------------------------------------------
-- Use in every table that has the column:
--   create trigger set_updated_at before update on public.<table>
--     for each row execute function public.set_updated_at();

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
