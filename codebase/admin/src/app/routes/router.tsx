import { createBrowserRouter } from 'react-router';

import { NotFoundPage } from '@/app/routes/pages/not-found-page';
import { RouteErrorPage } from '@/app/routes/pages/route-error-page';
import { RequireRole } from '@/app/routes/require-role';
import { AdminLayout } from '@/components/layout/admin-layout';
import { ADMIN_ROLES, authRoutes } from '@/features/auth';
import { auditRoutes } from '@/features/audit';
import { contentRoutes } from '@/features/content';
import { dashboardRoutes } from '@/features/dashboard';
import { professionalsRoutes } from '@/features/professionals';
import { usersRoutes } from '@/features/users';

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
        children: [
          ...dashboardRoutes,
          ...contentRoutes,
          ...professionalsRoutes,
          ...usersRoutes,
          ...auditRoutes,
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
]);
