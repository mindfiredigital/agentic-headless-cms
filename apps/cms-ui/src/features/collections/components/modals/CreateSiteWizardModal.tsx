import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  X,
  Globe,
  ArrowRight,
  ArrowLeft,
  Rocket,
  Loader2,
  Check,
  LayoutTemplate,
  Copy,
  FilePlus2,
  Newspaper,
  FileText,
  Eye,
} from 'lucide-react';
import { TemplatePreviewModal } from './TemplatePreviewModal';
import type { CrossSiteSharedTemplate } from '@/features/posts/types/posts.types';
import { collectionsApi } from '../../api/collections.api';
import { postsApi, extractArrayPayload } from '@/features/posts/api/posts.api';
import { useCmsToast } from '@/hooks/useCmsToast';
import { BlogTypePicker } from '@/features/blog/components/BlogTypePicker';
import { BLOG_TYPES } from '@/features/blog/constants/blogTypes';
import { blogApi } from '@/features/blog/api/blog.api';
import {
  DEFAULT_ARTICLE_SETTINGS,
  normalizeUrlPrefix,
} from '@/hooks/useSiteConfig';
import type { ContentCollectionMeta } from '@/features/posts/types/posts.types';
import { getStarterPagesForCategory } from '../../constants/starter-pages.constants';
import { toSlug as slugify } from '@/utils/apiId.util';
import type {
  CreateSiteWizardModalProps,
  WizardStepId as StepId,
  WizardStartMode as StartMode,
} from '../../types/createSiteWizard.types';

export type { CreateSiteWizardModalProps, StepId, StartMode };

const OptionCard: React.FC<{
  selected: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  title: string;
  description: string;
  children?: React.ReactNode;
}> = ({ selected, onClick, icon, title, description, children }) => (
  <div
    className={`rounded-xl border transition-colors ${
      selected
        ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
        : 'border-border bg-card hover:border-primary/40'
    }`}
  >
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className="w-full text-left p-4 flex items-start gap-3"
    >
      <span
        className={`mt-0.5 h-4 w-4 shrink-0 rounded-full border flex items-center justify-center ${
          selected
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-border'
        }`}
      >
        {selected && <Check size={10} />}
      </span>
      {icon && (
        <span className="mt-0.5 text-muted-foreground shrink-0">{icon}</span>
      )}
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-foreground">
          {title}
        </span>
        <span className="block text-xs text-muted-foreground mt-0.5">
          {description}
        </span>
      </span>
    </button>
    {selected && children && <div className="px-4 pb-4 pl-11">{children}</div>}
  </div>
);

