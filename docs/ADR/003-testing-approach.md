# ADR-003: Testing Approach

**Status**: Accepted
**Date**: 2025-10-05
**Decision Makers**: Development Team
**Related**: TEST_SPEC.md

## Context

We need a comprehensive testing strategy that:
- Supports Test-Driven Development (TDD)
- Works with Astro components
- Provides fast feedback in dev mode
- Runs in CI/CD pipeline
- Achieves 80%+ coverage for critical code

### Candidates Considered

1. **Vitest + Playwright** - Modern testing stack
2. **Jest + Cypress** - Traditional stack
3. **Vitest + Testing Library only** - No E2E
4. **Playwright only** - E2E-first approach
5. **No tests** - Ship and pray 🙏

## Decision

**We will use Vitest for unit/component tests and Playwright for E2E tests.**

## Rationale

### Testing Pyramid

```
        /\
       /E2E\      ← Playwright (few, critical paths)
      /____\
     /      \
    /Component\   ← Vitest + Testing Library (more tests)
   /__________\
  /            \
 /  Unit Tests  \ ← Vitest (many tests)
/________________\
```

### Why Vitest for Unit Tests

#### 1. Native ESM Support
Astro uses ESM, Vitest was built for ESM:
```typescript
// No mocking gymnastics needed
import { calculateReadingTime } from '@/lib/reading-time';
```

**Jest requires**:
```json
{
  "transform": { "^.+\\.tsx?$": "ts-jest" },
  "extensionsToTreatAsEsm": [".ts"],
  // ... more config
}
```

#### 2. Vite Integration
Astro uses Vite, Vitest uses the same config:
```typescript
// vite.config.ts - shared by Astro and Vitest
export default defineConfig({
  plugins: [astro()],
  test: {
    globals: true,
    environment: 'jsdom',
  },
});
```

**Benefits**:
- Same module resolution
- Same path aliases (`@/`)
- No duplicate configuration

#### 3. Speed
```
Vitest:  Tests run in 1.2s
Jest:    Same tests run in 4.8s
```

**Why faster?**
- Native ES modules (no transpilation)
- Vite's caching
- Parallel test execution by default

#### 4. Developer Experience
```typescript
// Watch mode with instant HMR
npm run test:watch

// Only re-run tests for changed files
npm run test -- --changed
```

**UI Mode** for debugging:
```bash
npm run test:ui
# Opens browser with test results, coverage, etc.
```

### Why Playwright for E2E

#### 1. Modern, Maintained
- Active development (Microsoft-backed)
- Frequent releases
- Great TypeScript support

**vs Cypress**:
- Cypress is slower (runs in browser)
- Cypress has flakier tests
- Playwright has better cross-browser support

#### 2. Real Browser Testing
```typescript
test('dark mode toggle', async ({ page }) => {
  await page.goto('/');
  await page.click('[aria-label="Toggle dark mode"]');

  const html = page.locator('html');
  await expect(html).toHaveClass(/dark/);
});
```

**Runs in**: Chromium, Firefox, WebKit (Safari)

#### 3. Built-in Tools
- **Screenshots**: Auto-capture on failure
- **Videos**: Record test runs
- **Traces**: Full debugging with Playwright Inspector
- **Accessibility**: Integrates with axe-core

#### 4. Visual Regression (Bonus)
```typescript
await expect(page).toHaveScreenshot('homepage.png');
// Fails if visual changes detected
```

### Component Testing Strategy

**Astro Components** can be tested with Vitest:
```typescript
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import BlogPostCard from '@/components/blog/BlogPostCard.astro';

test('renders post title', async () => {
  const container = await AstroContainer.create();
  const result = await container.renderToString(BlogPostCard, {
    props: { post: mockPost }
  });

  expect(result).toContain('Test Post');
});
```

