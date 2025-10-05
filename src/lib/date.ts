/**
 * Date Formatting Utilities
 *
 * Provides functions for formatting dates in various ways.
 *
 * Based on: docs/API_SPEC.md Section 3.3
 * Tests: src/test/unit/date.test.ts
 *
 * TypeScript Learning Notes:
 * - Date objects in JavaScript can be tricky!
 * - Always use Date methods for formatting (toLocaleDateString, toISOString)
 * - Intl.RelativeTimeFormat is a modern API for "X days ago" formatting
 */

/**
 * Format date for display
 *
 * Uses Intl.DateTimeFormat for proper localization.
 *
 * @param date - Date to format
 * @param locale - Locale string (default: 'en-US')
 * @returns Formatted date string
 *
 * @example
 * ```typescript
 * formatDate(new Date('2025-01-15'));
 * // 'January 15, 2025'
 * ```
 *
 * TypeScript Learning Notes:
 * - `locale = 'en-US'` is a default parameter
 * - If caller doesn't provide locale, it defaults to 'en-US'
 * - This is better than `locale || 'en-US'` because it handles empty strings correctly
 */
export function formatDate(date: Date, locale: string = 'en-US'): string {
  // Intl.DateTimeFormat is the modern way to format dates
  // It respects locale and handles internationalization properly
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric', // 2025
    month: 'long', // January
    day: 'numeric', // 15
  }).format(date);
}

/**
 * Format date to ISO string for <time> datetime attribute
 *
 * ISO 8601 format: YYYY-MM-DDTHH:mm:ss.sssZ
 * This is the standard format for datetime attributes in HTML.
 *
 * @param date - Date to format
 * @returns ISO 8601 date string
 *
 * @example
 * ```typescript
 * formatDateISO(new Date('2025-01-15T12:00:00Z'));
 * // '2025-01-15T12:00:00.000Z'
 * ```
 *
 * Why ISO format?
 * - Machine-readable (unambiguous)
 * - Sortable (alphabetical sort = chronological sort)
 * - International standard
 * - Required for <time datetime="..."> attribute
 */
export function formatDateISO(date: Date): string {
  // toISOString() is a built-in method that returns ISO 8601 format
  // Example: '2025-01-15T12:00:00.000Z'
  return date.toISOString();
}

/**
 * Get relative time string (e.g., '2 days ago')
 *
 * Uses Intl.RelativeTimeFormat for proper localization.
 *
 * @param date - Date to compare (against now)
 * @param locale - Locale string (default: 'en-US')
 * @returns Relative time string
 *
 * @example
 * ```typescript
 * // Assuming today is 2025-01-20
 * getRelativeTime(new Date('2025-01-19'));
 * // 'yesterday'
 *
 * getRelativeTime(new Date('2025-01-18'));
 * // '2 days ago'
 * ```
 *
 * TypeScript Learning Notes:
 * - This function does some date math
 * - We calculate the difference in milliseconds, then convert to days
 * - Intl.RelativeTimeFormat handles the "X days ago" formatting
 */
export function getRelativeTime(date: Date, locale: string = 'en-US'): string {
  const now = new Date();

  // Calculate difference in milliseconds
  const diffMs = now.getTime() - date.getTime();

  // Convert to days
  // 1 day = 24 hours * 60 minutes * 60 seconds * 1000 milliseconds
  const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));

  // Create formatter
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  // Handle different time ranges
  if (diffDays === 0) {
    // Same day
    return rtf.format(0, 'day'); // "today"
  } else if (diffDays === 1) {
    // Yesterday
    return rtf.format(-1, 'day'); // "yesterday"
  } else if (diffDays <= 7) {
    // Within a week - always show days, not "last week"
    return rtf.format(-diffDays, 'day'); // "X days ago"
  } else if (diffDays < 30) {
    // Within a month
    const weeks = Math.floor(diffDays / 7);
    return rtf.format(-weeks, 'week'); // "X weeks ago"
  } else if (diffDays < 365) {
    // Within a year
    const months = Math.floor(diffDays / 30);
    return rtf.format(-months, 'month'); // "X months ago"
  } else {
    // Over a year
    const years = Math.floor(diffDays / 365);
    return rtf.format(-years, 'year'); // "X years ago"
  }
}
