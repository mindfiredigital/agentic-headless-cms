import { isPageEntry } from '@/lib/entryKinds';
import { SCREEN_NAMES } from '@/constants/screenNames.constants';
import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  NavLink,
  Link,
  useParams,
  useLocation,
  useMatch,
} from 'react-router-dom';
import {
  ArrowLeft,
  Globe,
  ExternalLink,
  FileText,
  Files,
  Image as ImageIcon,
  Compass,
  Settings,
  Puzzle,
  Palette,
  Lock,
  LogOut,
  Loader2,
  Menu,
  X,
  Layers,
  Inbox,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import {
  postsApi,
  extractArrayPayload,
} from '../../features/posts/api/posts.api';
import type { ContentCollectionMeta, PageEntry } from '@/types/content.types';
import { useAuthStore } from '../../features/auth/store/auth.store';
import { useLogoutMutation } from '../../features/auth/hooks/useAuthMutations';
import { isUserAdmin } from '../../features/access/constants/access.constants';
import { CMS_THEME_CLASSES } from '@/tokens/colorTokens';
import { useCan } from '@/hooks/useCan';
import { ResponsiveSidebarShell } from './ResponsiveSidebarShell';
import { getUserDisplayName, getUserInitials } from '@/utils/userDisplay.util';

export const SiteWorkspaceSidebar = () => {
  const isBuilderRoute = Boolean(useMatch('/sites/:siteId/pages/:pageId'));
  const [isCollapsed, setIsCollapsed] = useState(isBuilderRoute);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { siteId = '' } = useParams<{ siteId: string }>();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const { mutate: logout, isPending: isLoggingOut } = useLogoutMutation();

  // Auto-collapse workspace sidebar while the visual page builder is open
  useEffect(() => {
    if (isBuilderRoute) {
      setIsCollapsed(true);
    }
  }, [isBuilderRoute]);

  const handleMobileOpenChange = useCallback((open: boolean) => {
    setIsMobileOpen(open);
  }, []);

  const can = useCan(siteId);
  const canContent = can(['manage_content', 'publish_content']);
  const canMedia = can(['manage_media', 'manage_content']);
  const canMenus = can('manage_appearance');
  const canSettings = can('manage_settings');

  const { sidebar: sbClasses, badges: badgeClasses } = CMS_THEME_CLASSES;

  const isSuperAdmin = isUserAdmin(user?.roles);
  const isDeveloperOrAdmin =
    isSuperAdmin ||
    user?.roles?.some((role: string) =>
      ['admin', 'super_admin', 'developer', 'designer'].includes(
        role.toLowerCase(),
      ),
    );

  const { data: rawCollections } = useQuery({
    queryKey: ['post-collections'],
    queryFn: () => postsApi.listCollections(),
    staleTime: 5 * 60 * 1000,
  });

  const collections = useMemo(
    () => extractArrayPayload<ContentCollectionMeta>(rawCollections),
    [rawCollections],
  );

  const activeSite = useMemo(() => {
    if (!collections.length || !siteId) return null;
    return (
      collections.find((c) => c.slug === siteId || c.id === siteId) || null
    );
  }, [collections, siteId]);

  const currentSlug = activeSite?.slug || siteId;
  const { data: rawPages } = useQuery({
    queryKey: ['collection-pages', currentSlug],
    queryFn: () => postsApi.listPagesForCollection(currentSlug),
    enabled: Boolean(currentSlug),
    staleTime: 5 * 60 * 1000,
  });

  const pages = useMemo(
    () => extractArrayPayload<PageEntry>(rawPages),
    [rawPages],
  );

  const siteName =
    activeSite?.name ||
    siteId.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) ||
    'Website Workspace';
  const siteDomain = (
    (activeSite?.metadata as Record<string, string>)?.domain || ''
  ).trim();
  const hasRealDomain = Boolean(
    siteDomain && !siteDomain.endsWith('.acme.com'),
  );
  const isStaging = activeSite?.status === 'staging';

  const postsCount = pages.filter((p) => p.data?.kind === 'post').length;
  const pagesCount = pages.filter(isPageEntry).length;

  const toggleCollapse = () => setIsCollapsed((prev) => !prev);

  const renderNav = (isMobile: boolean) => {
    const collapsed = !isMobile && isCollapsed;
    const closeIfMobile = () => {
      if (isMobile) setIsMobileOpen(false);
    };

    const navLinkClass = (isActive: boolean, prefixMatch?: string) => {
      const active =
        isActive ||
        (prefixMatch ? location.pathname.startsWith(prefixMatch) : false);
      return active ? sbClasses.navItemActive : sbClasses.navItemInactive;
    };

    return (
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {/* Site Context Card */}
        {!collapsed ? (
          <div className={sbClasses.siteCard}>
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="p-1 rounded bg-zinc-800/70 text-zinc-300 border border-zinc-700/60 shrink-0">
                  <Globe size={13} />
                </span>
                <span className={sbClasses.siteTitle}>{siteName}</span>
              </div>
              {hasRealDomain && (
                <a
                  href={
                    siteDomain.startsWith('http')
                      ? siteDomain
                      : `https://${siteDomain}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#A1A1AA] hover:text-white transition-colors p-1 rounded hover:bg-[#27272A]/70 shrink-0"
                  title="Open live website in new tab"
                  aria-label="Open live website in new tab"
                >
                  <ExternalLink size={12} />
                </a>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-[#A1A1AA] pl-6">
              <span className={sbClasses.siteDomain}>
                {hasRealDomain ? siteDomain : 'Not connected yet'}
              </span>
              <span className="text-zinc-600">•</span>
              {isStaging ? (
                <span className={badgeClasses.staging}>
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                  Staging
                </span>
              ) : (
                <span className={badgeClasses.live}>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live
                </span>
              )}
            </div>
          </div>
        ) : (
          <div
            className="p-2.5 border-b border-zinc-800/70 bg-[#17181D]/80 flex justify-center shrink-0"
            title={`${siteName} (${isStaging ? 'Staging' : 'Live'})`}
          >
            <span className="p-1.5 rounded bg-zinc-800/70 text-zinc-300 border border-zinc-700/60 relative">
              <Globe size={14} />
              <span
                className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ${
                  isStaging ? 'bg-indigo-400' : 'bg-emerald-500 animate-pulse'
                }`}
              />
            </span>
          </div>
        )}

        {/* Navigation Links */}
        <nav
          id={isMobile ? undefined : 'workspace-nav'}
          className="flex-1 overflow-y-auto py-3 px-3 space-y-4 custom-scrollbar"
        >
          <div>
            {!collapsed && (
              <p className={sbClasses.sectionHeader}>Content Studio</p>
            )}
            <ul className="space-y-1">
              {canContent && (
                <li>
                  <NavLink
                    to={`/sites/${siteId}/posts`}
                    onClick={closeIfMobile}
                    title={collapsed ? SCREEN_NAMES.POSTS : undefined}
                    aria-label={collapsed ? SCREEN_NAMES.POSTS : undefined}
                    className={({ isActive }) =>
                      navLinkClass(isActive, `/sites/${siteId}/posts`)
                    }
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText size={17} className="shrink-0 text-zinc-400" />
                      {!collapsed && <span className="truncate">{SCREEN_NAMES.POSTS}</span>}
                    </div>
                    {!collapsed && postsCount > 0 && (
                      <span className={sbClasses.counterBadge}>
                        {postsCount}
                      </span>
                    )}
                  </NavLink>
                </li>
              )}
              {canContent && (
                <li>
                  <NavLink
                    to={`/sites/${siteId}/pages`}
                    onClick={closeIfMobile}
                    title={collapsed ? SCREEN_NAMES.PAGES : undefined}
                    aria-label={collapsed ? SCREEN_NAMES.PAGES : undefined}
                    className={({ isActive }) =>
                      navLinkClass(isActive, `/sites/${siteId}/pages`)
                    }
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Files size={17} className="shrink-0 text-zinc-400" />
                      {!collapsed && <span className="truncate">{SCREEN_NAMES.PAGES}</span>}
                    </div>
                    {!collapsed && pagesCount > 0 && (
                      <span className={sbClasses.counterBadge}>
                        {pagesCount}
                      </span>
                    )}
                  </NavLink>
                </li>
              )}
              {canContent && (
                <li>
                  <NavLink
                    to={`/sites/${siteId}/inbox`}
                    onClick={closeIfMobile}
                    title={collapsed ? SCREEN_NAMES.INBOX : undefined}
                    aria-label={collapsed ? SCREEN_NAMES.INBOX : undefined}
                    className={({ isActive }) =>
                      navLinkClass(isActive, `/sites/${siteId}/inbox`)
                    }
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Inbox size={17} className="shrink-0 text-zinc-400" />
                      {!collapsed && <span className="truncate">{SCREEN_NAMES.INBOX}</span>}
                    </div>
                  </NavLink>
                </li>
              )}
              {canMedia && (
                <li>
                  <NavLink
                    to={`/sites/${siteId}/media`}
                    onClick={closeIfMobile}
                    title={collapsed ? SCREEN_NAMES.MEDIA : undefined}
                    aria-label={collapsed ? SCREEN_NAMES.MEDIA : undefined}
                    className={({ isActive }) => navLinkClass(isActive)}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ImageIcon size={17} className="shrink-0 text-zinc-400" />
                      {!collapsed && (
                        <span className="truncate">{SCREEN_NAMES.MEDIA}</span>
                      )}
                    </div>
                  </NavLink>
                </li>
              )}
            </ul>
          </div>

          <div>
            {!collapsed && <p className={sbClasses.sectionHeader}>Site Setup</p>}
            <ul className="space-y-1">
              {canMenus && (
                <li>
                  <NavLink
                    to={`/sites/${siteId}/menus`}
                    onClick={closeIfMobile}
                    title={collapsed ? SCREEN_NAMES.NAVIGATION_MENUS : undefined}
                    aria-label={collapsed ? SCREEN_NAMES.NAVIGATION_MENUS : undefined}
                    className={({ isActive }) => navLinkClass(isActive)}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Compass size={17} className="shrink-0 text-zinc-400" />
                      {!collapsed && (
                        <span className="truncate">{SCREEN_NAMES.NAVIGATION_MENUS}</span>
                      )}
                    </div>
                  </NavLink>
                </li>
              )}
              {canMenus && (
                <li>
                  <NavLink
                    to={`/sites/${siteId}/design`}
                    onClick={closeIfMobile}
                    title={collapsed ? SCREEN_NAMES.SHARED_CONTENT : undefined}
                    aria-label={collapsed ? SCREEN_NAMES.SHARED_CONTENT : undefined}
                    className={({ isActive }) => navLinkClass(isActive)}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Layers size={17} className="shrink-0 text-zinc-400" />
                      {!collapsed && (
                        <span className="truncate">{SCREEN_NAMES.SHARED_CONTENT}</span>
                      )}
                    </div>
                  </NavLink>
                </li>
              )}
              {canSettings && (
                <li>
                  <NavLink
                    to={`/sites/${siteId}/theme`}
                    onClick={closeIfMobile}
                    title={collapsed ? SCREEN_NAMES.THEMES : undefined}
                    aria-label={collapsed ? SCREEN_NAMES.THEMES : undefined}
                    className={({ isActive }) => navLinkClass(isActive)}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Palette size={17} className="shrink-0 text-zinc-400" />
                      {!collapsed && (
                        <span className="truncate">{SCREEN_NAMES.THEMES}</span>
                      )}
                    </div>
                  </NavLink>
                </li>
              )}
              {canSettings && (
                <li>
                  <NavLink
                    to={`/sites/${siteId}/settings`}
                    onClick={closeIfMobile}
                    title={collapsed ? SCREEN_NAMES.SITE_SETTINGS : undefined}
                    aria-label={collapsed ? SCREEN_NAMES.SITE_SETTINGS : undefined}
                    className={({ isActive }) => navLinkClass(isActive)}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Settings size={17} className="shrink-0 text-zinc-400" />
                      {!collapsed && (
                        <span className="truncate">{SCREEN_NAMES.SITE_SETTINGS}</span>
                      )}
                    </div>
                  </NavLink>
                </li>
              )}
            </ul>
          </div>

          {isDeveloperOrAdmin && (
            <div className="pt-2 border-t border-zinc-800/60">
              {!collapsed && (
                <p className={sbClasses.devSectionHeader}>
                  <Lock size={11} className="text-zinc-500" />
                  <span>Developer Studio</span>
                </p>
              )}
              <ul className="space-y-1">
                <li>
                  <NavLink
                    to={`/sites/${siteId}/developer/schemas`}
                    onClick={closeIfMobile}
                    title={collapsed ? SCREEN_NAMES.SCHEMA_BUILDER : undefined}
                    aria-label={collapsed ? SCREEN_NAMES.SCHEMA_BUILDER : undefined}
                    className={({ isActive }) => navLinkClass(isActive)}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Puzzle size={17} className="shrink-0 text-zinc-400" />
                      {!collapsed && (
                        <span className="truncate">{SCREEN_NAMES.SCHEMA_BUILDER}</span>
                      )}
                    </div>
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to={`/sites/${siteId}/developer/templates`}
                    onClick={closeIfMobile}
                    title={collapsed ? SCREEN_NAMES.LAYOUT_BLOCKS : undefined}
                    aria-label={collapsed ? SCREEN_NAMES.LAYOUT_BLOCKS : undefined}
                    className={({ isActive }) => navLinkClass(isActive)}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Palette size={17} className="shrink-0 text-zinc-400" />
                      {!collapsed && (
                        <span className="truncate">{SCREEN_NAMES.LAYOUT_BLOCKS}</span>
                      )}
                    </div>
                  </NavLink>
                </li>
              </ul>
            </div>
          )}
        </nav>
      </div>
    );
  };

  const renderFooter = (isMobile: boolean) => {
    const collapsed = !isMobile && isCollapsed;
    const displayName = getUserDisplayName(user);
    const initials = getUserInitials(user);

    return (
      <div className={sbClasses.footer}>
        {!collapsed && user && (
          <div className={sbClasses.userRow}>
            <div className={sbClasses.userAvatar}>{initials}</div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-zinc-200 truncate">
                {displayName}
              </p>
              <p className="text-xs text-[#A1A1AA] capitalize truncate">
                {user.roles?.join(', ') || 'Editor'}
              </p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            if (isMobile) setIsMobileOpen(false);
            logout();
          }}
          disabled={isLoggingOut}
          aria-label="Logout"
          title={collapsed ? 'Logout' : undefined}
          className={sbClasses.logoutButton}
        >
          {isLoggingOut ? (
            <Loader2 size={16} className="shrink-0 animate-spin" />
          ) : (
            <LogOut size={16} className="shrink-0" />
          )}
          {!collapsed && (
            <span>{isLoggingOut ? 'Logging out...' : 'Logout'}</span>
          )}
        </button>
      </div>
    );
  };

  const mobileHeader = (
    <div className="flex items-center justify-between h-14 px-3 border-b border-zinc-800 shrink-0">
      <Link
        to="/"
        onClick={() => setIsMobileOpen(false)}
        className="flex items-center gap-2 text-xs font-medium text-[#A1A1AA] hover:text-white px-2 py-1.5 rounded-md hover:bg-[#27272A]/70 transition-colors"
        title="Return to All Websites Directory"
      >
        <ArrowLeft size={14} className="shrink-0" />
        <span>Back to All Websites</span>
      </Link>
      <button
        type="button"
        onClick={() => setIsMobileOpen(false)}
        className="p-2 rounded-md hover:bg-[#27272A] text-[#A1A1AA] hover:text-zinc-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
        aria-label="Close navigation"
      >
        <X size={18} />
      </button>
    </div>
  );

  const desktopHeader = (
    <div className="flex items-center justify-between h-14 px-3 border-b border-zinc-800 shrink-0">
      <Link
        to="/"
        className={`${sbClasses.backButton} ${isCollapsed ? 'hidden' : 'flex'}`}
        title="Return to All Websites Directory"
      >
        <ArrowLeft size={14} className="shrink-0 text-[#A1A1AA]" />
        <span className="truncate">Back to All Websites</span>
      </Link>
      <button
        type="button"
        onClick={toggleCollapse}
        className={sbClasses.collapseToggle}
        aria-label={
          isCollapsed
            ? 'Expand workspace sidebar'
            : 'Collapse workspace sidebar'
        }
        aria-expanded={!isCollapsed}
        aria-controls="workspace-nav"
      >
        <Menu size={18} />
      </button>
    </div>
  );

  return (
    <ResponsiveSidebarShell
      desktopWidthClass={isCollapsed ? 'lg:w-[72px]' : 'lg:w-56'}
      asideClassName={sbClasses.aside}
      ariaLabel="Site Workspace Navigation"
      mobileAriaLabel="Full workspace navigation"
      isMobileOpen={isMobileOpen}
      onMobileOpenChange={handleMobileOpenChange}
      mobileHeader={mobileHeader}
      desktopHeader={desktopHeader}
      renderNav={renderNav}
      renderFooter={renderFooter}
    />
  );
};
