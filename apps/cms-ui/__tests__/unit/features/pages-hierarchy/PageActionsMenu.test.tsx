import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { PageActionsMenu } from '@/features/pages-hierarchy/components/PageActionsMenu';
import type { PageEntry } from '@/types/content.types';

describe('PageActionsMenu', () => {
  const rawPage = {
    id: 'page-1',
    title: 'Landing Page',
    slug: '/landing',
    status: 'published',
    data: {},
  } as unknown as PageEntry;

  it('renders Edit and More actions and triggers callbacks', () => {
    const onToggle = vi.fn();
    const onClose = vi.fn();
    const onEditContent = vi.fn();
    const onOpenBuilder = vi.fn();
    const onOpenSettings = vi.fn();
    const onRequestDelete = vi.fn();

    render(
      <PageActionsMenu
        siteId="site-1"
        pageId="page-1"
        pageTitle="Landing Page"
        pageSlug="/landing"
        rawPage={rawPage}
        isOpen={true}
        onToggle={onToggle}
        onClose={onClose}
        onEditContent={onEditContent}
        onOpenBuilder={onOpenBuilder}
        onOpenSettings={onOpenSettings}
        onRequestDelete={onRequestDelete}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(onEditContent).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('menuitem', { name: 'Page builder' }));
    expect(onOpenBuilder).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('menuitem', { name: 'Settings' }));
    expect(onOpenSettings).toHaveBeenCalledWith(rawPage);

    fireEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(onRequestDelete).toHaveBeenCalledTimes(1);
  });
});
