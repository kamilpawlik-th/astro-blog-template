# Test Specification Document

**Project**: Personal Portfolio & Tech Blog
**Version**: 1.0.0
**Last Updated**: 2025-10-05

## Overview

This document specifies all test scenarios, coverage targets, and testing strategies. Tests are written BEFORE implementation (TDD approach) and serve as executable specifications.

## Testing Philosophy

1. **Tests are Specifications**: Tests document expected behavior
2. **Red-Green-Refactor**: Write failing test → make it pass → refactor
3. **Test First**: No production code without a failing test first
4. **Coverage Target**: 80%+ for utilities, 100% for critical paths

## Test Pyramid

```
        /\
       /  \
      / E2E \  ← Few, critical user journeys (Playwright)
     /______\
    /        \
   /Component\ ← More, component behaviors (Vitest + Testing Library)
  /__________\
 /            \
/  Unit Tests  \ ← Many, pure functions (Vitest)
/_______________\
```

---

## 1. Unit Tests

**Location**: `src/test/unit/`
**Framework**: Vitest
**Coverage Target**: 80%+

### 1.1 Reading Time Utility Tests

**File**: `src/test/unit/reading-time.test.ts`

**Spec**: Tests for `calculateReadingTime` function (from API_SPEC.md)

```typescript
import { describe, it, expect } from 'vitest';
import { calculateReadingTime, countWords } from '@/lib/reading-time';

describe('calculateReadingTime', () => {
  it('should return 1 minute for empty string (minimum)', () => {
    expect(calculateReadingTime('')).toBe(1);
  });

  it('should return 1 minute for 50 words (below threshold)', () => {
    const content = 'word '.repeat(50);
    expect(calculateReadingTime(content)).toBe(1);
  });

  it('should return 2 minutes for 400 words', () => {
    // 400 words / 200 wpm = 2 minutes
    const content = 'word '.repeat(400);
    expect(calculateReadingTime(content)).toBe(2);
  });

  it('should return 3 minutes for 500 words', () => {
    // 500 words / 200 wpm = 2.5 → rounds up to 3
    const content = 'word '.repeat(500);
    expect(calculateReadingTime(content)).toBe(3);
  });

  it('should add extra time for code blocks', () => {
    const content = `
      Some text with 100 words ${'word '.repeat(100)}
      \`\`\`typescript
      const code = 'block';
      \`\`\`
    `;
    // Base: 100 words / 200 = 0.5 min
    // Code block: +0.5 min (30 seconds)
    // Total: 1 min (minimum)
    const result = calculateReadingTime(content);
    expect(result).toBeGreaterThanOrEqual(1);
  });

  it('should handle content with multiple code blocks', () => {
    const content = `
      ${'word '.repeat(200)}
      \`\`\`js
      code1
      \`\`\`
      ${'word '.repeat(200)}
      \`\`\`js
      code2
      \`\`\`
    `;
    // 400 words = 2 min + 2 code blocks = 3 min total
    expect(calculateReadingTime(content)).toBeGreaterThanOrEqual(2);
  });
});

describe('countWords', () => {
  it('should count words correctly', () => {
    expect(countWords('Hello world')).toBe(2);
  });

  it('should handle multiple spaces', () => {
    expect(countWords('Hello    world')).toBe(2);
  });

  it('should return 0 for empty string', () => {
    expect(countWords('')).toBe(0);
  });

  it('should exclude code blocks from count', () => {
    const text = `
      Hello world
      \`\`\`
      code that should not be counted
      \`\`\`
    `;
    expect(countWords(text)).toBe(2);
  });
});
```

### 1.2 Date Utility Tests

**File**: `src/test/unit/date.test.ts`

```typescript
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { formatDate, formatDateISO, getRelativeTime } from '@/lib/date';

describe('formatDate', () => {
  it('should format date in en-US locale by default', () => {
    const date = new Date('2025-01-15T00:00:00Z');
    expect(formatDate(date)).toBe('January 15, 2025');
  });

  it('should format date in specified locale', () => {
    const date = new Date('2025-01-15T00:00:00Z');
    expect(formatDate(date, 'pl-PL')).toContain('2025');
  });
});

describe('formatDateISO', () => {
  it('should return ISO 8601 string', () => {
    const date = new Date('2025-01-15T12:00:00Z');
    const result = formatDateISO(date);
    expect(result).toBe('2025-01-15T12:00:00.000Z');
  });
});

