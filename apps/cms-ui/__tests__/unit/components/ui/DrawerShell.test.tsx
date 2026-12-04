import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { DrawerShell } from '@/components/ui/DrawerShell';

describe('DrawerShell', () => {
  it('does not render dialog when closed', () => {
    render(
      <DrawerShell isOpen={false} onClose={vi.fn()} ariaLabel="Test Drawer">
        <button type="button">Inside</button>
      </DrawerShell>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders dialog when open and closes on backdrop click or Escape', () => {
    const onClose = vi.fn();
    render(
      <DrawerShell
        isOpen={true}
        onClose={onClose}
        ariaLabel="Test Drawer"
        backdropTestId="drawer-backdrop"
      >
        <button type="button">Inside</button>
      </DrawerShell>,
    );

    expect(
      screen.getByRole('dialog', { name: 'Test Drawer' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('drawer-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
