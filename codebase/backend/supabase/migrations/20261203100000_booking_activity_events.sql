-- M6 booking requests: allow the booking_requested and booking_confirmed activity events.
-- Both reference the booking request (type, reference and time only; never the message).

alter table public.activity_events drop constraint activity_events_type_check;
alter table public.activity_events add constraint activity_events_type_check
  check (type in (
    'lesson_completed', 'exercise_completed', 'checkin_completed',
    'booking_requested', 'booking_confirmed'
  ));

alter table public.activity_events drop constraint activity_events_ref_type_check;
alter table public.activity_events add constraint activity_events_ref_type_check
  check (ref_type in ('lesson', 'exercise', 'checkin', 'booking_request'));
