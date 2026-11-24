import { createBrowserRouter } from 'react-router';

import { NotFoundPage } from '@/app/routes/pages/not-found-page';
import { RouteErrorPage } from '@/app/routes/pages/route-error-page';
import { AdminLayout } from '@/components/layout/admin-layout';
import { dashboardRoutes } from '@/features/dashboard';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: AdminLayout,
    // Outer boundary catches layout failures; the inner one keeps the sidebar for page failures.
    ErrorBoundary: RouteErrorPage,
    children: [
      {
        ErrorBoundary: RouteErrorPage,
        children: [...dashboardRoutes, { path: '*', Component: NotFoundPage }],
      },
    ],
  },
]);
