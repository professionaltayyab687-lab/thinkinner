import { useEffect } from 'react';
import { Link } from 'react-router';

import { useAuth } from '@/app/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { AuthScreen } from '@/features/auth/components/auth-screen';

/** Shown to signed-in users without an admin role. Ends their session here. */
export default function AccessDeniedPage() {
  const { status, signOut } = useAuth();

  useEffect(() => {
    if (status === 'signedIn') void signOut();
  }, [status, signOut]);

  return (
    <AuthScreen
      title="Access not allowed"
      description="This account does not have access to the admin app, so you have been signed out. If you think this is a mistake, contact a platform admin."
    >
      <Button asChild variant="secondary">
        <Link to="/login" replace>
          Sign in with another account
        </Link>
      </Button>
    </AuthScreen>
  );
}
