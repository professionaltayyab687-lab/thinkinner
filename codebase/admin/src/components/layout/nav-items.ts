import {
  BookOpenIcon,
  LayoutDashboardIcon,
  ListChecksIcon,
  ScrollTextIcon,
  StethoscopeIcon,
  UsersIcon,
  type LucideIcon,
} from 'lucide-react';
import type { ComponentType } from 'react';

import type { Role } from '@/features/auth/types';
import { PendingCountBadge } from '@/features/professionals';

export type NavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Roles that see the item; omit for every admin role. Hiding only; the API enforces access. */
  roles?: readonly Role[];
  /** Shown after the label, e.g. a count of items waiting. */
  Badge?: ComponentType;
};

/** Sidebar destinations. Features add theirs here as they land. */
export const NAV_ITEMS: readonly NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboardIcon },
  { to: '/content/lessons', label: 'Lessons', icon: BookOpenIcon, roles: ['platform_admin'] },
  { to: '/content/exercises', label: 'Exercises', icon: ListChecksIcon, roles: ['platform_admin'] },
  {
    to: '/professionals',
    label: 'Professionals',
    icon: StethoscopeIcon,
    roles: ['platform_admin'],
    Badge: PendingCountBadge,
  },
  { to: '/users', label: 'Users', icon: UsersIcon, roles: ['platform_admin'] },
  { to: '/audit-log', label: 'Audit log', icon: ScrollTextIcon, roles: ['platform_admin'] },
];
