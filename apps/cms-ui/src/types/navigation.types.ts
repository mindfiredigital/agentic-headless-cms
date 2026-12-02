import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export interface NavSubItem {
  title: string;
  href: string;
}

export interface NavItem {
  title: string;
  href: string;
  icon?: LucideIcon;
  subItems?: NavSubItem[];
  requiredCapability?: string;
  requiredRoles?: string[];
}

export interface ResponsiveSidebarShellProps {
  /** Width classes applied to the desktop aside at lg+ (e.g. "lg:w-64" or "lg:w-[72px]"). */
  desktopWidthClass: string;
  /** Base theme classes for the sidebar container. */
  asideClassName: string;
  /** Accessible label for the desktop navigation landmark. */
  ariaLabel: string;
  /** Accessible label for the mobile full-screen navigation overlay. */
  mobileAriaLabel?: string;
  /** Controlled mobile open state. */
  isMobileOpen: boolean;
  /** Callback to update mobile open state. */
  onMobileOpenChange: (open: boolean) => void;
  /** Header rendered inside the mobile full-screen menu. */
  mobileHeader: ReactNode;
  /** Header rendered inside the desktop sidebar. */
  desktopHeader: ReactNode;
  /** Navigation body renderer; receives `isMobile` flag. */
  renderNav: (isMobile: boolean) => ReactNode;
  /** Footer renderer; receives `isMobile` flag. */
  renderFooter: (isMobile: boolean) => ReactNode;
}
