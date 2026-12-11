import type { UserDisplayLike } from '@/types/userDisplay.types';

export type { UserDisplayLike };

/**
 * Returns the user's display name (full name first, falling back to email).
 */
export function getUserDisplayName(user: UserDisplayLike | null | undefined): string {
  if (!user) return 'Account';
  const full =
    user.fullName?.trim() ||
    user.name?.trim() ||
    [user.firstName?.trim(), user.lastName?.trim()].filter(Boolean).join(' ').trim();
  if (full) return full;
  if (user.email?.trim()) return user.email.trim();
  return 'Account';
}

/**
 * Computes 1-2 uppercase initials from the user's full name, or email as fallback.
 */
export function getUserInitials(user: UserDisplayLike | null | undefined): string {
  if (!user) return 'AC';
  const name =
    user.fullName?.trim() ||
    user.name?.trim() ||
    [user.firstName?.trim(), user.lastName?.trim()].filter(Boolean).join(' ').trim();

  if (name) {
    const parts = name.split(/\s+/).filter(Boolean);
    const first = parts[0];
    const last = parts[parts.length - 1];
    if (parts.length >= 2 && first && last && first[0] && last[0]) {
      return `${first[0]}${last[0]}`.toUpperCase();
    }
    if (first) {
      return first.slice(0, 2).toUpperCase();
    }
  }

  const email = user.email?.trim();
  if (email) {
    const local = email.split('@')[0] || email;
    const segments = local.split(/[._-]+/).filter(Boolean);
    const seg0 = segments[0];
    const seg1 = segments[1];
    if (segments.length >= 2 && seg0 && seg1 && seg0[0] && seg1[0]) {
      return `${seg0[0]}${seg1[0]}`.toUpperCase();
    }
    return local.slice(0, 2).toUpperCase();
  }

  return 'AC';
}
