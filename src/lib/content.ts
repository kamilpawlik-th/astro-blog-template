/**
 * Content Management Utilities
 *
 * Utilities for working with Content Collections, pagination, and tags.
 *
 * Based on: docs/API_SPEC.md Section 3.3
 * Tests: src/test/unit/content.test.ts
 *
 * TypeScript Learning Notes:
 * - These utilities help manage blog posts and content
 * - Uses TypeScript generics to work with any item type
 * - Pagination logic with metadata calculation
 * - Tag aggregation and counting
 */

import type { PaginatedResult, PaginationMeta, TagWithCount } from '@/types/domain';
import { SITE_CONFIG } from './constants';

/**
 * Paginate an array of items
 *
 * Splits an array into pages and provides pagination metadata.
 *
 * @param items - Array of items to paginate
 * @param currentPage - Current page number (1-indexed)
 * @param itemsPerPage - Number of items per page (default: 10)
 * @returns Paginated result with items and metadata
 *
 * @example
 * ```typescript
 * const allPosts = await getCollection('blog');
 * const page1 = paginateItems(allPosts, 1, 10);
 * // {
 * //   items: [...10 posts...],
 * //   meta: {
 * //     currentPage: 1,
 * //     totalPages: 5,
 * //     hasNextPage: true,
 * //     ...
 * //   }
 * // }
 * ```
 *
 * TypeScript Learning Notes:
 * - Generic type `<T>` means this works with any item type
 * - When you call `paginateItems(posts, 1)`, TypeScript knows T = Post
 * - The return type PaginatedResult<T> will be PaginatedResult<Post>
 */
