import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  formatDateShort,
  formatDateTimeTooltip,
  formatRelativeOrShortDate,
} from '@/utils/dateFormat.util';

describe('dateFormat.util', () => {
  describe('formatDateShort', () => {
    it('returns fallback for null, undefined, empty, or invalid dates', () => {
      expect(formatDateShort(null)).toBe('—');
      expect(formatDateShort(undefined)).toBe('—');
      expect(formatDateShort('')).toBe('—');
      expect(formatDateShort('not-a-date')).toBe('—');
      expect(formatDateShort(null, 'N/A')).toBe('N/A');
    });

    it('formats Date, string, and numeric timestamp values', () => {
      const d = new Date(2026, 10, 27, 9, 5, 3); // 27 Nov 2026
      expect(formatDateShort(d)).toBe('27 Nov 2026');
      expect(formatDateShort(d.getTime())).toBe('27 Nov 2026');
      expect(formatDateShort('2026-01-05T12:00:00Z')).toMatch(/^\d{1,2} Jan 2026$/);
    });
  });

  describe('formatDateTimeTooltip', () => {
    it('returns undefined for invalid or empty inputs', () => {
      expect(formatDateTimeTooltip(null)).toBeUndefined();
      expect(formatDateTimeTooltip(undefined)).toBeUndefined();
      expect(formatDateTimeTooltip('')).toBeUndefined();
      expect(formatDateTimeTooltip('invalid')).toBeUndefined();
    });

    it('formats date with zero-padded HH:MM:SS', () => {
      const d = new Date(2026, 10, 27, 5, 7, 9);
      expect(formatDateTimeTooltip(d)).toBe('27 Nov 2026, 05:07:09');
    });
  });

  describe('formatRelativeOrShortDate', () => {
    const fixedNow = new Date(2026, 10, 27, 12, 0, 0).getTime();

    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(fixedNow);
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('returns fallback for null or invalid values', () => {
      expect(formatRelativeOrShortDate(null)).toBe('—');
      expect(formatRelativeOrShortDate('invalid', 'Unknown')).toBe('Unknown');
    });

    it('falls back to short date for future dates', () => {
      const future = new Date(fixedNow + 60_000);
      expect(formatRelativeOrShortDate(future)).toBe('27 Nov 2026');
    });

    it('formats < 1 minute as "Just now"', () => {
      expect(formatRelativeOrShortDate(new Date(fixedNow - 30_000))).toBe('Just now');
    });

    it('formats < 60 minutes as "Xm ago"', () => {
      expect(formatRelativeOrShortDate(new Date(fixedNow - 5 * 60_000))).toBe('5m ago');
    });

    it('formats < 24 hours as "Xh ago"', () => {
      expect(formatRelativeOrShortDate(new Date(fixedNow - 3 * 3600_000))).toBe('3h ago');
    });

    it('formats < 7 days as "Xd ago"', () => {
      expect(formatRelativeOrShortDate(new Date(fixedNow - 2 * 86400_000))).toBe('2d ago');
    });

    it('falls back to short date for >= 7 days', () => {
      expect(formatRelativeOrShortDate(new Date(fixedNow - 10 * 86400_000))).toBe(
        '17 Nov 2026',
      );
    });
  });
});
