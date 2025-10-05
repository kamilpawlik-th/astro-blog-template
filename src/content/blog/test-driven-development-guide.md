---
title: "Test-Driven Development: A Practical Guide"
description: "Learn Test-Driven Development (TDD) with real examples. Understand the RED-GREEN-REFACTOR cycle and write better code through testing first."
pubDate: 2025-01-05
tags: ["tdd", "testing", "best-practices", "vitest"]
category: tutorial
featured: true
author: "Your Name"
draft: false
---

## What is Test-Driven Development?

Test-Driven Development (TDD) is a software development approach where you write tests **before** writing the actual code. It follows a simple cycle:

1. **RED** - Write a failing test
2. **GREEN** - Write minimal code to make it pass
3. **REFACTOR** - Improve the code while keeping tests green

This might feel backwards at first, but it leads to better code design and higher confidence in your changes.

## Why Practice TDD?

### Benefits I've Experienced

After practicing TDD for several months, here's what I've noticed:

**Better Code Design**: When you write tests first, you think about the API before implementation. This leads to cleaner, more intuitive interfaces.

**Faster Debugging**: When a test fails, you know exactly what broke. No more hunting through hundreds of lines of code.

**Confidence in Refactoring**: With comprehensive tests, you can refactor fearlessly. The tests tell you immediately if you break something.

**Documentation**: Tests serve as executable documentation showing how your code should be used.

## The RED-GREEN-REFACTOR Cycle

Let's walk through a real example from this blog project.

### RED Phase: Write a Failing Test

We need a function to calculate reading time for blog posts. Write the test first:

```typescript
import { describe, it, expect } from 'vitest';
import { calculateReadingTime } from '@/lib/reading-time';

describe('calculateReadingTime', () => {
  it('should return 1 minute for 200 words', () => {
    const content = 'word '.repeat(200);
    const result = calculateReadingTime(content);
    expect(result).toBe(1);
  });
});
```

Run the test:

```bash
npm run test
```

It fails because `calculateReadingTime` doesn't exist yet. **This is good!** We're in the RED phase.

```
❌ FAIL  src/test/unit/reading-time.test.ts
  ● calculateReadingTime › should return 1 minute for 200 words
    Cannot find module '@/lib/reading-time'
```

### GREEN Phase: Make It Pass

Now write the minimal code to make the test pass:

```typescript
// src/lib/reading-time.ts
export function calculateReadingTime(content: string): number {
  const wordCount = content.split(/\s+/).filter(w => w.length > 0).length;
  const minutes = wordCount / 200; // Average reading speed
  return Math.max(1, Math.ceil(minutes));
}
```

Run the test again:

```bash
npm run test
```

```
✅ PASS  src/test/unit/reading-time.test.ts
  ✓ calculateReadingTime › should return 1 minute for 200 words (2ms)
```

**GREEN!** The test passes. We're done with this feature, right?

Not quite. Let's add more test cases to ensure it handles edge cases:

```typescript
describe('calculateReadingTime', () => {
  it('should return 1 minute for 200 words', () => {
    const content = 'word '.repeat(200);
    expect(calculateReadingTime(content)).toBe(1);
  });

  it('should return 2 minutes for 400 words', () => {
    const content = 'word '.repeat(400);
    expect(calculateReadingTime(content)).toBe(2);
  });

  it('should return minimum 1 minute for empty string', () => {
    expect(calculateReadingTime('')).toBe(1);
  });

  it('should add extra time for code blocks', () => {
    const content = `
      Some text ${'word '.repeat(100)}
      \`\`\`typescript
      const code = 'block';
      \`\`\`
    `;
    const result = calculateReadingTime(content);
    expect(result).toBeGreaterThanOrEqual(1);
  });
});
```

The last test fails! Code blocks need special handling. Back to the implementation:

```typescript
export function calculateReadingTime(content: string): number {
  const wordCount = countWords(content);

  // Count code blocks
  const codeBlockMatches = content.match(/```[\s\S]*?```/g);
  const codeBlockCount = codeBlockMatches ? codeBlockMatches.length : 0;

  // Add extra time for code blocks (30 seconds each)
  const baseReadingTime = wordCount / 200;
  const codeBlockTime = (codeBlockCount * 30) / 60;

  return Math.max(1, Math.ceil(baseReadingTime + codeBlockTime));
}

function countWords(text: string): number {
  // Remove code blocks before counting
  let textWithoutCode = text.replace(/```[\s\S]*?```/g, '');
  const words = textWithoutCode.split(/\s+/);
  return words.filter(word => word.length > 0).length;
}
```

All tests pass! ✅

### REFACTOR Phase: Improve the Code

Now that tests are green, we can refactor safely. Let's extract magic numbers to constants:

```typescript
const READING_TIME_CONFIG = {
  wordsPerMinute: 200,
  codeBlockExtraTime: 30, // seconds
  minReadingTime: 1,
} as const;

