/**
 * Content Utilities Tests
 *
 * Tests for src/lib/content.ts
 *
 * Based on: docs/TEST_SPEC.md Section 1.4
 *
 * ⚠️ TDD - THESE TESTS WILL FAIL INITIALLY! ⚠️
 */

import { describe, it, expect } from 'vitest';
import { paginateItems, getTagCounts } from '@/lib/content';

describe('paginateItems', () => {
  const items = Array.from({ length: 25 }, (_, i) => ({
    id: i + 1,
    title: `Item ${i + 1}`,
  }));

  /**
   * Test: Paginate items with default page size
   */
  it('should paginate items with default page size (10)', () => {
    const result = paginateItems(items, 1);

    expect(result.items).toHaveLength(10);
    expect(result.meta.currentPage).toBe(1);
    expect(result.meta.totalPages).toBe(3);
    expect(result.meta.totalItems).toBe(25);
    expect(result.meta.itemsPerPage).toBe(10);
  });

  /**
   * Test: Paginate with custom page size
   */
  it('should paginate with custom page size', () => {
    const result = paginateItems(items, 1, 5);

    expect(result.items).toHaveLength(5);
    expect(result.meta.totalPages).toBe(5);
    expect(result.meta.itemsPerPage).toBe(5);
  });

  /**
   * Test: Get second page
   */
  it('should return correct items for page 2', () => {
    const result = paginateItems(items, 2, 10);

    expect(result.items).toHaveLength(10);
    expect(result.items[0]?.id).toBe(11); // First item on page 2
    expect(result.items[9]?.id).toBe(20); // Last item on page 2
  });

  /**
   * Test: Get last page with partial items
   */
  it('should handle last page with fewer items', () => {
    const result = paginateItems(items, 3, 10);

    expect(result.items).toHaveLength(5); // Only 5 items on last page
    expect(result.items[0]?.id).toBe(21);
    expect(result.items[4]?.id).toBe(25);
  });

  /**
   * Test: Calculate hasNextPage correctly
   */
  it('should correctly calculate hasNextPage', () => {
    const page1 = paginateItems(items, 1, 10);
    const page2 = paginateItems(items, 2, 10);
    const page3 = paginateItems(items, 3, 10);

    expect(page1.meta.hasNextPage).toBe(true);
    expect(page2.meta.hasNextPage).toBe(true);
    expect(page3.meta.hasNextPage).toBe(false);
  });

  /**
   * Test: Calculate hasPrevPage correctly
   */
  it('should correctly calculate hasPrevPage', () => {
    const page1 = paginateItems(items, 1, 10);
    const page2 = paginateItems(items, 2, 10);
    const page3 = paginateItems(items, 3, 10);

    expect(page1.meta.hasPrevPage).toBe(false);
    expect(page2.meta.hasPrevPage).toBe(true);
    expect(page3.meta.hasPrevPage).toBe(true);
  });

  /**
   * Test: Handle empty array
   */
  it('should handle empty array gracefully', () => {
    const result = paginateItems([], 1);

    expect(result.items).toEqual([]);
    expect(result.meta.totalPages).toBe(0);
    expect(result.meta.totalItems).toBe(0);
    expect(result.meta.hasNextPage).toBe(false);
    expect(result.meta.hasPrevPage).toBe(false);
  });

  /**
   * Test: Handle page number out of range (too high)
   */
  it('should return empty items for page beyond total pages', () => {
    const result = paginateItems(items, 10, 10);

    expect(result.items).toEqual([]);
    expect(result.meta.currentPage).toBe(10);
    expect(result.meta.hasNextPage).toBe(false);
  });

  /**
   * Test: Handle page number less than 1
   */
  it('should treat page < 1 as page 1', () => {
    const result = paginateItems(items, 0, 10);

    expect(result.meta.currentPage).toBe(1);
    expect(result.items).toHaveLength(10);
  });

  /**
   * Test: Calculate first and last item numbers
   */
  it('should calculate firstItem and lastItem correctly', () => {
    const page1 = paginateItems(items, 1, 10);
    const page2 = paginateItems(items, 2, 10);
    const page3 = paginateItems(items, 3, 10);

    expect(page1.meta.firstItem).toBe(1);
    expect(page1.meta.lastItem).toBe(10);

    expect(page2.meta.firstItem).toBe(11);
    expect(page2.meta.lastItem).toBe(20);

    expect(page3.meta.firstItem).toBe(21);
    expect(page3.meta.lastItem).toBe(25);
  });
});

describe('getTagCounts', () => {
  interface Post {
    data: {
      tags: string[];
    };
  }

  const posts: Post[] = [
    { data: { tags: ['typescript', 'astro'] } },
    { data: { tags: ['typescript', 'testing'] } },
    { data: { tags: ['astro', 'web-dev'] } },
    { data: { tags: ['typescript'] } },
  ];

  /**
   * Test: Count tags from posts
   */
  it('should count occurrences of each tag', () => {
    const tagCounts = getTagCounts(posts);

    expect(tagCounts).toHaveLength(4);

    const typescriptTag = tagCounts.find(t => t.tag === 'typescript');
    expect(typescriptTag?.count).toBe(3);

    const astroTag = tagCounts.find(t => t.tag === 'astro');
    expect(astroTag?.count).toBe(2);

    const testingTag = tagCounts.find(t => t.tag === 'testing');
    expect(testingTag?.count).toBe(1);

    const webDevTag = tagCounts.find(t => t.tag === 'web-dev');
    expect(webDevTag?.count).toBe(1);
  });

  /**
   * Test: Sort tags by count (descending)
   */
  it('should sort tags by count in descending order', () => {
    const tagCounts = getTagCounts(posts);

    expect(tagCounts[0]?.tag).toBe('typescript');
    expect(tagCounts[0]?.count).toBe(3);

    expect(tagCounts[1]?.tag).toBe('astro');
    expect(tagCounts[1]?.count).toBe(2);
  });

  /**
   * Test: Handle posts with no tags
   */
  it('should handle posts with empty tags array', () => {
    const postsWithEmpty: Post[] = [
      { data: { tags: ['typescript'] } },
      { data: { tags: [] } },
      { data: { tags: ['typescript'] } },
    ];

    const tagCounts = getTagCounts(postsWithEmpty);

    expect(tagCounts).toHaveLength(1);
    expect(tagCounts[0]?.tag).toBe('typescript');
    expect(tagCounts[0]?.count).toBe(2);
  });

  /**
   * Test: Handle empty posts array
   */
  it('should return empty array for no posts', () => {
    const tagCounts = getTagCounts([]);

    expect(tagCounts).toEqual([]);
  });

  /**
   * Test: Handle duplicate tags in same post
   */
  it('should handle duplicate tags in same post correctly', () => {
    const postsWithDupes: Post[] = [
      { data: { tags: ['typescript', 'typescript'] } },
      { data: { tags: ['typescript'] } },
    ];

    const tagCounts = getTagCounts(postsWithDupes);

    // Each post should contribute once per unique tag
    // So 'typescript' appears in 2 posts
    expect(tagCounts).toHaveLength(1);
    expect(tagCounts[0]?.count).toBe(2);
  });

  /**
   * Test: Generate slugs for tags
   */
  it('should include slug for each tag', () => {
    const tagCounts = getTagCounts(posts);

    const webDevTag = tagCounts.find(t => t.tag === 'web-dev');
    expect(webDevTag?.slug).toBe('web-dev');

    const typescriptTag = tagCounts.find(t => t.tag === 'typescript');
    expect(typescriptTag?.slug).toBe('typescript');
  });
});
