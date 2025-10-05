/**
 * Table of Contents Generation Utility
 *
 * Generates a nested table of contents from markdown headings.
 *
 * Based on: docs/API_SPEC.md Section 3.4
 * Tests: src/test/unit/toc.test.ts
 *
 * TypeScript Learning Notes:
 * - This is a more complex algorithm with recursion
 * - We build a nested tree structure from a flat list of headings
 * - The algorithm walks through headings and nests them based on depth
 */

import type { TocItem } from '@/types/domain';

/**
 * Generate table of contents from markdown content
 *
 * Algorithm:
 * 1. Extract all headings from markdown (ignoring those in code blocks)
 * 2. Parse heading level (h2, h3, h4) and text
 * 3. Build nested structure based on heading hierarchy
 * 4. Apply maxDepth filter
 *
 * @param markdown - Markdown content to parse
 * @param maxDepth - Maximum heading depth to include (default: 3)
 * @returns Array of TOC items with nested structure
 *
 * @example
 * ```typescript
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
 * ```
 */
export function generateTableOfContents(
  markdown: string,
  maxDepth: number = 3
): TocItem[] {
  // Step 1: Remove code blocks to avoid parsing headings inside them
  let cleanedMarkdown = markdown;

  // Remove ``` code blocks
  cleanedMarkdown = cleanedMarkdown.replace(/```[\s\S]*?```/g, '');

  // Remove ~~~ code blocks
  cleanedMarkdown = cleanedMarkdown.replace(/~~~[\s\S]*?~~~/g, '');

  // Step 2: Extract all headings with regex
  // Regex explanation:
  // - ^          : Start of line
  // - (#{2,6})   : Capture 2-6 hash marks (h2 through h6, not h1)
  // - \s+        : One or more spaces
  // - (.+)       : Capture the heading text (one or more characters)
  // - $          : End of line
  // - gm flags   : global, multiline
  const headingRegex = /^(#{2,6})\s+(.+)$/gm;
  const matches = [...cleanedMarkdown.matchAll(headingRegex)];

  // If no headings found, return empty array
  if (matches.length === 0) {
    return [];
  }

  // Step 3: Parse headings into flat list
  const flatHeadings = matches.map((match) => {
    const hashes = match[1]!; // e.g., "##" or "###" - we know it exists from regex
    const text = match[2]!.trim(); // Heading text - we know it exists from regex

    // Remove inline code backticks from heading text
    const cleanText = text.replace(/`/g, '');

    return {
      text: cleanText,
      slug: slugify(cleanText),
      depth: hashes.length, // ## = 2, ### = 3, etc.
      children: [] as TocItem[],
    };
  });

  // Step 4: Filter by maxDepth
  const filteredHeadings = flatHeadings.filter((h) => h.depth <= maxDepth);

  // Step 5: Build nested structure
  // This is the tricky part! We need to convert flat list to tree.
  const result: TocItem[] = [];
  const stack: { item: TocItem; depth: number }[] = []; // Stack to track parent headings

  for (const heading of filteredHeadings) {
    // Create new item with fresh children array
    const newItem: TocItem = {
      text: heading.text,
      slug: heading.slug,
      depth: heading.depth,
      children: [],
    };

    // Remove items from stack that are same level or deeper
    // This finds the correct parent for current heading
    while (stack.length > 0 && stack[stack.length - 1]!.depth >= heading.depth) {
      stack.pop();
    }

    if (stack.length === 0) {
      // Top-level heading (h2 typically)
      result.push(newItem);
    } else {
      // Nested heading - add to parent's children
      const parent = stack[stack.length - 1]!;
      parent.item.children.push(newItem);
    }

    // Add current heading to stack (it might be a parent for next headings)
    stack.push({ item: newItem, depth: heading.depth });
  }

  return result;
}

/**
 * Convert heading text to URL-friendly slug
 *
 * Algorithm:
 * 1. Convert to lowercase
 * 2. Remove accents/diacritics
 * 3. Replace spaces with hyphens
 * 4. Remove special characters
 * 5. Remove multiple/leading/trailing hyphens
 *
 * @param text - Heading text
 * @returns URL-safe slug
 *
 * @example
 * ```typescript
 * slugify('Hello World! 123');
 * // 'hello-world-123'
 *
 * slugify('Héllo Wörld');
 * // 'hello-world'
 * ```
 *
 * TypeScript Learning Notes:
 * - String manipulation with chained methods
 * - Each method returns a new string (strings are immutable)
 * - We can chain methods: text.toLowerCase().normalize()...
 */
export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      // Normalize accented characters
      // NFD = Normalization Form Canonical Decomposition
      // 'é' becomes 'e' + accent mark, then we remove accent marks
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove accent marks
      // Replace spaces with hyphens
      .replace(/\s+/g, '-')
      // Remove special characters (keep letters, numbers, hyphens)
      .replace(/[^a-z0-9-]/g, '')
      // Replace multiple hyphens with single hyphen
      .replace(/-+/g, '-')
      // Remove leading/trailing hyphens
      .replace(/^-|-$/g, '')
  );
}
