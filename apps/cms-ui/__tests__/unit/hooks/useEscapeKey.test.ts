import { renderHook } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { useEscapeKey } from '@/hooks/useEscapeKey';

describe('useEscapeKey', () => {
  it('calls onClose when Escape is pressed while open', () => {
    const onClose = vi.fn();
    renderHook(() => useEscapeKey(true, onClose));

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ignores non-Escape keys', () => {
    const onClose = vi.fn();
    renderHook(() => useEscapeKey(true, onClose));

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not call onClose when closed', () => {
    const onClose = vi.fn();
    renderHook(() => useEscapeKey(false, onClose));

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('removes listener on unmount', () => {
    const onClose = vi.fn();
    const { unmount } = renderHook(() => useEscapeKey(true, onClose));
    unmount();

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(onClose).not.toHaveBeenCalled();
  });
});
