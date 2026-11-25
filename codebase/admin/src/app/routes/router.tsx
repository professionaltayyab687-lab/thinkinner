import { createBrowserRouter } from 'react-router';

import { NotFoundPage } from '@/app/routes/pages/not-found-page';
import { RouteErrorPage } from '@/app/routes/pages/route-error-page';
import { RequireRole } from '@/app/routes/require-role';
import { AdminLayout } from '@/components/layout/admin-layout';
import { ADMIN_ROLES, authRoutes } from '@/features/auth';
import { dashboardRoutes } from '@/features/dashboard';

export const router = createBrowserRouter([
  { ErrorBoundary: RouteErrorPage, children: authRoutes },
  {
    path: '/',
    element: (
      <RequireRole allow={ADMIN_ROLES}>
        <AdminLayout />
      </RequireRole>
    ),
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
