import {
  BookOpenIcon,
  CalendarIcon,
  HouseIcon,
  LifeBuoyIcon,
  ListChecksIcon,
  RouteIcon,
  SettingsIcon,
  UsersIcon,
  type LucideIcon,
} from 'lucide-react';

import { URGENT_HELP_PATH } from '@/config/routes';

export type NavItem = {
  /** Message key under `shell.nav`. */
  key: 'home' | 'learn' | 'tools' | 'journey' | 'professionals' | 'bookings' | 'settings' | 'urgentHelp';
  href: string;
  icon: LucideIcon;
};

/** Mobile bottom navigation, before "More". */
export const PRIMARY_NAV: readonly NavItem[] = [
  { key: 'home', href: '/home', icon: HouseIcon },
  { key: 'learn', href: '/learn', icon: BookOpenIcon },
  { key: 'tools', href: '/tools', icon: ListChecksIcon },
  { key: 'journey', href: '/journey', icon: RouteIcon },
];

const PROFESSIONALS: NavItem = { key: 'professionals', href: '/professionals', icon: UsersIcon };
const BOOKINGS: NavItem = { key: 'bookings', href: '/bookings', icon: CalendarIcon };

/** Inside "More" on mobile. Professionals and Bookings are also in the desktop top navigation. */
export const MORE_NAV: readonly NavItem[] = [
  PROFESSIONALS,
  BOOKINGS,
  { key: 'settings', href: '/settings', icon: SettingsIcon },
  { key: 'urgentHelp', href: URGENT_HELP_PATH, icon: LifeBuoyIcon },
];

/** Desktop top navigation (Settings is in the account menu, Urgent help has its own header link). */
export const DESKTOP_NAV: readonly NavItem[] = [...PRIMARY_NAV, PROFESSIONALS, BOOKINGS];

export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
