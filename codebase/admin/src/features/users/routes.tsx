import type { RouteObject } from 'react-router';

export const usersRoutes: RouteObject[] = [
  {
    path: 'users',
    lazy: async () => {
      const { default: Component } = await import('@/features/users/pages/deletion-requests-page');
      return { Component };
    },
  },
];
