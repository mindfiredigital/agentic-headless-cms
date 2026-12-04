import { SCREEN_NAMES } from '@/constants/screenNames.constants';

export const APP_TITLE = 'Agentic CMS';

/** [path segment prefix, page title]; matched by longest prefix. */
export const ROUTE_TITLES: ReadonlyArray<readonly [string, string]> = [
  ['/login', 'Sign in'],
  ['/forgot-password', 'Forgot password'],
  ['/reset-password', 'Reset password'],
  ['/accept-invite', 'Accept invite'],
  ['/mfa-reset-complete', 'MFA reset'],
  ['/request-access', 'Request access'],
  ['/access-denied', 'Access denied'],
  ['/sites', SCREEN_NAMES.SITES],
  ['/users', SCREEN_NAMES.USERS],
  ['/users/roles', SCREEN_NAMES.ROLES],
  ['/users/mfa-requests', SCREEN_NAMES.MFA_REQUESTS],
  ['/security', SCREEN_NAMES.SECURITY],
  ['/audit-logs', SCREEN_NAMES.AUDIT_LOGS],
  ['/audit-log', SCREEN_NAMES.AUDIT_LOGS],
  ['/media', SCREEN_NAMES.MEDIA],
  ['/collections', 'Collections'],
  ['/posts', SCREEN_NAMES.POSTS],
  ['/error', 'Error'],
];

/** Workspace sub-route suffixes under /sites/:siteId/... */
export const WORKSPACE_ROUTE_TITLES: ReadonlyArray<readonly [string, string]> = [
  ['/posts/editor/', 'Edit content'],
  ['/posts/blog/', 'Post studio'],
  ['/posts', SCREEN_NAMES.POSTS],
  ['/pages/', SCREEN_NAMES.PAGE_BUILDER],
  ['/pages', SCREEN_NAMES.PAGES],
  ['/inbox', SCREEN_NAMES.INBOX],
  ['/media', SCREEN_NAMES.MEDIA],
  ['/menus', SCREEN_NAMES.NAVIGATION_MENUS],
  ['/design', SCREEN_NAMES.SHARED_CONTENT],
  ['/theme', SCREEN_NAMES.THEMES],
  ['/settings', SCREEN_NAMES.SITE_SETTINGS],
  ['/developer/schemas', SCREEN_NAMES.SCHEMA_BUILDER],
  ['/developer/templates', SCREEN_NAMES.LAYOUT_BLOCKS],
];
