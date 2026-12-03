import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import type { ResponsiveSidebarShellProps } from '../../types/navigation.types';

export type { ResponsiveSidebarShellProps };

/**
 * Shared responsive navigation shell for both global and site-workspace sidebars.
 * Below 1024px (lg), hides the fixed sidebar so main content gets full width and
 * shows a floating bottom-right menu button that opens a full-screen navigation menu.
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

  useEffect(() => {
    if (!isMobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onMobileOpenChange(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, onMobileOpenChange]);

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

      {/* Full-screen mobile/tablet navigation menu (<1024px) */}
      {isMobileOpen && (
        <aside
          role="dialog"
          aria-modal="true"
          aria-label={mobileAriaLabel}
          className="fixed inset-0 z-50 lg:hidden bg-[#121316] text-[#A1A1AA] flex flex-col h-full animate-in fade-in duration-150"
        >
          {mobileHeader}
          {renderNav(true)}
          {renderFooter(true)}
        </aside>
      )}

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
