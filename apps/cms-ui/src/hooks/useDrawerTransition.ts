import { useEffect, useState } from 'react';

/**
 * Coordinates mount/unmount with CSS open/close transitions for slide-over drawers.
 * Keeps the drawer unmounted when closed while allowing smooth enter and exit animations.
 */
export function useDrawerTransition(isOpen: boolean, durationMs = 300) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }

    setIsVisible(false);
    const timer = window.setTimeout(() => {
      setShouldRender(false);
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [isOpen, durationMs]);

  return { shouldRender, isVisible };
}
