import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { buildPreviewDocument } from '../../../../src/features/render/previewDocument';

function mountPreviewScript(bodyHtml: string) {
  const docHtml = buildPreviewDocument(bodyHtml, '');
  const scriptMatches = [...docHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const inlineScript = scriptMatches[scriptMatches.length - 1]?.[1] ?? '';

  document.body.innerHTML = bodyHtml;

  const postMessage = vi.fn();
  Object.defineProperty(window, 'parent', {
    value: { postMessage },
    configurable: true,
  });

  // Execute the generated iframe script in the current jsdom document
  new Function(inlineScript)();

  return { postMessage };
}

describe('buildPreviewDocument navigation script', () => {
  const originalParent = window.parent;

  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    Object.defineProperty(window, 'parent', {
      value: originalParent,
      configurable: true,
    });
    vi.restoreAllMocks();
  });

  it('preserves href when clicking a back-to-list link', () => {
    const { postMessage } = mountPreviewScript(
      '<a id="back" data-cms-action="back-to-list" href="/live/site/blog">All posts</a>',
    );

    const link = document.getElementById('back') as HTMLAnchorElement;
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

    expect(postMessage).toHaveBeenCalledWith(
      {
        type: 'CMS_PREVIEW_NAVIGATE',
        href: '/live/site/blog',
        action: 'back-to-list',
      },
      '*',
    );
  });

  it('posts href, action, and slug for cross-page view-post links', () => {
    const { postMessage } = mountPreviewScript(
      '<a id="post" href="/preview/site/blog/hello" data-cms-action="view-post" data-entry-slug="hello">Read</a>',
    );

    const link = document.getElementById('post') as HTMLAnchorElement;
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

    expect(postMessage).toHaveBeenCalledWith(
      {
        type: 'CMS_PREVIEW_NAVIGATE',
        href: '/preview/site/blog/hello',
        action: 'view-post',
        slug: 'hello',
      },
      '*',
    );
  });

  it('posts card data-entry-href and slug when clicking inside a feed card', () => {
    const { postMessage } = mountPreviewScript(
      '<div data-cms-feed><article data-entry-slug="card-post" data-entry-href="/live/site/blog/card-post"><span id="title">Title</span></article></div>',
    );

    const title = document.getElementById('title') as HTMLElement;
    title.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

    expect(postMessage).toHaveBeenCalledWith(
      {
        type: 'CMS_PREVIEW_NAVIGATE',
        href: '/live/site/blog/card-post',
        action: 'view-post',
        slug: 'card-post',
      },
      '*',
    );
  });

  it('does not intercept plain hash anchor links', () => {
    const { postMessage } = mountPreviewScript('<a id="hash" href="#top">Top</a>');

    const link = document.getElementById('hash') as HTMLAnchorElement;
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));

    expect(postMessage).not.toHaveBeenCalled();
  });

  it('posts CMS_PREVIEW_SELECT when a post dropdown changes', () => {
    const { postMessage } = mountPreviewScript(
      '<select id="dd" data-cms-dropdown><option value="">Pick</option><option value="second-post">Second</option></select>',
    );

    const select = document.getElementById('dd') as HTMLSelectElement;
    select.value = 'second-post';
    select.dispatchEvent(new Event('change', { bubbles: true }));

    expect(postMessage).toHaveBeenCalledWith(
      { type: 'CMS_PREVIEW_SELECT', slug: 'second-post' },
      '*',
    );
  });
});