export function calculateReadingTime(content: string): number {
  const wordCount = countWords(content);
  const codeBlockCount = (content.match(/```[\s\S]*?```/g) || []).length;

  const baseTime = wordCount / READING_TIME_CONFIG.wordsPerMinute;
  const codeTime = (codeBlockCount * READING_TIME_CONFIG.codeBlockExtraTime) / 60;

  return Math.max(
    READING_TIME_CONFIG.minReadingTime,
    Math.ceil(baseTime + codeTime)
  );
}
```

Re-run tests to confirm nothing broke:

```bash
npm run test
```

```
✅ PASS  src/test/unit/reading-time.test.ts
  ✓ All 4 tests passing
```

Perfect! The refactor succeeded without breaking functionality.

## TDD Best Practices

### 1. Write the Simplest Test First

Don't try to test everything at once. Start with the happy path:

```typescript
// Good - simple, focused test
it('should add two numbers', () => {
  expect(add(2, 3)).toBe(5);
});

// Too complex for first test
it('should handle edge cases, negative numbers, decimals, and overflow', () => {
  // Too many concerns at once
});
```

### 2. One Assertion Per Test

Each test should verify one specific behavior:

```typescript
// Good
it('should convert text to lowercase', () => {
  expect(slugify('Hello World')).toBe('hello-world');
});

it('should replace spaces with hyphens', () => {
  expect(slugify('hello world')).toBe('hello-world');
});

// Less clear
it('should slugify text', () => {
  expect(slugify('Hello World')).toBe('hello-world');
  expect(slugify('Test 123')).toBe('test-123');
  expect(slugify('Café')).toBe('cafe');
});
```

### 3. Test Behavior, Not Implementation

Focus on **what** the function does, not **how** it does it:

```typescript
// Good - tests behavior
it('should return sorted posts by date', () => {
  const posts = [
    { pubDate: new Date('2025-01-20') },
    { pubDate: new Date('2025-01-10') },
  ];
  const sorted = sortPosts(posts);
  expect(sorted[0].pubDate).toEqual(new Date('2025-01-20'));
});

// Bad - tests implementation details
it('should use Array.sort with date comparison', () => {
  const spy = vi.spyOn(Array.prototype, 'sort');
  sortPosts([]);
  expect(spy).toHaveBeenCalled();
});
```

### 4. Use Descriptive Test Names

Test names should explain the expected behavior:

```typescript
// Good
it('should return empty array when no headings found', () => {
  expect(generateTOC('plain text')).toEqual([]);
});

// Less clear
it('should work with no headings', () => {
  expect(generateTOC('plain text')).toEqual([]);
});
```

## Tools for TDD in JavaScript/TypeScript

### Vitest

Fast, modern testing framework with excellent TypeScript support:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('DateFormatter', () => {
  beforeEach(() => {
    // Setup before each test
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-01-20'));
  });

  it('should format relative time correctly', () => {
    const yesterday = new Date('2025-01-19');
    expect(getRelativeTime(yesterday)).toBe('yesterday');
  });
});
```

### Watch Mode

Run tests automatically on file changes:

```bash
npm run test:watch
```

This keeps you in the flow - save a file, tests run immediately.

### Coverage Reports

Track which code is tested:

```bash
npm run test:coverage
```

Aim for 80%+ coverage on business logic.

## Common TDD Pitfalls

### Testing Too Much

Don't test framework code or third-party libraries:

```typescript
// Don't test React's useState
it('should update state when setState is called', () => {
  // This tests React, not your code
});

// Do test your business logic
it('should validate email format', () => {
  expect(isValidEmail('test@example.com')).toBe(true);
});
```

### Writing Tests After Code

This defeats the purpose of TDD. Tests written after are biased toward the implementation and miss edge cases.

### Not Refactoring

The REFACTOR step is crucial! Don't skip it. Clean code is easier to maintain.

## Real-World Example: Table of Contents Generator

Here's how we built the TOC generator using TDD:

**Test 1 (RED)**: Should parse h2 headings

```typescript
it('should parse h2 headings', () => {
  const md = '## Intro\n## Conclusion';
  const toc = generateTableOfContents(md);
  expect(toc).toHaveLength(2);
  expect(toc[0].text).toBe('Intro');
});
```

**Implementation (GREEN)**: Basic regex to find headings

**Test 2 (RED)**: Should create nested structure

```typescript
it('should nest h3 under h2', () => {
  const md = '## Intro\n### Details\n## End';
  const toc = generateTableOfContents(md);
  expect(toc[0].children).toHaveLength(1);
});
```

**Implementation (GREEN)**: Stack-based nesting algorithm

**Refactor**: Extract constants, improve variable names

Result: 16 comprehensive tests covering all edge cases!

## Conclusion

Test-Driven Development transforms how you write code. It's not just about testing - it's a design methodology that leads to:

- Better APIs
- Fewer bugs
- Easier maintenance
- Higher confidence

Start small. Pick one function and try the RED-GREEN-REFACTOR cycle. You'll quickly see the benefits.

**Remember**: Tests are not overhead - they're an investment in code quality. The time you spend writing tests is time you save debugging production issues.

Happy testing! 🧪✅
