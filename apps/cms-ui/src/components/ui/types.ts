import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export interface PageHeaderProps {
  /** Leading icon element. */
  icon?: ReactNode;
  /** Primary page heading. */
  title: string;
  /** Optional subtitle/description below the title. */
  description?: string;
  /** Optional breadcrumb trail rendered above the title. */
  breadcrumbs?: BreadcrumbItem[];
  /** Optional badge or metadata rendered inline next to the title. */
  badge?: ReactNode;
  /** Optional right-aligned action buttons. */
  actions?: ReactNode;
  /** Optional extra classes on the outer header container. */
  className?: string;
}

export interface InlineErrorAlertProps {
  title?: string;
  message?: string | Error | null;
  onRetry?: () => void;
  isRetrying?: boolean;
  onBack?: () => void;
  backText?: string;
  className?: string;
}

export interface EmptyStateCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionIcon?: LucideIcon;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  tip?: string;
  className?: string;
}

export interface LiveAnnouncerContextValue {
  announce: (message: string, politeness?: 'polite' | 'assertive') => void;
}

export interface LiveStatusBannerProps {
  message: string;
  politeness?: 'polite' | 'assertive';
  className?: string;
  visible?: boolean;
}
