import { useEffect, useRef, type RefObject } from 'react';
import type { SitePage } from './types';

export interface IframeMessageData {
  type?: string;
  href?: string;
  action?: string;
  slug?: string;
  form?: string;
  fields?: Record<string, string>;
}

export interface IframeNavigationOptions {
  frameRef: RefObject<HTMLIFrameElement | null>;
  page: SitePage | null | undefined;
  /** Route prefix used in rendered hrefs (e.g. '/preview/site' or '/live/site'). */
  base?: string;
  /** Navigate to an internal path (relative to base when base is provided). */
  onNavigate: (target: string) => void;
  /** Handle external http(s) or protocol-relative URLs. Defaults to opening a new tab. */
  onExternalNavigate?: (href: string) => void;
  /** Optional handler for CMS_FORM_SUBMIT messages from the iframe. */
  onFormSubmit?: (
    msg: { form?: string; fields?: Record<string, string> },
    event: MessageEvent,
  ) => void;
}

const pageBase = (page: SitePage | null | undefined) =>
  !page || page.slug === '/' ? '' : page.slug;

/** Handles postMessage events emitted by the preview/public iframe script. */
export function handleIframeMessage(
  event: MessageEvent,
  {
    frameRef,
    page,
    base = '',
    onNavigate,
    onExternalNavigate,
    onFormSubmit,
  }: IframeNavigationOptions,
): void {
  // Only the hosted iframe may drive navigation or submit forms
  if (event.source !== frameRef.current?.contentWindow) return;

  const data = event.data as IframeMessageData | null | undefined;
  if (!data) return;

  if (data.type === 'CMS_FORM_SUBMIT') {
    onFormSubmit?.({ form: data.form, fields: data.fields }, event);
    return;
  }

  if (data.type === 'CMS_PREVIEW_SELECT' && data.slug) {
    onNavigate(`${pageBase(page)}/${data.slug}`);
    return;
  }

  if (data.type !== 'CMS_PREVIEW_NAVIGATE') return;

  if (data.action === 'back-to-list' && page) {
    onNavigate(page.slug);
    return;
  }

  const href = data.href ?? '';
  if (/^(https?:)?\/\//.test(href)) {
    if (onExternalNavigate) {
      onExternalNavigate(href);
    } else {
      window.open(href, '_blank', 'noopener,noreferrer');
    }
    return;
  }

  if (href.startsWith('/')) {
    const target =
      base && href.startsWith(base) ? href.slice(base.length) || '/' : href;
    onNavigate(target);
    return;
  }

  if (href && !href.startsWith('#')) {
    onNavigate(href);
    return;
  }

  if (data.action === 'view-post' && data.slug) {
    onNavigate(`${pageBase(page)}/${data.slug}`);
  }
}

/** Subscribes to window message events from a rendered site iframe. */
export function useIframeNavigation(options: IframeNavigationOptions): void {
  const latest = useRef(options);
  latest.current = options;

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      handleIframeMessage(event, latest.current);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);
}
