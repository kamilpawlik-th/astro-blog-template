# API Specification Document

**Project**: Personal Portfolio & Tech Blog
**Version**: 1.0.0
**Last Updated**: 2025-10-05

## Overview

This document specifies all type signatures, schemas, and function interfaces for the project. These specifications are the contract that implementation code must fulfill.

## 1. Content Collections Schemas

### 1.1 Blog Post Schema

**Location**: `src/schemas/blog.ts`

```typescript
import { z } from 'zod';

/**
 * Zod schema for blog post frontmatter
 * This schema validates all blog post metadata and provides type inference
 */
export const blogSchema = z.object({
  /** Post title - displayed in <h1> and meta tags */
  title: z.string().min(1).max(100),

  /** Short description for meta tags and post list */
  description: z.string().min(10).max(160),

  /** Publication date - must be valid ISO 8601 date string */
  pubDate: z.coerce.date(),

  /** Last update date - optional, defaults to pubDate */
  updatedDate: z.coerce.date().optional(),

  /** Hero image - optional, relative path from public/ or full URL */
  heroImage: z.string().optional(),

  /** Alt text for hero image - required if heroImage is present */
  heroImageAlt: z.string().optional(),

  /** Array of tag slugs - used for filtering and categorization */
  tags: z.array(z.string()).min(1).max(5).default([]),

  /** Category slug - broader classification than tags */
  category: z.enum(['tutorial', 'article', 'project', 'thoughts']).default('article'),

  /** Whether to show in public listings */
  draft: z.boolean().default(false),

  /** Featured posts appear first in listings */
  featured: z.boolean().default(false),

  /** Author name - defaults to site owner */
  author: z.string().default('Your Name'),
});

// Infer TypeScript type from Zod schema
export type BlogPost = z.infer<typeof blogSchema>;
```

**Example Valid Frontmatter**:
```yaml
---
title: "Getting Started with Astro"
description: "Learn how to build fast, content-focused websites with Astro"
pubDate: 2025-01-15
tags: ["astro", "typescript", "web-development"]
category: tutorial
featured: true
heroImage: "/images/astro-hero.jpg"
heroImageAlt: "Astro logo with stars"
---
```

### 1.2 Project Schema

**Location**: `src/schemas/project.ts`

```typescript
import { z } from 'zod';

/**
 * Zod schema for project entries
 */
export const projectSchema = z.object({
  /** Project name */
  title: z.string().min(1).max(100),

  /** Project description */
  description: z.string().min(10).max(300),

  /** Project completion/publication date */
  date: z.coerce.date(),

  /** Project thumbnail image */
  image: z.string(),

  /** Image alt text */
  imageAlt: z.string(),

  /** Technologies used */
  technologies: z.array(z.string()).min(1),

  /** Live demo URL - optional */
  demoUrl: z.string().url().optional(),

  /** GitHub repo URL - optional */
  githubUrl: z.string().url().optional(),

  /** Whether project is featured on homepage */
  featured: z.boolean().default(false),
});

export type Project = z.infer<typeof projectSchema>;
```

## 2. TypeScript Domain Types

### 2.1 Core Domain Types

**Location**: `src/types/domain.ts`

```typescript
/**
 * Blog post with computed fields
 * Extends the Zod-inferred type with additional runtime-computed fields
 */
export interface BlogPostWithMetadata {
  /** Unique identifier (filename without extension) */
  slug: string;

  /** All frontmatter fields (validated by Zod) */
  data: BlogPost;

  /** Rendered markdown content */
  body: string;

  /** Estimated reading time in minutes */
  readingTime: number;

  /** Auto-generated table of contents */
  tableOfContents: TocItem[];
}

/**
 * Table of contents item
 */
export interface TocItem {
  /** Heading text */
  text: string;

  /** Anchor link slug */
  slug: string;

  /** Heading depth (1-6) */
  depth: number;

  /** Nested sub-headings */
  children: TocItem[];
}

/**
 * Tag with post count
 */
export interface TagWithCount {
  /** Tag slug (URL-friendly) */
  slug: string;

  /** Display name */
  name: string;

  /** Number of posts with this tag */
  count: number;
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
  /** Current page number (1-indexed) */
  currentPage: number;

  /** Total number of pages */
  totalPages: number;

  /** Total number of items */
  totalItems: number;

  /** Items per page */
  pageSize: number;

  /** Whether there's a previous page */
  hasPrevPage: boolean;

  /** Whether there's a next page */
  hasNextPage: boolean;

  /** Previous page URL (null if first page) */
  prevUrl: string | null;

  /** Next page URL (null if last page) */
  nextUrl: string | null;
}

/**
 * Paginated result
 */
export interface PaginatedResult<T> {
  /** Items for current page */
  items: T[];

  /** Pagination metadata */
  meta: PaginationMeta;
}
```

