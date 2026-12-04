import { NavLink } from 'react-router';

import { NAV_ITEMS } from '@/components/layout/nav-items';
import { hasAnyRole, useCurrentUser } from '@/features/auth';
import { cn } from '@/lib/utils/cn';

type SidebarNavProps = {
  /** Called after a link is chosen (closes the drawer). */
  onNavigate?: () => void;
};

/** Active item: teal label and icon plus a start-edge bar, so state is not shown by colour alone. */
export function SidebarNav({ onNavigate }: SidebarNavProps) {
  const { data: user } = useCurrentUser();
  const userRoles = user?.roles ?? [];
  const items = NAV_ITEMS.filter((item) => !item.roles || hasAnyRole(userRoles, item.roles));

  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {items.map(({ to, label, icon: Icon, Badge }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'relative flex min-h-11 items-center gap-3 rounded-sm px-3 text-body-sm font-semibold transition-colors duration-150 ease-standard',
              isActive
                ? 'bg-accent text-primary before:absolute before:inset-y-2 before:start-0 before:w-1 before:rounded-xs before:bg-primary'
                : 'text-foreground hover:bg-accent',
            )
          }
        >
          <Icon className="size-5 shrink-0" aria-hidden="true" />
          {label}
          {Badge ? <Badge /> : null}
        </NavLink>
      ))}
    </nav>
  );
}
