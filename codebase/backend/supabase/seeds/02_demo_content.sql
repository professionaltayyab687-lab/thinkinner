-- DEMO content: synthetic topics, lessons and exercises for development and demos.
-- Everything is is_demo = true and published. General psychoeducation and coping skills only:
-- no diagnosis, no medication, no clinical claims. Not reviewed by a professional.
-- Idempotent: fixed ids and `on conflict do nothing`.

-- Topics ----------------------------------------------------------------------

insert into public.topics (id, slug, sort_order, name, description)
values
  ('a0000000-0000-4000-8000-000000000001', 'stress', 10, 'Stress',
   'What stress is, how it shows up in your body and day, and small ways to ease it.'),
  ('a0000000-0000-4000-8000-000000000002', 'academic-pressure', 20, 'Academic pressure',
   'Exams, results and expectations: ways to study and rest with a little less pressure.'),
  ('a0000000-0000-4000-8000-000000000003', 'sleep', 30, 'Sleep habits',
   'Everyday habits that can make rest a bit easier.'),
  ('a0000000-0000-4000-8000-000000000004', 'loneliness', 40, 'Loneliness',
   'Feeling alone happens to many people. Gentle ways to reconnect, at your own pace.')
on conflict do nothing;

-- Exercises -------------------------------------------------------------------

insert into public.exercises
  (id, slug, type, title, summary, duration_minutes, steps, status, is_demo, published_at)
values
  ('b0000000-0000-4000-8000-000000000001', 'slow-breathing', 'breathing',
   'Slow breathing',
   'Breathe in for four, out for six. A longer out-breath can help your body settle.',
   3,
   '[
     {"phase": "inhale", "seconds": 4, "instruction": "Breathe in gently through your nose"},
     {"phase": "hold", "seconds": 2, "instruction": "Pause softly"},
     {"phase": "exhale", "seconds": 6, "instruction": "Breathe out slowly through your mouth"}
   ]'::jsonb,
   'published', true, now()),
  ('b0000000-0000-4000-8000-000000000002', 'five-four-three-two-one', 'grounding',
   '5-4-3-2-1 grounding',
   'Use your senses to bring your attention back to the room you are in.',
   5,
   '[
     {"title": "Look around", "instruction": "Name things you can see. Notice colours, shapes and light.", "count": 5},
     {"title": "Touch", "instruction": "Notice things you can feel: your feet on the floor, your clothes, the chair.", "count": 4},
     {"title": "Listen", "instruction": "Notice sounds near and far. You do not need to judge them.", "count": 3},
     {"title": "Smell", "instruction": "Notice any smells around you. If there are none, think of two you like.", "count": 2},
     {"title": "Taste", "instruction": "Notice one taste, or take a sip of water and notice that.", "count": 1}
   ]'::jsonb,
   'published', true, now()),
  ('b0000000-0000-4000-8000-000000000003', 'end-of-day-reflection', 'reflection',
   'End-of-day reflection',
   'A few short questions to look back on your day with kindness.',
   5,
   '[
     {"prompt": "What took up most of your energy today?"},
     {"prompt": "What is one thing that went a little better than expected?", "hint": "It can be very small."},
     {"prompt": "What would you like to be gentle with yourself about?"}
   ]'::jsonb,
   'published', true, now()),
  ('b0000000-0000-4000-8000-000000000004', 'thought-record', 'thought_record',
   'Looking at a thought',
   'Slow down a worrying thought and look at it from more than one side.',
   10,
   '[
     {"field": "situation", "prompt": "What happened?", "hint": "Where were you, who was there, what was going on?"},
     {"field": "thought", "prompt": "What went through your mind?"},
     {"field": "feeling", "prompt": "How did you feel?", "hint": "For example worried, sad, angry or tense."},
     {"field": "evidenceFor", "prompt": "What makes this thought feel true?"},
     {"field": "evidenceAgainst", "prompt": "What does not quite fit with this thought?"},
     {"field": "balancedThought", "prompt": "What might be a more balanced way to see it?", "hint": "What would you say to a friend in the same situation?"}
   ]'::jsonb,
   'published', true, now())
on conflict do nothing;

-- Lessons ---------------------------------------------------------------------

insert into public.lessons
  (id, topic_id, slug, title, summary, body_md, reading_minutes, status, is_demo, published_at)