### 2.2 Component Props Types

**Location**: `src/types/props.ts`

```typescript
import type { BlogPostWithMetadata, TagWithCount, PaginationMeta } from './domain';

/**
 * Props for BlogPostCard component
 */
export interface BlogPostCardProps {
  /** Blog post data */
  post: BlogPostWithMetadata;

  /** Whether to show hero image */
  showImage?: boolean;

  /** Whether to show excerpt */
  showExcerpt?: boolean;

  /** Custom CSS class */
  class?: string;
}

/**
 * Props for BlogPostList component
 */
export interface BlogPostListProps {
  /** Array of blog posts to display */
  posts: BlogPostWithMetadata[];

  /** Pagination metadata */
  pagination?: PaginationMeta;

  /** List title */
  title?: string;
}

/**
 * Props for TagList component
 */
export interface TagListProps {
  /** Array of tags with counts */
  tags: TagWithCount[];

  /** Currently selected tag (if any) */
  selectedTag?: string;
}

/**
 * Props for TableOfContents component
 */
export interface TableOfContentsProps {
  /** TOC items */
  items: TocItem[];

  /** Maximum depth to display */
  maxDepth?: number;
}

/**
 * Props for ThemeToggle component (client-side)
 */
export interface ThemeToggleProps {
  /** Initial theme preference */
  initialTheme?: 'light' | 'dark' | 'system';
}

/**
 * Props for SEO component
 */
export interface SEOProps {
  /** Page title */
  title: string;

  /** Page description */
  description: string;

  /** Canonical URL */
  canonicalUrl?: string;

  /** OG image URL */
  image?: string;

  /** Page type (website, article, etc) */
  type?: 'website' | 'article';

  /** Publication date (for articles) */
  pubDate?: Date;

  /** Article tags */
  tags?: string[];
}
```

## 3. Utility Functions Signatures

### 3.1 Content Utilities

**Location**: `src/lib/content.ts`

```typescript
import type { CollectionEntry } from 'astro:content';
import type { BlogPostWithMetadata, PaginatedResult, TagWithCount } from '@/types/domain';

/**
 * Get all published blog posts, sorted by date (newest first)
 *
 * @returns Promise resolving to array of published posts
 * @throws Never - handles errors gracefully
 *
 * @example
 * const posts = await getPublishedPosts();
 * // [{ slug: 'latest-post', data: {...}, ... }, ...]
 */
export async function getPublishedPosts(): Promise<BlogPostWithMetadata[]>;

/**
 * Get a single blog post by slug
 *
 * @param slug - Post slug (filename without extension)
 * @returns Promise resolving to post or undefined if not found
 *
 * @example
 * const post = await getPostBySlug('my-first-post');
 * if (!post) throw new Error('Not found');
 */
export async function getPostBySlug(slug: string): Promise<BlogPostWithMetadata | undefined>;

/**
 * Get posts filtered by tag
 *
 * @param tag - Tag slug to filter by
 * @returns Promise resolving to array of posts with that tag
 *
 * @example
 * const astroPosts = await getPostsByTag('astro');
 */
export async function getPostsByTag(tag: string): Promise<BlogPostWithMetadata[]>;

/**
 * Get posts filtered by category
 *
 * @param category - Category to filter by
 * @returns Promise resolving to array of posts in that category
 *
 * @example
 * const tutorials = await getPostsByCategory('tutorial');
 */
export async function getPostsByCategory(category: string): Promise<BlogPostWithMetadata[]>;

/**
 * Get all unique tags with post counts
 *
 * @returns Promise resolving to array of tags sorted by count (descending)
 *
 * @example
 * const tags = await getAllTags();
 * // [{ slug: 'typescript', name: 'TypeScript', count: 5 }, ...]
 */
export async function getAllTags(): Promise<TagWithCount[]>;

/**
 * Paginate an array of items
 *
 * @param items - Array to paginate
 * @param pageSize - Items per page
 * @param currentPage - Current page number (1-indexed)
 * @param baseUrl - Base URL for pagination links
 * @returns Paginated result with metadata
 *
 * @example
 * const result = paginateItems(posts, 10, 1, '/blog');
 * // { items: [...], meta: { currentPage: 1, ... } }
 */
export function paginateItems<T>(
  items: T[],
  pageSize: number,
  currentPage: number,
  baseUrl: string
): PaginatedResult<T>;
```

