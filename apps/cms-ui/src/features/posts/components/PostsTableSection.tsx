import React from 'react';
import { Clock, FileText, PenTool, Trash2 } from 'lucide-react';
import { CMS_THEME_CLASSES } from '@/tokens/colorTokens';
import { formatDateShort, formatDateTimeTooltip } from '@/utils/dateFormat.util';
import type { PageEntry } from '@/types/content.types';
import type { BlogPost } from '@/features/blog/api/blog.api';

const StatusBadge: React.FC<{ live: boolean }> = ({ live }) =>
  live ? (
    <span className={CMS_THEME_CLASSES.badges.live}>
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
      Published
    </span>
  ) : (
    <span className={CMS_THEME_CLASSES.badges.draft}>
      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
      Draft
    </span>
  );

export interface PostsTableSectionProps {
  activeBlog: { pageId: string; pageSlug: string } | null | undefined;
  visiblePosts: BlogPost[];
  pageItems: PageEntry[];
  onOpenPost: (postId: string) => void;
  onDeletePost: (post: BlogPost) => void;
  onOpenPage: (pageId: string) => void;
  onDeletePage: (target: { id: string; title: string }) => void;
  footer?: React.ReactNode;
}

/**
 * Responsive posts & page-sections list: spacious cards on mobile, full table on md+.
 */
