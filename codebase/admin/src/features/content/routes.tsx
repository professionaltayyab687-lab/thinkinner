import type { RouteObject } from 'react-router';

export const contentRoutes: RouteObject[] = [
  {
    path: 'content/lessons',
    lazy: async () => {
      const { default: Component } = await import('@/features/content/pages/lessons-list-page');
      return { Component };
    },
  },
  {
    path: 'content/lessons/:id',
    lazy: async () => {
      const { default: Component } = await import('@/features/content/pages/lesson-edit-page');
      return { Component };
    },
  },
  {
    path: 'content/exercises',
    lazy: async () => {
      const { default: Component } = await import('@/features/content/pages/exercises-list-page');
      return { Component };
    },
  },
  {
    path: 'content/exercises/:id',
    lazy: async () => {
      const { default: Component } = await import('@/features/content/pages/exercise-edit-page');
      return { Component };
    },
  },
];
