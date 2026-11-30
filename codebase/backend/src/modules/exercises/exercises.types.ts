import type { ContentStatus } from '../content/index.js';
import type { ExerciseSteps, ExerciseType } from './exercises.steps.js';

export type Exercise = {
  id: string;
  slug: string;
  type: ExerciseType;
  title: string;
  summary: string;
  durationMinutes: number;
  steps: ExerciseSteps;
  isDemo: boolean;
  publishedAt: string | null;
};

export type AdminExercise = Exercise & {
  status: ContentStatus;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ExerciseFilters = { type?: ExerciseType | undefined };

export type AdminExerciseFilters = ExerciseFilters & {
  status?: ContentStatus | undefined;
  isDemo?: boolean | undefined;
  q?: string | undefined;
};

export type ExerciseInput = {
  type: ExerciseType;
  slug: string;
  title: string;
  summary: string;
  durationMinutes: number;
  steps: ExerciseSteps;
  isDemo: boolean;
};

/** The type is fixed after creation, because steps are shaped by it. */
export type ExerciseUpdate = Partial<Omit<ExerciseInput, 'type' | 'steps'>> & {
  steps?: unknown[] | undefined;
};
