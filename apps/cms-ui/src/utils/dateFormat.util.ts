import { MONTHS } from '@/constants/dateFormat.constants';

function parseDate(value: string | number | Date | null | undefined): Date | null {
  if (value === null || value === undefined || value === '') return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Formats a date as "27 Nov 2026".
 */
export function formatDateShort(
  value: string | number | Date | null | undefined,
  fallback = '—',
): string {
  const d = parseDate(value);
  if (!d) return fallback;
  const day = d.getDate();
  const month = MONTHS[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

/**
 * Formats a date with time for hover tooltips (e.g. "27 Nov 2026, 15:05:10").
 */
export function formatDateTimeTooltip(
  value: string | number | Date | null | undefined,
): string | undefined {
  const d = parseDate(value);
  if (!d) return undefined;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${formatDateShort(d)}, ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/**
 * Formats recent dates as relative time ("Just now", "5m ago", "2h ago", "3d ago"),
 * falling back to "27 Nov 2026" for older dates.
 */
export function formatRelativeOrShortDate(
  value: string | number | Date | null | undefined,
  fallback = '—',
): string {
  const d = parseDate(value);
  if (!d) return fallback;
  const diffMs = Date.now() - d.getTime();
  if (diffMs < 0) return formatDateShort(d, fallback);
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDateShort(d, fallback);
}
