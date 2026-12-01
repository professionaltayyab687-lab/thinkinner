import { describe, expect, it } from 'vitest';

import { nextAction } from '@/features/home/lib/next-action';

const checkinSuggestion = {
  kind: 'lesson' as const,
  slug: 'exam-stress',
  title: 'When exams feel heavy',
  reason: 'checkin_tag' as const,
};
const intentSuggestion = {
  kind: 'topic' as const,
  slug: 'stress',
  title: 'Stress',
  reason: 'intent' as const,
};
const unfinishedLesson = { slug: 'what-stress-feels-like', title: 'What stress can feel like' };

describe('nextAction', () => {
  it('suggests exploring Learn when no intents were chosen', () => {
    expect(nextAction({ intents: [] })).toEqual({ key: 'explore', href: '/learn' });
  });

  it('maps each single intent to Learn or Tools', () => {
    expect(nextAction({ intents: ['learn'] }).href).toBe('/learn');
    expect(nextAction({ intents: ['understand_feelings'] }).href).toBe('/learn');
    expect(nextAction({ intents: ['practise'] }).href).toBe('/tools');
    expect(nextAction({ intents: ['manage_stress'] }).href).toBe('/tools');
    expect(nextAction({ intents: ['find_professional'] }).key).toBe('beforeProfessional');
  });

  it('prefers explicit learn/practise choices over other intents', () => {
    expect(nextAction({ intents: ['manage_stress', 'learn'] }).key).toBe('startLearning');
    expect(nextAction({ intents: ['understand_feelings', 'practise'] }).key).toBe('tryPractice');
    expect(nextAction({ intents: ['exploring', 'manage_stress'] }).key).toBe('easeStress');
  });

  it('puts an unfinished lesson first, ahead of check-in suggestions and intents', () => {
    expect(
      nextAction({ intents: ['practise'], unfinishedLesson, suggestions: [checkinSuggestion] }),
    ).toEqual({
      key: 'continueLesson',
      href: '/learn/lesson/what-stress-feels-like',
      title: 'What stress can feel like',
    });
  });

  it('uses the check-in suggestion ahead of intents', () => {
    expect(
      nextAction({ intents: ['practise'], suggestions: [intentSuggestion, checkinSuggestion] }),
    ).toEqual({
      key: 'fromCheckin',
      href: '/learn/lesson/exam-stress',
      title: 'When exams feel heavy',
    });
  });

  it('ignores suggestions not based on a check-in and falls back to intents', () => {
    expect(nextAction({ intents: ['practise'], suggestions: [intentSuggestion] }).key).toBe(
      'tryPractice',
    );
    expect(nextAction({ intents: ['learn'], unfinishedLesson: null }).key).toBe('startLearning');
  });
});
