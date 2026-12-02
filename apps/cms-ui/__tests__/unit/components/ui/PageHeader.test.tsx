import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { PageHeader } from '@/components/ui/PageHeader';

describe('PageHeader', () => {
  it('renders title only when optional props are omitted', () => {
    render(
      <MemoryRouter>
        <PageHeader title="Pages" />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Pages', level: 1 })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).not.toBeInTheDocument();
  });

  it('renders icon, description, badge, actions, className, and breadcrumbs', () => {
    render(
      <MemoryRouter>
        <PageHeader
          title="Posts"
          description="Manage articles"
          icon={<span data-testid="header-icon">IC</span>}
          badge={<span data-testid="header-badge">Beta</span>}
          actions={<button type="button">New Post</button>}
          className="custom-header"
          breadcrumbs={[
            { label: 'Websites', to: '/' },
            { label: 'Acme', to: '/sites/acme/pages' },
            { label: 'Posts' },
          ]}
        />
      </MemoryRouter>,
    );

    expect(screen.getByTestId('header-icon')).toBeInTheDocument();
    expect(screen.getByText('Manage articles')).toBeInTheDocument();
    expect(screen.getByTestId('header-badge')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New Post' })).toBeInTheDocument();
    expect(screen.getByRole('banner')).toHaveClass('custom-header');

    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Websites' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Acme' })).toHaveAttribute(
      'href',
      '/sites/acme/pages',
    );
  });
});