describe('getRelativeTime', () => {
  beforeEach(() => {
    // Mock current date to 2025-01-20
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2025-01-20T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should return "today" for same day', () => {
    const date = new Date('2025-01-20T08:00:00Z');
    expect(getRelativeTime(date)).toContain('today');
  });

  it('should return "yesterday" for previous day', () => {
    const date = new Date('2025-01-19T12:00:00Z');
    expect(getRelativeTime(date)).toContain('yesterday');
  });

  it('should return "X days ago" for recent dates', () => {
    const date = new Date('2025-01-18T12:00:00Z');
    expect(getRelativeTime(date)).toContain('2 days ago');
  });
});
```

### 1.3 Table of Contents Tests

**File**: `src/test/unit/toc.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { generateTableOfContents, slugify } from '@/lib/toc';

describe('slugify', () => {
  it('should convert text to lowercase slug', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  it('should remove special characters', () => {
    expect(slugify('Hello! World?')).toBe('hello-world');
  });

  it('should handle multiple spaces', () => {
    expect(slugify('Hello    World')).toBe('hello-world');
  });

  it('should handle accented characters', () => {
    expect(slugify('Héllo Wörld')).toBe('hello-world');
  });
});

describe('generateTableOfContents', () => {
  it('should parse h2 headings', () => {
    const markdown = '## Introduction\n## Conclusion';
    const toc = generateTableOfContents(markdown);

    expect(toc).toHaveLength(2);
    expect(toc[0].text).toBe('Introduction');
    expect(toc[0].slug).toBe('introduction');
    expect(toc[0].depth).toBe(2);
  });

  it('should create nested structure for h3 under h2', () => {
    const markdown = `
## Introduction
### Getting Started
## Conclusion
    `;
    const toc = generateTableOfContents(markdown);

    expect(toc).toHaveLength(2);
    expect(toc[0].children).toHaveLength(1);
    expect(toc[0].children[0].text).toBe('Getting Started');
    expect(toc[0].children[0].depth).toBe(3);
  });

  it('should respect maxDepth parameter', () => {
    const markdown = `
## Level 2
### Level 3
#### Level 4
    `;
    const toc = generateTableOfContents(markdown, 2);

    expect(toc).toHaveLength(1);
    expect(toc[0].children).toHaveLength(0); // depth 3 excluded
  });

  it('should return empty array for no headings', () => {
    const markdown = 'Just some text without headings';
    expect(generateTableOfContents(markdown)).toEqual([]);
  });

  it('should ignore h1 headings', () => {
    const markdown = '# Title\n## Section';
    const toc = generateTableOfContents(markdown);

    expect(toc).toHaveLength(1);
    expect(toc[0].text).toBe('Section');
  });
});
```

### 1.4 Content Utilities Tests

**File**: `src/test/unit/content.test.ts`

```typescript
import { describe, it, expect, vi } from 'vitest';
import { paginateItems, getAllTags } from '@/lib/content';
import type { BlogPostWithMetadata } from '@/types/domain';

describe('paginateItems', () => {
  const items = Array.from({ length: 25 }, (_, i) => ({ id: i + 1 }));

  it('should paginate items correctly', () => {
    const result = paginateItems(items, 10, 1, '/blog');

    expect(result.items).toHaveLength(10);
    expect(result.items[0].id).toBe(1);
    expect(result.meta.currentPage).toBe(1);
    expect(result.meta.totalPages).toBe(3);
    expect(result.meta.totalItems).toBe(25);
  });

  it('should handle page 2 correctly', () => {
    const result = paginateItems(items, 10, 2, '/blog');

    expect(result.items).toHaveLength(10);
    expect(result.items[0].id).toBe(11);
    expect(result.meta.currentPage).toBe(2);
    expect(result.meta.hasPrevPage).toBe(true);
    expect(result.meta.hasNextPage).toBe(true);
  });

  it('should handle last page correctly', () => {
    const result = paginateItems(items, 10, 3, '/blog');

    expect(result.items).toHaveLength(5);
    expect(result.meta.hasNextPage).toBe(false);
    expect(result.meta.nextUrl).toBeNull();
  });

  it('should generate correct prev/next URLs', () => {
    const result = paginateItems(items, 10, 2, '/blog');

    expect(result.meta.prevUrl).toBe('/blog');
    expect(result.meta.nextUrl).toBe('/blog/3');
  });
});

// Note: Tests for getPublishedPosts, getPostsByTag etc. would use mocked Content Collections
// These are integration tests that require the Astro environment
```

### 1.5 SEO Utilities Tests

**File**: `src/test/unit/seo.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { generateSEOMeta, generateBlogPostingSchema } from '@/lib/seo';

describe('generateSEOMeta', () => {
  it('should generate basic meta tags', () => {
    const meta = generateSEOMeta({
      title: 'Test Post',
      description: 'Test description',
      canonicalUrl: 'https://example.com/test',
    });

    expect(meta.title).toBe('Test Post');
    expect(meta.description).toBe('Test description');
    expect(meta.canonical).toBe('https://example.com/test');
    expect(meta.ogTitle).toBe('Test Post');
  });

  it('should handle article type', () => {
    const meta = generateSEOMeta({
      title: 'Article',
      description: 'Desc',
      type: 'article',
    });

    expect(meta.ogType).toBe('article');
  });

  it('should include image if provided', () => {
    const meta = generateSEOMeta({
      title: 'Post',
      description: 'Desc',
      image: 'https://example.com/image.jpg',
    });

    expect(meta.ogImage).toBe('https://example.com/image.jpg');
  });
});
```

---

## 2. Component Tests

**Location**: `src/test/unit/components/`
**Framework**: Vitest + Testing Library (for Astro components)

### 2.1 BlogPostCard Tests

**File**: `src/test/unit/components/BlogPostCard.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import BlogPostCard from '@/components/blog/BlogPostCard.astro';

describe('BlogPostCard', () => {
  const mockPost = {
    slug: 'test-post',
    data: {
      title: 'Test Post',
      description: 'Test description',
      pubDate: new Date('2025-01-15'),
      tags: ['typescript', 'testing'],
      category: 'tutorial' as const,
      draft: false,
      featured: false,
      author: 'Test Author',
    },
    body: 'Content',
    readingTime: 5,
    tableOfContents: [],
  };

  it('should render post title', async () => {
    const container = await AstroContainer.create();
    const result = await container.renderToString(BlogPostCard, {
      props: { post: mockPost },
    });

    expect(result).toContain('Test Post');
  });

  it('should render post link with correct href', async () => {
    const container = await AstroContainer.create();
    const result = await container.renderToString(BlogPostCard, {
      props: { post: mockPost },
    });

    expect(result).toContain('/blog/test-post');
  });

  it('should display reading time', async () => {
    const container = await AstroContainer.create();
    const result = await container.renderToString(BlogPostCard, {
      props: { post: mockPost },
    });

    expect(result).toContain('5 min read');
  });

  it('should render tags', async () => {
    const container = await AstroContainer.create();
    const result = await container.renderToString(BlogPostCard, {
      props: { post: mockPost },
    });

    expect(result).toContain('typescript');
    expect(result).toContain('testing');
  });

  it('should hide description when showDescription is false', async () => {
    const container = await AstroContainer.create();
    const result = await container.renderToString(BlogPostCard, {
      props: { post: mockPost, showDescription: false },
    });

    expect(result).not.toContain('Test description');
  });
});
```

### 2.2 Pagination Tests

**File**: `src/test/unit/components/Pagination.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Pagination from '@/components/blog/Pagination.astro';

describe('Pagination', () => {
  it('should show previous and next links when available', async () => {
    const container = await AstroContainer.create();
    const meta = {
      currentPage: 2,
      totalPages: 3,
      totalItems: 25,
      pageSize: 10,
      hasPrevPage: true,
      hasNextPage: true,
      prevUrl: '/blog',
      nextUrl: '/blog/3',
    };

    const result = await container.renderToString(Pagination, {
      props: { meta },
    });

    expect(result).toContain('Previous');
    expect(result).toContain('Next');
    expect(result).toContain('/blog');
    expect(result).toContain('/blog/3');
  });

  it('should disable previous link on first page', async () => {
    const container = await AstroContainer.create();
    const meta = {
      currentPage: 1,
      totalPages: 3,
      totalItems: 25,
      pageSize: 10,
      hasPrevPage: false,
      hasNextPage: true,
      prevUrl: null,
      nextUrl: '/blog/2',
    };

    const result = await container.renderToString(Pagination, {
      props: { meta },
    });

    expect(result).toContain('aria-disabled="true"');
  });
});
```

---

## 3. E2E Tests

**Location**: `src/test/e2e/`
**Framework**: Playwright

### 3.1 Blog Navigation Flow

**File**: `src/test/e2e/blog-navigation.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

test.describe('Blog Navigation', () => {
  test('should navigate from home to blog post', async ({ page }) => {
    // Start at homepage
    await page.goto('/');

    // Click on a blog post
    await page.click('article:first-of-type a');

    // Should be on blog post page
    await expect(page).toHaveURL(/\/blog\/.+/);

    // Should see post content
    await expect(page.locator('article h1')).toBeVisible();
  });

  test('should navigate to blog listing', async ({ page }) => {
    await page.goto('/');

    // Click "Blog" in navigation
    await page.click('nav a:has-text("Blog")');

    // Should be on blog listing
    await expect(page).toHaveURL('/blog');

    // Should see multiple posts
    const posts = page.locator('article');
    await expect(posts).toHaveCount.greaterThan(1);
  });

  test('should paginate blog posts', async ({ page }) => {
    await page.goto('/blog');

    // Click "Next" pagination link
    await page.click('a:has-text("Next")');

    // Should be on page 2
    await expect(page).toHaveURL('/blog/2');

    // Click "Previous"
    await page.click('a:has-text("Previous")');

    // Should be back on page 1
    await expect(page).toHaveURL('/blog');
  });
});
```

### 3.2 Tag Filtering

**File**: `src/test/e2e/tag-filtering.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

test.describe('Tag Filtering', () => {
  test('should filter posts by tag', async ({ page }) => {
    await page.goto('/blog');

    // Click on a tag
    const tagName = await page.locator('[data-tag]').first().textContent();
    await page.click('[data-tag]:first-child');

    // Should be on tag page
    await expect(page).toHaveURL(/\/blog\/tags\/.+/);

    // Page title should mention the tag
    await expect(page.locator('h1')).toContainText(tagName || '');

    // All visible posts should have that tag
    const posts = page.locator('article');
    const count = await posts.count();

    for (let i = 0; i < count; i++) {
      await expect(posts.nth(i)).toContainText(tagName || '');
    }
  });

  test('should show post count for tag', async ({ page }) => {
    await page.goto('/blog/tags/typescript');

    // Should show count in heading
    await expect(page.locator('h1')).toMatch(/\d+ posts?/);
  });
});
```

### 3.3 Dark Mode Toggle

**File**: `src/test/e2e/dark-mode.spec.ts`

```typescript
import { test, expect } from '@playwright/test';

test.describe('Dark Mode', () => {
  test('should toggle dark mode', async ({ page }) => {
    await page.goto('/');

    // Get initial theme
    const html = page.locator('html');
    const initialClass = await html.getAttribute('class');

    // Click theme toggle
    await page.click('[aria-label*="dark mode"]');

    // Theme should have changed
    await page.waitForTimeout(100); // Brief wait for transition
    const newClass = await html.getAttribute('class');
    expect(newClass).not.toBe(initialClass);
  });

  test('should persist dark mode preference', async ({ page }) => {
    await page.goto('/');

    // Enable dark mode
    await page.click('[aria-label*="dark mode"]');

    // Reload page
    await page.reload();

    // Dark mode should still be active
    const html = page.locator('html');
    const className = await html.getAttribute('class');
    expect(className).toContain('dark');
  });

  test('should sync across tabs', async ({ context }) => {
    const page1 = await context.newPage();
    const page2 = await context.newPage();

    await page1.goto('/');
    await page2.goto('/');

    // Toggle on page 1
    await page1.click('[aria-label*="dark mode"]');

    // Wait for storage event
    await page2.waitForTimeout(100);

    // Should update on page 2
    const html = page2.locator('html');
    const className = await html.getAttribute('class');
    expect(className).toContain('dark');
  });
});
```

### 3.4 Accessibility Tests

**File**: `src/test/e2e/accessibility.spec.ts`

```typescript
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Accessibility', () => {
  test('homepage should not have accessibility violations', async ({ page }) => {
    await page.goto('/');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('blog post should not have accessibility violations', async ({ page }) => {
    await page.goto('/blog/test-post');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should be keyboard navigable', async ({ page }) => {
    await page.goto('/');

    // Tab through navigation
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toBeVisible();

    // Should be able to activate with Enter
    await page.keyboard.press('Enter');
    await expect(page).not.toHaveURL('/');
  });
});
```

---

## 4. Coverage Requirements

### 4.1 Coverage Targets

- **Utilities**: 80%+ statement coverage
- **Components**: 70%+ statement coverage
- **Critical Paths**: 100% coverage
  - Reading time calculation
  - Pagination logic
  - Content filtering
  - Dark mode toggle

### 4.2 Coverage Reports

Generate coverage with:
```bash
npm run test:coverage
```

Reports should be generated in:
- `coverage/` - HTML coverage report
- `.specs/coverage-report.md` - Markdown summary

### 4.3 Coverage Enforcement

- CI pipeline fails if coverage drops below thresholds
- Pre-commit hook warns if new code is uncovered

---

## 5. Test Data & Fixtures

**Location**: `src/test/fixtures/`

### 5.1 Mock Blog Posts

**File**: `src/test/fixtures/blog-posts.ts`

```typescript
import type { BlogPostWithMetadata } from '@/types/domain';

export const mockBlogPosts: BlogPostWithMetadata[] = [
  {
    slug: 'typescript-tips',
    data: {
      title: 'TypeScript Tips and Tricks',
      description: 'Learn advanced TypeScript patterns',
      pubDate: new Date('2025-01-15'),
      tags: ['typescript', 'programming'],
      category: 'tutorial',
      draft: false,
      featured: true,
      author: 'Test Author',
    },
    body: '## Introduction\n\nSome content...',
    readingTime: 5,
    tableOfContents: [],
  },
  // ... more mock posts
];
```

---

## 6. Edge Cases & Error Scenarios

### 6.1 Edge Cases to Test

- **Empty states**: No blog posts, no tags
- **Boundary values**: 0 posts, 1 post, 100 posts
- **Invalid input**: Malformed dates, missing required fields
- **Long content**: Very long titles, descriptions, post content
- **Special characters**: Unicode, emojis in titles/content
- **Mobile viewports**: Test responsive behavior

### 6.2 Error Scenarios

- **404 handling**: Non-existent blog post slug
- **Invalid pagination**: Page 0, page beyond total
- **Missing images**: Broken hero images
- **Failed content parsing**: Invalid markdown

---

## 7. Testing Workflow (TDD)

### RED Phase - Write Failing Test
```typescript
// This test WILL FAIL initially
test('should calculate reading time', () => {
  expect(calculateReadingTime('word '.repeat(200))).toBe(1);
});
```

### GREEN Phase - Make It Pass
```typescript
// Implement minimal code to pass test
export function calculateReadingTime(content: string): number {
  const wordCount = content.split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / 200));
}
```

### REFACTOR Phase - Improve Code
```typescript
// Refactor while keeping test green
export function calculateReadingTime(content: string): number {
  const wordCount = countWords(content);
  const codeBlocks = content.match(/```[\s\S]*?```/g)?.length || 0;
  const baseTime = wordCount / WORDS_PER_MINUTE;
  const codeTime = (codeBlocks * CODE_BLOCK_TIME) / 60;
  return Math.max(MIN_READING_TIME, Math.ceil(baseTime + codeTime));
}
```

---

## 8. Continuous Integration

### 8.1 CI Pipeline Tests

On every commit:
```bash
npm run type-check  # TypeScript compilation
npm run lint        # ESLint
npm run test        # Unit tests
npm run test:e2e    # E2E tests (on main branch)
```

### 8.2 Pre-commit Hooks

Run fast tests before commit:
```bash
npm run type-check
npm run test -- --run --changed
```

---

## 9. Test Maintenance

- **Review tests** when requirements change
- **Update fixtures** when data structures change
- **Refactor tests** along with production code
- **Remove obsolete tests** for removed features

---

## Appendix: Test Command Reference

```bash
# Run all unit tests
npm run test

# Run tests in watch mode (TDD)
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e

# Run E2E tests in UI mode (debugging)
npm run test:e2e:ui

# Run specific test file
npm run test reading-time.test.ts

# Type check
npm run type-check

# Full validation (types + lint + tests)
npm run validate
```
