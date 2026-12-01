-- Check-ins: every step is skippable (T5.3), so the feeling becomes optional.
-- A check-in still needs at least one of feeling, tags or note (an all-skipped check-in is
-- not stored), and intensity only makes sense with a feeling. RLS policies are unchanged.

alter table public.checkins alter column feeling drop not null;

alter table public.checkins add constraint checkins_not_empty_check
  check (feeling is not null or cardinality(tags) > 0 or note is not null);

alter table public.checkins add constraint checkins_intensity_needs_feeling_check
  check (intensity is null or feeling is not null);
