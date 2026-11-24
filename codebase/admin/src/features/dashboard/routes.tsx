import type { RouteObject } from 'react-router';

export const dashboardRoutes: RouteObject[] = [
  {
    index: true,
    lazy: async () => {
      const { default: Component } = await import('@/features/dashboard/pages/dashboard-page');
      return { Component };
    },
  },
];