export const PostsTableSection: React.FC<PostsTableSectionProps> = ({
  activeBlog,
  visiblePosts,
  pageItems,
  onOpenPost,
  onDeletePost,
  onOpenPage,
  onDeletePage,
  footer,
}) => {
  return (
    <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
      {/* Mobile card list (< 768px) */}
      <div className="md:hidden divide-y divide-border">
        {activeBlog
          ? visiblePosts.map((post) => {
              const fullUrl = `${activeBlog.pageSlug}#${post.slug}`;
              return (
                <div
                  key={post.id}
                  onClick={() => onOpenPost(post.id)}
                  className="p-4 space-y-2.5 hover:bg-muted/30 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="p-1.5 rounded-lg border shrink-0 bg-indigo-500/10 text-indigo-500 border-indigo-500/20">
                        <PenTool size={13} />
                      </span>
                      <span
                        className="text-xs font-mono text-muted-foreground truncate"
                        title={fullUrl}
                      >
                        {fullUrl}
                      </span>
                    </div>
                    <div className="shrink-0">
                      <StatusBadge live={post.status === 'published'} />
                    </div>
                  </div>

                  <h3
                    className="text-[15px] font-semibold text-foreground leading-snug line-clamp-2"
                    title={post.title}
                  >
                    {post.title}
                  </h3>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-border/60">
                    <div className="min-w-0 space-y-0.5 text-xs text-muted-foreground">
                      <p
                        className="truncate text-foreground/80 font-medium"
                        title={String(post.author ?? '—')}
                      >
                        {String(post.author ?? '—')}
                      </p>
                      <p
                        className="inline-flex items-center gap-1 whitespace-nowrap"
                        title={formatDateTimeTooltip(post.updatedAt)}
                      >
                        <Clock
                          size={11}
                          className="text-muted-foreground/60 shrink-0"
                        />
                        <span>{formatDateShort(post.updatedAt, 'Recent')}</span>
                      </p>
                    </div>
                    <div
                      role="presentation"
                      className="inline-flex items-center gap-1.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenPost(post.id)}
                        className={`${CMS_THEME_CLASSES.buttons.primary} text-xs py-1.5 px-3`}
                      >
                        Edit post
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePost(post)}
                        className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                        title="Delete post"
                        aria-label={`Delete ${post.title}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          : pageItems.map((p) => {
              const title =
                p.title || (p.data?.title as string) || 'Untitled Page';
              const slug = p.slug
                ? p.slug.startsWith('/')
                  ? p.slug
                  : `/${p.slug}`
                : '/';
              const displayTitle = slug === '/' ? 'Homepage' : title;
              const displaySlug = slug === '/' ? '/ (Home)' : slug;
              return (
                <div
                  key={p.id}
                  onClick={() => onOpenPage(p.id)}
                  className="p-4 space-y-2.5 hover:bg-muted/30 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="p-1.5 rounded-lg border shrink-0 bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                        <FileText size={13} />
                      </span>
                      <span
                        className="text-xs font-mono text-muted-foreground truncate"
                        title={displaySlug}
                      >
                        {displaySlug}
                      </span>
                    </div>
                    <div className="shrink-0">
                      <StatusBadge live={p.status === 'published'} />
                    </div>
                  </div>

                  <h3
                    className="text-[15px] font-semibold text-foreground leading-snug line-clamp-2"
                    title={displayTitle}
                  >
                    {displayTitle}
                  </h3>

                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-border/60">
                    <div className="flex items-center gap-2 min-w-0 text-xs text-muted-foreground">
                      <span className="inline-flex px-2 py-0.5 rounded-md text-[11px] font-medium bg-muted text-foreground border border-border shrink-0">
                        Page sections
                      </span>
                      <span
                        className="inline-flex items-center gap-1 whitespace-nowrap"
                        title={formatDateTimeTooltip(p.updatedAt || p.createdAt)}
                      >
                        <Clock
                          size={11}
                          className="text-muted-foreground/60 shrink-0"
                        />
                        <span>
                          {formatDateShort(
                            p.updatedAt || p.createdAt,
                            'Recent',
                          )}
                        </span>
                      </span>
                    </div>
                    <div
                      role="presentation"
                      className="inline-flex items-center gap-1.5 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onOpenPage(p.id)}
                        className={`${CMS_THEME_CLASSES.buttons.primary} text-xs py-1.5 px-3 whitespace-nowrap`}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePage({ id: p.id, title })}
                        className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                        title="Delete page"
                        aria-label={`Delete ${title}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
      </div>

      {/* Desktop table (>= 768px) */}
      <div className="hidden md:block overflow-x-auto custom-scrollbar">
        <table className="w-full text-left text-xs min-w-[720px]">
          <thead className="bg-muted/50 border-b border-border text-muted-foreground font-semibold">
            <tr>
              <th className="py-3.5 px-6">{activeBlog ? 'POST' : 'PAGE'}</th>
              <th className="py-3.5 px-4">{activeBlog ? 'AUTHOR' : 'TYPE'}</th>
              <th className="py-3.5 px-4">URL</th>
              <th className="py-3.5 px-4">LAST UPDATED</th>
              <th className="py-3.5 px-4">STATUS</th>
              <th className="py-3.5 px-6 text-right">ACTION</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {activeBlog
              ? visiblePosts.map((post) => {
                  const fullUrl = `${activeBlog.pageSlug}#${post.slug}`;
                  return (
                    <tr
                      key={post.id}
                      onClick={() => onOpenPost(post.id)}
                      className="hover:bg-muted/30 transition-colors group cursor-pointer"
                    >
                      <td className="py-4 px-6 max-w-[260px]">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-2 rounded-xl border shrink-0 bg-indigo-500/10 text-indigo-500 border-indigo-500/20">
                            <PenTool size={18} />
                          </div>
                          <p
                            className="text-sm font-bold text-foreground group-hover:text-primary transition-colors truncate"
                            title={post.title}
                          >
                            {post.title}
                          </p>
                        </div>
                      </td>
                      <td
                        className="py-4 px-4 text-muted-foreground max-w-[140px] truncate"
                        title={String(post.author ?? '—')}
                      >
                        {String(post.author ?? '—')}
                      </td>
                      <td
                        className="py-4 px-4 font-mono text-xs text-foreground max-w-[200px] truncate"
                        title={fullUrl}
                      >
                        {fullUrl}
                      </td>
                      <td
                        className="py-4 px-4 text-muted-foreground text-xs whitespace-nowrap"
                        title={formatDateTimeTooltip(post.updatedAt)}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Clock
                            size={12}
                            className="text-muted-foreground/60"
                          />
                          {formatDateShort(post.updatedAt, 'Recent')}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge live={post.status === 'published'} />
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div
                          role="presentation"
                          className="inline-flex items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onOpenPost(post.id)}
                            className={`${CMS_THEME_CLASSES.buttons.primary} text-xs py-1.5 px-3`}
                          >
                            Edit post
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeletePost(post)}
                            className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                            title="Delete post"
                            aria-label={`Delete ${post.title}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              : pageItems.map((p) => {
                  const title =
                    p.title || (p.data?.title as string) || 'Untitled Page';
                  const slug = p.slug
                    ? p.slug.startsWith('/')
                      ? p.slug
                      : `/${p.slug}`
                    : '/';
                  const displayTitle = slug === '/' ? 'Homepage' : title;
                  const displaySlug = slug === '/' ? '/ (Home)' : slug;
                  return (
                    <tr
                      key={p.id}
                      onClick={() => onOpenPage(p.id)}
                      className="hover:bg-muted/30 transition-colors group cursor-pointer"
                    >
                      <td className="py-4 px-6 max-w-[260px]">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-2 rounded-xl border shrink-0 bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                            <FileText size={18} />
                          </div>
                          <p
                            className="text-sm font-bold text-foreground group-hover:text-primary transition-colors truncate"
                            title={displayTitle}
                          >
                            {displayTitle}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex px-2.5 py-1 rounded-md text-xs font-medium bg-muted text-foreground border border-border whitespace-nowrap">
                          Page sections
                        </span>
                      </td>
                      <td
                        className="py-4 px-4 font-mono text-xs text-foreground max-w-[200px] truncate"
                        title={displaySlug}
                      >
                        {displaySlug}
                      </td>
                      <td
                        className="py-4 px-4 text-muted-foreground text-xs whitespace-nowrap"
                        title={formatDateTimeTooltip(p.updatedAt || p.createdAt)}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Clock
                            size={12}
                            className="text-muted-foreground/60"
                          />
                          {formatDateShort(p.updatedAt || p.createdAt, 'Recent')}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge live={p.status === 'published'} />
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div
                          role="presentation"
                          className="inline-flex items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onOpenPage(p.id)}
                            className={`${CMS_THEME_CLASSES.buttons.primary} text-xs py-1.5 px-3 whitespace-nowrap`}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeletePage({ id: p.id, title })}
                            className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                            title="Delete page"
                            aria-label={`Delete ${title}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
          </tbody>
        </table>
      </div>
      {footer}
    </div>
  );
};
