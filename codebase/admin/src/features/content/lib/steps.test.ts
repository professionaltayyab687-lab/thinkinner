import { describe, expect, it } from 'vitest';

import { parseBlocks } from '@/features/content/lib/markdown';
import {
  defaultSteps,
  EMPTY_STEP,
  exerciseFormWithStepsSchema,
  toApiSteps,
} from '@/features/content/lib/steps';
import type { ExerciseForm } from '@/features/content/schemas';

const base: Omit<ExerciseForm, 'type' | 'steps'> = {
  slug: 'slow-breathing',
  title: 'Slow breathing',
  summary: '',
  durationMinutes: '3',
  isDemo: true,
};

describe('exercise steps', () => {
  it('keeps only the fields the type uses and converts numbers', () => {
    const steps = [{ ...EMPTY_STEP, phase: 'inhale', seconds: '4', instruction: ' In ', prompt: 'x' }];
    expect(toApiSteps('breathing', steps)).toEqual([{ phase: 'inhale', seconds: 4, instruction: 'In' }]);
  });

  it('drops empty optional fields', () => {
    expect(toApiSteps('grounding', [{ ...EMPTY_STEP, title: 'Look', instruction: 'See' }])).toEqual([
      { title: 'Look', instruction: 'See' },
    ]);
    expect(toApiSteps('reflection', [{ ...EMPTY_STEP, prompt: 'Why?', hint: ' ' }])).toEqual([
      { prompt: 'Why?' },
    ]);
  });

  it('starts a thought record with all six fields', () => {
    expect(defaultSteps('thought_record').map((s) => s.field)).toEqual([
      'situation',
      'thought',
      'feeling',
      'evidenceFor',
      'evidenceAgainst',
      'balancedThought',
    ]);
  });

  it('points step errors at the field that is wrong', () => {
    const result = exerciseFormWithStepsSchema.safeParse({
      ...base,
      type: 'breathing',
      steps: [
        { ...EMPTY_STEP, phase: 'inhale', seconds: 'abc', instruction: 'In' },
        { ...EMPTY_STEP, phase: 'exhale', seconds: '6', instruction: '' },
      ],
    });
    expect(result.success).toBe(false);
    const paths = result.error?.issues.map((i) => i.path.join('.'));
    expect(paths).toEqual(expect.arrayContaining(['steps.0.seconds', 'steps.1.instruction']));
  });

  it('accepts valid breathing steps', () => {
    const result = exerciseFormWithStepsSchema.safeParse({
      ...base,
      type: 'breathing',
      steps: [
        { ...EMPTY_STEP, phase: 'inhale', seconds: '4', instruction: 'In' },
        { ...EMPTY_STEP, phase: 'exhale', seconds: '6', instruction: 'Out' },
      ],
    });
    expect(result.success).toBe(true);
  });
});

describe('markdown preview parser', () => {
  it('splits headings, paragraphs and lists', () => {
    expect(parseBlocks('# Title\n\nOne line\nsame paragraph\n\n- a\n- b\n\n1. first')).toEqual([
      { kind: 'heading', level: 1, text: 'Title' },
      { kind: 'paragraph', text: 'One line same paragraph' },
      { kind: 'list', ordered: false, items: ['a', 'b'] },
      { kind: 'list', ordered: true, items: ['first'] },
    ]);
  });
});
