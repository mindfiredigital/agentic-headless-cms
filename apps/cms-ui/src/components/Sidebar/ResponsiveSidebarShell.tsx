import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import type { ResponsiveSidebarShellProps } from '../../types/navigation.types';
import { DrawerShell } from '../ui/DrawerShell';

export type { ResponsiveSidebarShellProps };

/**
 * Shared responsive navigation shell for both global and site-workspace sidebars.
 * Below 1024px (lg), hides the fixed sidebar so main content gets full width and
 * shows a floating bottom-right menu button that opens a slide-over modal drawer.
 */
export const ResponsiveSidebarShell = ({
  desktopWidthClass,
  asideClassName,
  ariaLabel,
  mobileAriaLabel = 'Mobile navigation',
  isMobileOpen,
  onMobileOpenChange,
  mobileHeader,
  desktopHeader,
  renderNav,
  renderFooter,
}: ResponsiveSidebarShellProps) => {
  const location = useLocation();

  useEffect(() => {
    onMobileOpenChange(false);
  }, [location.pathname, location.search, onMobileOpenChange]);

  return (
    <>
      {/* Floating bottom-right menu trigger on phone & tablet (<1024px) */}
      {!isMobileOpen && (
        <button
          type="button"
          onClick={() => onMobileOpenChange(true)}
          className="fixed bottom-5 right-5 z-40 lg:hidden flex items-center justify-center w-12 h-12 rounded-full bg-[#121316] text-zinc-100 border border-zinc-700 shadow-2xl hover:bg-[#27272A] transition-colors focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
          aria-label="Open navigation menu"
          title="Open navigation menu"
        >
          <Menu size={22} />
        </button>
      )}

      {/* Mobile/tablet slide-over modal drawer (<1024px) */}
      <DrawerShell
        isOpen={isMobileOpen}
        onClose={() => onMobileOpenChange(false)}
        side="left"
        ariaLabel={mobileAriaLabel}
        backdropTestId="mobile-sidebar-backdrop"
        overlayClassName="fixed inset-0 z-50 lg:hidden flex"
        panelClassName="w-72 max-w-[82vw] bg-[#121316] text-[#A1A1AA] border-r border-zinc-800/80 shadow-2xl"
      >
        {mobileHeader}
        {renderNav(true)}
        {renderFooter(true)}
      </DrawerShell>

      {/* Desktop in-flow sidebar (>=1024px) */}
      <aside
        className={`${asideClassName} hidden lg:flex ${desktopWidthClass} shrink-0`}
        aria-label={ariaLabel}
      >
        {desktopHeader}
        {renderNav(false)}
        {renderFooter(false)}
      </aside>
    </>
  );
};
