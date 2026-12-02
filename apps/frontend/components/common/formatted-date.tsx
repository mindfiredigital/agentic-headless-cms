'use client';

import {
  formatDisplayDate,
  formatDisplayDateTime,
  formatRecentOrDate,
} from '@/lib/utils';

interface FormattedDateProps {
  date?: string | Date | null;
  relative?: boolean;
  includeTime?: boolean;
  fallback?: string;
  className?: string;
}

export function FormattedDate({
  date,
  relative = false,
  includeTime = false,
  fallback = '—',
  className,
}: FormattedDateProps) {
  if (!date) return <span className={className}>{fallback}</span>;

  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return <span className={className}>{fallback}</span>;
  }

  const fullDateTime = formatDisplayDateTime(parsed);
  const label = includeTime
    ? fullDateTime
    : relative
      ? formatRecentOrDate(parsed)
      : formatDisplayDate(parsed);

  return (
    <time
      dateTime={parsed.toISOString()}
      title={fullDateTime}
      className={className}
    >
      {label}
    </time>
  );
}
