import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { QuickActions } from '@/components/dashboard/quick-actions';
import { useAuthStore } from '@/stores/auth-store';

const mockListSchemas = vi.fn();

vi.mock('@/lib/api/schemas', () => ({
  listSchemas: (...args: unknown[]) => mockListSchemas(...args),
}));

function renderQuickActions() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <QuickActions />
    </QueryClientProvider>,
  );
}

describe('QuickActions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockListSchemas.mockResolvedValue({
      data: [{ id: 'schema-1', name: 'Article', slug: 'article' }],
    });
    useAuthStore.setState({
      user: {
        id: 'admin-1',
        email: 'admin@example.com',
        firstName: 'Admin',
        lastName: 'User',
        mfaEnabled: false,
        roles: ['admin'],
        permissions: [{ action: '*', schemaId: null, effect: 'allow' }],
      },
      status: 'authenticated',
    });
  });

  it('routes each action to its correct screen for admin users', async () => {
    renderQuickActions();

    expect(
      await screen.findByRole('link', { name: 'Manage Content' }),
    ).toHaveAttribute('href', '/content');
    expect(
      screen.getByRole('link', { name: '+ New Content Type' }),
    ).toHaveAttribute('href', '/content-types/new');
    expect(screen.getByRole('link', { name: 'Upload Media' })).toHaveAttribute(
      'href',
      '/media',
    );
  });

  it('disables Manage Content with an explanation when no content types exist', async () => {
    mockListSchemas.mockResolvedValueOnce({ data: [] });
    renderQuickActions();

    await waitFor(() => {
      const btn = screen.getByRole('button', { name: 'Manage Content' });
      expect(btn).toBeDisabled();
      expect(btn).toHaveAttribute(
        'title',
        'Create a content type first before managing entries.',
      );
    });
    expect(
      screen.getByRole('link', { name: '+ New Content Type' }),
    ).toHaveAttribute('href', '/content-types/new');
  });

  it('hides + New Content Type action for non-admin users without schema creation rights', async () => {
    useAuthStore.setState({
      user: {
        id: 'author-1',
        email: 'author@example.com',
        firstName: 'Author',
        lastName: 'User',
        mfaEnabled: false,
        roles: ['author'],
        permissions: [
          { action: 'create', schemaId: 'some-schema', effect: 'allow' },
        ],
      },
      status: 'authenticated',
    });

    renderQuickActions();

    expect(
      await screen.findByRole('link', { name: 'Manage Content' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Upload Media' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: '+ New Content Type' }),
    ).not.toBeInTheDocument();
  });

  it('hides both + New Content Type and Upload Media for viewer role without write permissions', async () => {
    useAuthStore.setState({
      user: {
        id: 'viewer-1',
        email: 'viewer@example.com',
        firstName: 'Viewer',
        lastName: 'User',
        mfaEnabled: false,
        roles: ['viewer'],
        permissions: [
          { action: 'read', schemaId: 'some-schema', effect: 'allow' },
        ],
      },
      status: 'authenticated',
    });

    renderQuickActions();

    expect(
      await screen.findByRole('link', { name: 'Manage Content' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: '+ New Content Type' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Upload Media' }),
    ).not.toBeInTheDocument();
  });
});
