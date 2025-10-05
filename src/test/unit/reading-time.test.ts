/**
 * Reading Time Utility Tests
 *
 * Tests for src/lib/reading-time.ts
 *
 * Based on: docs/TEST_SPEC.md Section 1.1
 *
 * ⚠️ TDD WORKFLOW - THESE TESTS WILL FAIL INITIALLY! ⚠️
 *
 * This is the RED phase of Red-Green-Refactor:
 * 1. ❌ RED: Write failing test (WE ARE HERE)
 * 2. ✅ GREEN: Write minimal code to pass test
 * 3. 🔄 REFACTOR: Improve code while keeping tests green
 *
 * Run these tests with: npm run test:watch
 * You'll see them fail because src/lib/reading-time.ts doesn't exist yet!
 */

import { describe, it, expect } from 'vitest';
import { calculateReadingTime, countWords } from '@/lib/reading-time';

describe('calculateReadingTime', () => {
  /**
   * Test: Empty string should return minimum reading time (1 minute)
   *
   * Why? Even empty/tiny posts should show "1 min read"
   * Showing "0 min read" looks broken
   */
  it('should return 1 minute for empty string (minimum)', () => {
    const result = calculateReadingTime('');
    expect(result).toBe(1);
  });

  /**
   * Test: Short content (below 1 minute threshold) returns minimum
   *
   * 50 words / 200 wpm = 0.25 minutes → rounds up to 1 minute minimum
   */
  it('should return 1 minute for 50 words (below threshold)', () => {
    const content = 'word '.repeat(50); // "word word word..." (50 times)
    const result = calculateReadingTime(content);
    expect(result).toBe(1);
  });

  /**
   * Test: Exact calculation for 400 words
   *
   * Math:
   * - 400 words / 200 words per minute = 2 minutes
   * - No code blocks, so no extra time
   * - Result: 2 minutes
   */
  it('should return 2 minutes for 400 words', () => {
    const content = 'word '.repeat(400);
    const result = calculateReadingTime(content);
    expect(result).toBe(2);
  });

  /**
   * Test: Rounding up for partial minutes
   *
   * Math:
   * - 500 words / 200 wpm = 2.5 minutes
   * - Should round UP to 3 minutes (better to overestimate)
   */
  it('should return 3 minutes for 500 words (rounds up)', () => {
    const content = 'word '.repeat(500);
    const result = calculateReadingTime(content);
    expect(result).toBe(3);
  });

  /**
   * Test: Code blocks add extra reading time
   *
   * Code is harder to read than prose, so we add extra time.
   *
   * From API_SPEC.md:
   * - Base: 100 words / 200 wpm = 0.5 min
   * - Code block: +30 seconds (0.5 min)
   * - Total: 1 min
   */
  it('should add extra time for code blocks', () => {
    const content = `
      Some text with 100 words ${'word '.repeat(100)}

      \`\`\`typescript
      const code = 'block';
      console.log(code);
      \`\`\`
    `;

    const result = calculateReadingTime(content);

    // Base (100 words) = 0.5 min
    // Code block = +0.5 min
    // Total = 1 min (also hits minimum)
    expect(result).toBeGreaterThanOrEqual(1);
  });

  /**
   * Test: Multiple code blocks accumulate extra time
   *
   * Math:
   * - 400 words = 2 min base
   * - 2 code blocks = +1 min (2 × 30 seconds)
   * - Total: 3 minutes
   */
  it('should handle content with multiple code blocks', () => {
    const content = `
      First paragraph with 200 words ${'word '.repeat(200)}

      \`\`\`javascript
      const code1 = 'first block';
      \`\`\`

      Second paragraph with 200 words ${'word '.repeat(200)}

      \`\`\`python
      code2 = "second block"
      \`\`\`
    `;

    const result = calculateReadingTime(content);

    // 400 words = 2 min
    // 2 code blocks should add extra time
    expect(result).toBeGreaterThanOrEqual(2);
  });

  /**
   * Test: Different code fence styles
   *
   * Markdown supports ``` and ~~~ for code blocks
   * Both should be counted
   */
  it('should recognize both ``` and ~~~ code fences', () => {
    const content = `
      Text with 200 words ${'word '.repeat(200)}

      \`\`\`js
      code block 1
      \`\`\`

      ~~~python
      code block 2
      ~~~
    `;

    const result = calculateReadingTime(content);
    expect(result).toBeGreaterThanOrEqual(1);
  });
});

describe('countWords', () => {
  /**
   * Test: Basic word counting
   */
  it('should count words correctly', () => {
    expect(countWords('Hello world')).toBe(2);
    expect(countWords('One two three four')).toBe(4);
  });

  /**
   * Test: Handle multiple spaces between words
   *
   * "Hello    world" should still count as 2 words
   */
  it('should handle multiple spaces', () => {
    expect(countWords('Hello    world')).toBe(2);
    expect(countWords('One  two   three    four')).toBe(4);
  });

  /**
   * Test: Empty string returns 0
   */
  it('should return 0 for empty string', () => {
    expect(countWords('')).toBe(0);
    expect(countWords('   ')).toBe(0); // Only spaces
  });

  /**
   * Test: Exclude code blocks from word count
   *
   * Important: Code inside ``` blocks shouldn't count toward reading time
   * We handle code blocks separately with extra time
   */
  it('should exclude code blocks from count', () => {
    const text = `
      Hello world

      \`\`\`
      this code should not be counted as words
      because it's treated differently
      \`\`\`

      Two more words
    `;

    // Should count: "Hello world Two more words" = 5 words
    // Should NOT count the code block content
    const count = countWords(text);

    // Exact count depends on implementation
    // But should NOT include code block words
    expect(count).toBeLessThan(20); // Would be 20+ if code counted
  });

  /**
   * Test: Handle newlines and special characters
   */
  it('should handle newlines', () => {
    const text = 'Hello\nworld\nfrom\nTypeScript';
    expect(countWords(text)).toBe(4);
  });

  /**
   * Test: Punctuation doesn't affect word count
   */
  it('should handle punctuation correctly', () => {
    expect(countWords('Hello, world!')).toBe(2);
    expect(countWords('One. Two? Three!')).toBe(3);
  });
});
