/**
 * Blog Post Schema
 *
 * Zod schema for blog post frontmatter validation.
 * This provides runtime validation AND TypeScript type inference.
 *
 * Based on: docs/API_SPEC.md Section 1.1
 *
 * TypeScript Learning Notes:
 * - Zod is a validation library that works at RUNTIME (when code runs)
 * - TypeScript only checks types at COMPILE time (before code runs)
 * - Zod schemas give us BOTH:
 *   1. Runtime validation (catch bad data from markdown files)
 *   2. TypeScript types (via `z.infer<typeof schema>`)
 * - This is the "single source of truth" pattern:
 *   Define schema once → get validation + types automatically!
 */

import { z } from 'zod';

/**
 * Zod schema for blog post frontmatter
 *
 * This validates all metadata at the top of .md/.mdx files
 *
 * How it works:
 * 1. Author writes markdown with frontmatter:
 *    ---
 *    title: "My Post"
 *    pubDate: 2025-01-15
 *    tags: ["typescript"]
 *    ---
 *
 * 2. Astro Content Collections uses this schema to validate
 * 3. If invalid → build fails with helpful error
 * 4. If valid → TypeScript knows the exact types
 *
 * @example Valid frontmatter:
 * ```yaml
 * ---
 * title: "Getting Started with Astro"
 * description: "Learn how to build fast websites"
 * pubDate: 2025-01-15
 * tags: ["astro", "typescript"]
 * category: tutorial
 * featured: true
 * ---
 * ```
 */
export const blogSchema = z.object({
  /**
   * Post title
   *
   * Validation rules:
   * - Must be a string (Zod: z.string())
   * - Must have at least 1 character (Zod: .min(1))
   * - Must not exceed 100 characters (Zod: .max(100))
   *
   * Why these rules?
   * - min(1): Empty titles don't make sense
   * - max(100): Long titles break layouts and SEO
   */
  title: z.string().min(1, 'Title is required').max(100, 'Title too long (max 100 chars)'),

  /**
   * Short description for meta tags and post list
   *
   * Validation rules:
   * - 10-160 characters (SEO best practice)
   *
   * Why 160 chars?
   * - Google shows ~150-160 chars in search results
   * - Longer descriptions get cut off with "..."
   */
  description: z
    .string()
    .min(10, 'Description too short (min 10 chars)')
    .max(160, 'Description too long (max 160 chars for SEO)'),

  /**
   * Publication date
   *
   * TypeScript Learning Notes:
   * - `z.coerce.date()` means "try to convert to Date"
   * - Accepts: "2025-01-15", "2025-01-15T10:30:00Z", Date object
   * - Rejects: "invalid date", null, undefined
   * - `.coerce` automatically converts strings to Date objects
   */
  pubDate: z.coerce.date(),

  /**
   * Last update date (optional)
   *
   * Shows "Updated on: <date>" if post was edited
   * If not provided, no update date is shown
   */
  updatedDate: z.coerce.date().optional(),

  /**
   * Hero image path or URL
   *
   * Can be:
   * - Relative: "/images/hero.jpg" (from public/ folder)
   * - Absolute: "https://example.com/image.jpg"
   * - Co-located: "./hero.jpg" (next to .md file)
   */
  heroImage: z.string().optional(),

  /**
   * Alt text for hero image
   *
   * Important for accessibility (screen readers)
   * Should describe what's in the image
   */
  heroImageAlt: z.string().optional(),

  /**
   * Array of tag slugs
   *
   * Validation rules:
   * - Must have 1-5 tags
   * - Each tag is a string
   *
   * Example: ["typescript", "astro", "web-development"]
   *
   * TypeScript Learning Notes:
   * - `z.array(z.string())` means "array of strings"
   * - `.min(1)` means "at least one tag required"
   * - `.max(5)` prevents tag spam
   * - `.default([])` provides empty array if not specified
   */
  tags: z
    .array(z.string())
    .min(1, 'At least one tag is required')
    .max(5, 'Maximum 5 tags allowed')
    .default([]),

  /**
   * Post category (broader than tags)
   *
   * TypeScript Learning Notes:
   * - `z.enum([...])` means "must be one of these exact values"
   * - This creates a union type: 'tutorial' | 'article' | 'project' | 'thoughts'
   * - Typos like 'tutorail' will cause validation error!
   */
  category: z.enum(['tutorial', 'article', 'project', 'thoughts']).default('article'),

  /**
   * Whether post is a draft (not shown in production)
   *
   * draft: true  → Only visible in dev mode
   * draft: false → Published and visible
   */
  draft: z.boolean().default(false),

  /**
   * Featured posts appear first in listings
   *
   * Use for important/popular posts
   */
  featured: z.boolean().default(false),

  /**
   * Author name
   *
   * Defaults to site owner if not specified
   */
  author: z.string().default('Your Name'),
});

/**
 * Infer TypeScript type from Zod schema
 *
 * TypeScript Learning Notes:
 * - `z.infer<typeof blogSchema>` extracts the TypeScript type
 * - This type matches exactly what the schema validates
 * - Single source of truth: change schema → type changes automatically!
 *
 * The inferred type looks like:
 * ```typescript
 * type BlogPost = {
 *   title: string;
 *   description: string;
 *   pubDate: Date;
 *   updatedDate?: Date;
 *   heroImage?: string;
 *   heroImageAlt?: string;
 *   tags: string[];
 *   category: 'tutorial' | 'article' | 'project' | 'thoughts';
 *   draft: boolean;
 *   featured: boolean;
 *   author: string;
 * }
 * ```
 */
export type BlogPost = z.infer<typeof blogSchema>;
