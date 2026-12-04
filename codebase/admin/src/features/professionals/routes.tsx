import type { RouteObject } from 'react-router';

export const professionalsRoutes: RouteObject[] = [
  {
    path: 'professionals',
    lazy: async () => {
      const { default: Component } = await import(
        '@/features/professionals/pages/professionals-list-page'
      );
      return { Component };
    },
  },
  {
    path: 'professionals/:id',
    lazy: async () => {
      const { default: Component } = await import(
        '@/features/professionals/pages/professional-review-page'
      );
      return { Component };
    },
  },
];
