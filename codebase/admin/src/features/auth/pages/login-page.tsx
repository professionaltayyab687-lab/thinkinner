import { Navigate, useSearchParams } from 'react-router';

import { useAuth } from '@/app/providers/auth-provider';
import { AuthScreen } from '@/features/auth/components/auth-screen';
import { LoginForm } from '@/features/auth/components/login-form';
import { safeNextPath } from '@/features/auth/lib/safe-next-path';

export default function LoginPage() {
  const { status } = useAuth();
  const [searchParams] = useSearchParams();

  // Signed in (now or just after submit): the role guard on the target route decides access.
  if (status === 'signedIn') {
    return <Navigate to={safeNextPath(searchParams.get('next'))} replace />;
  }

  return (
    <AuthScreen title="Sign in" description="For ThinkInner platform admins and moderators.">
      {status === 'loading' ? null : <LoginForm />}
    </AuthScreen>
  );
}
