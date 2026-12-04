import { Globe, Image as ImageIcon, ShieldCheck, Users } from 'lucide-react';
import type { NavItem } from '../../types/navigation.types';
import { SCREEN_NAMES } from '@/constants/screenNames.constants';

export type { NavItem };

export const sidebarNavConfig: NavItem[] = [
  {
    title: SCREEN_NAMES.SITES,
    href: '/',
    icon: Globe,
  },
  {
    title: SCREEN_NAMES.MEDIA,
    href: '/media',
    icon: ImageIcon,
    requiredCapability: 'manage_media',
  },
  {
    title: 'Users & Roles',
    href: '/users',
    icon: Users,
    requiredCapability: 'manage_users',
    subItems: [
      { title: SCREEN_NAMES.USERS, href: '/users' },
      { title: SCREEN_NAMES.ROLES, href: '/users/roles' },
    ],
  },
  {
    title: SCREEN_NAMES.SECURITY,
    href: '/security',
    icon: ShieldCheck,
    requiredCapability: 'manage_settings',
    subItems: [
      { title: SCREEN_NAMES.SECURITY, href: '/security' },
      { title: SCREEN_NAMES.MFA_REQUESTS, href: '/security?tab=mfa' },
      { title: SCREEN_NAMES.AUDIT_LOGS, href: '/audit-logs' },
    ],
  },
];