export const CreateSiteWizardModal: React.FC<CreateSiteWizardModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useCmsToast();

  // Basics
  const [siteName, setSiteName] = useState('');
  const [siteSlug, setSiteSlug] = useState('');
  const [domain, setDomain] = useState('');
  const [environment, setEnvironment] = useState<'live' | 'staging'>('live');

  // How to start
  const [startMode, setStartMode] = useState<StartMode>('blank');
  const [sourceSiteId, setSourceSiteId] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [templateFilter, setTemplateFilter] = useState<'all' | string>('all');

  // Articles
  const [hasArticles, setHasArticles] = useState(true);
  const [blogTypeIds, setBlogTypeIds] = useState<string[]>(['engineering']);
  const [urlPrefix, setUrlPrefix] = useState(
    DEFAULT_ARTICLE_SETTINGS.urlPrefix,
  );

  // Starter pages
  const [starterPages, setStarterPages] = useState<Record<string, boolean>>({
    home: true,
    about: true,
    contact: true,
    services: false,
  });

  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [attemptedContinue, setAttemptedContinue] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [previewTemplate, setPreviewTemplate] =
    useState<CrossSiteSharedTemplate | null>(null);

  const { data: rawCollections } = useQuery({
    queryKey: ['post-collections'],
    queryFn: () => postsApi.listCollections(),
    enabled: isOpen,
    staleTime: 5 * 60 * 1000,
  });
  const existingSites = useMemo(
    () => extractArrayPayload<ContentCollectionMeta>(rawCollections),
    [rawCollections],
  );
  const templates = useMemo(
    () => postsApi.getSharedTemplates(existingSites),
    [existingSites],
  );

  const templateCategories = useMemo(
    () => [
      { key: 'all', label: 'All' },
      { key: 'retail', label: 'Retail' },
      { key: 'ecommerce', label: 'E-Commerce' },
      { key: 'saas', label: 'SaaS' },
      { key: 'portfolio', label: 'Agency' },
      { key: 'blog', label: 'Editorial' },
      { key: 'real-estate', label: 'Real Estate' },
      { key: 'restaurant', label: 'Hospitality' },
      { key: 'course', label: 'Education' },
    ],
    [],
  );

  const getTemplateCategoryLabel = (rawCategory: string | undefined) => {
    const cat = (rawCategory || '').toLowerCase();
    if (cat === 'retail' || cat.includes('boutique') || cat.includes('fashion'))
      return 'Retail';
    if (cat === 'ecommerce' || cat.includes('amazon') || cat.includes('shop'))
      return 'E-Commerce';
    if (cat === 'saas' || cat.includes('software')) return 'SaaS';
    if (cat === 'portfolio' || cat.includes('agency')) return 'Agency';
    if (cat === 'blog' || cat === 'editorial' || cat.includes('news'))
      return 'Editorial';
    if (cat === 'real-estate' || cat === 'realestate') return 'Real Estate';
    if (cat === 'restaurant' || cat.includes('culinary')) return 'Hospitality';
    if (cat === 'course' || cat === 'education') return 'Education';
    return rawCategory || 'General';
  };

  const filteredTemplates = useMemo(() => {
    if (templateFilter === 'all') return templates;
    return templates.filter((t) => {
      const cat = (t.category || '').toLowerCase();
      if (templateFilter === 'retail')
        return (
          cat === 'retail' ||
          cat.includes('boutique') ||
          cat.includes('fashion')
        );
      if (templateFilter === 'ecommerce')
        return (
          cat === 'ecommerce' || cat.includes('amazon') || cat.includes('shop')
        );
      if (templateFilter === 'saas')
        return cat === 'saas' || cat.includes('software');
      if (templateFilter === 'portfolio')
        return cat === 'portfolio' || cat.includes('agency');
      if (templateFilter === 'blog')
        return cat === 'blog' || cat === 'editorial' || cat.includes('news');
      if (templateFilter === 'real-estate')
        return cat === 'real-estate' || cat === 'realestate';
      if (templateFilter === 'restaurant')
        return cat === 'restaurant' || cat.includes('culinary');
      if (templateFilter === 'course')
        return cat === 'course' || cat === 'education';
      return cat === templateFilter;
    });
  }, [templates, templateFilter]);

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === templateId),
    [templates, templateId],
  );
  const sourceSite = useMemo(
    () => existingSites.find((s) => s.id === sourceSiteId),
    [existingSites, sourceSiteId],
  );

  const activeCategory = useMemo(() => {
    if (startMode === 'template' && selectedTemplate) {
      return selectedTemplate.category || 'general';
    }
    if (startMode === 'existing' && sourceSite) {
      return (sourceSite.metadata?.category as string) || 'general';
    }
    return 'general';
  }, [startMode, selectedTemplate, sourceSite]);

  const availableStarterPages = useMemo(
    () => getStarterPagesForCategory(activeCategory),
    [activeCategory],
  );

  // Synchronize starter page selections when template category changes
  useEffect(() => {
    const nextSelection: Record<string, boolean> = {};
    availableStarterPages.forEach((p, idx) => {
      nextSelection[p.key] = idx < 3;
    });
    setStarterPages(nextSelection);
  }, [availableStarterPages]);

  const steps: StepId[] = useMemo(
    () =>
      hasArticles
        ? ['basics', 'start', 'articles', 'blog', 'pages', 'review']
        : ['basics', 'start', 'articles', 'pages', 'review'],
    [hasArticles],
  );
  const step = steps[stepIndex] ?? 'basics';
  const finalSlug = siteSlug || slugify(siteName);

  const slugTaken = existingSites.some((s) => s.slug === finalSlug);

  const stepError = (): string | null => {
    switch (step) {
      case 'basics':
        if (!siteName.trim()) return 'Website name is required.';
        if (!finalSlug) return 'The name needs at least one letter or number.';
        if (slugTaken)
          return 'A website with this address already exists. Try a different name.';
        return null;
      case 'start':
        if (startMode === 'existing' && !sourceSiteId)
          return 'Select an existing website to copy.';
        if (startMode === 'template' && !templateId)
          return 'Select a site template to continue.';
        return null;
      case 'blog':
        if (blogTypeIds.length === 0)
          return 'Select at least one blog post type, or go back and choose pages only.';
        return null;
      default:
        return null;
    }
  };
  const error = stepError();

  const shouldShowError = () => {
    if (!error) return false;
    if (step === 'basics') {
      return Boolean(touchedFields.siteName || attemptedContinue);
    }
    if (step === 'start') {
      return (
        attemptedContinue ||
        (startMode === 'existing' && touchedFields.sourceSiteId) ||
        (startMode === 'template' && touchedFields.templateId)
      );
    }
    if (step === 'blog') {
      return attemptedContinue || Boolean(touchedFields.blogTypeIds);
    }
    return attemptedContinue;
  };

  const handleNameChange = (name: string) => {
    setSiteName(name);
    const generated = slugify(name);
    setSiteSlug(generated);
  };

  const resetAndClose = () => {
    setSiteName('');
    setSiteSlug('');
    setDomain('');
    setEnvironment('live');
    setStartMode('blank');
    setSourceSiteId('');
    setTemplateId('');
    setTemplateFilter('all');
    setHasArticles(true);
    setBlogTypeIds(['engineering']);
    setUrlPrefix(DEFAULT_ARTICLE_SETTINGS.urlPrefix);
    setStarterPages({
      home: true,
      about: true,
      contact: true,
      services: false,
    });
    setTouchedFields({});
    setAttemptedContinue(false);
    setStepIndex(0);
    setPreviewTemplate(null);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        resetAndClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const createSiteMutation = useMutation({
    mutationFn: async () => {
      const finalDomain = domain.trim();

      // 1. Create the website, optionally starting from another site or template
      let created: { id: string; metadata?: Record<string, unknown> };
      if (startMode === 'existing') {
        const source = existingSites.find((s) => s.id === sourceSiteId);
        if (!source)
          throw new Error('The website to copy from no longer exists.');
        created = await postsApi.forkSchema(source, siteName.trim(), finalSlug);
      } else if (startMode === 'template') {
        const tpl = templates.find((t) => t.id === templateId);
        if (!tpl)
          throw new Error('The selected template is no longer available.');
        created = await postsApi.forkTemplate(tpl, siteName.trim(), finalSlug);
      } else {
        created = await collectionsApi.createSchema({
          name: siteName.trim(),
          slug: finalSlug,
          description: `Digital property for ${siteName.trim()}${finalDomain ? ` (${finalDomain})` : ''}`,
        });
      }

      // 2. Save the answers from the wizard as the website's configuration
      const pickedPages = availableStarterPages.filter(
        (p) => starterPages[p.key],
      );
      await collectionsApi.updateSchema(created.id, {
        metadata: {
          ...(created.metadata ?? {}),
          domain: finalDomain || '',
          status: environment,
          hasArticles,
          starterPages: pickedPages.map((p) => p.key),
          articles: hasArticles
            ? { sectionName: 'Blog', urlPrefix: normalizeUrlPrefix(urlPrefix) }
            : undefined,
        },
      });

      // 3. Create the starter pages with actual visual layouts and distinct custom schemas
      const failed: string[] = [];
      for (const p of pickedPages) {
        try {
          await collectionsApi.createPage(finalSlug, {
            title: p.title,
            slug: p.slug,
            description: p.description,
            body: p.body,
            _schemas: p.schemas,
          });
        } catch (err) {
          console.error(
            `CreateSiteWizard: failed to create page "${p.title}"`,
            err,
          );
          failed.push(p.title);
        }
      }

      // 4. Create the blog pages (one per chosen blog type) with their templates
      if (hasArticles) {
        for (const id of blogTypeIds) {
          const def = BLOG_TYPES.find((t) => t.id === id);
          if (!def) continue;
          try {
            await blogApi.createBlogType(
              finalSlug,
              def,
              normalizeUrlPrefix(urlPrefix),
            );
          } catch (err) {
            console.error(
              `CreateSiteWizard: failed to create blog type "${def.name}"`,
              err,
            );
            failed.push(`${def.name} blog`);
          }
        }
      }

      return { slug: finalSlug, failedPages: failed };
    },
    onSuccess: ({ slug, failedPages }) => {
      queryClient.invalidateQueries({ queryKey: ['post-collections'] });
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      if (failedPages.length > 0) {
        toast.show({
          title: 'Website created',
          message: `"${siteName}" is ready, but these could not be created: ${failedPages.join(', ')}. Add them later from Pages or Site Settings.`,
          type: 'warning',
        });
      } else {
        toast.show({
          title: 'Website created',
          message: `"${siteName}" is ready with the selected starter pages.`,
          type: 'success',
        });
      }
      resetAndClose();
      if (onSuccess) onSuccess(slug);
      else navigate(`/sites/${slug}/posts`);
    },
    onError: (err) => {
      toast.show({
        title: 'Could not create the website',
        message:
          err instanceof Error && err.message
            ? err.message
            : 'Something went wrong while creating the website. Please try again.',
        type: 'error',
      });
    },
  });

  if (!isOpen) return null;

  const isLast = step === 'review';
  const progress = ((stepIndex + 1) / steps.length) * 100;

  const inputClass =
    'w-full text-sm px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Create a New Website"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          resetAndClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[90vh] sm:h-[650px] max-h-[95vh]">
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
              <Globe size={18} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Create a new website
              </h2>
              <p className="text-xs text-muted-foreground">
                Step {stepIndex + 1} of {steps.length}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="h-1 bg-muted" aria-hidden>
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
          {step === 'basics' && (
            <>
              <h3 className="text-base font-semibold text-foreground">
                Website name
              </h3>
              <div>
                <label
                  htmlFor="wiz-name"
                  className="block text-xs font-semibold text-foreground mb-1.5"
                >
                  Website name <span className="text-destructive">*</span>
                </label>
                <input
                  id="wiz-name"
                  autoFocus
                  type="text"
                  value={siteName}
                  onChange={(e) => {
                    setTouchedFields((prev) => ({ ...prev, siteName: true }));
                    handleNameChange(e.target.value);
                  }}
                  onBlur={() =>
                    setTouchedFields((prev) => ({ ...prev, siteName: true }))
                  }
                  placeholder="e.g. Corporate Website, Marketing Portal"
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="wiz-domain"
                  className="block text-xs font-semibold text-foreground mb-1.5"
                >
                  Website address
                </label>
                <input
                  id="wiz-domain"
                  type="text"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder="example.com"
                  className={`${inputClass} font-mono`}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Leave empty if not connected yet. Configurable later in Site Settings.
                </p>
              </div>
              <div
                role="radiogroup"
                aria-label="Environment"
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <OptionCard
                  selected={environment === 'live'}
                  onClick={() => setEnvironment('live')}
                  title="Live"
                  description="Visitors can see it"
                />
                <OptionCard
                  selected={environment === 'staging'}
                  onClick={() => setEnvironment('staging')}
                  title="Staging"
                  description="Private, for testing"
                />
              </div>
            </>
          )}

          {step === 'start' && (
            <>
              <h3 className="text-base font-semibold text-foreground">
                Starting point
              </h3>
              <div
                role="radiogroup"
                aria-label="Starting point"
                className="space-y-3"
              >
                <OptionCard
                  selected={startMode === 'blank'}
                  onClick={() => setStartMode('blank')}
                  icon={<FilePlus2 size={16} />}
                  title="Start fresh"
                  description="A clean website with the standard page structure."
                />
                <OptionCard
                  selected={startMode === 'existing'}
                  onClick={() => setStartMode('existing')}
                  icon={<Copy size={16} />}
                  title="Copy an existing website"
                  description="Reuse the sections and fields of an existing website. Its content is not copied."
                >
                  <select
                    aria-label="Website to copy"
                    value={sourceSiteId}
                    onChange={(e) => setSourceSiteId(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Choose a website…</option>
                    {existingSites.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </OptionCard>
                <OptionCard
                  selected={startMode === 'template'}
                  onClick={() => setStartMode('template')}
                  icon={<LayoutTemplate size={16} />}
                  title="Use a site template"
                  description="Start from a pre-built website structure."
                >
                  <div className="space-y-3 pt-1">
                    {/* Category Filter Pills */}
                    <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                      {templateCategories.map((c) => (
                        <button
                          key={c.key}
                          type="button"
                          onClick={() => setTemplateFilter(c.key)}
                          className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${
                            templateFilter === c.key
                              ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                              : 'bg-muted/70 text-muted-foreground hover:text-foreground hover:bg-muted'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>

                    {/* Single-scroll Template Card Gallery */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {filteredTemplates.map((t) => {
                        const isPicked = t.id === templateId;
                        const categoryLabel = getTemplateCategoryLabel(
                          t.category,
                        );
                        const pageSample = getStarterPagesForCategory(
                          t.category,
                        ).slice(0, 3);
                        return (
                          <div
                            key={t.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => setTemplateId(t.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setTemplateId(t.id);
                              }
                            }}
                            className={`p-3 rounded-lg border text-left cursor-pointer transition-all flex flex-col justify-between ${
                              isPicked
                                ? 'border-primary bg-primary/10 ring-1 ring-primary shadow-xs'
                                : 'border-border bg-card/60 hover:border-primary/40 hover:bg-muted/30'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-1 mb-1">
                                <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-primary/15 text-primary">
                                  {categoryLabel}
                                </span>
                                {isPicked && (
                                  <span className="flex items-center gap-0.5 text-xs font-bold text-primary">
                                    <Check size={12} /> Selected
                                  </span>
                                )}
                              </div>
                              <h4 className="text-sm font-bold text-foreground leading-snug">
                                {t.title}
                              </h4>
                              <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                                {t.description}
                              </p>
                            </div>
                            <div className="mt-2.5 pt-2 border-t border-border/50 flex flex-col gap-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs text-muted-foreground truncate">
                                  By{' '}
                                  <span className="font-medium text-foreground">
                                    {t.authorSite}
                                  </span>
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPreviewTemplate(t);
                                  }}
                                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline shrink-0"
                                >
                                  <Eye size={12} />
                                  Preview
                                </button>
                              </div>
                              <div className="flex items-center gap-1 flex-wrap">
                                <span className="text-xs text-muted-foreground font-mono">
                                  Pages:
                                </span>
                                {pageSample.map((p) => (
                                  <span
                                    key={p.key}
                                    className="text-xs bg-muted px-1.5 py-0.5 rounded text-foreground font-mono"
                                  >
                                    {p.slug}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </OptionCard>
              </div>
            </>
          )}

          {step === 'articles' && (
            <>
              <h3 className="text-base font-semibold text-foreground">
                Blog setup
              </h3>
              <div
                role="radiogroup"
                aria-label="Articles"
                className="space-y-3"
              >
                <OptionCard
                  selected={hasArticles}
                  onClick={() => setHasArticles(true)}
                  icon={<Newspaper size={16} />}
                  title="Yes, add a blog"
                  description="Choose from ready-made blog types and write posts in a distraction-free studio."
                />
                <OptionCard
                  selected={!hasArticles}
                  onClick={() => setHasArticles(false)}
                  icon={<FileText size={16} />}
                  title="No, pages only"
                  description="Focus on updating page content such as the hero, features and FAQs. A blog can be added later in Site Settings."
                />
              </div>
            </>
          )}

          {step === 'blog' && (
            <>
              <h3 className="text-base font-semibold text-foreground">
                Blog post types
              </h3>
              <p className="text-xs text-muted-foreground -mt-2">
                Each type comes with ready-made fields and a connected blog page.
                Select one or more.
              </p>
              <BlogTypePicker
                selected={blogTypeIds}
                onChange={setBlogTypeIds}
              />
              <div>
                <label
                  htmlFor="wiz-prefix"
                  className="block text-xs font-semibold text-foreground mb-1.5"
                >
                  Blog address prefix
                </label>
                <input
                  id="wiz-prefix"
                  type="text"
                  value={urlPrefix}
                  onChange={(e) => setUrlPrefix(e.target.value)}
                  className={`${inputClass} font-mono max-w-xs`}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  e.g. {normalizeUrlPrefix(urlPrefix)}/
                  {blogTypeIds[0] ?? 'engineering'}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                Custom blog types can also be created later in Site Settings.
              </p>
            </>
          )}

          {step === 'pages' && (
            <>
              <div>
                <h3 className="text-base font-semibold text-foreground">
                  Starter pages
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Each page comes with a ready-made layout.
                </p>
              </div>
              <div
                role="group"
                aria-label="Starter pages"
                className="space-y-2"
              >
                {availableStarterPages.map((p) => {
                  const isChecked = !!starterPages[p.key];
                  return (
                    <button
                      key={p.key}
                      type="button"
                      role="checkbox"
                      aria-checked={isChecked}
                      aria-label={p.title}
                      onClick={() =>
                        setStarterPages((prev) => ({
                          ...prev,
                          [p.key]: !prev[p.key],
                        }))
                      }
                      className={`w-full text-left flex items-start gap-3 p-3.5 rounded-xl border transition-colors ${
                        isChecked
                          ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                          : 'border-border bg-card hover:border-primary/40'
                      }`}
                    >
                      <span
                        className={`mt-0.5 h-4 w-4 shrink-0 rounded border flex items-center justify-center ${
                          isChecked
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border'
                        }`}
                      >
                        {isChecked && <Check size={11} />}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-foreground">
                            {p.title}
                          </span>
                          <span className="text-xs font-mono bg-muted text-muted-foreground px-1.5 py-0.5 rounded">
                            {p.slug}
                          </span>
                          {p.badge && (
                            <span className="text-xs font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                              {p.badge}
                            </span>
                          )}
                        </span>
                        <span className="block text-xs text-muted-foreground mt-0.5">
                          {p.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {step === 'review' && (
            <>
              <h3 className="text-base font-semibold text-foreground">
                Review
              </h3>
              <dl className="rounded-xl border border-border divide-y divide-border text-sm">
                {[
                  { label: 'Name', value: siteName, targetStep: 'basics' as StepId },
                  {
                    label: 'Address',
                    value: domain.trim() || 'Not connected yet',
                    targetStep: 'basics' as StepId,
                  },
                  {
                    label: 'Environment',
                    value: environment === 'live' ? 'Live' : 'Staging',
                    targetStep: 'basics' as StepId,
                  },
                  {
                    label: 'Starting point',
                    value:
                      startMode === 'blank'
                        ? 'Start fresh'
                        : startMode === 'existing'
                          ? `Copy of ${sourceSite?.name ?? 'a website'}`
                          : (selectedTemplate?.title ?? 'Template'),
                    targetStep: 'start' as StepId,
                  },
                  {
                    label: 'Blog',
                    value: hasArticles
                      ? `${blogTypeIds
                          .map(
                            (id) => BLOG_TYPES.find((t) => t.id === id)?.name,
                          )
                          .filter(Boolean)
                          .join(', ')} at ${normalizeUrlPrefix(urlPrefix)}`
                      : 'Off (pages only)',
                    targetStep: (hasArticles ? 'blog' : 'articles') as StepId,
                  },
                  {
                    label: 'Starter pages',
                    value:
                      availableStarterPages
                        .filter((p) => starterPages[p.key])
                        .map((p) => p.title)
                        .join(', ') || 'None',
                    targetStep: 'pages' as StepId,
                  },
                ].map((row) => {
                  const targetIdx = steps.indexOf(row.targetStep);
                  return (
                    <div
                      key={row.label}
                      className="flex items-start justify-between gap-4 px-4 py-2.5"
                    >
                      <dt className="text-muted-foreground">{row.label}</dt>
                      <dd className="flex items-center gap-3 font-medium text-foreground text-right">
                        <span>{row.value}</span>
                        {targetIdx >= 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setAttemptedContinue(false);
                              setStepIndex(targetIdx);
                            }}
                            className="text-xs font-medium text-primary hover:underline shrink-0"
                          >
                            Edit
                          </button>
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-t border-border bg-muted/30 shrink-0">
          <button
            type="button"
            onClick={() => {
              setAttemptedContinue(false);
              setStepIndex((i) => Math.max(0, i - 1));
            }}
            disabled={stepIndex === 0 || createSiteMutation.isPending}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-40"
          >
            <ArrowLeft size={14} />
            Back
          </button>

          <div className="flex items-center gap-3 min-w-0">
            {error ? (
              shouldShowError() ? (
                <p role="alert" className="text-xs text-destructive truncate">
                  {error}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">Required</p>
              )
            ) : null}

            {isLast ? (
              <button
                type="button"
                disabled={createSiteMutation.isPending}
                onClick={() => createSiteMutation.mutate()}
                className="flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-60 shrink-0"
              >
                {createSiteMutation.isPending ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Rocket size={14} />
                )}
                {createSiteMutation.isPending ? 'Creating…' : 'Create website'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (error) {
                    setAttemptedContinue(true);
                    return;
                  }
                  setAttemptedContinue(false);
                  setStepIndex((i) => Math.min(steps.length - 1, i + 1));
                }}
                className="flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 shrink-0"
              >
                Continue
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      <TemplatePreviewModal
        template={previewTemplate}
        categoryLabel={
          previewTemplate
            ? getTemplateCategoryLabel(previewTemplate.category)
            : undefined
        }
        isOpen={Boolean(previewTemplate)}
        onClose={() => setPreviewTemplate(null)}
        onSelectTemplate={(id) => setTemplateId(id)}
      />
    </div>
  );
};
