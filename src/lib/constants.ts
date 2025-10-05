/**
 * Site Configuration Constants
 *
 * Centralized configuration for the entire site.
 * All constant values should be defined here.
 *
 * Based on: docs/API_SPEC.md Section 4
 *
 * TypeScript Learning Notes:
 * - `as const` makes the object deeply readonly and narrows types
 * - Without `as const`: title would be type `string`
 * - With `as const`: title is type `"Your Name - Developer Portfolio"` (literal type)
 * - This prevents accidental modifications and provides better type checking
 */

/**
 * Site-wide configuration
 *
 * Update these values to match your personal information
 */
export const SITE_CONFIG = {
  /** Blog name (appears in navigation and browser tab) */
  blogName: 'AiCoreDump',

  /** Site title for meta tags */
  title: 'AiCoreDump - Personal Developer Blog',

  /** Site description for meta tags */
  description: 'Personal portfolio and technical blog about web development, TypeScript, and modern frameworks',

  /** Production site URL (no trailing slash) */
  url: 'https://yourdomain.com',

  /** Author/owner name */
  author: 'Your Name',

  /** Number of blog posts to show per page */
  postsPerPage: 10,

  /** Social media links */
  social: {
    github: 'https://github.com/yourusername',
    twitter: 'https://twitter.com/yourusername',
    linkedin: 'https://linkedin.com/in/yourusername',
    email: 'your.email@example.com',
  },

  /** Hero section content */
  hero: {
    greeting: "Hi, I'm",
    tagline: 'Full-stack developer passionate about building fast, accessible, and beautiful web applications. I write about TypeScript, Astro, and modern web development practices.',
  },
} as const;

/**
 * Reading time calculation constants
 *
 * Based on: docs/API_SPEC.md
 *
 * These values are used by src/lib/reading-time.ts
 */
export const READING_TIME_CONFIG = {
  /**
   * Average reading speed in words per minute
   *
   * Why 200?
   * - Adults read 200-250 words per minute on average
   * - Technical content is slower (code examples, diagrams)
   * - 200 is a conservative estimate
   */
  wordsPerMinute: 200,

  /**
   * Extra time to add per code block (in seconds)
   *
   * Why 30 seconds?
   * - Code takes longer to read than prose
   * - Readers often pause to understand code
   * - 30s is a reasonable estimate per code block
   */
  codeBlockExtraTime: 30,

  /**
   * Minimum reading time in minutes
   *
   * Why 1 minute minimum?
   * - Even very short posts take at least a minute to read
   * - Showing "0 min read" looks weird
   * - Avoids rounding issues
   */
  minReadingTime: 1,
} as const;
