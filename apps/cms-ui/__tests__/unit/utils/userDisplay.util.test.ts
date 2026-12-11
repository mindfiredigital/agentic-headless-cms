import { describe, it, expect } from 'vitest';
import { getUserDisplayName, getUserInitials } from '@/utils/userDisplay.util';

describe('userDisplay.util', () => {
  describe('getUserDisplayName', () => {
    it('returns "Account" for null, undefined, or empty user objects', () => {
      expect(getUserDisplayName(null)).toBe('Account');
      expect(getUserDisplayName(undefined)).toBe('Account');
      expect(getUserDisplayName({})).toBe('Account');
      expect(getUserDisplayName({ name: '   ', email: '  ' })).toBe('Account');
    });

    it('prefers fullName, then name, then firstName + lastName, then email', () => {
      expect(
        getUserDisplayName({
          fullName: '  Jane Doe ',
          name: 'Other',
          firstName: 'A',
          lastName: 'B',
          email: 'jane@example.com',
        }),
      ).toBe('Jane Doe');

      expect(
        getUserDisplayName({
          name: 'John Smith',
          firstName: 'A',
          lastName: 'B',
          email: 'john@example.com',
        }),
      ).toBe('John Smith');

      expect(
        getUserDisplayName({
          firstName: 'Ada',
          lastName: 'Lovelace',
          email: 'ada@example.com',
        }),
      ).toBe('Ada Lovelace');

      expect(getUserDisplayName({ firstName: 'Solo' })).toBe('Solo');
      expect(getUserDisplayName({ email: '  user@example.com  ' })).toBe(
        'user@example.com',
      );
    });
  });

  describe('getUserInitials', () => {
    it('returns "AC" for null, undefined, or empty user', () => {
      expect(getUserInitials(null)).toBe('AC');
      expect(getUserInitials(undefined)).toBe('AC');
      expect(getUserInitials({})).toBe('AC');
    });

    it('computes initials from multi-word and single-word names', () => {
      expect(getUserInitials({ fullName: 'Ada Lovelace' })).toBe('AL');
      expect(getUserInitials({ name: 'Grace Brewster Hopper' })).toBe('GH');
      expect(getUserInitials({ firstName: 'Alan', lastName: 'Turing' })).toBe('AT');
      expect(getUserInitials({ name: 'Cher' })).toBe('CH');
    });

    it('computes initials from email when name is absent', () => {
      expect(getUserInitials({ email: 'jane.doe@example.com' })).toBe('JD');
      expect(getUserInitials({ email: 'john_smith@example.com' })).toBe('JS');
      expect(getUserInitials({ email: 'admin@example.com' })).toBe('AD');
    });
  });
});