### 3.2 Reading Time Utility

**Location**: `src/lib/reading-time.ts`

```typescript
/**
 * Calculate estimated reading time for text content
 *
 * Assumptions:
 * - Average reading speed: 200 words per minute
 * - Code blocks add 30 seconds (harder to read)
 * - Minimum reading time: 1 minute
 *
 * @param content - Markdown content to analyze
 * @returns Reading time in minutes (rounded up)
 *
 * @example
 * const time = calculateReadingTime('Hello world');
 * // 1 (minimum)
 *
 * @example
 * const time = calculateReadingTime('word '.repeat(400));
 * // 2 (400 words / 200 wpm = 2 minutes)
 */
export function calculateReadingTime(content: string): number;

/**
 * Count words in text (excludes code blocks for accuracy)
 *
 * @param text - Text to count words in
 * @returns Number of words
 *
 * @example
 * const count = countWords('Hello world');
 * // 2
 */
export function countWords(text: string): number;
```

### 3.3 Date Utilities

**Location**: `src/lib/date.ts`

```typescript
/**
 * Format date for display
 *
 * @param date - Date to format
 * @param locale - Locale string (default: 'en-US')
 * @returns Formatted date string
 *
 * @example
 * formatDate(new Date('2025-01-15'));
 * // 'January 15, 2025'
 */
export function formatDate(date: Date, locale?: string): string;

/**
 * Format date to ISO string for <time> datetime attribute
 *
 * @param date - Date to format
 * @returns ISO 8601 date string
 *
 * @example
 * formatDateISO(new Date('2025-01-15'));
 * // '2025-01-15T00:00:00.000Z'
 */
export function formatDateISO(date: Date): string;

/**
 * Get relative time string (e.g., '2 days ago')
 *
 * @param date - Date to compare
 * @param locale - Locale string (default: 'en-US')
 * @returns Relative time string
 *
 * @example
 * getRelativeTime(new Date(Date.now() - 86400000));
 * // 'yesterday'
 */
export function getRelativeTime(date: Date, locale?: string): string;
```

### 3.4 Table of Contents Utility

**Location**: `src/lib/toc.ts`

```typescript
import type { TocItem } from '@/types/domain';

/**
 * Generate table of contents from markdown content
 *
 * Parses markdown headings (## and ###) and builds nested TOC structure
 *
 * @param markdown - Markdown content to parse
 * @param maxDepth - Maximum heading depth to include (default: 3)
 * @returns Array of TOC items with nested structure
 *
 * @example
 * const toc = generateTableOfContents(`
 * ## Introduction
 * ### Getting Started
 * ## Conclusion
 * `);
 * // [
 * //   { text: 'Introduction', slug: 'introduction', depth: 2, children: [
 * //     { text: 'Getting Started', slug: 'getting-started', depth: 3, children: [] }
 * //   ]},
 * //   { text: 'Conclusion', slug: 'conclusion', depth: 2, children: [] }
 * // ]
 */
export function generateTableOfContents(
  markdown: string,
  maxDepth?: number
): TocItem[];

/**
 * Convert heading text to URL-friendly slug
 *
 * @param text - Heading text
 * @returns URL-safe slug
 *
 * @example
 * slugify('Hello World! 123');
 * // 'hello-world-123'
 */
export function slugify(text: string): string;
```

### 3.5 SEO Utilities

