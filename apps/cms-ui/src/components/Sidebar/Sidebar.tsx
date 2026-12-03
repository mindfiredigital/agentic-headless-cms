import { useState, useCallback } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  LogOut,
  Loader2,
} from 'lucide-react';
import { sidebarNavConfig } from './SidebarNavConfig';
import { ResponsiveSidebarShell } from './ResponsiveSidebarShell';
import { useAuthStore } from '../../features/auth/store/auth.store';
import { useLogoutMutation } from '../../features/auth/hooks/useAuthMutations';
import { userCan } from '@/lib/capabilities';
import { isUserAdmin } from '../../features/access/constants/access.constants';
import { CMS_THEME_CLASSES } from '@/tokens/colorTokens';

export const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>(
    {},
  );
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const { mutate: logout, isPending } = useLogoutMutation();

  const { sidebar: sbClasses } = CMS_THEME_CLASSES;
  const isSuperAdmin = isUserAdmin(user?.roles);

  const filteredNavConfig = sidebarNavConfig.filter((item) => {
    if (item.requiredRoles) {
      return (
        isSuperAdmin ||
        user?.roles?.some((roleName: string) =>
          item.requiredRoles!.includes(roleName.toLowerCase()),
        )
      );
    }
    if (!item.requiredCapability) return true;
    return isSuperAdmin || userCan(user, item.requiredCapability);
  });

  const handleMobileOpenChange = useCallback((open: boolean) => {
    setIsMobileOpen(open);
  }, []);

  const isActive = (href: string) => {
    const [path, search] = href.split('?');
    if (search) {
      return location.pathname === path && location.search === `?${search}`;
    }
    return location.pathname === path && !location.search;
  };

  const hasActiveChild = (item: (typeof sidebarNavConfig)[0]) => {
    const [itemPath] = item.href.split('?');
    if (location.pathname === itemPath) return true;
    return (
      item.subItems?.some((sub) => {
        const [subPath, subSearch] = sub.href.split('?');
        if (subSearch) {
          return (
            location.pathname === subPath && location.search === `?${subSearch}`
          );
        }
        return location.pathname === subPath;
      }) ?? false
    );
  };

  const toggleCollapse = () => setIsCollapsed((prev) => !prev);
  const toggleExpanded = (title: string) => {
    if (isCollapsed) {
      setIsCollapsed(false);
    }
    setExpandedItems((prev) => {
      const isCurrentlyExpanded =
        prev[title] ??
        hasActiveChild(
          filteredNavConfig.find((i) => i.title === title) ?? {
            title,
            href: '',
          },
        );
      return {
        ...prev,
        [title]: !isCurrentlyExpanded,
      };
    });
  };

  const renderNav = (isMobile: boolean) => {
    const effectiveCollapsed = !isMobile && isCollapsed;
    return (
      <nav
        id={isMobile ? undefined : 'sidebar-nav'}
        aria-label={isMobile ? 'Mobile Navigation' : 'Main Navigation'}
        className="flex-1 overflow-y-auto py-4 overflow-x-hidden custom-scrollbar"
      >
        <ul className="space-y-1 px-3">
          {filteredNavConfig.map((item) => {
            const active = hasActiveChild(item);
            const isExpanded =
              expandedItems[item.title] ?? hasActiveChild(item);
            const itemSlug = item.title
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-');
            const prefix = isMobile ? 'mobile' : 'desktop';
            const buttonId = `${prefix}-menu-toggle-${itemSlug}`;
            const submenuId = `${prefix}-submenu-${itemSlug}`;

            return (
              <li key={item.title}>
                {item.subItems ? (
                  <div>
                    <button
                      id={buttonId}
                      type="button"
                      onClick={() => toggleExpanded(item.title)}
                      aria-expanded={isExpanded}
                      aria-controls={submenuId}
                      title={effectiveCollapsed ? item.title : undefined}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition-colors overflow-hidden focus:outline-none focus:ring-2 focus:ring-[#6366F1] ${
                        active
                          ? 'bg-[#27272A]/80 text-zinc-100 font-medium'
                          : 'hover:bg-[#27272A]/50 text-[#A1A1AA] hover:text-zinc-100'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.icon && (
                          <item.icon
                            size={20}
                            className={`shrink-0 ${active ? 'text-zinc-100' : 'text-[#A1A1AA]'}`}
                          />
                        )}
                        <span
                          className={`truncate transition-all duration-300 ease-in-out ${
                            effectiveCollapsed
                              ? 'lg:max-w-0 lg:opacity-0 lg:pointer-events-none'
                              : 'max-w-xs opacity-100'
                          }`}
                        >
                          {item.title}
                        </span>
                      </div>
                      {!effectiveCollapsed && (
                        <span className="text-[#A1A1AA] shrink-0">
                          {isExpanded ? (
                            <ChevronDown size={16} />
                          ) : (
                            <ChevronRight size={16} />
                          )}
                        </span>
                      )}
                    </button>

                    {!effectiveCollapsed && isExpanded && (
                      <ul
                        id={submenuId}
                        aria-labelledby={buttonId}
                        className="mt-1 space-y-1 pl-9 pr-1"
                      >
                        {item.subItems.map((sub) => (
                          <li key={sub.href}>
                            <NavLink
                              to={sub.href}
                              end
                              onClick={() => {
                                if (isMobile) setIsMobileOpen(false);
                              }}
                              className={() =>
                                `block px-3 py-1.5 rounded-md text-sm transition-colors truncate focus:outline-none focus:ring-2 focus:ring-[#6366F1] ${
                                  isActive(sub.href)
                                    ? 'bg-[#27272A] text-zinc-100 font-medium'
                                    : 'text-[#A1A1AA] hover:text-zinc-100 hover:bg-[#27272A]/40'
                                }`
                              }
                            >
                              {sub.title}
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : (
                  <NavLink
                    to={item.href}
                    end={item.href === '/'}
                    onClick={() => {
                      if (isMobile) setIsMobileOpen(false);
                    }}
                    title={effectiveCollapsed ? item.title : undefined}
                    className={({ isActive: linkActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-md transition-colors overflow-hidden focus:outline-none focus:ring-2 focus:ring-[#6366F1] ${
                        linkActive
                          ? 'bg-[#27272A] text-zinc-100 font-medium'
                          : 'hover:bg-[#27272A]/50 text-[#A1A1AA] hover:text-zinc-100'
                      }`
                    }
                  >
                    {item.icon && (
                      <item.icon
                        size={20}
                        className={`shrink-0 ${isActive(item.href) ? 'text-zinc-100' : 'text-[#A1A1AA]'}`}
                      />
                    )}
                    <span
                      className={`truncate transition-all duration-300 ease-in-out ${
                        effectiveCollapsed
                          ? 'lg:max-w-0 lg:opacity-0 lg:pointer-events-none'
                          : 'max-w-xs opacity-100'
                      }`}
                    >
                      {item.title}
                    </span>
                  </NavLink>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    );
  };

  const renderFooter = (isMobile: boolean) => {
    const effectiveCollapsed = !isMobile && isCollapsed;
    return (
      <div className={sbClasses.footer}>
        <button
          type="button"
          onClick={() => {
            if (isMobile) setIsMobileOpen(false);
            logout();
          }}
          disabled={isPending}
          aria-label="Logout"
          className={sbClasses.logoutButton}
        >
          {isPending ? (
            <Loader2 size={20} className="shrink-0 animate-spin" />
          ) : (
            <LogOut size={20} className="shrink-0" />
          )}
          <span
            className={`transition-all duration-300 ease-in-out whitespace-nowrap overflow-hidden ${
              effectiveCollapsed
                ? 'lg:max-w-0 lg:opacity-0 lg:pointer-events-none'
                : 'max-w-xs opacity-100'
            }`}
          >
            {isPending ? 'Logging out...' : 'Logout'}
          </span>
        </button>
      </div>
    );
  };

  const mobileHeader = (
    <div className="flex items-center justify-between h-16 px-4 border-b border-zinc-800 shrink-0">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-zinc-100 rounded-md flex items-center justify-center shrink-0">
          <span className="text-zinc-950 font-bold text-lg">A</span>
        </div>
        <span className="font-semibold text-zinc-100 text-lg tracking-tight">
          Agentic
        </span>
      </div>
      <button
        type="button"
        onClick={() => setIsMobileOpen(false)}
        className="p-2 rounded-md hover:bg-[#27272A] text-[#A1A1AA] hover:text-zinc-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
        aria-label="Close navigation"
      >
        <X size={20} />
      </button>
    </div>
  );

  const desktopHeader = (
    <div className="flex items-center justify-between h-16 px-4 border-b border-zinc-800 overflow-hidden shrink-0">
      <div
        className={`flex items-center gap-2 overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${
          isCollapsed ? 'lg:w-0 lg:opacity-0' : 'w-auto opacity-100'
        }`}
      >
        <div className="w-8 h-8 bg-zinc-100 rounded-md flex items-center justify-center shrink-0">
          <span className="text-zinc-950 font-bold text-lg">A</span>
        </div>
        <span className="font-semibold text-zinc-100 text-lg tracking-tight">
          Agentic
        </span>
      </div>
      <button
        type="button"
        onClick={toggleCollapse}
        className={sbClasses.collapseToggle}
        aria-label={
          isCollapsed
            ? 'Expand sidebar navigation'
            : 'Collapse sidebar navigation'
        }
        aria-expanded={!isCollapsed}
        aria-controls="sidebar-nav"
      >
        <Menu size={20} className="text-[#A1A1AA] hover:text-zinc-100" />
      </button>
    </div>
  );

  return (
    <ResponsiveSidebarShell
      desktopWidthClass={isCollapsed ? 'lg:w-[72px]' : 'lg:w-64'}
      asideClassName={sbClasses.aside}
      ariaLabel="Main Navigation"
      mobileAriaLabel="Full mobile navigation"
      isMobileOpen={isMobileOpen}
      onMobileOpenChange={handleMobileOpenChange}
      mobileHeader={mobileHeader}
      desktopHeader={desktopHeader}
      renderNav={renderNav}
      renderFooter={renderFooter}
    />
  );
};