**Limitations**:
- No actual DOM (testing rendered HTML string)
- Good enough for Astro components (they're mostly static)

**Interactive components** (React/Vue) use Testing Library

### Trade-offs & Limitations

#### Cons of This Approach

1. **Astro container is experimental**
   - **Mitigation**: Falls back to E2E if needed
   - **Alternative**: Wait for stable API

2. **Two test frameworks to learn**
   - **Mitigation**: Both have great docs
   - **Benefit**: Right tool for right job

3. **CI runs take longer with E2E**
   - **Mitigation**: Run E2E only on main branch pushes
   - **Optimization**: Parallel test execution

#### Why NOT Jest?

```
Jest pain points with Astro:
❌ ESM support is hacky
❌ Requires ts-jest transform
❌ Slower test execution
❌ Separate config from Vite
```

#### Why NOT Cypress?

```
Cypress limitations:
❌ Slower than Playwright
❌ Only runs in Chrome (without paid plan)
❌ Flakier tests (window-based)
❌ Network stubbing is complex
```

#### Why NOT "No Tests"?

```
Without tests:
❌ Bugs slip into production
❌ Refactoring is scary
❌ No regression safety
❌ Poor code quality signal
```

## Consequences

### Positive
- ✅ Fast unit tests (< 2s for 100 tests)
- ✅ Reliable E2E tests
- ✅ Great DX with watch mode
- ✅ Works with Astro's architecture
- ✅ CI/CD integration is straightforward

### Negative
- ⚠️ Learning curve for two frameworks
- ⚠️ Experimental Astro container API
- ⚠️ E2E tests add CI time (~2-3 min)

### Neutral
- 🔄 Can add visual regression later
- 🔄 Can migrate to stable API when available

## Implementation

### Installation
```bash
npm install -D vitest @vitest/ui
npm install -D @playwright/test @axe-core/playwright
```

### Configuration

**vitest.config.ts**:
```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['**/*.test.ts', '**/test/**'],
    },
  },
});
```

**playwright.config.ts**:
```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './src/test/e2e',
  use: {
    baseURL: 'http://localhost:4321',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run dev',
    port: 4321,
  },
});
```

### Scripts (package.json)
```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui"
  }
}
```

### Coverage Thresholds
```typescript
// vitest.config.ts
coverage: {
  lines: 80,
  functions: 80,
  branches: 75,
  statements: 80,
}
```

## Test-Driven Development Workflow

### 1. RED - Write Failing Test
```typescript
test('calculateReadingTime returns 2 for 400 words', () => {
  const content = 'word '.repeat(400);
  expect(calculateReadingTime(content)).toBe(2);
});

// ❌ FAIL: calculateReadingTime is not defined
```

### 2. GREEN - Make It Pass
```typescript
export function calculateReadingTime(content: string): number {
  const words = content.split(/\s+/).length;
  return Math.ceil(words / 200);
}

// ✅ PASS
```

### 3. REFACTOR - Improve Code
```typescript
const WORDS_PER_MINUTE = 200;

export function calculateReadingTime(content: string): number {
  const words = countWords(content);
  const minutes = words / WORDS_PER_MINUTE;
  return Math.max(1, Math.ceil(minutes)); // Minimum 1 min
}

// ✅ PASS (still passes after refactor)
```

## Validation

### Success Metrics
- [ ] Unit tests run in < 2 seconds
- [ ] E2E tests run in < 60 seconds
- [ ] Coverage meets 80% threshold
- [ ] Flaky test rate < 1%
- [ ] Developers use TDD workflow

### Reversal Criteria
We would reconsider if:
- Vitest stops being maintained
- Astro container API is removed
- Test suite becomes too slow (>5 min)

## Related Decisions
- [ADR-001: Why Astro Framework](./001-why-astro.md)
- [ADR-004: Type System Design](./004-type-system.md)

## References
- [Vitest Documentation](https://vitest.dev/)
- [Playwright Documentation](https://playwright.dev/)
- [Testing Library for Astro](https://github.com/withastro/astro/tree/main/packages/astro/src/container)
- [Test-Driven Development (Kent Beck)](https://www.amazon.com/Test-Driven-Development-Kent-Beck/dp/0321146530)

## CI/CD Integration

### GitHub Actions Workflow
```yaml
name: Tests

on: [push, pull_request]

jobs:
  unit-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run test:coverage
      - uses: codecov/codecov-action@v3 # Upload coverage

  e2e-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v3
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
```

## Future Enhancements
- **Visual Regression**: Playwright screenshot comparison
- **Performance Testing**: Lighthouse CI
- **Mutation Testing**: Stryker for test quality
- **Contract Testing**: If adding APIs later
