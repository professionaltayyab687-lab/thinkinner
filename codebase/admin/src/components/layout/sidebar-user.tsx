import { useState } from 'react';
import { LogOutIcon } from 'lucide-react';

import { useAuth } from '@/app/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { adminRoleLabel, useCurrentUser } from '@/features/auth';

/** Sidebar footer: who is signed in, their admin role, and sign out. */
export function SidebarUser() {
  const { session, signOut } = useAuth();
  const { data: user } = useCurrentUser();
  const [signingOut, setSigningOut] = useState(false);

  const name = user?.displayName ?? session?.user.email ?? 'Signed in';
  const role = user ? adminRoleLabel(user.roles) : null;

  async function handleSignOut() {
    setSigningOut(true);
    await signOut();
  }

  return (
    <div className="mt-auto flex flex-col gap-3 border-t border-border px-3 pt-4">
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-body-sm font-semibold text-heading">{name}</span>
        {role ? <span className="text-body-sm text-muted-foreground">{role}</span> : null}
      </div>
      <Button
        variant="secondary"
        onClick={() => void handleSignOut()}
        loading={signingOut}
        disabled={signingOut}
      >
        <LogOutIcon aria-hidden="true" />
        Sign out
      </Button>
    </div>
  );
}
