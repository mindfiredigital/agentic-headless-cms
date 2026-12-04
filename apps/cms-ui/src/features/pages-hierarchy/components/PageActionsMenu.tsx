import React from 'react';
import {
  CheckCircle2,
  Edit,
  ExternalLink,
  EyeOff,
  Globe,
  Layout,
  MoreHorizontal,
  Settings,
  Trash2,
} from 'lucide-react';
import { CMS_THEME_CLASSES } from '@/tokens/colorTokens';
import type { PageEntry } from '@/types/content.types';

export interface PageActionsMenuProps {
  siteId: string;
  pageId: string;
  pageTitle: string;
  pageSlug: string;
  rawPage: PageEntry;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onEditContent: () => void;
  onOpenBuilder: () => void;
  onOpenSettings: (page: PageEntry) => void;
  onRequestDelete: () => void;
  isSitePublic?: boolean;
  canPublish?: boolean;
  onTogglePublish?: (page: PageEntry) => void;
}

/**
 * Shared row/card actions control for PagesHierarchyPage (Edit + More menu).
 */
export const PageActionsMenu: React.FC<PageActionsMenuProps> = ({
  siteId,
  pageTitle,
  pageSlug,
  rawPage,
  isOpen,
  onToggle,
  onClose,
  onEditContent,
  onOpenBuilder,
  onOpenSettings,
  onRequestDelete,
  isSitePublic = false,
  canPublish = false,
  onTogglePublish,
}) => {
  const isPublished = rawPage.status === 'published';
  return (
    <div
      role="presentation"
      className="inline-flex items-center justify-end gap-1.5 relative shrink-0"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={onEditContent}
        className={`${CMS_THEME_CLASSES.buttons.primary} text-xs py-1.5 px-3 whitespace-nowrap`}
        title="Edit page content"
      >
        <Edit size={12} />
        <span>Edit</span>
      </button>

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-label={`More actions for ${pageTitle}`}
        title="More actions"
        className={`${CMS_THEME_CLASSES.buttons.secondary} p-2`}
      >
        <MoreHorizontal size={14} />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-1 z-30 w-44 rounded-xl border border-border bg-card shadow-xl py-1 text-left"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              onOpenBuilder();
            }}
            className="w-full px-3 py-2 text-xs text-foreground hover:bg-muted flex items-center gap-2"
          >
            <Layout size={13} className="text-indigo-400" />
            <span>Page builder</span>
          </button>
          <a
            role="menuitem"
            href={`/sites/${siteId}/preview${pageSlug === '/' ? '' : pageSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="w-full px-3 py-2 text-xs text-foreground hover:bg-muted flex items-center gap-2"
          >
            <ExternalLink size={13} className="text-muted-foreground" />
            <span>Preview</span>
          </a>
          {isPublished && isSitePublic && (
            <a
              role="menuitem"
              href={`/live/${siteId}${pageSlug === '/' ? '' : pageSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="w-full px-3 py-2 text-xs text-emerald-500 hover:bg-muted flex items-center gap-2"
            >
              <Globe size={13} />
              <span>View live</span>
            </a>
          )}
          {canPublish && onTogglePublish && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onClose();
                onTogglePublish(rawPage);
              }}
              className="w-full px-3 py-2 text-xs text-foreground hover:bg-muted flex items-center gap-2"
            >
              {isPublished ? (
                <>
                  <EyeOff size={13} className="text-amber-500" />
                  <span>Unpublish (Draft)</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={13} className="text-emerald-500" />
                  <span>Publish (Go Live)</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              onOpenSettings(rawPage);
            }}
            className="w-full px-3 py-2 text-xs text-foreground hover:bg-muted flex items-center gap-2"
          >
            <Settings size={13} className="text-muted-foreground" />
            <span>Settings</span>
          </button>
          <div className="my-1 border-t border-border" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              onRequestDelete();
            }}
            className="w-full px-3 py-2 text-xs text-destructive hover:bg-destructive/10 flex items-center gap-2"
          >
            <Trash2 size={13} />
            <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
};
