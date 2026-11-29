import { describe, expect, it } from 'vitest';

import { nextAction } from '@/features/home/lib/next-action';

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
});
