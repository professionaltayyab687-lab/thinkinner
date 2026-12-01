import type { ContentStatus } from './editorial.js';

export type Topic = {
  id: string;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
};

/** Enough to link to a lesson or exercise by name. */
export type ContentRef = { id: string; slug: string; title: string };

export type TopicRef = Pick<Topic, 'id' | 'slug' | 'name'>;

/** Exercise summary as shown under a lesson. */
export type LinkedExercise = {
  id: string;
  slug: string;
  type: string;
  title: string;
  summary: string;
  durationMinutes: number;
  isDemo: boolean;
};

export type LessonSummary = {
  id: string;
  slug: string;
  topic: TopicRef;
  title: string;
  summary: string;
  readingMinutes: number;
  isDemo: boolean;
  publishedAt: string | null;
};

export type Lesson = LessonSummary & {
  bodyMd: string;
  exercises: LinkedExercise[];
};

/** Full record for the admin app. */
export type AdminLesson = Lesson & {
  status: ContentStatus;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type LessonFilters = {
  topicId?: string | undefined;
  q?: string | undefined;
};

export type AdminLessonFilters = LessonFilters & {
  status?: ContentStatus | undefined;
  isDemo?: boolean | undefined;
};

export type LessonInput = {
  topicId: string;
  slug: string;
  title: string;
  summary: string;
  bodyMd: string;
  readingMinutes: number;
  isDemo: boolean;
  exerciseIds: string[];
};

export type LessonUpdate = Partial<LessonInput>;
