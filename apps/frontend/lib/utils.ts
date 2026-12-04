import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const RELATIVE_TIME_UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 60 * 60 * 24 * 365],
  ['month', 60 * 60 * 24 * 30],
  ['day', 60 * 60 * 24],
  ['hour', 60 * 60],
  ['minute', 60],
];

const relativeTimeFormatter = new Intl.RelativeTimeFormat('en', {
  numeric: 'auto',
});

/** Formats an ISO timestamp as "2m ago", "3h ago", etc. — falls back to "just now" under a minute. */
export function formatRelativeTime(isoDate: string): string {
  const seconds = (Date.now() - new Date(isoDate).getTime()) / 1000;

  for (const [unit, secondsInUnit] of RELATIVE_TIME_UNITS) {
    if (seconds >= secondsInUnit) {
      return relativeTimeFormatter.format(
        -Math.floor(seconds / secondsInUnit),
        unit,
      );
    }
  }
  return 'just now';
}

const DATE_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

function parseValidDate(dateInput?: string | Date | null): Date | null {
  if (!dateInput) return null;
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Formats a timestamp consistently as "27 Nov 2026". */
export function formatDisplayDate(dateInput?: string | Date | null): string {
  const d = parseValidDate(dateInput);
  return d ? DATE_FORMATTER.format(d) : '—';
}

/** Formats a timestamp as "27 Nov 2026, 15:53:54" for detail views and hover tooltips. */
export function formatDisplayDateTime(
  dateInput?: string | Date | null,
): string {
  const d = parseValidDate(dateInput);
  return d ? DATE_TIME_FORMATTER.format(d) : '—';
}

/** Formats recent timestamps (< 24h) as relative time and older dates as "27 Nov 2026". */
export function formatRecentOrDate(dateInput?: string | Date | null): string {
  const d = parseValidDate(dateInput);
  if (!d) return '—';
  const diffSeconds = (Date.now() - d.getTime()) / 1000;
  if (diffSeconds >= 0 && diffSeconds < 86400) {
    return formatRelativeTime(d.toISOString());
  }
  return DATE_FORMATTER.format(d);
}
