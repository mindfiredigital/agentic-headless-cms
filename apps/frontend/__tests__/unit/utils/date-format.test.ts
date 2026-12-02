import { describe, expect, it, vi, afterEach } from 'vitest';
import {
  formatDisplayDate,
  formatDisplayDateTime,
  formatRecentOrDate,
} from '@/lib/utils';

describe('shared date formatting helpers', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('formats dates consistently as "DD Mon YYYY"', () => {
    expect(formatDisplayDate('2026-11-27T03:53:54.000Z')).toMatch(
      /27 Nov 2026/,
    );
    expect(formatDisplayDate(null)).toBe('—');
    expect(formatDisplayDate('invalid-date')).toBe('—');
  });

  it('includes 24h time in formatDisplayDateTime', () => {
    const formatted = formatDisplayDateTime(new Date(2026, 10, 27, 3, 53, 54));
    expect(formatted).toBe('27 Nov 2026, 03:53:54');
  });

  it('returns relative time for items within 24 hours and formatted date for older items', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-27T12:00:00.000Z'));

    expect(formatRecentOrDate('2026-11-27T11:55:00.000Z')).toBe(
      '5 minutes ago',
    );
    expect(formatRecentOrDate('2026-11-20T12:00:00.000Z')).toBe('20 Nov 2026');
  });
});