values
  ('c0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001',
   'what-stress-feels-like', 'What stress can feel like',
   'Stress is a normal response to pressure. Noticing how it shows up is a useful first step.',
   $md$Stress is your body and mind responding to pressure. A little of it can help you focus. When it stays for a long time, it can start to wear you down.

## How stress can show up

- **In your body:** tight shoulders, headaches, a racing heart or an upset stomach
- **In your thoughts:** worrying, finding it hard to concentrate, thinking about the same thing again and again
- **In what you do:** sleeping or eating differently, snapping at people, avoiding things

Everyone notices different signs. There is no right or wrong way to feel stressed.

## Try this

Next time you feel tense, pause and ask yourself: *Where do I notice this in my body right now?* Naming it can make it feel a little more manageable.$md$,
   3, 'published', true, now()),
  ('c0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001',
   'small-ways-to-ease-stress', 'Small ways to ease stress',
   'You do not have to fix everything at once. Small steps can make a difference.',
   $md$When you are under pressure, big changes can feel impossible. Small, regular steps are often easier to keep up.

## Ideas to try

1. **Slow your breathing.** A longer out-breath can help your body settle.
2. **Move a little.** A short walk or a stretch can release some tension.
3. **Write it down.** Getting worries onto paper can make them feel less crowded.
4. **Talk to someone you trust.** Sharing what is on your mind can lighten the load.

Pick one idea and try it this week. If it does not help, that is useful to know too.

If stress feels like too much to handle on your own, talking to a professional can help.$md$,
   3, 'published', true, now()),
  ('c0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000002',
   'when-exams-feel-heavy', 'When exams feel heavy',
   'Pressure before exams is common. Here are a few ways to make studying feel steadier.',
   $md$Exams can bring a lot of pressure: from yourself, your family or the people around you. Feeling nervous is common and does not mean you will do badly.

## Ways to study with less strain

- **Break it down.** Study in short blocks with small breaks in between.
- **Plan the week, not just the night.** A simple plan can stop everything piling up at the end.
- **Notice "all or nothing" thoughts.** "If I fail this, everything is ruined" is a common thought under pressure. It is worth looking at it more closely.

## Rest is part of studying

Sleep, food and short breaks help your mind take in what you have learned. Resting is not wasting time.$md$,
   4, 'published', true, now()),
  ('c0000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000002',
   'expectations-and-you', 'Expectations and you',
   'Other people''s hopes for you can feel heavy. You can respect them and still look after yourself.',
   $md$Many students carry expectations from family, teachers or friends. These often come from care, but they can still feel heavy.

## Things that can help

- **Separate the person from the pressure.** Someone can care about you and still add pressure without meaning to.
- **Share how it feels.** If it feels safe, telling someone "I am trying my best and I feel stretched" can open a conversation.
- **Set your own small goals.** Alongside other people's hopes, choose one goal that matters to you.

Your worth is not the same as a mark on a paper.$md$,
   3, 'published', true, now()),
  ('c0000000-0000-4000-8000-000000000005', 'a0000000-0000-4000-8000-000000000003',
   'calmer-evening-routine', 'A calmer evening routine',
   'What you do in the hour before bed can make it easier to wind down.',
   $md$Your mind often needs some time to slow down before sleep. A simple routine can signal that the day is ending.

## Ideas for the last hour

- **Dim the lights** and put bright screens away if you can.
- **Do something quiet:** reading, gentle stretching or listening to calm sounds.
- **Park your worries.** Write down anything on your mind and tell yourself you will look at it tomorrow.

You do not need a perfect routine. Even one or two steps, done most nights, can help.$md$,
   3, 'published', true, now()),
  ('c0000000-0000-4000-8000-000000000006', 'a0000000-0000-4000-8000-000000000003',
   'when-you-cannot-sleep', 'When you cannot fall asleep',
   'Lying awake can be frustrating. A few gentle ideas for those nights.',
   $md$Most people have nights when sleep does not come easily. Trying hard to sleep can sometimes make it harder.

## If you are lying awake

- **Breathe slowly** and let your body feel heavy on the bed.
- **If it has been a long time,** get up, do something calm in dim light, and go back when you feel sleepy.
- **Avoid checking the clock** again and again; it can add to the worry.

## During the day

Getting up at a similar time each day, getting some daylight and having less caffeine later in the day can all support better nights.

If poor sleep goes on for weeks and affects your days, it may help to talk to a professional.$md$,
   3, 'published', true, now()),
  ('c0000000-0000-4000-8000-000000000007', 'a0000000-0000-4000-8000-000000000004',
   'understanding-loneliness', 'Understanding loneliness',
   'Loneliness is about how connected you feel, not how many people are around you.',
   $md$You can feel lonely in a busy home, a full classroom or a big city. Loneliness is the gap between the connection you want and the connection you have.

## It is more common than it looks

Many people feel lonely at times, especially during changes such as moving, starting a new job or university, or losing someone close. It does not mean something is wrong with you.

## Noticing it

Loneliness can show up as feeling left out, feeling misunderstood, or wanting to talk but not knowing who to reach out to. Noticing it with kindness is a good first step.$md$,
   3, 'published', true, now()),
  ('c0000000-0000-4000-8000-000000000008', 'a0000000-0000-4000-8000-000000000004',
   'small-steps-to-connect', 'Small steps to connect',
   'Reconnecting does not have to start big. Small moments of contact count.',
   $md$When you feel lonely, reaching out can feel hard. Starting small can make it easier.

## Ideas to try

- **Send one message** to someone you have not spoken to in a while. It can be as simple as "Thinking of you."
- **Join something regular,** like a class, a study group or a community activity, where you can see the same faces.
- **Notice small moments:** a chat with a shopkeeper or a neighbour also counts as connection.

Go at your own pace. If loneliness feels heavy for a long time, talking to a professional can help.$md$,
   3, 'published', true, now())
on conflict do nothing;

-- Lesson to exercise links ----------------------------------------------------

insert into public.lesson_exercises (lesson_id, exercise_id, sort_order)
values
  ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000002', 0),
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', 0),
  ('c0000000-0000-4000-8000-000000000003', 'b0000000-0000-4000-8000-000000000004', 0),
  ('c0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000003', 0),
  ('c0000000-0000-4000-8000-000000000005', 'b0000000-0000-4000-8000-000000000001', 0),
  ('c0000000-0000-4000-8000-000000000006', 'b0000000-0000-4000-8000-000000000001', 0),
  ('c0000000-0000-4000-8000-000000000007', 'b0000000-0000-4000-8000-000000000003', 0),
  ('c0000000-0000-4000-8000-000000000008', 'b0000000-0000-4000-8000-000000000003', 0)
on conflict do nothing;
