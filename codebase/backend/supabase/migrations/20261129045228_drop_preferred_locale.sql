-- The platform is English only (decisions.md D-019): the saved UI language is no longer used.
-- Dropping the column also removes its check constraint and the column-level `update` grant
-- given to `authenticated` in the identity migration. No new table, so no RLS changes.
alter table public.profiles drop column if exists preferred_locale;
