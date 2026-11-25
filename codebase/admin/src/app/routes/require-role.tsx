import { useEffect, type ReactNode } from 'react';
import { CircleAlertIcon } from 'lucide-react';
import { Navigate, useLocation } from 'react-router';

import { useAuth } from '@/app/providers/auth-provider';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { hasAnyRole, useCurrentUser, type Role } from '@/features/auth';
import { isApiError } from '@/lib/api';

type RequireRoleProps = {
  allow: readonly Role[];
  children: ReactNode;
};

function FullPageLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background" aria-busy="true">
      <span className="sr-only">Loading</span>
      <Skeleton className="h-10 w-48" />
    </div>
  );
}

/**
 * Route guard: signed-out users go to /login, users without an allowed role to /access-denied
 * (which signs them out). It only hides UI; the API checks roles on every request.
 */
export function RequireRole({ allow, children }: RequireRoleProps) {
  const { status, signOut } = useAuth();
  const location = useLocation();
  const currentUser = useCurrentUser();

  const unauthorized = isApiError(currentUser.error) && currentUser.error.status === 401;

  // The API rejected the token (revoked or expired session): end it so the user signs in again.
  useEffect(() => {
    if (unauthorized) void signOut();
  }, [unauthorized, signOut]);

  if (status === 'loading') return <FullPageLoading />;

  if (status === 'signedOut') {
    const next = `${location.pathname}${location.search}`;
    const to = next === '/' ? '/login' : `/login?next=${encodeURIComponent(next)}`;
    return <Navigate to={to} replace />;
  }

  if (currentUser.isPending || unauthorized) return <FullPageLoading />;

  if (currentUser.isError) {
    const requestId = isApiError(currentUser.error) ? currentUser.error.requestId : undefined;
    return (
      <div className="mx-auto flex max-w-reading flex-col gap-4 px-4 py-12">
        <Alert variant="error">
          <CircleAlertIcon aria-hidden="true" />
          <AlertTitle>Could not load your account</AlertTitle>
          <AlertDescription>
            <p>Check your connection and try again.</p>
            {requestId ? <p>Request id: {requestId}</p> : null}
          </AlertDescription>
        </Alert>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => void currentUser.refetch()}>Try again</Button>
          <Button variant="secondary" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
      </div>
    );
  }

  if (!hasAnyRole(currentUser.data.roles, allow)) {
    return <Navigate to="/access-denied" replace />;
  }

  return children;
}
