import type { RouteObject } from 'react-router';

export const auditRoutes: RouteObject[] = [
  {
    path: 'audit-log',
    lazy: async () => {
      const { default: Component } = await import('@/features/audit/pages/audit-log-page');
      return { Component };
    },
  },
];
