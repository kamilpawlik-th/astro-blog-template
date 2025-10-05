/**
 * Table of Contents Generation Tests
 *
 * Tests for src/lib/toc.ts
 *
 * Based on: docs/TEST_SPEC.md Section 1.3
 *
 * ⚠️ TDD - THESE TESTS WILL FAIL INITIALLY! ⚠️
 */

import { describe, it, expect } from 'vitest';
// 
import { generateTableOfContents, slugify } from '@/lib/toc';

describe('slugify', () => {
  /**
   * Test: Convert text to lowercase slug
   */
  it('should convert text to lowercase slug', () => {
    expect(slugify('Hello World')).toBe('hello-world');
    expect(slugify('TypeScript Tips')).toBe('typescript-tips');
  });

  /**
   * Test: Remove special characters
   */
  it('should remove special characters', () => {
    expect(slugify('Hello! World?')).toBe('hello-world');
    expect(slugify('C++ Programming')).toBe('c-programming');
    expect(slugify('Node.js Basics')).toBe('nodejs-basics');
  });

  /**
   * Test: Handle multiple spaces
   */
  it('should convert multiple spaces to single hyphen', () => {
    expect(slugify('Hello    World')).toBe('hello-world');
    expect(slugify('One  Two   Three')).toBe('one-two-three');
  });

  /**
   * Test: Handle accented characters
   *
   * Should convert or remove accents
   * é → e, ñ → n, etc.
   */
  it('should handle accented characters', () => {
    expect(slugify('Héllo Wörld')).toBe('hello-world');
    expect(slugify('Café')).toBe('cafe');
  });

  /**
   * Test: Leading/trailing hyphens removed
   */
  it('should remove leading and trailing hyphens', () => {
    expect(slugify('  Hello World  ')).toBe('hello-world');
    expect(slugify('---Test---')).toBe('test');
  });

  /**
   * Test: Already slug-like input
   */
  it('should handle already slug-like input', () => {
    expect(slugify('hello-world')).toBe('hello-world');
    expect(slugify('getting-started')).toBe('getting-started');
  });
});

describe('generateTableOfContents', () => {
  /**
   * Test: Parse h2 headings
   */
  it('should parse h2 headings', () => {
    const markdown = `
## Introduction
Some content here
## Conclusion
More content
    `;

    const toc = generateTableOfContents(markdown);

    expect(toc).toHaveLength(2);
    expect(toc[0]?.text).toBe('Introduction');
    expect(toc[0]?.slug).toBe('introduction');
    expect(toc[0]?.depth).toBe(2);
    expect(toc[1]?.text).toBe('Conclusion');
    expect(toc[1]?.slug).toBe('conclusion');
    expect(toc[1]?.depth).toBe(2);
  });

  /**
   * Test: Create nested structure for h3 under h2
   */
  it('should create nested structure for h3 under h2', () => {
    const markdown = `
## Introduction
### Getting Started
### Installation
## Conclusion
    `;

    const toc = generateTableOfContents(markdown);

    expect(toc).toHaveLength(2);

    // First h2 should have 2 children (h3s)
    expect(toc[0]?.text).toBe('Introduction');
    expect(toc[0]?.children).toHaveLength(2);
    expect(toc[0]?.children[0]?.text).toBe('Getting Started');
    expect(toc[0]?.children[0]?.depth).toBe(3);
    expect(toc[0]?.children[1]?.text).toBe('Installation');

    // Second h2 should have no children
    expect(toc[1]?.text).toBe('Conclusion');
    expect(toc[1]?.children).toHaveLength(0);
  });

  /**
   * Test: Handle deeper nesting (h2 > h3 > h4)
   */
  it('should handle deeper nesting', () => {
    const markdown = `
## Main Section
### Subsection
#### Detail
## Another Section
    `;

    // Need maxDepth=4 to include h4 headings
    const toc = generateTableOfContents(markdown, 4);

    expect(toc).toHaveLength(2);
    expect(toc[0]?.children).toHaveLength(1);
    expect(toc[0]?.children[0]?.children).toHaveLength(1);
    expect(toc[0]?.children[0]?.children[0]?.text).toBe('Detail');
    expect(toc[0]?.children[0]?.children[0]?.depth).toBe(4);
  });

  /**
   * Test: Respect maxDepth parameter
   */
  it('should respect maxDepth parameter', () => {
    const markdown = `
## Level 2
### Level 3
#### Level 4
##### Level 5
    `;

    // Only include up to depth 2 (h2 only)
    const toc = generateTableOfContents(markdown, 2);

    expect(toc).toHaveLength(1);
    expect(toc[0]?.children).toHaveLength(0); // h3 excluded

    // Include up to depth 3 (h2 and h3)
    const toc3 = generateTableOfContents(markdown, 3);

    expect(toc3).toHaveLength(1);
    expect(toc3[0]?.children).toHaveLength(1); // h3 included
    expect(toc3[0]?.children[0]?.children).toHaveLength(0); // h4 excluded
  });

  /**
   * Test: Return empty array for no headings
   */
  it('should return empty array for markdown without headings', () => {
    const markdown = 'Just some text without any headings at all.';

    const toc = generateTableOfContents(markdown);

    expect(toc).toEqual([]);
  });

  /**
   * Test: Ignore h1 headings
   *
   * h1 is usually the post title, shouldn't be in TOC
   */
  it('should ignore h1 headings', () => {
    const markdown = `
# Title (should be ignored)
## Section 1
## Section 2
    `;

    const toc = generateTableOfContents(markdown);

    expect(toc).toHaveLength(2);
    expect(toc[0]?.text).toBe('Section 1');
    expect(toc[1]?.text).toBe('Section 2');
  });

  /**
   * Test: Handle headings with special characters
   */
  it('should handle headings with special characters', () => {
    const markdown = `
## What is TypeScript?
## C++ vs. Rust
## Node.js Basics
    `;

    const toc = generateTableOfContents(markdown);

    expect(toc).toHaveLength(3);
    expect(toc[0]?.text).toBe('What is TypeScript?');
    expect(toc[0]?.slug).toBe('what-is-typescript');
    expect(toc[1]?.text).toBe('C++ vs. Rust');
    expect(toc[2]?.text).toBe('Node.js Basics');
  });

  /**
   * Test: Handle headings with code
   */
  it('should handle headings with inline code', () => {
    const markdown = `
## Using \`console.log()\`
## The \`Array.map()\` method
    `;

    const toc = generateTableOfContents(markdown);

    expect(toc).toHaveLength(2);
    // Should preserve backticks or remove them - implementation choice
    expect(toc[0]?.text).toContain('console.log');
    expect(toc[1]?.text).toContain('Array.map');
  });

  /**
   * Test: Skip headings inside code blocks
   */
  it('should not parse headings inside code blocks', () => {
    const markdown = `
## Real Heading

\`\`\`markdown
## Fake Heading Inside Code Block
### Another Fake One
\`\`\`

## Another Real Heading
    `;

    const toc = generateTableOfContents(markdown);

    // Should only find 2 real headings, not the ones in code block
    expect(toc).toHaveLength(2);
    expect(toc[0]?.text).toBe('Real Heading');
    expect(toc[1]?.text).toBe('Another Real Heading');
  });

  /**
   * Test: Handle empty headings gracefully
   */
  it('should handle empty or whitespace headings', () => {
    const markdown = `
##
##
## Valid Heading
    `;

    const toc = generateTableOfContents(markdown);

    // Should skip empty headings or handle gracefully
    // Exact behavior depends on implementation
    expect(() => generateTableOfContents(markdown)).not.toThrow();
  });
});