export function paginateItems<T>(
  items: T[],
  currentPage: number,
  itemsPerPage: number = SITE_CONFIG.postsPerPage
): PaginatedResult<T> {
  // Ensure page is at least 1
  const page = Math.max(1, currentPage);

  // Calculate total pages
  const totalPages = items.length === 0 ? 0 : Math.ceil(items.length / itemsPerPage);

  // Calculate start and end indices for current page
  const startIndex = (page - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;

  // Slice the items array to get current page items
  const pageItems = items.slice(startIndex, endIndex);

  // Calculate first and last item numbers (1-indexed for display)
  const firstItem = items.length === 0 ? 0 : startIndex + 1;
  const lastItem = items.length === 0 ? 0 : Math.min(endIndex, items.length);

  // Build pagination metadata
  const meta: PaginationMeta = {
    currentPage: page,
    totalPages,
    totalItems: items.length,
    pageSize: itemsPerPage,
    itemsPerPage,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
    prevUrl: page > 1 ? `/blog/${page - 1}` : null,
    nextUrl: page < totalPages ? `/blog/${page + 1}` : null,
    firstItem,
    lastItem,
  };

  return {
    items: pageItems,
    meta,
  };
}

/**
 * Get tag counts from posts
 *
 * Aggregates all tags from posts and counts their occurrences.
 * Returns tags sorted by count (most popular first).
 *
 * @param posts - Array of posts with tags
 * @returns Array of tags with counts, sorted by popularity
 *
 * @example
 * ```typescript
 * const posts = await getCollection('blog');
 * const tagCounts = getTagCounts(posts);
 * // [
 * //   { tag: 'typescript', slug: 'typescript', count: 15 },
 * //   { tag: 'astro', slug: 'astro', count: 10 },
 * //   ...
 * // ]
 * ```
 *
 * TypeScript Learning Notes:
 * - Uses a Map to count tag occurrences efficiently
 * - Map is like an object but with better performance for frequent lookups
 * - Array.from() converts the Map back to an array
 * - sort() arranges tags by count (highest first)
 */
export function getTagCounts<T extends { data: { tags: string[] } }>(
  posts: T[]
): TagWithCount[] {
  // Use a Map to count tag occurrences
  // Map<tagName, count>
  const tagMap = new Map<string, number>();

  // Count tags from all posts
  for (const post of posts) {
    // Get unique tags from this post (in case of duplicates)
    const uniqueTags = [...new Set(post.data.tags)];

    for (const tag of uniqueTags) {
      // Increment count for this tag
      const currentCount = tagMap.get(tag) || 0;
      tagMap.set(tag, currentCount + 1);
    }
  }

  // Convert Map to array of TagWithCount objects
  const tagCounts: TagWithCount[] = Array.from(tagMap.entries()).map(([tag, count]) => ({
    tag,
    slug: tag, // Tag is already in URL-friendly format (lowercase-with-hyphens)
    name: tag.charAt(0).toUpperCase() + tag.slice(1), // Capitalize first letter
    count,
  }));

  // Sort by count (descending) - most popular tags first
  tagCounts.sort((a, b) => b.count - a.count);

  return tagCounts;
}

/**
 * Filter posts by tag
 *
 * Returns all posts that include the specified tag.
 *
 * @param posts - Array of posts
 * @param tag - Tag to filter by
 * @returns Posts that include the tag
 *
 * @example
 * ```typescript
 * const allPosts = await getCollection('blog');
 * const typescriptPosts = filterPostsByTag(allPosts, 'typescript');
 * ```
 */
export function filterPostsByTag<T extends { data: { tags: string[] } }>(
  posts: T[],
  tag: string
): T[] {
  return posts.filter(post => post.data.tags.includes(tag));
}

/**
 * Sort posts by date
 *
 * Sorts posts by publication date (newest first).
 *
 * @param posts - Array of posts
 * @returns Posts sorted by date (newest first)
 *
 * @example
 * ```typescript
 * const posts = await getCollection('blog');
 * const sorted = sortPostsByDate(posts);
 * ```
 *
 * TypeScript Learning Notes:
 * - Uses .sort() with a comparator function
 * - .getTime() converts Date to number (milliseconds since 1970)
 * - b - a gives descending order (newest first)
 * - a - b would give ascending order (oldest first)
 */
export function sortPostsByDate<T extends { data: { pubDate: Date } }>(
  posts: T[]
): T[] {
  return [...posts].sort(
    (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime()
  );
}

/**
 * Get published posts
 *
 * Filters out draft posts.
 *
 * @param posts - Array of posts
 * @returns Only published (non-draft) posts
 *
 * @example
 * ```typescript
 * const allPosts = await getCollection('blog');
 * const published = getPublishedPosts(allPosts);
 * ```
 */
export function getPublishedPosts<T extends { data: { draft: boolean } }>(
  posts: T[]
): T[] {
  return posts.filter(post => !post.data.draft);
}

/**
 * Get featured posts
 *
 * Returns only posts marked as featured.
 *
 * @param posts - Array of posts
 * @returns Only featured posts
 *
 * @example
 * ```typescript
 * const allPosts = await getCollection('blog');
 * const featured = getFeaturedPosts(allPosts);
 * ```
 */
export function getFeaturedPosts<T extends { data: { featured: boolean } }>(
  posts: T[]
): T[] {
  return posts.filter(post => post.data.featured);
}

/**
 * Group posts by category
 *
 * Groups posts into a Map by category.
 *
 * @param posts - Array of posts
 * @returns Map of category to posts
 *
 * @example
 * ```typescript
 * const posts = await getCollection('blog');
 * const byCategory = groupPostsByCategory(posts);
 * const tutorials = byCategory.get('tutorial') || [];
 * ```
 *
 * TypeScript Learning Notes:
 * - Returns a Map (similar to an object but better for grouping)
 * - Keys are category names, values are arrays of posts
 * - Use .get('tutorial') to retrieve posts in a category
 */
export function groupPostsByCategory<T extends { data: { category: string } }>(
  posts: T[]
): Map<string, T[]> {
  const grouped = new Map<string, T[]>();

  for (const post of posts) {
    const category = post.data.category;
    const existing = grouped.get(category) || [];
    grouped.set(category, [...existing, post]);
  }

  return grouped;
}
