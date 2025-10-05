/**
 * Date Utility Tests
 *
 * Tests for src/lib/date.ts
 *
 * Based on: docs/TEST_SPEC.md Section 1.2
 *
 * ⚠️ TDD WORKFLOW - THESE TESTS WILL FAIL INITIALLY! ⚠️
 *
 * This is intentional! We write tests first, see them fail, then implement.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { formatDate, formatDateISO, getRelativeTime } from '@/lib/date';

describe('formatDate', () => {
  /**
   * Test: Format date in default locale (en-US)
   *
   * Expected format: "January 15, 2025"
   */
  it('should format date in en-US locale by default', () => {
    const date = new Date('2025-01-15T00:00:00Z');
    const result = formatDate(date);

    expect(result).toBe('January 15, 2025');
  });

  /**
   * Test: Format date in specified locale
   *
   * Polish locale example: "15 stycznia 2025"
   */
  it('should format date in specified locale', () => {
    const date = new Date('2025-01-15T00:00:00Z');
    const result = formatDate(date, 'pl-PL');

    // Polish format includes year
    expect(result).toContain('2025');
    // Might also check for Polish month name if consistent
  });

  /**
   * Test: Handle different dates correctly
   */
  it('should handle different dates', () => {
    const date1 = new Date('2024-12-25T00:00:00Z');
    const date2 = new Date('2025-06-01T00:00:00Z');

    const result1 = formatDate(date1);
    const result2 = formatDate(date2);

    expect(result1).toBe('December 25, 2024');
    expect(result2).toBe('June 1, 2025');
  });
});

describe('formatDateISO', () => {
  /**
   * Test: Return ISO 8601 string
   *
   * ISO format: YYYY-MM-DDTHH:mm:ss.sssZ
   * Used in <time datetime="..."> attribute
   */
  it('should return ISO 8601 string', () => {
    const date = new Date('2025-01-15T12:00:00.000Z');
    const result = formatDateISO(date);

    expect(result).toBe('2025-01-15T12:00:00.000Z');
  });

  /**
   * Test: Handle dates at midnight
   */
  it('should handle midnight correctly', () => {
    const date = new Date('2025-01-15T00:00:00.000Z');
    const result = formatDateISO(date);

    expect(result).toBe('2025-01-15T00:00:00.000Z');
  });

  /**
   * Test: Preserve milliseconds
   */
  it('should include milliseconds', () => {
    const date = new Date('2025-01-15T12:30:45.123Z');
    const result = formatDateISO(date);

    expect(result).toContain('.123Z');
  });
});

describe('getRelativeTime', () => {
  /**
   * Mock current time for consistent testing
   *
   * Problem: "2 days ago" changes every day!
   * Solution: Freeze time during tests using vi.useFakeTimers()
   */
  beforeEach(() => {
    // Freeze time at 2025-01-20 12:00:00
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-01-20T12:00:00Z'));
  });

  afterEach(() => {
    // Restore real timers after each test
    vi.useRealTimers();
  });

  /**
   * Test: Same day returns "today"
   */
  it('should return "today" for same day', () => {
    const date = new Date('2025-01-20T08:00:00Z'); // Same day, earlier time
    const result = getRelativeTime(date);

    expect(result.toLowerCase()).toContain('today');
  });

  /**
   * Test: Previous day returns "yesterday"
   */
  it('should return "yesterday" for previous day', () => {
    const date = new Date('2025-01-19T12:00:00Z'); // Yesterday
    const result = getRelativeTime(date);

    expect(result.toLowerCase()).toContain('yesterday');
  });

  /**
   * Test: Recent dates show "X days ago"
   */
  it('should return "X days ago" for recent dates', () => {
    const date = new Date('2025-01-18T12:00:00Z'); // 2 days ago
    const result = getRelativeTime(date);

    expect(result).toContain('2');
    expect(result.toLowerCase()).toContain('day');
  });

  /**
   * Test: One week ago
   */
  it('should handle one week ago', () => {
    const date = new Date('2025-01-13T12:00:00Z'); // 7 days ago
    const result = getRelativeTime(date);

    expect(result).toContain('7');
    expect(result.toLowerCase()).toContain('day');
  });

  /**
   * Test: Older dates (months)
   *
   * After ~30 days, might show "1 month ago" instead of "32 days ago"
   */
  it('should handle older dates appropriately', () => {
    const date = new Date('2024-12-20T12:00:00Z'); // ~1 month ago
    const result = getRelativeTime(date);

    // Should mention month or significant time
    expect(result.length).toBeGreaterThan(0);
  });

  /**
   * Test: Locale support
   */
  it('should respect locale parameter', () => {
    const date = new Date('2025-01-19T12:00:00Z'); // Yesterday

    const enResult = getRelativeTime(date, 'en-US');
    const plResult = getRelativeTime(date, 'pl-PL');

    // Both should return non-empty strings
    expect(enResult.length).toBeGreaterThan(0);
    expect(plResult.length).toBeGreaterThan(0);
  });

  /**
   * Test: Future dates (edge case)
   *
   * What happens if date is in the future?
   * Implementation could show "in X days" or just the date
   */
  it('should handle future dates gracefully', () => {
    const futureDate = new Date('2025-01-25T12:00:00Z'); // 5 days in future

    // Should not crash
    expect(() => getRelativeTime(futureDate)).not.toThrow();

    const result = getRelativeTime(futureDate);
    expect(result.length).toBeGreaterThan(0);
  });
});
