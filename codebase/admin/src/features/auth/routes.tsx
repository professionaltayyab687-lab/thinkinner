import type { RouteObject } from 'react-router';

/** Public routes, outside the admin layout and role guard. */
export const authRoutes: RouteObject[] = [
  {
    path: 'login',
    lazy: async () => {
      const { default: Component } = await import('@/features/auth/pages/login-page');
      return { Component };
    },
  },
  {
    path: 'access-denied',
    lazy: async () => {
      const { default: Component } = await import('@/features/auth/pages/access-denied-page');
      return { Component };
    },
  },
];
