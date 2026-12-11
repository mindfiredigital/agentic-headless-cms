import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import { ResponsiveSidebarShell } from '@/components/Sidebar/ResponsiveSidebarShell';

describe('ResponsiveSidebarShell', () => {
  const baseProps = {
    desktopWidthClass: 'lg:w-64',
    asideClassName: 'bg-zinc-900',
    ariaLabel: 'Main Navigation',
    mobileAriaLabel: 'Mobile Main Navigation',
    mobileHeader: <div>Mobile Header</div>,
    desktopHeader: <div>Desktop Header</div>,
    renderNav: (isMobile: boolean) => (
      <div>{isMobile ? 'Mobile Nav' : 'Desktop Nav'}</div>
    ),
    renderFooter: (isMobile: boolean) => (
      <div>{isMobile ? 'Mobile Footer' : 'Desktop Footer'}</div>
    ),
  };

  it('renders desktop sidebar and floating mobile trigger when closed', () => {
    const onMobileOpenChange = vi.fn();
    render(
      <MemoryRouter>
        <ResponsiveSidebarShell
          {...baseProps}
          isMobileOpen={false}
          onMobileOpenChange={onMobileOpenChange}
        />
      </MemoryRouter>,
    );

    expect(screen.getByLabelText('Main Navigation')).toBeInTheDocument();
    expect(screen.getByText('Desktop Header')).toBeInTheDocument();
    expect(screen.getByText('Desktop Nav')).toBeInTheDocument();
    expect(screen.getByText('Desktop Footer')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    expect(onMobileOpenChange).toHaveBeenCalledWith(true);
  });

  it('renders mobile dialog when open and closes on Escape', () => {
    const onMobileOpenChange = vi.fn();
    render(
      <MemoryRouter>
        <ResponsiveSidebarShell
          {...baseProps}
          isMobileOpen={true}
          onMobileOpenChange={onMobileOpenChange}
        />
      </MemoryRouter>,
    );

    expect(
      screen.queryByRole('button', { name: 'Open navigation menu' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('dialog', { name: 'Mobile Main Navigation' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Mobile Header')).toBeInTheDocument();
    expect(screen.getByText('Mobile Nav')).toBeInTheDocument();
    expect(screen.getByText('Mobile Footer')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Enter' });
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onMobileOpenChange).toHaveBeenCalledWith(false);
  });

  it('closes mobile drawer when clicking outside backdrop', () => {
    const onMobileOpenChange = vi.fn();
    render(
      <MemoryRouter>
        <ResponsiveSidebarShell
          {...baseProps}
          isMobileOpen={true}
          onMobileOpenChange={onMobileOpenChange}
        />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByTestId('mobile-sidebar-backdrop'));
    expect(onMobileOpenChange).toHaveBeenCalledWith(false);
  });
});
