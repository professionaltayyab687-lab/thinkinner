import {
  BookOpenIcon,
  LayoutDashboardIcon,
  ListChecksIcon,
  ScrollTextIcon,
  UsersIcon,
  type LucideIcon,
} from 'lucide-react';

import type { Role } from '@/features/auth/types';

export type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Roles that see the item; omit for every admin role. Hiding only; the API enforces access. */
  roles?: readonly Role[];
};

/** Sidebar destinations. Features add theirs here as they land. */
export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboardIcon },
  { to: '/content/lessons', label: 'Lessons', icon: BookOpenIcon, roles: ['platform_admin'] },
  { to: '/content/exercises', label: 'Exercises', icon: ListChecksIcon, roles: ['platform_admin'] },
  { to: '/users', label: 'Users', icon: UsersIcon, roles: ['platform_admin'] },
  { to: '/audit-log', label: 'Audit log', icon: ScrollTextIcon, roles: ['platform_admin'] },
];
