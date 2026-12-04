import { renderHook } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  handleIframeMessage,
  useIframeNavigation,
} from '../../../../src/features/render/useIframeNavigation';
import type { SitePage } from '../../../../src/features/render/types';

const makePage = (slug: string): SitePage =>
  ({
    id: `page-${slug}`,
    slug,
    title: slug,
    status: 'published',
  }) as unknown as SitePage;

const createFrameRef = () => {
  const contentWindow = {} as Window;
  return {
    contentWindow,
    frameRef: {
      current: { contentWindow } as unknown as HTMLIFrameElement,
    },
  };
};

describe('handleIframeMessage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('ignores messages from windows other than the hosted iframe', () => {
    const { frameRef } = createFrameRef();
    const onNavigate = vi.fn();
    const event = new MessageEvent('message', {
      data: { type: 'CMS_PREVIEW_NAVIGATE', href: '/about' },
      source: window,
    });

    handleIframeMessage(event, {
      frameRef,
      page: makePage('/'),
      onNavigate,
    });

    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('navigates back to the page slug on back-to-list', () => {
    const { frameRef, contentWindow } = createFrameRef();
    const onNavigate = vi.fn();
    const event = new MessageEvent('message', {
      data: { type: 'CMS_PREVIEW_NAVIGATE', href: '', action: 'back-to-list' },
      source: contentWindow,
    });

    handleIframeMessage(event, {
      frameRef,
      page: makePage('/blog'),
      base: '/live/my-site',
      onNavigate,
    });

    expect(onNavigate).toHaveBeenCalledWith('/blog');
  });

  it('routes cross-page featured post clicks using resolved href instead of current page slug', () => {
    const { frameRef, contentWindow } = createFrameRef();
    const onNavigate = vi.fn();
    const event = new MessageEvent('message', {
      data: {
        type: 'CMS_PREVIEW_NAVIGATE',
        href: '/preview/my-site/blog/hello-world',
        action: 'view-post',
        slug: 'hello-world',
      },
      source: contentWindow,
    });

    handleIframeMessage(event, {
      frameRef,
      page: makePage('/'),
      base: '/preview/my-site',
      onNavigate,
    });

    expect(onNavigate).toHaveBeenCalledWith('/blog/hello-world');
  });

  it('strips base to "/" when navigating to the site root', () => {
    const { frameRef, contentWindow } = createFrameRef();
    const onNavigate = vi.fn();
    const event = new MessageEvent('message', {
      data: { type: 'CMS_PREVIEW_NAVIGATE', href: '/live/my-site' },
      source: contentWindow,
    });

    handleIframeMessage(event, {
      frameRef,
      page: makePage('/blog'),
      base: '/live/my-site',
      onNavigate,
    });

    expect(onNavigate).toHaveBeenCalledWith('/');
  });

  it('falls back to pageBase + slug for view-post when href is empty', () => {
    const { frameRef, contentWindow } = createFrameRef();
    const onNavigate = vi.fn();
    const event = new MessageEvent('message', {
      data: {
        type: 'CMS_PREVIEW_NAVIGATE',
        href: '',
        action: 'view-post',
        slug: 'fallback-post',
      },
      source: contentWindow,
    });

    handleIframeMessage(event, {
      frameRef,
      page: makePage('/news'),
      onNavigate,
    });

    expect(onNavigate).toHaveBeenCalledWith('/news/fallback-post');
  });

  it('handles CMS_PREVIEW_SELECT for both root and nested blog pages', () => {
    const { frameRef, contentWindow } = createFrameRef();
    const onNavigate = vi.fn();
    const event = new MessageEvent('message', {
      data: { type: 'CMS_PREVIEW_SELECT', slug: 'picked-post' },
      source: contentWindow,
    });

    handleIframeMessage(event, {
      frameRef,
      page: makePage('/blog'),
      onNavigate,
    });
    expect(onNavigate).toHaveBeenLastCalledWith('/blog/picked-post');

    handleIframeMessage(event, {
      frameRef,
      page: makePage('/'),
      onNavigate,
    });
    expect(onNavigate).toHaveBeenLastCalledWith('/picked-post');
  });

  it('uses onExternalNavigate when provided and window.open by default', () => {
    const { frameRef, contentWindow } = createFrameRef();
    const onNavigate = vi.fn();
    const onExternalNavigate = vi.fn();
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    const event = new MessageEvent('message', {
      data: { type: 'CMS_PREVIEW_NAVIGATE', href: 'https://example.com' },
      source: contentWindow,
    });

    handleIframeMessage(event, {
      frameRef,
      page: makePage('/'),
      onNavigate,
      onExternalNavigate,
    });
    expect(onExternalNavigate).toHaveBeenCalledWith('https://example.com');
    expect(openSpy).not.toHaveBeenCalled();

    handleIframeMessage(event, {
      frameRef,
      page: makePage('/'),
      onNavigate,
    });
    expect(openSpy).toHaveBeenCalledWith(
      'https://example.com',
      '_blank',
      'noopener,noreferrer',
    );
  });

  it('forwards CMS_FORM_SUBMIT to onFormSubmit', () => {
    const { frameRef, contentWindow } = createFrameRef();
    const onNavigate = vi.fn();
    const onFormSubmit = vi.fn();

    const event = new MessageEvent('message', {
      data: {
        type: 'CMS_FORM_SUBMIT',
        form: 'contact',
        fields: { email: 'a@b.com' },
      },
      source: contentWindow,
    });

    handleIframeMessage(event, {
      frameRef,
      page: makePage('/contact'),
      onNavigate,
      onFormSubmit,
    });

    expect(onFormSubmit).toHaveBeenCalledWith(
      { form: 'contact', fields: { email: 'a@b.com' } },
      event,
    );
    expect(onNavigate).not.toHaveBeenCalled();
  });
});

describe('useIframeNavigation', () => {
  it('subscribes to window message events and cleans up on unmount', () => {
    const { frameRef, contentWindow } = createFrameRef();
    const onNavigate = vi.fn();

    const { unmount } = renderHook(() =>
      useIframeNavigation({
        frameRef,
        page: makePage('/blog'),
        base: '/live/site',
        onNavigate,
      }),
    );

    window.dispatchEvent(
      new MessageEvent('message', {
        data: { type: 'CMS_PREVIEW_SELECT', slug: 'post-a' },
        source: contentWindow,
      }),
    );
    expect(onNavigate).toHaveBeenCalledWith('/blog/post-a');

    unmount();
    onNavigate.mockClear();

    window.dispatchEvent(
      new MessageEvent('message', {
        data: { type: 'CMS_PREVIEW_SELECT', slug: 'post-b' },
        source: contentWindow,
      }),
    );
    expect(onNavigate).not.toHaveBeenCalled();
  });
});