**Location**: `src/lib/seo.ts`

```typescript
import type { SEOProps } from '@/types/props';

/**
 * Generate SEO meta tags object
 *
 * @param props - SEO configuration
 * @returns Object with meta tags
 *
 * @example
 * const meta = generateSEOMeta({
 *   title: 'My Post',
 *   description: 'A great post',
 *   canonicalUrl: 'https://example.com/post'
 * });
 */
export function generateSEOMeta(props: SEOProps): {
  title: string;
  description: string;
  canonical: string;
  ogTitle: string;
  ogDescription: string;
  ogImage?: string;
  ogType: string;
  twitterCard: string;
};

/**
 * Generate JSON-LD structured data for blog post
 *
 * @param post - Blog post data
 * @param siteUrl - Base site URL
 * @returns JSON-LD object
 */
export function generateBlogPostingSchema(
  post: BlogPostWithMetadata,
  siteUrl: string
): Record<string, unknown>;
```

## 4. Constants

**Location**: `src/lib/constants.ts`

```typescript
/**
 * Site-wide configuration constants
 */
export const SITE_CONFIG = {
  /** Site title */
  title: 'Your Name - Developer Portfolio',

  /** Site description */
  description: 'Personal portfolio and technical blog',

  /** Site URL (production) */
  url: 'https://yourdomain.com',

  /** Author name */
  author: 'Your Name',

  /** Posts per page in blog listing */
  postsPerPage: 10,

  /** Default OG image */
  defaultOgImage: '/og-image.jpg',
} as const;

/**
 * Reading time calculation constants
 */
export const READING_TIME_CONFIG = {
  /** Words per minute (average reading speed) */
  wordsPerMinute: 200,

  /** Extra time per code block in seconds */
  codeBlockExtraTime: 30,

  /** Minimum reading time in minutes */
  minReadingTime: 1,
} as const;
```

## 5. Error Types

**Location**: `src/types/errors.ts`

```typescript
/**
 * Custom error for content not found
 */
export class ContentNotFoundError extends Error {
  constructor(slug: string) {
    super(`Content not found: ${slug}`);
    this.name = 'ContentNotFoundError';
  }
}

/**
 * Custom error for validation failures
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}
```

## 6. Expected Input/Output Examples

### 6.1 Content Query Example

```typescript
// Input: Call to getPublishedPosts()
const posts = await getPublishedPosts();

// Expected Output:
[
  {
    slug: 'getting-started-with-astro',
    data: {
      title: 'Getting Started with Astro',
      description: 'Learn Astro basics',
      pubDate: Date('2025-01-15'),
      tags: ['astro', 'tutorial'],
      category: 'tutorial',
      draft: false,
      featured: true,
      author: 'Your Name'
    },
    body: '## Introduction\n\nAstro is...',
    readingTime: 5,
    tableOfContents: [
      { text: 'Introduction', slug: 'introduction', depth: 2, children: [] }
    ]
  }
]
```

### 6.2 Pagination Example

```typescript
// Input
const result = paginateItems(
  posts,           // 25 posts total
  10,              // 10 per page
  2,               // page 2
  '/blog'          // base URL
);

// Expected Output
{
  items: [ /* 10 posts for page 2 */ ],
  meta: {
    currentPage: 2,
    totalPages: 3,
    totalItems: 25,
    pageSize: 10,
    hasPrevPage: true,
    hasNextPage: true,
    prevUrl: '/blog',
    nextUrl: '/blog/3'
  }
}
```

### 6.3 Reading Time Example

```typescript
// Input: 400 words of content
const content = 'word '.repeat(400);
const time = calculateReadingTime(content);

// Expected Output: 2 minutes (400 words / 200 wpm)
```

## 7. Type Exports

All types should be exported from a central index for easy importing:

**Location**: `src/types/index.ts`

```typescript
// Re-export all types from domain types
export type * from './domain';
export type * from './props';
export type * from './utils';
export type * from './errors';

// Re-export schema types
export type { BlogPost } from '@/schemas/blog';
export type { Project } from '@/schemas/project';
```

This allows consumers to import like:
```typescript
import type { BlogPostWithMetadata, TagWithCount } from '@/types';
```
