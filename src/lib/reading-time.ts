/**
 * Reading Time Calculation Utility
 *
 * Calculates estimated reading time for blog posts based on word count.
 *
 * Based on: docs/API_SPEC.md Section 3.2
 * Tests: src/test/unit/reading-time.test.ts
 *
 * TypeScript Learning Notes:
 * - This file exports two functions that our tests expect
 * - We import constants from constants.ts to avoid "magic numbers"
 * - The implementation must match the test specifications exactly!
 */

import { READING_TIME_CONFIG } from './constants';

/**
 * Calculate estimated reading time for blog post content
 *
 * Algorithm:
 * 1. Count words in content (excluding code blocks)
 * 2. Count code blocks
 * 3. Calculate base reading time (words / wordsPerMinute)
 * 4. Add extra time for code blocks (harder to read than prose)
 * 5. Return maximum of calculated time and minimum (1 minute)
 *
 * @param content - Markdown content to analyze
 * @returns Reading time in minutes (minimum 1)
 *
 * @example
 * ```typescript
 * const time = calculateReadingTime('word '.repeat(400));
 * console.log(time); // 2 (400 words / 200 wpm)
 * ```
 *
 * TypeScript Learning Notes:
 * - `content: string` means this parameter MUST be a string
 * - `: number` after the parentheses means this function MUST return a number
 * - If we try to return a string or undefined, TypeScript will show an error
 * - This helps catch bugs before running the code!
 */
export function calculateReadingTime(content: string): number {
  // Step 1: Count words (excluding code blocks)
  const wordCount = countWords(content);

  // Step 2: Count code blocks
  // Regex explanation:
  // - `\`\`\`` matches three backticks
  // - `[\s\S]*?` matches any character (including newlines) non-greedily
  // - `\`\`\`` matches closing three backticks
  // - `g` flag means "find all matches"
  const codeBlockMatches = content.match(/```[\s\S]*?```/g);
  const codeBlockCount = codeBlockMatches ? codeBlockMatches.length : 0;

  // Also check for ~~~ code fences (alternative markdown syntax)
  const altCodeBlockMatches = content.match(/~~~[\s\S]*?~~~/g);
  const altCodeBlockCount = altCodeBlockMatches ? altCodeBlockMatches.length : 0;

  const totalCodeBlocks = codeBlockCount + altCodeBlockCount;

  // Step 3: Calculate base reading time
  // Example: 400 words / 200 wpm = 2 minutes
  const baseReadingTime = wordCount / READING_TIME_CONFIG.wordsPerMinute;

  // Step 4: Add extra time for code blocks
  // Convert seconds to minutes: 30 seconds = 0.5 minutes
  const codeBlockTime = (totalCodeBlocks * READING_TIME_CONFIG.codeBlockExtraTime) / 60;

  // Step 5: Total time, rounded up, with minimum
  const totalTime = baseReadingTime + codeBlockTime;

  // Math.ceil rounds up: 2.1 → 3, 2.9 → 3
  // Math.max ensures minimum of 1 minute
  return Math.max(READING_TIME_CONFIG.minReadingTime, Math.ceil(totalTime));
}

/**
 * Count words in text content
 *
 * This function:
 * 1. Removes code blocks (they're counted separately)
 * 2. Splits text by whitespace
 * 3. Filters out empty strings
 * 4. Returns the count
 *
 * @param text - Text to count words in
 * @returns Number of words
 *
 * @example
 * ```typescript
 * const count = countWords('Hello world');
 * console.log(count); // 2
 * ```
 *
 * TypeScript Learning Notes:
 * - This is a pure function: same input always gives same output
 * - No side effects: doesn't modify anything outside the function
 * - Easy to test because it's predictable!
 */
export function countWords(text: string): number {
  // Step 1: Remove code blocks from text
  // We don't want to count code as regular words
  // because code reading time is handled separately
  let textWithoutCode = text;

  // Remove ``` code blocks
  textWithoutCode = textWithoutCode.replace(/```[\s\S]*?```/g, '');

  // Remove ~~~ code blocks
  textWithoutCode = textWithoutCode.replace(/~~~[\s\S]*?~~~/g, '');

  // Step 2: Split text into words
  // \s+ means "one or more whitespace characters"
  // This handles spaces, tabs, newlines, etc.
  const words = textWithoutCode.split(/\s+/);

  // Step 3: Filter out empty strings
  // When text starts/ends with whitespace, split creates empty strings
  // Example: "  hello  ".split(/\s+/) → ["", "hello", ""]
  const nonEmptyWords = words.filter((word) => word.length > 0);

  // Step 4: Return the count
  return nonEmptyWords.length;
}
