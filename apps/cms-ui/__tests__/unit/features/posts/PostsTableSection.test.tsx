import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { PostsTableSection } from '@/features/posts/components/PostsTableSection';
import type { BlogPost } from '@/features/blog/api/blog.api';

describe('PostsTableSection', () => {
  const samplePost: BlogPost = {
    id: 'post-1',
    title: 'Voice Accent & Indian English Support in Production',
    slug: 'voice-accent-indian-english',
    author: 'cms-admin@agentic.dev',
    status: 'published',
    updatedAt: '2026-12-03T10:00:00.000Z',
    content: '',
  };

  it('renders blog posts and triggers open and delete handlers', () => {
    const onOpenPost = vi.fn();
    const onDeletePost = vi.fn();

    render(
      <PostsTableSection
        activeBlog={{ pageId: 'blog-1', pageSlug: '/blog/engineering' }}
        visiblePosts={[samplePost]}
        pageItems={[]}
        onOpenPost={onOpenPost}
        onDeletePost={onDeletePost}
        onOpenPage={vi.fn()}
        onDeletePage={vi.fn()}
      />,
    );

    expect(
      screen.getAllByText('Voice Accent & Indian English Support in Production')
        .length,
    ).toBeGreaterThan(0);

    const editBtn = screen.getAllByRole('button', { name: 'Edit post' })[0];
    expect(editBtn).toBeDefined();
    fireEvent.click(editBtn!);
    expect(onOpenPost).toHaveBeenCalledWith('post-1');

    const deleteBtn = screen.getAllByRole('button', {
      name: 'Delete Voice Accent & Indian English Support in Production',
    })[0];
    expect(deleteBtn).toBeDefined();
    fireEvent.click(deleteBtn!);
    expect(onDeletePost).toHaveBeenCalledWith(samplePost);
  });
});
