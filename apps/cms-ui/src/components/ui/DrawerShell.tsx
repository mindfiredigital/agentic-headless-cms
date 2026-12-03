import React from 'react';
import { useDrawerTransition } from '../../hooks/useDrawerTransition';
import { useFocusTrap } from '../../hooks/useFocusTrap';

export interface DrawerShellProps {
  isOpen: boolean;
  onClose: () => void;
  side?: 'left' | 'right';
  ariaLabel?: string;
  ariaLabelledBy?: string;
  overlayClassName?: string;
  panelClassName?: string;
  backdropClassName?: string;
  backdropTestId?: string;
  durationMs?: number;
  children: React.ReactNode;
}

/**
 * Accessible slide-over drawer primitive with smooth enter/exit transitions,
 * focus trapping, Escape-to-close, and backdrop click-outside dismissal.
 */
export const DrawerShell: React.FC<DrawerShellProps> = ({
  isOpen,
  onClose,
  side = 'left',
  ariaLabel,
  ariaLabelledBy,
  overlayClassName = 'fixed inset-0 z-50 flex',
  panelClassName = '',
  backdropClassName = 'fixed inset-0 bg-black/60 backdrop-blur-xs',
  backdropTestId,
  durationMs = 300,
  children,
}) => {
  const { shouldRender, isVisible } = useDrawerTransition(isOpen, durationMs);
  const drawerRef = useFocusTrap<HTMLElement>({
    enabled: shouldRender && isVisible,
    onEscape: onClose,
  });

  if (!shouldRender) return null;

  const hiddenTranslate =
    side === 'left' ? '-translate-x-full' : 'translate-x-full';
  const justifyClass = side === 'right' ? 'justify-end' : '';

  return (
    <div className={`${overlayClassName} ${justifyClass}`.trim()}>
      <div
        data-testid={backdropTestId}
        className={`${backdropClassName} transition-opacity duration-300 ease-out ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className={`relative z-10 h-full flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform ${
          isVisible ? 'translate-x-0' : hiddenTranslate
        } ${panelClassName}`}
      >
        {children}
      </aside>
    </div>
  );
};
