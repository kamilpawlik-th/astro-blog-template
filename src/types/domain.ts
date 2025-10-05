/**
 * Domain Types - Core Business Entities
 *
 * This file defines the core data structures used throughout the application.
 * These types represent pure data and are framework-agnostic.
 *
 * Based on: docs/API_SPEC.md Section 2.1
 *
 * TypeScript Learning Notes for Beginners (Level 3/10):
 * - An `interface` is like a contract - it defines what properties an object must have
 * - `string`, `number`, `Date` are built-in TypeScript types
 * - `string[]` means "array of strings"
 * - `Type[]` means "array of Type objects"
 * - `| null` means "can be this type OR null" (union type)
 * - `?` after property name means "optional" (can be undefined)
 */

/**
 * Table of contents item
 *
 * Represents a single heading in the blog post TOC
 * Can be nested to show heading hierarchy (h2 > h3 > h4)
 */
export interface TocItem {
  /** Heading text as it appears in the post */
  text: string;

  /** URL-friendly slug for anchor links (e.g., "getting-started") */
  slug: string;

  /** Heading depth/level (2 for h2, 3 for h3, etc.) */
  depth: number;

  /** Nested sub-headings under this heading */
  children: TocItem[];
}

/**
 * Blog post with computed metadata
 *
 * This extends the raw blog post data with additional computed fields
 * like reading time and table of contents.
 *
 * Note: The `data` property type comes from Zod schema inference
 * (defined in src/schemas/blog.ts)
 */
export interface BlogPostWithMetadata {
  /** Unique identifier (filename without extension) */
  slug: string;

  /** All frontmatter fields (validated by Zod schema) */
  data: {
    title: string;
    description: string;
    pubDate: Date;
    updatedDate?: Date;
    heroImage?: string;
    heroImageAlt?: string;
    tags: string[];
    category: 'tutorial' | 'article' | 'project' | 'thoughts';
    draft: boolean;
    featured: boolean;
    author: string;
  };

  /** Rendered markdown content (HTML) */
  body: string;

  /** Estimated reading time in minutes (calculated from word count) */
  readingTime: number;

  /** Auto-generated table of contents from headings */
  tableOfContents: TocItem[];
}

/**
 * Tag with post count
 *
 * Used for displaying tag clouds and tag lists
 */
export interface TagWithCount {
  /** Tag value (same as slug for backward compatibility) */
  tag: string;

  /** Tag slug - URL-friendly version (e.g., "typescript") */
  slug: string;

  /** Display name for the tag (e.g., "TypeScript") */
  name: string;

  /** Number of published posts with this tag */
  count: number;
}

/**
 * Pagination metadata
 *
 * Contains all information needed to render pagination UI
 *
 * TypeScript Learning Notes:
 * - `number` can be any number (1, 2, 3, ...)
 * - `boolean` is true or false
 * - `string | null` means "string OR null" (union type)
 */
export interface PaginationMeta {
  /** Current page number (1-indexed, not 0-indexed!) */
  currentPage: number;

  /** Total number of pages available */
  totalPages: number;

  /** Total number of items across all pages */
  totalItems: number;

  /** Number of items per page */
  pageSize: number;

  /** Number of items per page (alias for pageSize) */
  itemsPerPage: number;

  /** Index of first item on current page (1-indexed) */
  firstItem: number;

  /** Index of last item on current page (1-indexed) */
  lastItem: number;

  /** Whether there's a previous page (false on page 1) */
  hasPrevPage: boolean;

  /** Whether there's a next page (false on last page) */
  hasNextPage: boolean;

  /** URL for previous page (null if on first page) */
  prevUrl: string | null;

  /** URL for next page (null if on last page) */
  nextUrl: string | null;
}

/**
 * Paginated result container
 *
 * Generic type that can hold any kind of paginated data
 *
 * TypeScript Learning Notes:
 * - `<T>` is a "generic" - it's like a placeholder for any type
 * - `PaginatedResult<BlogPost>` would give you paginated blog posts
 * - `PaginatedResult<Project>` would give you paginated projects
 * - This makes the type reusable for different data types!
 */
export interface PaginatedResult<T> {
  /** Items for the current page */
  items: T[];

  /** Pagination metadata (page numbers, URLs, etc.) */
  meta: PaginationMeta;
}

/**
 * Project with metadata
 *
 * Represents a portfolio project
 * Similar to BlogPostWithMetadata but for projects
 */
export interface ProjectWithMetadata {
  /** Unique identifier (filename without extension) */
  slug: string;

  /** Project frontmatter data (validated by Zod) */
  data: {
    title: string;
    description: string;
    date: Date;
    image: string;
    imageAlt: string;
    technologies: string[];
    demoUrl?: string;
    githubUrl?: string;
    featured: boolean;
  };

  /** Rendered markdown content describing the project */
  body: string;
}
