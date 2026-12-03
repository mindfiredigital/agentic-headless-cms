import type { PageEntry } from '@/types/content.types';
import { formatRelativeOrShortDate } from '@/utils/dateFormat.util';

export const getSubmissionTimestamp = (e: PageEntry): string =>
  String(e.data?.receivedAt ?? e.createdAt ?? '');

export const formatSubmissionDate = (iso: string): string =>
  formatRelativeOrShortDate(iso, '');
