import React, { useEffect, useState } from 'react';
import {
  X,
  Monitor,
  Tablet,
  Smartphone,
  Check,
  Home,
  LayoutGrid,
  FileText,
  Mail,
} from 'lucide-react';
import type {
  TemplatePreviewDeviceType,
  TemplatePreviewModalProps,
  TemplatePreviewScreenType,
} from '../../types/template.types';
import { getStarterPagesForCategory } from '../../constants/starter-pages.constants';

export type { TemplatePreviewModalProps };

export const TemplatePreviewModal: React.FC<TemplatePreviewModalProps> = ({
  template,
  categoryLabel,
  isOpen,
  onClose,
  onSelectTemplate,
}) => {
  const [screen, setScreen] = useState<TemplatePreviewScreenType>('home');
  const [device, setDevice] = useState<TemplatePreviewDeviceType>('desktop');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setScreen('home');
      setDevice('desktop');
    }
  }, [isOpen, template?.id]);

  if (!isOpen || !template) return null;

  const starterPages = getStarterPagesForCategory(template.category);
  const frameWidth =
    device === 'mobile'
      ? 'max-w-[375px]'
      : device === 'tablet'
        ? 'max-w-[768px]'
        : 'max-w-full';

  const screenTabs: Array<{
    id: TemplatePreviewScreenType;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'home', label: 'Home', icon: <Home size={14} /> },
    { id: 'listing', label: 'Listing', icon: <LayoutGrid size={14} /> },
    { id: 'detail', label: 'Detail', icon: <FileText size={14} /> },
    { id: 'contact', label: 'Contact', icon: <Mail size={14} /> },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Preview ${template.title}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-150"
    >
      <div className="w-full max-w-4xl h-[85vh] bg-card border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-border bg-muted/30 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-primary/15 text-primary shrink-0">
              {categoryLabel || template.category}
            </span>
            <h3 className="text-sm font-semibold text-foreground truncate">
              {template.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Close preview"
          >
            <X size={18} />
          </button>
        </div>

        {/* Switcher Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-2.5 border-b border-border bg-background shrink-0">
          <div
            role="tablist"
            aria-label="Preview screen type"
            className="flex items-center gap-1 bg-muted/60 p-1 rounded-lg"
          >
            {screenTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={screen === tab.id}
                onClick={() => setScreen(tab.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  screen === tab.id
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Preview device size"
            className="flex items-center gap-1 bg-muted/60 p-1 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setDevice('desktop')}
              aria-pressed={device === 'desktop'}
              aria-label="Desktop view"
              title="Desktop"
              className={`p-1.5 rounded-md transition-colors ${
                device === 'desktop'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Monitor size={15} />
            </button>
            <button
              type="button"
              onClick={() => setDevice('tablet')}
              aria-pressed={device === 'tablet'}
              aria-label="Tablet view"
              title="Tablet"
              className={`p-1.5 rounded-md transition-colors ${
                device === 'tablet'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Tablet size={15} />
            </button>
            <button
              type="button"
              onClick={() => setDevice('mobile')}
              aria-pressed={device === 'mobile'}
              aria-label="Mobile view"
              title="Mobile"
              className={`p-1.5 rounded-md transition-colors ${
                device === 'mobile'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Smartphone size={15} />
            </button>
          </div>
        </div>

        {/* Preview Canvas */}
        <div className="flex-1 overflow-y-auto bg-muted/30 p-4 sm:p-6 flex justify-center">
          <div
            className={`w-full ${frameWidth} bg-white text-zinc-900 rounded-xl border border-zinc-200 shadow-sm overflow-hidden transition-all duration-200 flex flex-col min-h-[420px]`}
          >
            {/* Sample Site Navbar */}
            <div className="px-5 py-3 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
              <span className="font-bold text-sm text-zinc-900 truncate">
                {template.title}
              </span>
              <div className="hidden sm:flex items-center gap-4 text-xs text-zinc-600">
                {starterPages.slice(0, 4).map((p) => (
                  <span key={p.key}>{p.title}</span>
                ))}
              </div>
            </div>

            {/* Screen Body */}
            <div className="p-6 flex-1 space-y-6">
              {screen === 'home' && (
                <>
                  <div className="rounded-xl bg-zinc-900 text-white p-6 sm:p-8 text-center space-y-3">
                    <span className="inline-block text-xs font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15">
                      {categoryLabel || template.category}
                    </span>
                    <h4 className="text-xl sm:text-2xl font-bold">
                      {template.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-zinc-300 max-w-lg mx-auto">
                      {template.description}
                    </p>
                    <div className="pt-2 flex items-center justify-center gap-2">
                      <span className="px-4 py-1.5 rounded-lg bg-white text-zinc-900 text-xs font-semibold">
                        Get started
                      </span>
                      <span className="px-4 py-1.5 rounded-lg border border-white/30 text-xs font-medium">
                        Learn more
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {starterPages.slice(0, 3).map((p) => (
                      <div
                        key={p.key}
                        className="p-4 rounded-lg border border-zinc-200 bg-zinc-50 space-y-1"
                      >
                        <p className="text-xs font-semibold text-zinc-900">
                          {p.title}
                        </p>
                        <p className="text-xs text-zinc-600 line-clamp-2">
                          {p.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {screen === 'listing' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                    <h4 className="text-base font-bold text-zinc-900">
                      {template.schema?.name || 'Catalog'}
                    </h4>
                    <span className="text-xs text-zinc-500">
                      {device === 'mobile' ? '1 column' : '3 columns'}
                    </span>
                  </div>
                  <div
                    className={`grid gap-3 ${
                      device === 'mobile'
                        ? 'grid-cols-1'
                        : device === 'tablet'
                          ? 'grid-cols-2'
                          : 'grid-cols-3'
                    }`}
                  >
                    {[1, 2, 3, 4, 5, 6].map((idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-zinc-200 overflow-hidden bg-zinc-50"
                      >
                        <div className="h-24 bg-zinc-200/80 flex items-center justify-center text-xs text-zinc-500">
                          Item {idx}
                        </div>
                        <div className="p-3 space-y-1">
                          <div className="h-3 w-2/3 bg-zinc-300 rounded" />
                          <div className="h-2.5 w-1/2 bg-zinc-200 rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {screen === 'detail' && (
                <div className="space-y-4">
                  <div
                    className={`grid gap-5 ${
                      device === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'
                    }`}
                  >
                    <div className="h-44 rounded-lg bg-zinc-200/80 flex items-center justify-center text-xs text-zinc-500">
                      Featured Visual
                    </div>
                    <div className="space-y-3">
                      <span className="inline-block text-xs font-semibold text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded">
                        {categoryLabel || template.category}
                      </span>
                      <h4 className="text-lg font-bold text-zinc-900">
                        Sample {template.schema?.name || 'Item'} Detail
                      </h4>
                      <p className="text-xs text-zinc-600 leading-relaxed">
                        {template.description}
                      </p>
                      <div className="pt-2 space-y-1.5">
                        {(template.slots || []).slice(0, 3).map((slot) => (
                          <div
                            key={slot.slotId}
                            className="flex items-center justify-between text-xs border-b border-zinc-100 pb-1"
                          >
                            <span className="text-zinc-500">{slot.label}</span>
                            <span className="font-medium text-zinc-800">
                              Sample value
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {screen === 'contact' && (
                <div className="max-w-md mx-auto space-y-4">
                  <div className="text-center space-y-1">
                    <h4 className="text-base font-bold text-zinc-900">
                      Contact
                    </h4>
                    <p className="text-xs text-zinc-600">
                      Send a message or inquiry using the built-in form.
                    </p>
                  </div>
                  <div className="space-y-2.5 p-4 rounded-lg border border-zinc-200 bg-zinc-50">
                    <div className="h-8 rounded border border-zinc-300 bg-white px-2.5 flex items-center text-xs text-zinc-400">
                      Name
                    </div>
                    <div className="h-8 rounded border border-zinc-300 bg-white px-2.5 flex items-center text-xs text-zinc-400">
                      Email address
                    </div>
                    <div className="h-20 rounded border border-zinc-300 bg-white p-2.5 text-xs text-zinc-400">
                      Message
                    </div>
                    <div className="h-8 rounded bg-zinc-900 text-white text-xs font-semibold flex items-center justify-center">
                      Send message
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-border bg-muted/30 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium px-3 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectTemplate(template.id);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Check size={14} />
            Use this template
          </button>
        </div>
      </div>
    </div>
  );
};
